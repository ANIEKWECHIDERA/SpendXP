/* eslint-disable react/prop-types */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "../../firebase-config";
import { doc, setDoc } from "firebase/firestore";
import { IoMdAdd, IoMdCreate, IoMdTrash, IoMdMore } from "react-icons/io";
import { useSettings } from "../../Context/CurrencyContext";
import GuidedEmptyState from "../GuidedEmptyState";
import feedback from "../../utils/feedback";
import { formatAmountInput, parseAmountInput } from "../../utils/amountInputUtils";

const BudgetVsActual = ({
  budgetVsActual,
  setBudgetVsActual,
  actualSpendByCategory = {},
  hasAnyTransactions = false,
  loading = false,
  onBusyChange = () => {},
}) => {
  const {
    currencySymbol,
    formatDisplayAmount,
    convertToBaseCurrency,
    convertFromBaseCurrency,
    getCategoriesForType,
    addCategory,
  } = useSettings();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [newBudget, setNewBudget] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null); // Track which budget is being acted on
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [showCustomCategoryInput, setShowCustomCategoryInput] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const expenseCategories = getCategoriesForType("expense");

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
        budget: convertToBaseCurrency(parseAmountInput(newBudget)),
        actual: actualSpendByCategory[newCategory] || 0,
      },
    ];

    onBusyChange(true);
    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setNewCategory("");
      setNewBudget("");
      resetCategoryComposer();
      setIsAddModalOpen(false);
      feedback.fire({ icon: "success", title: "Budget added" });
    } catch (err) {
      console.error("Failed to add budget:", err);
      feedback.fire({ icon: "error", title: "Could not add budget", text: err.message });
    } finally {
      onBusyChange(false);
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
      budget: convertToBaseCurrency(parseAmountInput(newBudget)),
      actual: actualSpendByCategory[newCategory] || 0,
    };

    onBusyChange(true);
    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setNewCategory("");
      setNewBudget("");
      resetCategoryComposer();
      setIsEditModalOpen(false);
      setEditIndex(null);
      feedback.fire({ icon: "success", title: "Budget updated" });
    } catch (err) {
      console.error("Failed to edit budget:", err);
      feedback.fire({ icon: "error", title: "Could not update budget", text: err.message });
    } finally {
      onBusyChange(false);
    }
  };

  const handleDeleteBudget = async (index) => {
    const user = auth.currentUser;
    if (!user) return;

    const updatedBudgets = budgetVsActual.filter((_, i) => i !== index);
    onBusyChange(true);
    try {
      await setDoc(doc(db, "budgets", user.uid), { budgets: updatedBudgets });
      setBudgetVsActual(updatedBudgets);
      setIsActionModalOpen(false);
      feedback.fire({ icon: "success", title: "Budget removed" });
    } catch (err) {
      console.error("Failed to delete budget:", err);
      feedback.fire({ icon: "error", title: "Could not remove budget", text: err.message });
    } finally {
      onBusyChange(false);
    }
  };

  const openActionModal = (index) => {
    setSelectedIndex(index);
    setIsActionModalOpen(true);
  };

  const openEditModal = () => {
    resetCategoryComposer();
    setEditIndex(selectedIndex);
    setNewCategory(budgetVsActual[selectedIndex].category);
    setNewBudget(
      convertFromBaseCurrency(budgetVsActual[selectedIndex].budget).toFixed(2)
    );
    setIsActionModalOpen(false);
    setIsEditModalOpen(true);
  };

  const resetCategoryComposer = () => {
    setCustomCategoryName("");
    setShowCustomCategoryInput(false);
  };

  const handleAddCustomCategory = async () => {
    setCategoryLoading(true);
    onBusyChange(true);

    try {
      const savedCategory = await addCategory("expense", customCategoryName);
      if (!savedCategory) {
        return;
      }

      setNewCategory(savedCategory);
      resetCategoryComposer();
    } catch (err) {
      console.error("Failed to add category:", err);
    } finally {
      setCategoryLoading(false);
      onBusyChange(false);
    }
  };

  return (
    <section className="bg-white p-3 sm:p-4 rounded-lg shadow-md mb-6 relative">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-[#003F51]">
          Budget vs. Actual
        </h2>
        <button
          onClick={() => {
            resetCategoryComposer();
            setNewCategory("");
            setNewBudget("");
            setIsAddModalOpen(true);
          }}
          className="text-[#003F51] hover:text-[#FFE379] transition-colors duration-200"
          aria-label="Add budget"
        >
          <IoMdAdd size={24} />
        </button>
      </div>
      {loading ? (
        <div role="status" className="mt-2 flex justify-center py-8">
          <svg
            aria-hidden="true"
            className="inline h-8 w-8 animate-spin fill-yellow-400 text-gray-200"
            viewBox="0 0 100 101"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
              fill="currentColor"
            />
            <path
              d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
              fill="currentFill"
            />
          </svg>
          <span className="sr-only">Loading budgets</span>
        </div>
      ) : budgetVsActual.length === 0 ? (
        <GuidedEmptyState
          eyebrow={hasAnyTransactions ? "Budget Control" : "Plan Ahead"}
          title="No budgets set yet"
          description={
            hasAnyTransactions
              ? "Add a category budget to compare your actual spending against a target and catch overruns earlier."
              : "Budgets work best once you decide how much you want categories like food, transport, or rent to consume each month."
          }
          tips={
            hasAnyTransactions
              ? ["Set one category budget first", "Start with your biggest expense bucket"]
              : ["Add transactions first for context", "Then cap your key categories"]
          }
          actions={[
            {
              label: hasAnyTransactions ? "Add First Budget" : "Create Budget Plan",
              onClick: () => {
                resetCategoryComposer();
                setNewCategory("");
                setNewBudget("");
                setIsAddModalOpen(true);
              },
              variant: "primary",
            },
            {
              label: "Open Settings",
              to: "/settings",
              variant: "secondary",
            },
          ]}
        />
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
              onClick={() => {
                resetCategoryComposer();
                setIsAddModalOpen(false);
              }}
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
                    {expenseCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2">
                    {!showCustomCategoryInput ? (
                      <button
                        type="button"
                        onClick={() => setShowCustomCategoryInput(true)}
                        className="text-sm font-medium text-[#003F51] hover:text-[#002F3D]"
                      >
                        + Add new category
                      </button>
                    ) : (
                      <div className="space-y-2 rounded-md border border-gray-200 p-3">
                        <input
                          type="text"
                          value={customCategoryName}
                          onChange={(e) => setCustomCategoryName(e.target.value)}
                          placeholder="Enter new budget category"
                          className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleAddCustomCategory}
                            disabled={categoryLoading}
                            className="flex-1 py-2 bg-[#003F51] text-white rounded-md text-sm font-medium hover:bg-[#002F3D] disabled:opacity-50"
                          >
                            {categoryLoading ? "Saving..." : "Save Category"}
                          </button>
                          <button
                            type="button"
                            onClick={resetCategoryComposer}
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
                    htmlFor="budget"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Budget Amount ({currencySymbol})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="budget"
                    value={formatAmountInput(newBudget)}
                    onChange={(e) => setNewBudget(formatAmountInput(e.target.value))}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetCategoryComposer();
                      setIsAddModalOpen(false);
                    }}
                    className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150"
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
              onClick={() => {
                resetCategoryComposer();
                setIsEditModalOpen(false);
              }}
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
                    {expenseCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <div className="mt-2">
                    {!showCustomCategoryInput ? (
                      <button
                        type="button"
                        onClick={() => setShowCustomCategoryInput(true)}
                        className="text-sm font-medium text-[#003F51] hover:text-[#002F3D]"
                      >
                        + Add new category
                      </button>
                    ) : (
                      <div className="space-y-2 rounded-md border border-gray-200 p-3">
                        <input
                          type="text"
                          value={customCategoryName}
                          onChange={(e) => setCustomCategoryName(e.target.value)}
                          placeholder="Enter new budget category"
                          className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleAddCustomCategory}
                            disabled={categoryLoading}
                            className="flex-1 py-2 bg-[#003F51] text-white rounded-md text-sm font-medium hover:bg-[#002F3D] disabled:opacity-50"
                          >
                            {categoryLoading ? "Saving..." : "Save Category"}
                          </button>
                          <button
                            type="button"
                            onClick={resetCategoryComposer}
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
                    htmlFor="editBudget"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Budget Amount ({currencySymbol})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="editBudget"
                    value={formatAmountInput(newBudget)}
                    onChange={(e) => setNewBudget(formatAmountInput(e.target.value))}
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetCategoryComposer();
                      setIsEditModalOpen(false);
                    }}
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
