/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "../../firebase-config";
import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import Swal from "../../utils/feedback";
import { updateAccountTransaction, deleteAccountTransaction } from "../../utils/wealthTransactionService";
import { IoMdMore, IoMdTrash, IoMdCreate } from "react-icons/io";
import {
  IoChevronBackCircle,
  IoChevronForwardCircle,
  IoClose,
  IoOptionsOutline,
} from "react-icons/io5";
import { useSettings } from "../../Context/CurrencyContext";
import {
  formatAmountInput,
  parseAmountInput,
} from "../../utils/amountInputUtils";

const getTimestampValue = (timestamp) => {
  const value = timestamp ? new Date(timestamp).getTime() : 0;
  return Number.isNaN(value) ? 0 : value;
};

// Financial reporting follows the selected transaction date; creation time only breaks same-day ties.
const sortTransactionsByDate = (a, b) => {
  const dateComparison = String(b.date || "").localeCompare(
    String(a.date || ""),
  );

  if (dateComparison !== 0) {
    return dateComparison;
  }

  return getTimestampValue(b.timestamp) - getTimestampValue(a.timestamp);
};

const RecentTransactions = ({
  loading,
  defaultStartDate = "",
  defaultEndDate = "",
  hasAnyTransactions = false,
  excludedTransactionIds = [],
  onToggleTransactionExclusion,
  onIncludeAllTransactions,
  analysisExpenseTotal = 0,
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [allTransactions, setAllTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [editTransaction, setEditTransaction] = useState(null);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [isAdjustmentMode, setIsAdjustmentMode] = useState(false);
  const transactionsPerPage = 10;
  const excludedIds = new Set(excludedTransactionIds);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const q = query(
        collection(db, "transactions"),
        where("userId", "==", user.uid),
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const transactionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          const sortedTransactions = [...transactionsData].sort(
            sortTransactionsByDate,
          );

          setAllTransactions(sortedTransactions);
          setFilteredTransactions(sortedTransactions);
        },
        (err) => console.error("Error fetching transactions:", err),
      );
      return () => unsubscribe();
    }
  }, []);

  useEffect(() => {
    let filtered = allTransactions;
    const effectiveStartDate = startDate || defaultStartDate;
    const effectiveEndDate = endDate || defaultEndDate;

    if (effectiveStartDate) {
      filtered = filtered.filter((t) => t.date >= effectiveStartDate);
    }

    if (effectiveEndDate) {
      filtered = filtered.filter((t) => t.date <= effectiveEndDate);
    }

    filtered.sort(sortTransactionsByDate);

    setFilteredTransactions(filtered);
    setCurrentPage(1);
  }, [allTransactions, defaultEndDate, defaultStartDate, endDate, startDate]);

  const indexOfLastTransaction = currentPage * transactionsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(
    indexOfFirstTransaction,
    indexOfLastTransaction,
  );
  const totalPages = Math.ceil(
    filteredTransactions.length / transactionsPerPage,
  );

  const isInDashboardPeriod = (transaction) => {
    if (defaultStartDate && transaction.date < defaultStartDate) return false;
    if (defaultEndDate && transaction.date > defaultEndDate) return false;
    return true;
  };

  const closeTransactionsModal = () => {
    setIsAdjustmentMode(false);
    setIsModalOpen(false);
  };

  const toggleAdjustmentMode = () => {
    if (isAdjustmentMode) {
      onIncludeAllTransactions();
    }

    setIsAdjustmentMode((currentValue) => !currentValue);
  };

  const handleEditTransaction = async (e) => {
    e.preventDefault();
    if (!editTransaction) return;

    onBusyChange(true);
    try {
      const unchangedAmount = editTransaction.amount === convertFromBaseCurrency(selectedTransaction.amount).toFixed(2);
      await updateAccountTransaction(auth.currentUser.uid, editTransaction.id, {
        category: editTransaction.category,
        amount: unchangedAmount ? selectedTransaction.amount : convertToBaseCurrency(parseAmountInput(editTransaction.amount)),
        date: editTransaction.date,
        description: editTransaction.description,
        displayCurrency: null,
        displayAmount: null,
        // timestamp: new Date().toISOString(),
      }, convertFromBaseCurrency, unchangedAmount);
      setShowNewCategoryInput(false);
      setNewCategoryName("");
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Failed to update transaction:", err);
      Swal.fire({ icon: "error", title: "Could not update transaction", text: err.message, confirmButtonColor: "#003F51" });
    } finally {
      onBusyChange(false);
    }
  };

  const handleDeleteTransaction = async () => {
    if (!selectedTransaction) return;
    onBusyChange(true);
    try {
      await deleteAccountTransaction(auth.currentUser.uid, selectedTransaction.id);
      setIsActionModalOpen(false);
    } catch (err) {
      console.error("Failed to delete transaction:", err);
      Swal.fire({ icon: "error", title: "Could not delete transaction", text: err.message, confirmButtonColor: "#003F51" });
    } finally {
      onBusyChange(false);
    }
  };

  const openActionModal = (transaction) => {
    setSelectedTransaction(transaction);
    setIsActionModalOpen(true);
  };

  const openEditModal = () => {
    setShowNewCategoryInput(false);
    setNewCategoryName("");
    setEditTransaction({
      ...selectedTransaction,
      amount: convertFromBaseCurrency(selectedTransaction.amount).toFixed(2),
    });
    setIsActionModalOpen(false);
    setIsEditModalOpen(true);
  };

  const handleAddEditCategory = async () => {
    if (!editTransaction) return;

    setCategoryLoading(true);
    onBusyChange(true);

    try {
      const savedCategory = await addCategory(
        editTransaction.type,
        newCategoryName,
      );
      if (!savedCategory) {
        return;
      }

      setEditTransaction((prev) => ({
        ...prev,
        category: savedCategory,
      }));
      setNewCategoryName("");
      setShowNewCategoryInput(false);
    } catch (err) {
      console.error("Failed to add category:", err);
    } finally {
      setCategoryLoading(false);
      onBusyChange(false);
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
    <section className="bg-white p-3 sm:p-4 rounded-lg shadow-md">
      <h2 className="text-base sm:text-lg font-semibold text-[#003F51] mb-3">
        Recent Transactions
      </h2>
      <p className="mb-3 text-sm text-gray-500">Your latest activity for the selected period.</p>
      {loading ? (
        <div role="status" className="mt-1 flex justify-center">
          <svg
            aria-hidden="true"
            className="inline w-6 sm:w-8 h-6 sm:h-8 text-gray-200 animate-spin fill-yellow-400"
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
          <span className="sr-only">Loading...</span>
        </div>
      ) : filteredTransactions.slice(0, 4).length === 0 ? (
        <p className="text-gray-500 text-center py-4 text-sm sm:text-base">
          {hasAnyTransactions
            ? "No transactions fall inside the current dashboard period."
            : "No recent transactions yet. Add your first expense or income to start your history."}
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {filteredTransactions.slice(0, 4).map((transaction) => (
              <li
                key={transaction.id} // Use transaction.id for uniqueness
                className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium">{transaction.category}</p>
                  {transaction.description ? (
                    <p className="text-xs text-gray-600">
                      {transaction.description}
                    </p>
                  ) : null}
                  <p className="text-xs text-gray-500">{transaction.date}</p>
                </div>
                <p
                  className={`text-sm font-semibold ${
                    transaction.type === "income"
                      ? "text-green-500"
                      : "text-red-500"
                  }`}
                >
                  {transaction.type === "income" ? "+" : "-"}
                  {formatDisplayAmount(transaction.amount)}
                </p>
              </li>
            ))}
          </ul>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 w-full text-center text-[#003F51] hover:text-[#FFE379] font-medium text-sm"
          >
            View All Transactions
          </button>
        </>
      )}

      {/* All Transactions Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={closeTransactionsModal}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-white p-3 sm:p-4 rounded-t-lg shadow-lg z-50 max-w-2xl mx-auto max-h-[80vh] flex flex-col"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Fixed Header */}
              <div className="flex-shrink-0">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold text-[#003F51]">
                      All Transactions
                    </h2>
                    {isAdjustmentMode ? (
                      <p className="mt-1 text-xs font-medium text-[#607D8B] sm:text-sm">
                        Expense total:{" "}
                        <span className="font-semibold text-[#003F51]">
                          {formatDisplayAmount(analysisExpenseTotal)}
                        </span>
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleAdjustmentMode}
                      className={`p-1 text-[#003F51] transition-colors hover:text-[#607D8B] ${
                        isAdjustmentMode ? "opacity-60" : ""
                      }`}
                      aria-label={
                        isAdjustmentMode
                          ? "Finish adjusting transactions"
                          : "Adjust transactions"
                      }
                    >
                      <IoOptionsOutline size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={closeTransactionsModal}
                      className="p-1 text-[#003F51] transition-colors duration-200 hover:text-[#607D8B]"
                      aria-label="Close modal"
                    >
                      <IoClose size={20} />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mb-3">
                  <div className="flex-1">
                    <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate || defaultStartDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate || defaultEndDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                </div>
                {isAdjustmentMode ? (
                  <div className="mb-3 flex items-center justify-between gap-3 rounded-md bg-[#FFF8D9] px-3 py-2 text-xs text-[#5B4A00]">
                    <span>
                      {excludedTransactionIds.length > 0
                        ? `${excludedTransactionIds.length} transaction${excludedTransactionIds.length === 1 ? " is" : "s are"} removed from the dashboard totals.`
                        : "Use - to remove a transaction from the totals for this period."}
                    </span>
                    {excludedTransactionIds.length > 0 ? (
                      <button
                        type="button"
                        onClick={onIncludeAllTransactions}
                        className="shrink-0 font-semibold text-[#003F51] underline underline-offset-2"
                      >
                        Reset
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Scrollable Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-[#003F51] text-white">
                    <tr>
                      <th className="p-2 text-left rounded-tl-lg">Category</th>
                      <th className="p-2 text-left">Description</th>
                      <th className="p-2 text-right">Amount</th>
                      <th className="p-2 text-right rounded-tr-lg">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentTransactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className={`border-b border-gray-200 last:border-b-0 hover:bg-gray-100 ${
                          excludedIds.has(transaction.id)
                            ? "bg-[#FFFBEA] opacity-60"
                            : ""
                        }`}
                      >
                        <td className="p-2">{transaction.category}</td>
                        <td className="p-2 text-gray-600">
                          {transaction.description || "-"}
                        </td>
                        <td className="p-2 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span
                              className={`${
                                transaction.type === "income"
                                  ? "text-green-500"
                                  : "text-red-500"
                              }`}
                            >
                              {transaction.type === "income" ? "+" : "-"}
                              {formatDisplayAmount(transaction.amount)}
                            </span>
                            {isAdjustmentMode &&
                            isInDashboardPeriod(transaction) ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleTransactionExclusion(transaction.id)
                                }
                                className={`flex h-7 w-7 items-center justify-center text-xl font-bold transition-colors ${
                                  excludedIds.has(transaction.id)
                                    ? "text-[#003F51] hover:text-[#607D8B]"
                                    : "text-[#B42318] hover:text-[#7A271A]"
                                }`}
                                aria-label={
                                  excludedIds.has(transaction.id)
                                    ? "Add transaction back to dashboard totals"
                                    : "Remove transaction from dashboard totals"
                                }
                              >
                                {excludedIds.has(transaction.id) ? "+" : "−"}
                              </button>
                            ) : !isAdjustmentMode ? (
                              <button
                                onClick={() => openActionModal(transaction)}
                                className="text-[#003F51] hover:text-[#FFE379] transition-colors duration-200"
                                aria-label="More options"
                              >
                                <IoMdMore size={16} />
                              </button>
                            ) : null}
                          </div>
                        </td>
                        <td className="p-2 text-right">{transaction.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Fixed Footer */}
              <div className="flex-shrink-0 flex justify-between items-center mt-3 pb-9">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="p-1 sm:p-2 bg-[#003F51] text-white rounded-full hover:bg-[#002F3D] disabled:opacity-50"
                  aria-label="Previous page"
                >
                  <IoChevronBackCircle size={20} />
                </button>
                <span className="text-xs sm:text-sm text-[#003F51]">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="p-1 sm:p-2 bg-[#003F51] text-white rounded-full hover:bg-[#002F3D] disabled:opacity-50"
                  aria-label="Next page"
                >
                  <IoChevronForwardCircle size={20} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Action Choice Modal */}
      <AnimatePresence>
        {isActionModalOpen && selectedTransaction && (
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
              className="fixed bottom-0 left-0 right-0 bg-white p-4 sm:p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-base sm:text-lg font-semibold text-[#003F51] mb-4">
                Transaction Options
              </h2>
              <div className="space-y-3">
                <button
                  onClick={openEditModal}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-200 text-sm sm:text-base"
                >
                  <IoMdCreate size={16} />
                  Edit Transaction
                </button>
                <button
                  onClick={handleDeleteTransaction}
                  className="w-full flex items-center justify-center gap-2 py-2 text-[#002F3D] rounded-md font-medium hover:bg-amber-100 transition-colors duration-200 text-sm sm:text-base"
                >
                  <IoMdTrash size={16} />
                  Delete Transaction
                </button>
                <button
                  onClick={() => setIsActionModalOpen(false)}
                  className="w-full py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150 text-sm sm:text-base"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {isEditModalOpen && editTransaction && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => {
                setShowNewCategoryInput(false);
                setNewCategoryName("");
                setIsEditModalOpen(false);
              }}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-white p-4 sm:p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-base sm:text-lg font-semibold text-[#003F51] mb-4">
                Edit Transaction
              </h2>
              <form onSubmit={handleEditTransaction} className="space-y-3">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                    Category
                  </label>
                  <select
                    value={editTransaction.category}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        category: e.target.value,
                      })
                    }
                    className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {getCategoriesForType(editTransaction.type).map(
                      (category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ),
                    )}
                  </select>
                  <div className="mt-2">
                    {!showNewCategoryInput ? (
                      <button
                        type="button"
                        onClick={() => setShowNewCategoryInput(true)}
                        className="text-sm font-medium text-[#003F51] hover:text-[#002F3D]"
                      >
                        + Add new {editTransaction.type} category
                      </button>
                    ) : (
                      <div className="space-y-2 rounded-md border border-gray-200 p-3">
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder={`Enter new ${editTransaction.type} category`}
                          className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleAddEditCategory}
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
                  <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                    Amount ({currencySymbol})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formatAmountInput(editTransaction.amount)}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        amount: formatAmountInput(e.target.value),
                      })
                    }
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editTransaction.date}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        date: e.target.value,
                      })
                    }
                    className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editTransaction.description || ""}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        description: e.target.value,
                      })
                    }
                    className="mt-1 w-full p-1 sm:p-2 border border-gray-300 rounded-md text-sm focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewCategoryInput(false);
                      setNewCategoryName("");
                      setIsEditModalOpen(false);
                    }}
                    className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150 text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 text-sm sm:text-base"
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

export default RecentTransactions;
