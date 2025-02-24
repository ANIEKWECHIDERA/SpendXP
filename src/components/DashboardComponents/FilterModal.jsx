// FilterModal.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const FilterModal = ({
  isOpen,
  setIsOpen,
  filterMonth,
  setFilterMonth,
  onApplyFilter,
  onResetFilter,
}) => {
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
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 bg-white p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-lg font-semibold text-[#003F51] mb-4">
              Filter Dashboard
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="month"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Select Month
                </label>
                <input
                  type="month"
                  id="month"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                />
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={onResetFilter}
                className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
              >
                Reset
              </button>
              <button
                onClick={onApplyFilter}
                className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150"
              >
                Apply
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FilterModal;
