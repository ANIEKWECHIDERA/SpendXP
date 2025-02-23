// FilterModal.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const FilterModal = ({
  isOpen,
  setIsOpen,
  filters,
  setFilters,
  categories,
  onFilterChange,
  onResetFilters,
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
              Adjust Filters
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="dateRange"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Date Range
                </label>
                <select
                  id="dateRange"
                  name="dateRange"
                  value={filters.dateRange}
                  onChange={onFilterChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="all">All Time</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={filters.category}
                  onChange={onFilterChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="amountMin"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Min Amount
                </label>
                <input
                  type="number"
                  id="amountMin"
                  name="amountMin"
                  value={filters.amountMin}
                  onChange={onFilterChange}
                  placeholder="0"
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="amountMax"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Max Amount
                </label>
                <input
                  type="number"
                  id="amountMax"
                  name="amountMax"
                  value={filters.amountMax}
                  onChange={onFilterChange}
                  placeholder="∞"
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={onResetFilters}
                className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
              >
                Reset
              </button>
              <button
                onClick={() => setIsOpen(false)}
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
