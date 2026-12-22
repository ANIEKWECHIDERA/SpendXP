import React from "react";
import { auth, db } from "../../firebase-config";
import { doc, setDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import { useSettings } from "../../Context/CurrencyContext";
import { formatAmountInput, parseAmountInput } from "../../utils/amountInputUtils";

const BudgetSettingsSection = ({
  budgetSettings,
  setBudgetSettings,
  loading,
  setLoading,
  error,
  setError,
  success,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const { currencySymbol, convertFromBaseCurrency, convertToBaseCurrency } =
    useSettings();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBudgetSettings((prev) => ({
      ...prev,
      [name]:
        value === "" ? "" : convertToBaseCurrency(parseAmountInput(value) || 0),
    }));
  };

  const handleSettingsSave = async (e) => {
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
      const updatedSettings = {
        monthlySavingsGoal:
          budgetSettings.monthlySavingsGoal === ""
            ? 0
            : parseFloat(budgetSettings.monthlySavingsGoal) || 0,
        monthlyExpenseLimit:
          budgetSettings.monthlyExpenseLimit === ""
            ? 0
            : parseFloat(budgetSettings.monthlyExpenseLimit) || 0,
      };
      await setDoc(doc(db, "userSettings", user.uid), updatedSettings, {
        merge: true,
      });
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Budget settings saved successfully!",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save budget settings: " + err.message,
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
        Budget Settings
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
          <form onSubmit={handleSettingsSave} className="space-y-6">
            <div>
              <label
                htmlFor="monthlySavingsGoal"
                className="block text-sm font-medium text-[#003F51]"
              >
                Monthly Savings Goal
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="monthlySavingsGoal"
                name="monthlySavingsGoal"
                value={
                  budgetSettings.monthlySavingsGoal === ""
                    ? ""
                    : formatAmountInput(
                        convertFromBaseCurrency(
                          budgetSettings.monthlySavingsGoal
                        ).toFixed(2)
                      )
                }
                onChange={handleChange}
                step="0.01"
                min="0"
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <div>
              <label
                htmlFor="monthlyExpenseLimit"
                className="block text-sm font-medium text-[#003F51]"
              >
                Monthly Expense Limit
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="monthlyExpenseLimit"
                name="monthlyExpenseLimit"
                value={
                  budgetSettings.monthlyExpenseLimit === ""
                    ? ""
                    : formatAmountInput(
                        convertFromBaseCurrency(
                          budgetSettings.monthlyExpenseLimit
                        ).toFixed(2)
                      )
                }
                onChange={handleChange}
                step="0.01"
                min="0"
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
              {loading ? "Saving..." : "Save Budget"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default BudgetSettingsSection;
