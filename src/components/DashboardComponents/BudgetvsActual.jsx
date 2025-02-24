// BudgetVsActual.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
// import { db, auth } from "../firebase-config"; // Adjust path
// import { doc, setDoc } from "firebase/firestore";
import { IoMdAdd } from "react-icons/io";

const BudgetVsActual = ({ budgetVsActual, setBudgetVsActual }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newBudget, setNewBudget] = useState("");

  // Animation variants for modal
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

  const handleAddBudget = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !newCategory || !newBudget) return;

    const updatedBudgets = [
      ...budgetVsActual,
      { category: newCategory, budget: parseFloat(newBudget), actual: 0 }, // Actual starts at 0
    ];

    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setNewCategory("");
      setNewBudget("");
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to add budget:", err);
    }
  };

  return (
    <section className="bg-white p-4 rounded-lg shadow-md mb-6 relative">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-[#003F51]">
          Budget vs. Actual
        </h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="text-[#003F51] hover:text-[#FFE379] transition-colors duration-200"
          aria-label="Add budget"
        >
          <IoMdAdd size={24} />
        </button>
      </div>

      {budgetVsActual.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 text-base mb-4">
            No budgets set yet. Add a budget to start tracking your spending!
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-2 text-sm font-semibold text-[#084757] bg-[#FFE379] rounded-full hover:bg-[#FFD94C] transition-colors duration-200 shadow-md"
          >
            Add Your First Budget
            <IoMdAdd size={20} />
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#003F51] text-white">
                <th className="p-2 text-left rounded-tl-lg">Category</th>
                <th className="p-2 text-right">Budget</th>
                <th className="p-2 text-right rounded-tr-lg">Actual</th>
              </tr>
            </thead>
            <tbody>
              {budgetVsActual.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-200 last:border-b-0 hover:bg-gray-100"
                >
                  <td className="p-2">{item.category}</td>
                  <td className="p-2 text-right">
                    ${item.budget.toLocaleString()}
                  </td>
                  <td
                    className={`p-2 text-right ${
                      item.actual > item.budget
                        ? "text-red-500"
                        : "text-green-500"
                    }`}
                  >
                    ${item.actual.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Budget Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-lg font-semibold text-[#003F51] mb-4">
                Add Budget
              </h2>
              <form onSubmit={handleAddBudget} className="space-y-4">
                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Category
                  </label>
                  <input
                    type="text"
                    id="category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="budget"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Budget Amount
                  </label>
                  <input
                    type="number"
                    id="budget"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-md font-medium hover:bg-gray-300 transition-colors duration-150"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#084757] transition-colors duration-150"
                  >
                    Add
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

export default BudgetVsActual;
