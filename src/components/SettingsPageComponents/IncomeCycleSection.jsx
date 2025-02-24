// IncomeCycleSection.jsx
import React, { useState, useEffect } from "react";
// import { auth, db } from "../firebase-config";
// import { doc, setDoc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { IoMdAdd } from "react-icons/io";

const IncomeCycleSection = ({
  loading,
  setLoading,
  error,
  setError,
  success,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const [incomeCycles, setIncomeCycles] = useState({
    salary: { amount: 0, dayOfMonth: 1 },
    recurring: [],
  });

  useEffect(() => {
    const fetchIncomeCycles = async () => {
      const user = auth.currentUser;
      if (user) {
        const settingsDoc = await getDoc(doc(db, "userSettings", user.uid));
        if (settingsDoc.exists() && settingsDoc.data().incomeCycles) {
          setIncomeCycles(settingsDoc.data().incomeCycles);
        }
      }
    };
    fetchIncomeCycles();
  }, []);

  const handleChange = (e, type, index = null) => {
    const { name, value } = e.target;
    if (type === "salary") {
      setIncomeCycles((prev) => ({
        ...prev,
        salary: {
          ...prev.salary,
          [name]:
            name === "amount" ? parseFloat(value) || 0 : parseInt(value) || 1,
        },
      }));
    } else if (type === "recurring" && index !== null) {
      setIncomeCycles((prev) => {
        const updatedRecurring = [...prev.recurring];
        updatedRecurring[index] = {
          ...updatedRecurring[index],
          [name]:
            name === "amount"
              ? parseFloat(value) || 0
              : name === "dayOfMonth"
              ? parseInt(value) || 1
              : value,
        };
        return { ...prev, recurring: updatedRecurring };
      });
    }
  };

  const handleAddRecurring = () => {
    setIncomeCycles((prev) => ({
      ...prev,
      recurring: [...prev.recurring, { name: "", amount: 0, dayOfMonth: 1 }],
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
    setSuccess("");

    const user = auth.currentUser;
    try {
      await setDoc(
        doc(db, "userSettings", user.uid),
        { incomeCycles },
        { merge: true }
      );
      setSuccess("Income cycles saved successfully!");
    } catch (err) {
      setError("Failed to save income cycles: " + err.message);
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
            {/* Salary */}
            <div>
              <h3 className="text-md font-medium text-[#003F51] mb-2">
                Salary
              </h3>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="salaryAmount"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Amount
                  </label>
                  <input
                    type="number"
                    id="salaryAmount"
                    name="amount"
                    value={incomeCycles.salary.amount}
                    onChange={(e) => handleChange(e, "salary")}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="salaryDay"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Payment Day of Month (1-31)
                  </label>
                  <input
                    type="number"
                    id="salaryDay"
                    name="dayOfMonth"
                    value={incomeCycles.salary.dayOfMonth}
                    onChange={(e) => handleChange(e, "salary")}
                    min="1"
                    max="31"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
              </div>
            </div>

            {/* Recurring Income */}
            <div>
              <h3 className="text-md font-medium text-[#003F51] mb-2">
                Recurring Income
              </h3>
              {incomeCycles.recurring.map((income, index) => (
                <div
                  key={index}
                  className="space-y-4 mb-4 border-b border-gray-200 pb-4"
                >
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
                      Amount
                    </label>
                    <input
                      type="number"
                      id={`recurringAmount${index}`}
                      name="amount"
                      value={income.amount}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      step="0.01"
                      min="0"
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`recurringDay${index}`}
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Payment Day of Month (1-31)
                    </label>
                    <input
                      type="number"
                      id={`recurringDay${index}`}
                      name="dayOfMonth"
                      value={income.dayOfMonth}
                      onChange={(e) => handleChange(e, "recurring", index)}
                      min="1"
                      max="31"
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
                className="text-[#003F51] hover:text-[#FFE379] text-sm font-medium flex items-center gap-1"
              >
                <IoMdAdd size={16} /> Add Recurring Income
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
