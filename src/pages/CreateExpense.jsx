import { useEffect, useState } from "react";
import { db, auth } from "../firebase-config";
import { collection, onSnapshot, addDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../Context/CurrencyContext";
import { formatAmountInput, parseAmountInput } from "../utils/amountInputUtils";
import { createAccountTransaction } from "../utils/wealthTransactionService";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../components/ui/field";
import { Input } from "../components/ui/input";
import { IoArrowDown, IoArrowUp, IoCheckmark } from "react-icons/io5";

const CreateExpense = () => {
  const {
    currencyCode,
    currencySymbol,
    convertToBaseCurrency,
    convertFromBaseCurrency,
    getCategoriesForType,
    addCategory,
  } = useSettings();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0], // Default to today
    category: "",
    description: "",
    amount: "",
    type: "expense",
    currency: currencyCode,
    receipt: null,
  });
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
  const [accountsError, setAccountsError] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return undefined;
    return onSnapshot(collection(db, "users", user.uid, "wealthEntries"), (snapshot) => {
      setAccounts(snapshot.docs.map((item) => ({ ...item.data(), id: item.id })).filter((item) => item.kind === "asset"));
      setAccountsLoading(false);
      setAccountsError("");
    }, (err) => {
      console.error("Unable to load accounts:", err);
      setAccountId("");
      setAccountsLoading(false);
      setAccountsError("Unable to load your Wealth accounts. Check your connection and Firestore permissions.");
    });
  }, []);

  // const currencies = [
  //   { code: "USD", symbol: "$" },
  //   { code: "EUR", symbol: "€" },
  //   { code: "GBP", symbol: "£" },
  //   { code: "JPY", symbol: "¥" },
  //   { code: "NGN", symbol: "₦" },
  // ];

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files
        ? files[0]
        : name === "amount"
        ? formatAmountInput(value)
        : value,
      ...(name === "type" ? { category: "" } : {}),
    }));

    if (name === "type") {
      setShowNewCategoryInput(false);
      setNewCategoryName("");
    }
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      currency: currencyCode,
    }));
  }, [currencyCode]);

  useEffect(() => {
    const handleCalculatorApply = (event) => {
      const amount = event.detail?.amount;
      if (!amount) {
        return;
      }

      setFormData((prev) => ({
        ...prev,
        amount,
      }));
    };

    window.addEventListener("spendxp-calculator-apply", handleCalculatorApply);

    return () => {
      window.removeEventListener(
        "spendxp-calculator-apply",
        handleCalculatorApply
      );
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to add a transaction.");
      setLoading(false);
      return;
    }


    try {
      const transactionData = {
        userId: user.uid,
        date: formData.date,
        category: formData.category,
        description: formData.description,
        amount: convertToBaseCurrency(parseAmountInput(formData.amount)),
        type: formData.type,
        currency: "NGN",
        displayCurrency: currencyCode,
        displayAmount: parseAmountInput(formData.amount),
        timestamp: new Date().toISOString(), // Add timestamp for time sorting
      };

      if (!Number.isFinite(transactionData.amount) || transactionData.amount <= 0) throw new Error("Enter an amount greater than zero.");
      if (accountId) await createAccountTransaction(user.uid, accountId, transactionData, convertFromBaseCurrency);
      else await addDoc(collection(db, "transactions"), transactionData);
      setSuccess("Transaction added successfully!");
      toast.success("Transaction added", { description: "Your transaction was saved successfully." });
      setFormData({
        date: new Date().toISOString().split("T")[0],
        category: "",
        description: "",
        amount: "",
        type: formData.type,
        currency: currencyCode,
        receipt: null,
      });
      navigate("/dashboard");
    } catch (err) {
      setError("Failed to save transaction: " + err.message);
      console.error("Firestore error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    setError("");
    setSuccess("");
    setCategoryLoading(true);

    try {
      const savedCategory = await addCategory(formData.type, newCategoryName);
      if (!savedCategory) {
        setError("Enter a category name before saving.");
        return;
      }

      setFormData((prev) => ({ ...prev, category: savedCategory }));
      setNewCategoryName("");
      setShowNewCategoryInput(false);
      setSuccess(`Category "${savedCategory}" added.`);
    } catch (err) {
      setError("Failed to add category: " + err.message);
    } finally {
      setCategoryLoading(false);
    }
  };

  const currentCategories = getCategoriesForType(formData.type);
  const inputClass = "h-12 w-full min-w-0 rounded-lg border border-[#D6E3E7] bg-white px-3 text-sm text-[#003F51] outline-none focus-visible:border-[#003F51] focus-visible:ring-2 focus-visible:ring-[#003F51]/20 disabled:opacity-50";

  return (
    <>
      <div inert={loading || categoryLoading ? true : undefined} aria-busy={loading || categoryLoading}>
        <Header />
        <main className="min-h-screen bg-[#F6F9FA] px-4 pb-28 pt-8 sm:pt-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mx-auto max-w-2xl">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#607D8B]">Your money, in motion</p>
              <h1 className="mt-2 text-3xl font-semibold text-[#003F51]">Add a transaction</h1>
              <p className="mt-2 text-sm leading-6 text-gray-600">Keep your spending and income in view, one entry at a time.</p>
            </div>
            <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-[#DCE8EB] bg-white shadow-sm">
              <div className="bg-gradient-to-br from-[#003F51] to-[#084757] p-5 text-white sm:p-7">
                <fieldset>
                  <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#C6D6DC]">Transaction type</legend>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/10 p-1">
                    {[{ value: "expense", label: "Expense", Icon: IoArrowUp }, { value: "income", label: "Income", Icon: IoArrowDown }].map(({ value, label, Icon }) => (
                      <label key={value} className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-[#FFE379] ${formData.type === value ? "bg-white text-[#003F51]" : "text-white/75"}`}>
                        <input type="radio" name="type" value={value} checked={formData.type === value} onChange={handleChange} className="sr-only" />
                        <Icon size={17} />{label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <Field className="mt-7">
                  <FieldLabel htmlFor="amount" className="!text-[#C6D6DC]">Amount</FieldLabel>
                  <div className="flex items-center gap-2 border-b border-white/30 pb-2 focus-within:border-[#FFE379]">
                    <span className="text-2xl font-medium text-[#FFE379] sm:text-3xl">{currencySymbol}</span>
                    <Input id="amount" name="amount" inputMode="decimal" value={formatAmountInput(formData.amount)} onChange={handleChange} placeholder="0.00" required className="!h-auto !border-0 !bg-transparent !px-0 !text-3xl font-semibold !text-white placeholder:text-white/35 focus-visible:!ring-0 sm:!text-4xl" />
                  </div>
                  <FieldDescription className="!text-[#C6D6DC]">Enter the amount in your selected currency ({currencyCode}).</FieldDescription>
                </Field>
              </div>
              <div className="p-5 sm:p-7">
                <div className="mb-6"><h2 className="text-lg font-semibold text-[#003F51]">The details</h2><p className="mt-1 text-sm text-[#607D8B]">A little context makes your insights more useful.</p></div>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="accountId">Account or instrument <span className="font-normal text-[#78909C]">· Optional</span></FieldLabel>
                    <select id="accountId" value={accountId} onChange={(e) => setAccountId(e.target.value)} disabled={accountsLoading || Boolean(accountsError)} className={inputClass} aria-describedby="account-help">
                      <option value="">{accountsLoading ? "Loading accounts..." : "No linked account"}</option>
                      {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} ({account.currency})</option>)}
                    </select>
                    <FieldDescription id="account-help">{accountsError ? <span role="alert">{accountsError} You can still save without linking an account.</span> : !accountsLoading && accounts.length === 0 ? <>Optionally add an asset in <Link to="/wealth" className="font-medium text-[#003F51] underline">Wealth</Link> to track its balance.</> : "Choose an account to update its balance, or leave it unlinked."}</FieldDescription>
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field><FieldLabel htmlFor="category">Category</FieldLabel>
                      <select id="category" name="category" value={formData.category} onChange={handleChange} required className={inputClass}>
                        <option value="" disabled>Select a category</option>
                        {currentCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                      {!showNewCategoryInput ? (
                        <button type="button" onClick={() => setShowNewCategoryInput(true)} className="self-start text-sm font-medium text-[#003F51] hover:text-[#002F3D]">+ Add new {formData.type} category</button>
                      ) : (
                        <div className="space-y-2 rounded-md border border-gray-200 p-3">
                          <Input id="new-category" aria-label={`New ${formData.type} category`} value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder={`Enter new ${formData.type} category`} />
                          <div className="flex gap-2">
                            <button type="button" onClick={handleAddCategory} disabled={categoryLoading} className="flex-1 rounded-md bg-[#003F51] py-2 text-sm font-medium text-white disabled:opacity-50">{categoryLoading ? "Saving..." : "Save Category"}</button>
                            <button type="button" onClick={() => { setShowNewCategoryInput(false); setNewCategoryName(""); }} className="flex-1 rounded-md bg-[#FFE379] py-2 text-sm font-medium text-[#003F51]">Cancel</button>
                          </div>
                        </div>
                      )}
                    </Field>
                    <Field><FieldLabel htmlFor="date">Date</FieldLabel><Input type="date" id="date" name="date" value={formData.date} onChange={handleChange} max={new Date().toISOString().split("T")[0]} required /></Field>
                  </div>
                  <Field><FieldLabel htmlFor="description">Description <span className="font-normal text-[#78909C]">· Optional</span></FieldLabel><Input id="description" name="description" value={formData.description} onChange={handleChange} placeholder={formData.type === "expense" ? "e.g. Groceries at the supermarket" : "e.g. Monthly salary"} /><FieldDescription>Add a note to help you remember what this was for.</FieldDescription></Field>
                  {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                  {success && <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{success}</p>}
                  <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003F51] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-50"><IoCheckmark size={18} />{loading ? "Saving..." : `Save ${formData.type === "expense" ? "expense" : "income"}`}</button>
                </FieldGroup>
              </div>
            </form>
          </motion.div>
        </main>
      </div>
      {(loading || categoryLoading) && <BusyOverlay label="Saving..." />}
    </>
  );
};

export default CreateExpense;
