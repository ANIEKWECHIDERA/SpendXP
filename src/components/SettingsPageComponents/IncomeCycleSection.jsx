import { useState, useEffect } from "react";
import { auth, db } from "../../firebase-config";
import { collection, doc, setDoc, onSnapshot } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { IoMdCreate } from "react-icons/io";
import Swal from "sweetalert2";
import { useSettings } from "../../Context/CurrencyContext";
import { formatAmountInput, parseAmountInput } from "../../utils/amountInputUtils";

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
  const { currencySymbol, convertFromBaseCurrency, convertToBaseCurrency } =
    useSettings();
  const [incomeCycles, setIncomeCycles] = useState({
    salary: { amount: "", frequency: "monthly", day: "" },
    recurring: [],
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editType, setEditType] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editFrequency, setEditFrequency] = useState("monthly");
  const [editDay, setEditDay] = useState("");
  const [editName, setEditName] = useState("");
  const [editAccountId, setEditAccountId] = useState("");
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

  const handleEditIncome = async (e) => {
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
      const updatedIncomeCycles = { ...incomeCycles };
      if (editType === "salary") {
        updatedIncomeCycles.salary = {
          amount: editAmount,
          accountId: editAccountId,
          frequency: editFrequency,
          day:
            editDay === ""
              ? null
              : parseInt(editDay, 10) || (editFrequency === "monthly" ? 1 : 0),
        };
      } else if (editType === "recurring" && editIndex !== null) {
        updatedIncomeCycles.recurring[editIndex] = {
          name: editName,
          amount: editAmount,
          accountId: editAccountId,
          frequency: editFrequency,
          day:
            editDay === ""
              ? null
              : parseInt(editDay, 10) || (editFrequency === "monthly" ? 1 : 0),
        };
      }

      await setDoc(
        doc(db, "userSettings", user.uid),
        {
          incomeCycles: {
            salary: {
              amount:
                updatedIncomeCycles.salary.amount === ""
                  ? 0
                  : convertToBaseCurrency(
                      parseAmountInput(updatedIncomeCycles.salary.amount)
                    ) || 0,
              frequency: updatedIncomeCycles.salary.frequency || "monthly",
              accountId: updatedIncomeCycles.salary.accountId || "",
              day:
                updatedIncomeCycles.salary.day === "" ||
                updatedIncomeCycles.salary.day === null
                  ? null
                  : parseInt(updatedIncomeCycles.salary.day, 10) ||
                    (updatedIncomeCycles.salary.frequency === "monthly"
                      ? 1
                      : 0),
            },
            recurring: updatedIncomeCycles.recurring.map((income, index) =>
              normalizeCycleForSave(
                income,
                convertToBaseCurrency,
                `Recurring Income ${index + 1}`
              )
            ),
          },
        },
        { merge: true }
      );
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Income updated successfully!",
        confirmButtonColor: "#003F51",
      });
      setIsEditModalOpen(false);
      setEditType("");
      setEditIndex(null);
      setEditAmount("");
      setEditFrequency("monthly");
      setEditDay("");
      setEditName("");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update income: " + err.message,
        confirmButtonColor: "#003F51",
      });
    } finally {
      setLoading(false);
    }
  };

  const modalVariants = {
    hidden: { opacity: 0, y: "100%" },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      y: "100%",
      transition: { duration: 0.2, ease: "easeIn" },
    },
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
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
                <button
                  type="button"
                  onClick={() => {
                    setEditType("salary");
                    setEditAmount(incomeCycles.salary.amount);
                    setEditFrequency(incomeCycles.salary.frequency);
                    setEditDay(incomeCycles.salary.day ?? "");
                    setEditAccountId(incomeCycles.salary.accountId || "");
                    setIsEditModalOpen(true);
                  }}
                  className="text-[#003F51] hover:text-[#FFE379]"
                >
                  <IoMdCreate size={20} />
                </button>
              </h3>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-[#003F51]">Deposit account (optional)
                  <select name="accountId" value={incomeCycles.salary.accountId || ""} onChange={(e) => handleChange(e, "salary")} disabled={accountLoadError} className="mt-1 w-full rounded-md border border-gray-300 p-2">{accountOptions(incomeCycles.salary.accountId)}</select>
                </label>
                {accountLoadError && <p role="alert" className="text-sm text-red-600">Unable to load Wealth accounts; existing account selections are preserved.</p>}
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
                    <button
                      type="button"
                      onClick={() => {
                        setEditType("recurring");
                        setEditIndex(index);
                        setEditName(income.name);
                        setEditAmount(income.amount);
                        setEditFrequency(income.frequency);
                        setEditDay(income.day ?? "");
                        setEditAccountId(income.accountId || "");
                        setIsEditModalOpen(true);
                      }}
                      className="text-[#003F51] hover:text-[#FFE379]"
                    >
                      <IoMdCreate size={20} />
                    </button>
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

      <AnimatePresence>
        {isEditModalOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsEditModalOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-lg font-semibold text-[#003F51] mb-4">
                Edit {editType === "salary" ? "Salary" : "Recurring Income"}
              </h2>
              <form onSubmit={handleEditIncome} className="space-y-4">
                <label className="block text-sm font-medium text-[#003F51]">Deposit account (optional)
                  <select value={editAccountId} onChange={(e) => setEditAccountId(e.target.value)} disabled={accountLoadError} className="mt-1 w-full rounded-md border border-gray-300 p-2">{accountOptions(editAccountId)}</select>
                </label>
                {editType === "recurring" && (
                  <div>
                    <label
                      htmlFor="editName"
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      id="editName"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                      required
                    />
                  </div>
                )}
                <div>
                  <label
                    htmlFor="editAmount"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Amount ({currencySymbol})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="editAmount"
                    value={formatAmountInput(editAmount)}
                    onChange={(e) => setEditAmount(formatAmountInput(e.target.value))}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="editFrequency"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Frequency
                  </label>
                  <select
                    id="editFrequency"
                    value={editFrequency}
                    onChange={(e) => setEditFrequency(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="editDay"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    {editFrequency === "monthly"
                      ? "Payment Day of Month (1-31, optional)"
                      : "Payment Day of Week (0-6, 0=Sunday, optional)"}
                  </label>
                  <input
                    type="number"
                    id="editDay"
                    value={editDay}
                    onChange={(e) => setEditDay(e.target.value)}
                    min={editFrequency === "monthly" ? 1 : 0}
                    max={editFrequency === "monthly" ? 31 : 6}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};

export default IncomeCycleSection;
