import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  getDoc,
  runTransaction,
} from "firebase/firestore";
import {
  IoAdd,
  IoClose,
  IoCreateOutline,
  IoTrashOutline,
  IoFilter,
  IoEyeOutline,
  IoEyeOffOutline,
} from "react-icons/io5";
import Swal from "../utils/feedback";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import GuidedEmptyState from "../components/GuidedEmptyState";
import { auth, db } from "../firebase-config";
import { useSettings } from "../Context/CurrencyContext";
import { CURRENCIES } from "../utils/currencyUtils";
import { formatAmountInput, parseAmountInput } from "../utils/amountInputUtils";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);
const chartColors = [
  "#003F51",
  "#E7C857",
  "#5D929C",
  "#A2C5BC",
  "#C58452",
  "#7A8B70",
  "#6683A0",
  "#BDAB83",
];

const assetCategories = [
  "Cash",
  "Bank",
  "Investments",
  "Property",
  "Money owed to me",
  "Other",
];
const debtCategories = ["Loan", "Credit card", "Mortgage", "Other"];
const newEntry = (currency) => ({
  name: "",
  kind: "asset",
  category: "Cash",
  amount: "",
  currency,
  liquid: true,
});

export default function WealthPage() {
  const {
    currencyCode,
    convertToBaseCurrency,
    formatDisplayAmount,
    exchangeRatesUpdatedAt,
  } = useSettings();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [hideFigures, setHideFigures] = useState(
    () =>
      (localStorage.getItem("spendxp-wealth-hideFigures") ??
        localStorage.getItem("hideFigures")) === "true",
  );
  const [accountVisibility, setAccountVisibility] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(
          `spendxp-wealth-visibility-${auth.currentUser?.uid}`,
        ) || "{}",
      );
      return saved && typeof saved === "object" && !Array.isArray(saved)
        ? saved
        : {};
    } catch {
      return {};
    }
  });
  const [filterOpen, setFilterOpen] = useState(false);
  const [kindFilter, setKindFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [customCategories, setCustomCategories] = useState({
    asset: [],
    liability: [],
  });
  const [newCategory, setNewCategory] = useState("");
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [formError, setFormError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(
      collection(db, "users", uid, "wealthEntries"),
      (snapshot) => {
        setEntries(
          snapshot.docs.map((item) => ({ ...item.data(), id: item.id })),
        );
        setError("");
        setLoadFailed(false);
        setLoading(false);
      },
      (err) => {
        console.error("Wealth records listener failed:", err);
        setLoadFailed(true);
        setError(
          err.code === "permission-denied"
            ? "Access to wealth records is blocked by Firestore security rules. The administrator needs to grant access to your user-owned wealth records."
            : "Unable to load your wealth records. Check your connection and try again.",
        );
        setLoading(false);
      },
    );
  }, [uid]);

  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(
      doc(db, "userSettings", uid),
      (snapshot) => {
        const saved = snapshot.data()?.wealthCategories || {};
        setCustomCategories({
          asset: Array.isArray(saved.asset) ? saved.asset : [],
          liability: Array.isArray(saved.liability) ? saved.liability : [],
        });
      },
      (err) => console.error("Unable to load wealth categories:", err),
    );
  }, [uid]);

  const showAmount = (value) =>
    hideFigures ? "****" : formatDisplayAmount(value);

  const toggleAccountVisibility = (entryId) => {
    setAccountVisibility((current) => {
      const isHidden =
        typeof current[entryId] === "boolean" ? current[entryId] : hideFigures;
      const next = { ...current, [entryId]: !isHidden };
      localStorage.setItem(
        `spendxp-wealth-visibility-${uid}`,
        JSON.stringify(next),
      );
      return next;
    });
  };

  const toggleAllFigures = () => {
    const next = !hideFigures;
    localStorage.setItem("spendxp-wealth-hideFigures", String(next));
    localStorage.removeItem(`spendxp-wealth-visibility-${uid}`);
    setAccountVisibility({});
    setHideFigures(next);
  };

  const baseValue = (entry) =>
    convertToBaseCurrency(entry.amount, entry.currency);
  const visibleEntries = entries.filter(
    (entry) =>
      (kindFilter === "all" || entry.kind === kindFilter) &&
      (categoryFilter === "all" || entry.category === categoryFilter),
  );
  const assets = visibleEntries.filter((entry) => entry.kind === "asset");
  const debts = visibleEntries.filter((entry) => entry.kind === "liability");
  const sum = (items) =>
    items.reduce((total, entry) => total + baseValue(entry), 0);
  const assetTotal = sum(assets);
  const debtTotal = sum(debts);
  const cashTotal = sum(assets.filter((entry) => entry.liquid));
  const investmentTotal = sum(
    assets.filter((entry) => entry.category === "Investments"),
  );
  const distribution = assets.reduce((totals, entry) => {
    totals[entry.category] = (totals[entry.category] || 0) + baseValue(entry);
    return totals;
  }, {});

  const saveEntry = async (event) => {
    event.preventDefault();
    const amount = parseAmountInput(form.amount);
    if (!form.name.trim() || !Number.isFinite(amount) || amount < 0 || !uid) {
      setFormError("Enter a name and a valid non-negative amount.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const ref = form.id
        ? doc(db, "users", uid, "wealthEntries", form.id)
        : doc(collection(db, "users", uid, "wealthEntries"));
      const data = {
        name: form.name.trim(),
        kind: form.kind,
        category: form.category,
        amount,
        currency: form.currency,
        liquid: form.kind === "asset" && form.liquid,
        valuedAt: new Date().toISOString(),
      };
      await runTransaction(db, async (tx) => {
        const snapshot = await tx.get(ref);
        if (form.id && !snapshot.exists())
          throw new Error("This account no longer exists.");
        if (
          snapshot.exists() &&
          snapshot.data().hasLinkedTransactions &&
          (snapshot.data().currency !== data.currency ||
            snapshot.data().kind !== data.kind)
        )
          throw new Error(
            "An account linked to transactions cannot change its currency or type.",
          );
        tx.set(ref, data, { merge: true });
      });
      setForm(null);
    } catch (err) {
      console.error("Unable to save wealth record:", err);
      setFormError(
        err.code === "permission-denied"
          ? "Firestore security rules are blocking this save. Contact the administrator to enable access to wealth records."
          : err.message || "Could not save this record.",
      );
    } finally {
      setSaving(false);
    }
  };

  const addWealthCategory = async () => {
    const name = newCategory.trim().replace(/\s+/g, " ");
    if (!name || !uid) return;
    setSaving(true);
    setFormError("");
    try {
      const ref = doc(db, "userSettings", uid);
      const snapshot = await getDoc(ref);
      const saved = snapshot.data()?.wealthCategories || {};
      const existing = Array.isArray(saved[form.kind]) ? saved[form.kind] : [];
      const defaults = form.kind === "asset" ? assetCategories : debtCategories;
      const match = [...defaults, ...existing].find(
        (item) => item.toLowerCase() === name.toLowerCase(),
      );
      if (!match)
        await setDoc(
          ref,
          { wealthCategories: { ...saved, [form.kind]: [...existing, name] } },
          { merge: true },
        );
      setForm({ ...form, category: match || name, liquid: false });
      setNewCategory("");
      setShowCategoryInput(false);
    } catch (err) {
      console.error("Unable to save wealth category:", err);
      setFormError(
        "Could not save the category. Check your connection and permissions.",
      );
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (entry) => {
    const result = await Swal.fire({
      title: "Remove this record?",
      text: entry.name,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove",
      confirmButtonColor: "#003F51",
    });
    if (!result.isConfirmed) return;
    setSaving(true);
    try {
      const ref = doc(db, "users", uid, "wealthEntries", entry.id);
      await runTransaction(db, async (tx) => {
        const snapshot = await tx.get(ref);
        if (snapshot.exists() && snapshot.data().hasLinkedTransactions)
          throw new Error(
            "Accounts linked to transactions cannot be removed, so their transaction history remains consistent.",
          );
        tx.delete(ref);
      });
    } catch (err) {
      setError(
        err.message ||
          "Could not remove this record. Check your connection and access permissions.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div inert={saving ? true : undefined} aria-busy={saving}>
      <Header />
      <main className="min-h-screen bg-gray-50 px-4 pb-24 pt-8 text-gray-800">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#607D8B]">
                Your financial picture
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-[#003F51]">
                Wealth
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Bring what you own and owe into one view.
              </p>
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}
          {loading ? (
            <p className="text-sm text-gray-500">
              Loading your wealth records...
            </p>
          ) : loadFailed ? null : (
            <>
              {entries.length === 0 && (
                <GuidedEmptyState
                  eyebrow="Your Wealth"
                  title="See your whole financial picture"
                  description="Add the things you own and the debts you owe to see your estimated net worth in one place."
                  tips={[
                    "Add cash and bank balances",
                    "Include investments and property",
                    "Track outstanding debts",
                  ]}
                  actions={[
                    {
                      label: "Add your first record",
                      onClick: () => {
                        setFormError("");
                        setForm(newEntry(currencyCode));
                      },
                    },
                  ]}
                />
              )}
              {entries.length > 0 && (
                <>
                  <section className="rounded-2xl bg-gradient-to-br from-[#003F51] to-[#084757] p-6 text-white shadow-md">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-[#C6D6DC]">Your net worth</p>
                      <button
                        type="button"
                        aria-label={
                          hideFigures ? "Show all figures" : "Hide all figures"
                        }
                        onClick={toggleAllFigures}
                        className="p-1 text-white hover:text-[#FFE379]"
                      >
                        {hideFigures ? (
                          <IoEyeOutline size={20} />
                        ) : (
                          <IoEyeOffOutline size={20} />
                        )}
                      </button>
                    </div>
                    <p className="mt-2 break-all text-3xl font-semibold sm:text-4xl">
                      {showAmount(assetTotal - debtTotal)}
                    </p>
                    <p className="mt-3 text-xs text-[#C6D6DC]">
                      Assets minus debts, based on your latest entries.
                    </p>
                  </section>
                  <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Assets", assetTotal],
                      ["Liquid cash", cashTotal],
                      ["Investments", investmentTotal],
                      ["Debts", debtTotal],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl bg-white p-4 shadow-sm"
                      >
                        <p className="text-xs text-gray-500">{label}</p>
                        <p className="mt-2 break-all text-sm font-semibold text-[#003F51] sm:text-lg">
                          {showAmount(value)}
                        </p>
                      </div>
                    ))}
                  </section>
                  <section className="rounded-xl bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-[#003F51]">
                      Asset distribution
                    </h2>
                    {assetTotal > 0 ? (
                      <div className="mt-4 space-y-4">
                        {!hideFigures && (
                          <div className="mx-auto h-56 w-56 sm:h-64 sm:w-64">
                            <Doughnut
                              data={{
                                labels: Object.keys(distribution),
                                datasets: [
                                  {
                                    data: Object.values(distribution),
                                    backgroundColor: Object.keys(
                                      distribution,
                                    ).map(
                                      (_, index) =>
                                        chartColors[index % chartColors.length],
                                    ),
                                    borderColor: "#fff",
                                    borderWidth: 2,
                                  },
                                ],
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                cutout: "68%",
                                plugins: {
                                  legend: { display: false },
                                  tooltip: {
                                    callbacks: {
                                      label: (context) =>
                                        `${context.label}: ${formatDisplayAmount(context.raw)}`,
                                    },
                                  },
                                },
                              }}
                            />
                          </div>
                        )}
                        {Object.entries(distribution)
                          .sort((a, b) => b[1] - a[1])
                          .map(([category, value]) => (
                            <div key={category}>
                              <div className="flex justify-between gap-2 text-sm">
                                <span className="flex items-center gap-2">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                      backgroundColor:
                                        chartColors[
                                          Object.keys(distribution).indexOf(
                                            category,
                                          ) % chartColors.length
                                        ],
                                    }}
                                  />
                                  {category}
                                </span>
                                <span className="font-medium text-[#003F51]">
                                  {showAmount(value)}
                                  {!hideFigures && (
                                    <>
                                      {" "}
                                      ·{" "}
                                      {((value / assetTotal) * 100).toFixed(1)}%
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-gray-500">
                        Add an asset to see how your wealth is distributed.
                      </p>
                    )}
                  </section>
                  <section className="rounded-xl bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-[#003F51]">
                      Your records
                    </h2>
                    {visibleEntries.length === 0 ? (
                      <p className="mt-3 text-sm text-gray-500">
                        Start with a bank balance, investment, property or debt.
                        You can update values whenever they change.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-gray-100">
                        {visibleEntries.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-3 py-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#003F51]">
                                {entry.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {entry.category} ·{" "}
                                {entry.kind === "liability"
                                  ? "Debt"
                                  : entry.liquid
                                    ? "Liquid asset"
                                    : "Asset"}{" "}
                                · {entry.currency}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                Updated{" "}
                                {entry.valuedAt
                                  ? new Date(
                                      entry.valuedAt,
                                    ).toLocaleDateString()
                                  : "unknown"}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="text-right text-sm font-semibold text-[#003F51]">
                                {(
                                  typeof accountVisibility[entry.id] ===
                                  "boolean"
                                    ? accountVisibility[entry.id]
                                    : hideFigures
                                )
                                  ? "****"
                                  : formatDisplayAmount(baseValue(entry))}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleAccountVisibility(entry.id)
                                }
                                aria-label={`${(typeof accountVisibility[entry.id] === "boolean" ? accountVisibility[entry.id] : hideFigures) ? "Show" : "Hide"} amount for ${entry.name}`}
                                className="p-2 text-[#003F51] hover:text-[#607D8B]"
                              >
                                {(
                                  typeof accountVisibility[entry.id] ===
                                  "boolean"
                                    ? accountVisibility[entry.id]
                                    : hideFigures
                                ) ? (
                                  <IoEyeOutline size={18} />
                                ) : (
                                  <IoEyeOffOutline size={18} />
                                )}
                              </button>
                              <button
                                type="button"
                                aria-label={`Edit ${entry.name}`}
                                onClick={() =>
                                  setForm({
                                    ...entry,
                                    amount: String(entry.amount),
                                  })
                                }
                                className="p-2 text-[#003F51]"
                              >
                                <IoCreateOutline size={18} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${entry.name}`}
                                onClick={() => removeEntry(entry)}
                                className="p-2 text-red-600"
                              >
                                <IoTrashOutline size={18} />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                  <p className="text-xs text-gray-500">
                    Values are entered manually. Currency conversion uses
                    SpendXP exchange rates
                    {exchangeRatesUpdatedAt
                      ? ` updated ${new Date(exchangeRatesUpdatedAt).toLocaleDateString()}`
                      : ""}
                    ; converted totals are estimates. New transactions linked to
                    an account update its balance; older unlinked transactions
                    do not.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </main>
      <div className="fixed bottom-6 right-6 z-20 flex flex-col-reverse items-end gap-4">
        <button
          type="button"
          onClick={() => {
            setFormError("");
            setForm(newEntry(currencyCode));
          }}
          className="rounded-full bg-[#003F51] p-4 text-white shadow-lg hover:bg-[#084757]"
          aria-label="Add wealth record"
        >
          <IoAdd size={24} />
        </button>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="rounded-full bg-[#003F51] p-4 text-white shadow-lg hover:bg-[#084757]"
          aria-label="Filter wealth records"
        >
          <IoFilter size={24} />
        </button>
      </div>
      {filterOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
          onClick={() => setFilterOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Filter wealth"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-lg bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[#003F51]">Filter Wealth</h2>
              <button
                type="button"
                aria-label="Close filter"
                onClick={() => setFilterOpen(false)}
              >
                <IoClose size={20} />
              </button>
            </div>
            <label className="mt-4 block text-sm">
              Type
              <select
                value={kindFilter}
                onChange={(e) => {
                  setKindFilter(e.target.value);
                  setCategoryFilter("all");
                }}
                className="mt-1 w-full rounded-md border border-gray-300 p-2"
              >
                <option value="all">All types</option>
                <option value="asset">Assets</option>
                <option value="liability">Debts</option>
              </select>
            </label>
            <label className="mt-4 block text-sm">
              Category
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 p-2"
              >
                <option value="all">All categories</option>
                {[
                  ...new Set(
                    entries
                      .filter(
                        (entry) =>
                          kindFilter === "all" || entry.kind === kindFilter,
                      )
                      .map((entry) => entry.category),
                  ),
                ]
                  .sort()
                  .map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
              </select>
            </label>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setKindFilter("all");
                  setCategoryFilter("all");
                  setFilterOpen(false);
                }}
                className="flex-1 rounded-md bg-[#FFE379] p-2 text-[#003F51]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex-1 rounded-md bg-[#003F51] p-2 text-white"
              >
                Done
              </button>
            </div>
          </section>
        </div>
      )}
      {form && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
          onClick={() => !saving && setForm(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wealth-form-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="wealth-form-title"
                className="text-lg font-semibold text-[#003F51]"
              >
                {form.id ? "Edit record" : "Add a record"}
              </h2>
              <button
                type="button"
                onClick={() => setForm(null)}
                aria-label="Close"
                className="p-2 text-[#003F51]"
              >
                <IoClose size={20} />
              </button>
            </div>
            <form onSubmit={saveEntry} className="mt-4 space-y-4" inert={saving ? true : undefined} aria-busy={saving}>
              {formError && (
                <p
                  role="alert"
                  className="rounded-md bg-red-50 p-3 text-sm text-red-700"
                >
                  {formError}
                </p>
              )}
              <label className="block text-sm font-medium">
                Name
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-md border border-gray-300 p-2"
                  placeholder="e.g. Savings account"
                />
              </label>
              <label className="block text-sm font-medium">
                Type
                <select
                  value={form.kind}
                  disabled={Boolean(form.hasLinkedTransactions)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      kind: e.target.value,
                      category: e.target.value === "asset" ? "Cash" : "Loan",
                      liquid: e.target.value === "asset",
                    })
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 p-2"
                >
                  <option value="asset">Asset</option>
                  <option value="liability">Debt</option>
                </select>
              </label>
              <label className="block text-sm font-medium">
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                      liquid:
                        form.kind === "asset" &&
                        ["Cash", "Bank"].includes(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 p-2"
                >
                  {[
                    ...new Set([
                      ...(form.kind === "asset"
                        ? assetCategories
                        : debtCategories),
                      ...customCategories[form.kind],
                      form.category,
                    ]),
                  ]
                    .filter(Boolean)
                    .map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                </select>
              </label>
              {!showCategoryInput ? (
                <button
                  type="button"
                  onClick={() => setShowCategoryInput(true)}
                  className="text-sm font-medium text-[#003F51] hover:text-[#607D8B]"
                >
                  + Add new {form.kind === "asset" ? "asset" : "debt"} category
                </button>
              ) : (
                <div className="space-y-2 rounded-md border border-gray-200 p-3">
                  <input
                    aria-label="New category name"
                    maxLength={80}
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Enter new category"
                    className="w-full rounded-md border border-gray-300 p-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving || !newCategory.trim()}
                      onClick={addWealthCategory}
                      className="flex-1 rounded-md bg-[#003F51] p-2 text-sm text-white disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Category"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCategoryInput(false);
                        setNewCategory("");
                      }}
                      className="flex-1 rounded-md bg-[#FFE379] p-2 text-sm text-[#003F51]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium">
                  Current value
                  <input
                    required
                    type="text"
                    inputMode="decimal"
                    value={formatAmountInput(form.amount)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        amount: formatAmountInput(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 p-2"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Currency
                  <select
                    value={form.currency}
                    disabled={Boolean(form.hasLinkedTransactions)}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 p-2"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {form.kind === "asset" && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.liquid}
                    onChange={(e) =>
                      setForm({ ...form, liquid: e.target.checked })
                    }
                  />{" "}
                  Readily available as cash
                </label>
              )}
              <button
                disabled={saving}
                type="submit"
                className="w-full rounded-lg bg-[#003F51] p-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save record"}
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
      {saving && <BusyOverlay label="Saving..." />}
    </>
  );
}
