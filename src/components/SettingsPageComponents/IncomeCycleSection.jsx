import { useState, useEffect } from "react";
import { auth, db } from "../../firebase-config";
import { collection, doc, setDoc, onSnapshot, query, where, getDocs, runTransaction } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import { useSettings } from "../../Context/CurrencyContext";
import { formatAmountInput, parseAmountInput } from "../../utils/amountInputUtils";
import { formatDateForInput } from "../../utils/settingsDefaults";
import { createAccountTransaction } from "../../utils/wealthTransactionService";

const formatStoredAmount = (amount, convertFromBaseCurrency) => {
  if (!amount) return "";
  return convertFromBaseCurrency(amount).toFixed(2);
};

const hydrateIncomeCyclesForDisplay = (storedIncomeCycles, convertFromBaseCurrency) => {
  const source = storedIncomeCycles || {
    salary: { amount: 0, frequency: "monthly", day: "" },
    recurring: [],
  };

  return {
    salary: {
      amount: formatStoredAmount(source.salary?.amount, convertFromBaseCurrency),
      frequency: source.salary?.frequency || "monthly",
      day: source.salary?.day ?? "",
      accountId: source.salary?.accountId || "",
    },
    recurring: (source.recurring || []).map((income) => ({
      name: income.name || "",
      amount: formatStoredAmount(income.amount, convertFromBaseCurrency),
      frequency: income.frequency || "monthly",
      day: income.day ?? "",
      accountId: income.accountId || "",
    })),
  };
};

const normalizeCycleForSave = (cycle, convertToBaseCurrency, fallbackName = "") => {
  return {
    name: cycle.name || fallbackName,
    amount:
      cycle.amount === "" ? 0 : convertToBaseCurrency(parseAmountInput(cycle.amount)) || 0,
    frequency: cycle.frequency || "monthly",
    accountId: cycle.accountId || "",
    day:
      cycle.day === "" || cycle.day === null || cycle.day === undefined
        ? null
        : parseInt(cycle.day, 10) ||
          (cycle.frequency === "monthly" ? 1 : 0),
  };
};

