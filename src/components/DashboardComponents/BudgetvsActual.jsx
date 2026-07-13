import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "../../firebase-config";
import { doc, setDoc } from "firebase/firestore";
import { IoMdAdd, IoMdCreate, IoMdTrash, IoMdMore } from "react-icons/io";
import { useSettings } from "../../Context/CurrencyContext";

const BudgetVsActual = ({
  budgetVsActual,
  setBudgetVsActual,
  loading,
}) => {
  const { currencySymbol, formatDisplayAmount, convertToBaseCurrency, convertFromBaseCurrency } =
    useSettings();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null); // Track which budget is being acted on
  const presetCategories = [
    "Food",
    "Rent",
    "Transport",
    "Entertainment",
    "Utilities",
    "Other",
  ];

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
      {
        category: newCategory,
        budget: convertToBaseCurrency(parseFloat(newBudget)),
        actual: 0,
      },
    ];

    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setNewCategory("");
      setNewBudget("");
      setIsAddModalOpen(false);
    } catch (err) {
      console.error("Failed to add budget:", err);
    }
  };

  const handleEditBudget = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || editIndex === null || !newCategory || !newBudget) return;

    const updatedBudgets = [...budgetVsActual];
    updatedBudgets[editIndex] = {
      ...updatedBudgets[editIndex],
      category: newCategory,
      budget: convertToBaseCurrency(parseFloat(newBudget)),
    };

    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setNewCategory("");
      setNewBudget("");
      setIsEditModalOpen(false);
      setEditIndex(null);
    } catch (err) {
      console.error("Failed to edit budget:", err);
    }
  };

  const handleDeleteBudget = async (index) => {
    const user = auth.currentUser;
    if (!user) return;

    const updatedBudgets = budgetVsActual.filter((_, i) => i !== index);
    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setIsActionModalOpen(false);
    } catch (err) {
      console.error("Failed to delete budget:", err);
    }
  };

  const openActionModal = (index) => {
    setSelectedIndex(index);
    setIsActionModalOpen(true);
  };

  const openEditModal = () => {
    setEditIndex(selectedIndex);
    setNewCategory(budgetVsActual[selectedIndex].category);
    setNewBudget(
      convertFromBaseCurrency(budgetVsActual[selectedIndex].budget).toFixed(2)
    );
    setIsActionModalOpen(false);
    setIsEditModalOpen(true);
  };

  return (
    <section className="bg-white p-3 sm:p-4 rounded-lg shadow-md mb-6 relative">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-[#003F51]">
          Budget vs. Actual
        </h2>
        <button
          onClick={() => setIsAddModalOpen(true)}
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
            onClick={() => setIsAddModalOpen(true)}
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
                  <td className="p-2 whitespace-nowrap">{item.category}</td>
                  <td className="p-2 text-right whitespace-nowrap">
                    {formatDisplayAmount(item.budget)}
                  </td>
                  <td className="p-2 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <span
                        className={`${
                          item.actual > item.budget
                            ? "text-red-500"
                            : "text-green-500"
                        }`}
                      >
                        {formatDisplayAmount(item.actual)}
                      </span>
                      <button
                        onClick={() => openActionModal(index)}
                        className="text-[#003F51] hover:text-[#FFE379] transition-colors duration-200"
                        aria-label="More options"
                      >
                        <IoMdMore size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Budget Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsAddModalOpen(false)}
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
                  <select
                    id="category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  >
                    <option value="">Select a category</option>
                    {presetCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="budget"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Budget Amount ({currencySymbol})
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
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150"
                    onClick={() => setIsAddModalOpen(false)}
                  >
                    Add
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Action Choice Modal */}
      <AnimatePresence>
        {isActionModalOpen && selectedIndex !== null && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsActionModalOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-lg font-semibold text-[#003F51] mb-4">
                Budget Options
              </h2>
              <div className="space-y-4">
                <button
                  onClick={openEditModal}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-200"
                >
                  <IoMdCreate size={20} />
                  Edit Budget
                </button>
                <button
                  onClick={() => {
                    handleDeleteBudget(selectedIndex);
                    setIsActionModalOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 text-[#002F3D] rounded-md font-medium hover:bg-amber-100 transition-colors duration-200"
                >
                  <IoMdTrash size={20} />
                  Delete Budget
                </button>
                <button
                  onClick={() => setIsActionModalOpen(false)}
                  className="w-full py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Budget Modal */}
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
                Edit Budget
              </h2>
              <form onSubmit={handleEditBudget} className="space-y-4">
                <div>
                  <label
                    htmlFor="editCategory"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Category
                  </label>
                  <select
                    id="editCategory"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  >
                    <option value="">Select a category</option>
                    {presetCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="editBudget"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Budget Amount ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    id="editBudget"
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
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-200"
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

export default BudgetVsActual;
