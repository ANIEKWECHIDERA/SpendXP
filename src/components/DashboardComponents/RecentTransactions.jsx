// src/components/DashboardComponents/RecentTransactions.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "../../firebase-config";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { IoMdMore, IoMdCreate, IoMdTrash } from "react-icons/io";

const RecentTransactions = ({
  recentTransactions,
  currencySymbol,
  loading,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allTransactions, setAllTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [dropdownIndex, setDropdownIndex] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTransaction, setEditTransaction] = useState(null);
  const transactionsPerPage = 10; // Limit per page

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const q = query(
        collection(db, "transactions"),
        where("userId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const transactionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setAllTransactions(transactionsData);
          setFilteredTransactions(transactionsData); // Initial full set
        },
        (err) => console.error("Error fetching transactions:", err)
      );
      return () => unsubscribe();
    }
  }, []);

  // Filter transactions by date range
  useEffect(() => {
    let filtered = allTransactions;
    if (startDate) {
      filtered = filtered.filter(
        (t) => new Date(t.date) >= new Date(startDate)
      );
    }
    if (endDate) {
      filtered = filtered.filter((t) => new Date(t.date) <= new Date(endDate));
    }
    setFilteredTransactions(filtered);
    setCurrentPage(1); // Reset to first page on filter change
  }, [startDate, endDate, allTransactions]);

  // Pagination logic
  const indexOfLastTransaction = currentPage * transactionsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(
    indexOfFirstTransaction,
    indexOfLastTransaction
  );
  const totalPages = Math.ceil(
    filteredTransactions.length / transactionsPerPage
  );

  const handleEditTransaction = async (e) => {
    e.preventDefault();
    if (!editTransaction) return;

    try {
      await updateDoc(doc(db, "transactions", editTransaction.id), {
        category: editTransaction.category,
        amount: parseFloat(editTransaction.amount),
        date: editTransaction.date,
        description: editTransaction.description,
      });
      setEditModalOpen(false);
      setDropdownIndex(null);
    } catch (err) {
      console.error("Failed to update transaction:", err);
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await deleteDoc(doc(db, "transactions", id));
      setDropdownIndex(null);
    } catch (err) {
      console.error("Failed to delete transaction:", err);
    }
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  const dropdownVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.1 } },
  };

  return (
    <section className="bg-white p-4 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3">
        Recent Transactions
      </h2>
      {loading ? (
        <div role="status" className="mt-1 flex justify-center">
          <svg
            aria-hidden="true"
            className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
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
      ) : recentTransactions.length === 0 ? (
        <p className="text-gray-500 text-center py-4">
          No recent transactions.
        </p>
      ) : (
        <>
          <ul className="space-y-3">
            {recentTransactions.map((transaction, index) => (
              <li
                key={index}
                className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium">{transaction.category}</p>
                  <p className="text-xs text-gray-500">{transaction.date}</p>
                </div>
                <p className="text-sm font-semibold text-[#003F51]">
                  {currencySymbol}
                  {transaction.amount.toLocaleString()}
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
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-3 sm:p-6 rounded-lg shadow-lg z-50 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-lg font-semibold text-[#003F51] mb-4">
                All Transactions
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#003F51] text-white">
                      <th className="p-2 text-left rounded-tl-lg">Category</th>
                      <th className="p-2 text-right">Amount</th>
                      <th className="p-2 text-right">Date</th>
                      <th className="p-2 text-right rounded-tr-lg">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentTransactions.map((transaction, index) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-gray-200 last:border-b-0 hover:bg-gray-100 relative"
                      >
                        <td className="p-2">{transaction.category}</td>
                        <td className="p-2 text-right">
                          {currencySymbol}
                          {transaction.amount.toLocaleString()}
                        </td>
                        <td className="p-2 text-right">{transaction.date}</td>
                        <td className="p-2 text-right relative">
                          <button
                            onClick={() =>
                              setDropdownIndex(
                                dropdownIndex === index ? null : index
                              )
                            }
                            className="text-[#003F51] hover:text-[#FFE379] transition-colors duration-200"
                            aria-label="More options"
                          >
                            <IoMdMore size={20} />
                          </button>
                          <AnimatePresence>
                            {dropdownIndex === index && (
                              <motion.div
                                className="absolute right-0 top-full mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10"
                                variants={dropdownVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                              >
                                <button
                                  onClick={() => {
                                    setEditTransaction({ ...transaction });
                                    setEditModalOpen(true);
                                    setDropdownIndex(null);
                                  }}
                                  className="block w-full text-left px-4 py-2 text-sm text-[#003F51] hover:bg-[#FFE379] hover:text-[#084757] transition-colors duration-200"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteTransaction(transaction.id)
                                  }
                                  className="block w-full text-left px-4 py-2 text-sm text-[#003F51] hover:bg-red-500 hover:text-white transition-colors duration-200"
                                >
                                  Delete
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-[#003F51] text-white rounded-md hover:bg-[#002F3D] disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-[#003F51]">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-[#003F51] text-white rounded-md hover:bg-[#002F3D] disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editModalOpen && editTransaction && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setEditModalOpen(false)}
            />
            <motion.div
              className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg z-50 w-full max-w-md"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <h2 className="text-lg font-semibold text-[#003F51] mb-4">
                Edit Transaction
              </h2>
              <form onSubmit={handleEditTransaction} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editTransaction.category}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        category: e.target.value,
                      })
                    }
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
                    Amount ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    value={editTransaction.amount}
                    onChange={(e) =>
                      setEditTransaction({
                        ...editTransaction,
                        amount: e.target.value,
                      })
                    }
                    step="0.01"
                    min="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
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
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#003F51]">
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
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(false)}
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

export default RecentTransactions;
