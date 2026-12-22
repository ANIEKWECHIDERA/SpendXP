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
  const formTitle =
    formData.type === "expense" ? "Create Expense" : "Add Income";

  return (
    <>
      <div inert={loading || categoryLoading ? true : undefined} aria-busy={loading || categoryLoading}>
      <Header />
      <div className="bg-gray-50 flex items-center justify-center my-10 p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-white rounded-lg shadow-md p-6"
        >
          <h1
            className={`text-2xl font-semibold mb-6 text-center ${
              formData.type === "expense" ? "text-[#003F51]" : "text-[#003F51]"
            }`}
          >
            {formTitle}
          </h1>

          <div className="flex gap-6 mb-6 justify-center">
            <label className="flex items-center text-sm font-medium text-[#003F51]">
              <input
                type="radio"
                name="type"
                value="expense"
                checked={formData.type === "expense"}
                onChange={handleChange}
                className="mr-2 accent-[#003F51]"
              />
              Expense
            </label>
            <label className="flex items-center text-sm font-medium text-[#003F51]">
              <input
                type="radio"
                name="type"
                value="income"
                checked={formData.type === "income"}
                onChange={handleChange}
                className="mr-2 accent-[#003F51]"
              />
              Income
            </label>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="accountId" className="block text-sm font-medium text-[#003F51]">Account or instrument (optional)</label>
              <select id="accountId" value={accountId} onChange={(e) => setAccountId(e.target.value)} disabled={accountsLoading || Boolean(accountsError)} className="mt-1 w-full rounded-md border border-gray-300 p-2">
                <option value="">{accountsLoading ? "Loading accounts..." : "No linked account"}</option>
                {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} ({account.currency})</option>)}
              </select>
              {accountsError ? <p role="alert" className="mt-2 text-sm text-red-600">{accountsError} You can still save without linking an account.</p> : !accountsLoading && accounts.length === 0 ? <p className="mt-2 text-sm text-gray-600">Optionally add an asset in <Link to="/wealth" className="text-[#003F51] underline">Wealth</Link> to track its balance.</p> : <p className="mt-2 text-xs text-gray-500">Choose an account to update its balance, or leave it unlinked.</p>}
            </div>
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-[#003F51]"
              >
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                max={new Date().toISOString().split("T")[0]}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-[#003F51]"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                required
              >
                <option value="" disabled>
                  Select a category
                </option>
                {currentCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="mt-2">
                {!showNewCategoryInput ? (
                  <button
                    type="button"
                    onClick={() => setShowNewCategoryInput(true)}
                    className="text-sm font-medium text-[#003F51] hover:text-[#002F3D]"
                  >
                    + Add new {formData.type} category
                  </button>
                ) : (
                  <div className="space-y-2 rounded-md border border-gray-200 p-3">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder={`Enter new ${formData.type} category`}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        disabled={categoryLoading}
                        className="flex-1 py-2 bg-[#003F51] text-white rounded-md text-sm font-medium hover:bg-[#002F3D] disabled:opacity-50"
                      >
                        {categoryLoading ? "Saving..." : "Save Category"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewCategoryInput(false);
                          setNewCategoryName("");
                        }}
                        className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md text-sm font-medium hover:bg-[#FFD94C]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-[#003F51]"
              >
                Description
              </label>
              <input
                type="text"
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder={
                  formData.type === "expense"
                    ? "e.g., Groceries at Supermarket"
                    : "e.g., Monthly Salary"
                }
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label
                  htmlFor="amount"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Amount
                  <span className="ml-1 text-xs text-gray-500">
                    ({currencySymbol})
                  </span>
                </label>
                <input
                type="text"
                inputMode="decimal"
                  id="amount"
                  name="amount"
                value={formatAmountInput(formData.amount)}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  required
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-500 text-sm">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 mt-4 rounded-md text-white font-medium transition-colors duration-150 ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : formData.type === "expense"
                  ? "bg-[#003F51] hover:bg-[#002F3D]"
                  : "bg-[#003F51] hover:bg-[#002F3D] text-[#003F51]"
              }`}
            >
              {loading
                ? "Saving..."
                : `Save ${formData.type === "expense" ? "Expense" : "Income"}`}
            </button>
          </form>
        </motion.div>
      </div>
      </div>
      {(loading || categoryLoading) && <BusyOverlay label="Saving..." />}
    </>
  );
};

export default CreateExpense;
