import { useEffect, useState } from "react";
import { auth, db } from "../../firebase-config";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import { useSettings } from "../../Context/CurrencyContext";
import { formatAmountInput, parseAmountInput } from "../../utils/amountInputUtils";

const IncomeAdjustmentSection = ({
  loading,
  setLoading,
  setError,
  expanded,
  toggleSection,
}) => {
  const { convertFromBaseCurrency, convertToBaseCurrency, formatDisplayAmount } =
    useSettings();
  const [currentIncomeTotal, setCurrentIncomeTotal] = useState(0);
  const [targetIncomeTotal, setTargetIncomeTotal] = useState("");

  useEffect(() => {
    const loadIncomeTotal = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const incomeQuery = query(
          collection(db, "transactions"),
          where("userId", "==", user.uid),
          where("type", "==", "income")
        );
        const snapshot = await getDocs(incomeQuery);
        const totalIncome = snapshot.docs.reduce((sum, docSnapshot) => {
          return sum + (docSnapshot.data().amount || 0);
        }, 0);

        setCurrentIncomeTotal(totalIncome);
        setTargetIncomeTotal(convertFromBaseCurrency(totalIncome).toFixed(2));
      } catch (err) {
        setError("Failed to load income total: " + err.message);
      }
    };

    if (expanded) {
      loadIncomeTotal();
    }
  }, [convertFromBaseCurrency, expanded, setError]);

  const handleSave = async (e) => {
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

    const parsedTarget = convertToBaseCurrency(parseAmountInput(targetIncomeTotal));
    const delta = parsedTarget - currentIncomeTotal;

    if (Number.isNaN(parsedTarget)) {
      setLoading(false);
      Swal.fire({
        icon: "warning",
        title: "Invalid amount",
        text: "Enter a valid income total first.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    if (delta === 0) {
      setLoading(false);
      Swal.fire({
        icon: "info",
        title: "No change needed",
        text: "The target total already matches your current total income.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    try {
      await addDoc(collection(db, "transactions"), {
        userId: user.uid,
        type: "income",
        amount: delta,
        category: "Manual Adjustment",
        date: new Date().toISOString().split("T")[0],
        description: "Edited total income from settings",
        timestamp: new Date().toISOString(),
      });

      const nextTotal = parsedTarget;
      setCurrentIncomeTotal(nextTotal);
      setTargetIncomeTotal(convertFromBaseCurrency(nextTotal).toFixed(2));

      Swal.fire({
        icon: "success",
        title: "Income updated",
        text: `Total income was adjusted to ${formatDisplayAmount(nextTotal)}.`,
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update total income: " + err.message,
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
        Income Adjustment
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
          <form onSubmit={handleSave} className="space-y-5">
            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
              This uses the same adjustment-transaction pattern as the old
              dashboard control, but it now lives in Settings instead of the
              summary card.
            </div>
            <div>
              <p className="text-sm font-medium text-[#003F51]">
                Current Total Income
              </p>
              <p className="mt-1 text-lg font-semibold text-[#003F51]">
                {formatDisplayAmount(currentIncomeTotal)}
              </p>
            </div>
            <div>
              <label
                htmlFor="targetIncomeTotal"
                className="block text-sm font-medium text-[#003F51]"
              >
                Target Total Income
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="targetIncomeTotal"
                value={formatAmountInput(targetIncomeTotal)}
                onChange={(e) =>
                  setTargetIncomeTotal(formatAmountInput(e.target.value))
                }
                step="0.01"
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Income Adjustment"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default IncomeAdjustmentSection;
