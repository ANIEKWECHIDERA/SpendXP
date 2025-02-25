// src/components/DashboardComponents/SummaryCard.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db, auth } from "../../firebase-config"; // Adjust path
import { collection, doc, setDoc, addDoc } from "firebase/firestore"; // Added for Firestore updates
import { IoMdCreate } from "react-icons/io";

const SummaryCards = ({ summary, currencySymbol, loading }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editIncome, setEditIncome] = useState(summary.totalIncome);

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

  const handleSaveIncome = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    try {
      // Assuming income is tracked via transactions; add a new income transaction
      const transactionData = {
        userId: user.uid,
        type: "income",
        amount: parseFloat(editIncome) - summary.totalIncome, // Adjust by difference
        category: "Manual Adjustment",
        date: new Date().toISOString().split("T")[0],
        description: "Edited Total Income",
        timestamp: new Date().toISOString(),
      };
      await addDoc(collection(db, "transactions"), transactionData);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Failed to update income:", err);
    }
  };

  // if (loading) {
  //   return (
  //     <section className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-3">
  //       {[...Array(3)].map((_, index) => (
  //         <div
  //           key={index}
  //           className="bg-[#003F51] p-4 rounded-lg shadow-md flex items-center justify-center"
  //         >
  //           <div role="status" className="mt-1">
  //             <svg
  //               aria-hidden="true"
  //               className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
  //               viewBox="0 0 100 101"
  //               fill="none"
  //               xmlns="http://www.w3.org/2000/svg"
  //             >
  //               <path
  //                 d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
  //                 fill="currentColor"
  //               />
  //               <path
  //                 d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
  //                 fill="currentFill"
  //               />
  //             </svg>
  //             <span className="sr-only">Loading...</span>
  //           </div>
  //         </div>
  //       ))}
  //     </section>
  //   );
  // }

  return (
    <section className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-3">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#003F51] text-white p-4 rounded-lg shadow-md"
      >
        <h3 className="text-sm font-medium">Total Income</h3>

        {loading ? (
          <div role="status" className=" mt-1">
            <svg
              aria-hidden="true"
              class="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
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
            <span class="sr-only">Loading...</span>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-2xl font-bold mt-1">
              {currencySymbol}
              {summary.totalIncome.toLocaleString()}
            </p>
            <button
              onClick={() => {
                setEditIncome(summary.totalIncome);
                setIsEditModalOpen(true);
              }}
              className="text-white hover:text-[#FFE379] transition-colors duration-200"
              aria-label="Edit total income"
            >
              <IoMdCreate size={20} />
            </button>
          </div>
        )}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-[#003F51] text-white p-4 rounded-lg shadow-md"
      >
        <h3 className="text-sm font-medium">Total Expenses</h3>
        {loading ? (
          <div role="status" className=" mt-1">
            <svg
              aria-hidden="true"
              class="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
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
            <span class="sr-only">Loading...</span>
          </div>
        ) : (
          <p className="text-2xl font-bold mt-1">
            {currencySymbol}
            {summary.totalExpenses.toLocaleString()}
          </p>
        )}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-[#FFE379] text-[#003F51] p-4 rounded-lg shadow-md"
      >
        <h3 className="text-sm font-medium">Monthly Savings</h3>
        {loading ? (
          <div role="status" className=" mt-1">
            <svg
              aria-hidden="true"
              class="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-yellow-400"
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
            <span class="sr-only">Loading...</span>
          </div>
        ) : (
          <p className="text-2xl font-bold mt-1">
            {currencySymbol}
            {summary.monthlySavings.toLocaleString()}
          </p>
        )}
      </motion.div>

      {/* Edit Income Modal */}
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
                Edit Total Income
              </h2>
              <form onSubmit={handleSaveIncome} className="space-y-4">
                <div>
                  <label
                    htmlFor="editIncome"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Total Income ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    id="editIncome"
                    value={editIncome}
                    onChange={(e) => setEditIncome(e.target.value)}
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

export default SummaryCards;