const IncomeCycleSection = ({
  loading,
  setLoading,
  setError,
  expanded,
  toggleSection,
}) => {
  const { currencySymbol, convertFromBaseCurrency, convertToBaseCurrency, incomeCycles: savedCycles, formatDisplayAmount } =
    useSettings();
  const [incomeCycles, setIncomeCycles] = useState({
    salary: { amount: "", frequency: "monthly", day: "" },
    recurring: [],
  });
  const [accounts, setAccounts] = useState([]);
  const [accountLoadError, setAccountLoadError] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return undefined;
    return onSnapshot(collection(db, "users", user.uid, "wealthEntries"), (snapshot) => {
      setAccounts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).filter((item) => item.kind === "asset"));
      setAccountLoadError(false);
    }, () => setAccountLoadError(true));
  }, []);

  const accountOptions = (selectedId) => <>
    <option value="">No linked account</option>
    {selectedId && !accounts.some((account) => account.id === selectedId) && <option value={selectedId}>Previously selected account unavailable</option>}
    {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} ({account.currency})</option>)}
  </>;

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return undefined;

    const unsubscribe = onSnapshot(
      doc(db, "userSettings", user.uid),
      (docSnapshot) => {
        if (docSnapshot.exists() && docSnapshot.data().incomeCycles) {
          setIncomeCycles(
            hydrateIncomeCyclesForDisplay(
              docSnapshot.data().incomeCycles,
              convertFromBaseCurrency
            )
          );
        }
      },
      (err) => {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to fetch income cycles: " + err.message,
          confirmButtonColor: "#003F51",
        });
      }
    );

    return () => unsubscribe();
  }, [convertFromBaseCurrency]);

  const handleChange = (e, type, index = null) => {
    const { name, value } = e.target;
    setIncomeCycles((prev) => {
      if (type === "salary") {
        return {
          ...prev,
          salary: {
            ...prev.salary,
            [name]: name === "amount" ? formatAmountInput(value) : value,
          },
        };
      }

      if (type === "recurring" && index !== null) {
        const updatedRecurring = [...prev.recurring];
        updatedRecurring[index] = {
          ...updatedRecurring[index],
          [name]: name === "amount" ? formatAmountInput(value) : value,
        };
        return { ...prev, recurring: updatedRecurring };
      }

      return prev;
    });
  };

  const handleAddRecurring = () => {
    setIncomeCycles((prev) => ({
      ...prev,
      recurring: [
        ...prev.recurring,
        { name: "", amount: "", frequency: "monthly", day: "" },
      ],
    }));
  };

  const handleRemoveRecurring = (index) => {
    setIncomeCycles((prev) => ({
      ...prev,
      recurring: prev.recurring.filter((_, i) => i !== index),
    }));
  };

  const recordSalaryEarly = async () => {
    const user = auth.currentUser;
    const salary = savedCycles?.salary;
    const day = Number(salary?.day);
    const validDay = salary?.day !== null && salary?.day !== undefined && salary?.day !== "" && Number.isInteger(day) && (salary.frequency === "weekly" ? day >= 0 && day <= 6 : salary.frequency === "monthly" && day >= 1 && day <= 31);
    if (!user || !validDay || !Number.isFinite(Number(salary?.amount)) || Number(salary.amount) <= 0) {
      await Swal.fire({ icon: "info", title: "Set up your salary first", text: "Save a salary amount, frequency and payment day before recording an early payment.", confirmButtonColor: "#003F51" });
      return;
    }
    const today = new Date();
    const due = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    while (salary.frequency === "weekly" ? due.getDay() !== day : due.getDate() !== day) due.setDate(due.getDate() + 1);
    const dueDate = formatDateForInput(due);
    const result = await Swal.fire({ icon: "question", title: "Record salary paid early?", text: `Record ${formatDisplayAmount(salary.amount)} today for the payment due ${dueDate}? This uses your saved salary settings.`, showCancelButton: true, confirmButtonText: "Record payment", confirmButtonColor: "#003F51" });
    if (!result.isConfirmed) return;
    setLoading(true);
    try {
      const cycleIdentifier = `salary-${dueDate}`;
      const existing = await getDocs(query(collection(db, "transactions"), where("userId", "==", user.uid), where("cycleIdentifier", "==", cycleIdentifier)));
      if (!existing.empty) throw new Error("A salary payment for this scheduled date has already been recorded.");
      const data = { userId: user.uid, type: "income", amount: Number(salary.amount), category: "Salary", date: formatDateForInput(today), timestamp: new Date().toISOString(), cycleIdentifier, description: "Salary paid early" };
      const id = `cycle-${user.uid}-${cycleIdentifier}`;
      if (salary.accountId) {
        const created = await createAccountTransaction(user.uid, salary.accountId, data, convertFromBaseCurrency, id);
        if (created === false) throw new Error("A salary payment for this scheduled date has already been recorded.");
      } else {
        const ref = doc(db, "transactions", id);
        await runTransaction(db, async (tx) => {
          if ((await tx.get(ref)).exists()) throw new Error("A salary payment for this scheduled date has already been recorded.");
          tx.set(ref, data);
        });
      }
      await Swal.fire({ icon: "success", title: "Salary recorded", text: `The payment for ${dueDate} was recorded today.`, confirmButtonColor: "#003F51" });
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Could not record salary", text: err.message, confirmButtonColor: "#003F51" });
    } finally { setLoading(false); }
  };

  const handleSaveIncomeCycles = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const user = auth.currentUser;
    if (!user) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No authenticated user found.",
        confirmButtonColor: "#003F51",
      });
      setLoading(false);
      return;
    }

    try {
      const updatedIncomeCycles = {
        salary: {
          amount:
            incomeCycles.salary.amount === ""
              ? 0
              : convertToBaseCurrency(parseAmountInput(incomeCycles.salary.amount)) || 0,
          frequency: incomeCycles.salary.frequency || "monthly",
          accountId: incomeCycles.salary.accountId || "",
          day:
            incomeCycles.salary.day === ""
              ? null
              : parseInt(incomeCycles.salary.day, 10) ||
                (incomeCycles.salary.frequency === "monthly" ? 1 : 0),
        },
        recurring: incomeCycles.recurring.map((income, index) =>
          normalizeCycleForSave(
            income,
            convertToBaseCurrency,
            `Recurring Income ${index + 1}`
          )
        ),
      };

      await setDoc(
        doc(db, "userSettings", user.uid),
        { incomeCycles: updatedIncomeCycles },
        { merge: true }
      );
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Income cycles saved successfully!",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save income cycles: " + err.message,
        confirmButtonColor: "#003F51",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-4">
      <button
        onClick={toggleSection}
        className="w-full flex justify-between items-center p-4 bg-white rounded-lg shadow-md text-[#003F51] font-semibold"
      >
        Income Cycles
        <svg
          className={`w-5 h-5 transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-white p-4 rounded-b-lg shadow-md mt-1"
        >
          <form onSubmit={handleSaveIncomeCycles} className="space-y-6">
            <div>
              <h3 className="text-md font-medium text-[#003F51] mb-2 flex items-center justify-between">
                Salary
              </h3>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-[#003F51]">Deposit account (optional)
                  <select name="accountId" value={incomeCycles.salary.accountId || ""} onChange={(e) => handleChange(e, "salary")} disabled={accountLoadError} className="mt-1 w-full rounded-md border border-gray-300 p-2">{accountOptions(incomeCycles.salary.accountId)}</select>
                </label>
                {accountLoadError && <p role="alert" className="text-sm text-red-600">Unable to load Wealth accounts; existing account selections are preserved.</p>}
                <div><button type="button" disabled={loading} onClick={recordSalaryEarly} className="text-sm font-medium text-[#003F51] underline underline-offset-2 disabled:opacity-50">Record salary paid early</button><p className="mt-1 text-xs text-gray-500">Uses your saved salary settings and records the payment for the next scheduled payday.</p></div>
                <div>
                  <label
                    htmlFor="salaryAmount"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Amount ({currencySymbol})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="salaryAmount"
                    name="amount"
                    value={formatAmountInput(incomeCycles.salary.amount)}
                    onChange={(e) => handleChange(e, "salary")}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="salaryFrequency"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Frequency
                  </label>
                  <select
                    id="salaryFrequency"
                    name="frequency"
                    value={incomeCycles.salary.frequency}
                    onChange={(e) => handleChange(e, "salary")}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="salaryDay"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    {incomeCycles.salary.frequency === "monthly"
                      ? "Payment Day of Month (1-31, optional)"
                      : "Payment Day of Week (0-6, 0=Sunday, optional)"}
                  </label>
                  <input
                    type="number"
                    id="salaryDay"
                    name="day"
                    value={incomeCycles.salary.day}
                    onChange={(e) => handleChange(e, "salary")}
                    min={incomeCycles.salary.frequency === "monthly" ? 1 : 0}
                    max={incomeCycles.salary.frequency === "monthly" ? 31 : 6}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-md font-medium text-[#003F51] mb-2">
                Recurring Income
              </h3>
              {incomeCycles.recurring.map((income, index) => (
                <div
                  key={index}
                  className="space-y-4 mb-4 border-b border-gray-200 pb-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#003F51]">
                      {income.name || "Unnamed"}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#003F51]">Deposit account (optional)
                      <select name="accountId" value={income.accountId || ""} onChange={(e) => handleChange(e, "recurring", index)} disabled={accountLoadError} className="mt-1 w-full rounded-md border border-gray-300 p-2">{accountOptions(income.accountId)}</select>
                    </label>
                  </div>
                  <div>
                    <label
                      htmlFor={`recurringName${index}`}
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      id={`recurringName${index}`}
                      name="name"
                      value={income.name}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`recurringAmount${index}`}
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Amount ({currencySymbol})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      id={`recurringAmount${index}`}
                      name="amount"
                      value={formatAmountInput(income.amount)}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      step="0.01"
                      min="0"
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`recurringFrequency${index}`}
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Frequency
                    </label>
                    <select
                      id={`recurringFrequency${index}`}
                      name="frequency"
                      value={income.frequency}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor={`recurringDay${index}`}
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      {income.frequency === "monthly"
                        ? "Payment Day of Month (1-31, optional)"
                        : "Payment Day of Week (0-6, 0=Sunday, optional)"}
                    </label>
                    <input
                      type="number"
                      id={`recurringDay${index}`}
                      name="day"
                      value={income.day}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      min={income.frequency === "monthly" ? 1 : 0}
                      max={income.frequency === "monthly" ? 31 : 6}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRecurring(index)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddRecurring}
                className="text-[#003F51] hover:text-[#FFE379] text-sm font-medium"
              >
                + Add Recurring Income
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Income Cycles"}
            </button>
          </form>
        </motion.div>
      )}

    </section>
  );
};

export default IncomeCycleSection;
