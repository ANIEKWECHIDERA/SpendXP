import { motion, AnimatePresence } from "framer-motion";
import {
  getDateRangeFromPreset,
  getAnalysisPresetLabel,
} from "../../utils/settingsDefaults";
import { formatAmountInput } from "../../utils/amountInputUtils";

const periodOptions = ["default", "7d", "30d", "90d", "365d", "all", "custom"];

const FilterModal = ({
  isOpen,
  setIsOpen,
  filters,
  setFilters,
  transactions,
  resetFilters,
  defaultPreferences,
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

  const categories = [...new Set(transactions.map((t) => t.category))].sort();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "preset") {
      const preset =
        value === "default" ? defaultPreferences?.preset || "30d" : value;
      const customStartDate =
        value === "default"
          ? defaultPreferences?.customStartDate || ""
          : filters.customStartDate || "";
      const customEndDate =
        value === "default"
          ? defaultPreferences?.customEndDate || ""
          : filters.customEndDate || "";
      const dateRange = getDateRangeFromPreset(
        preset,
        customStartDate,
        customEndDate
      );

      setFilters((prev) => ({
        ...prev,
        preset: value,
        customStartDate,
        customEndDate,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }));
      return;
    }

    if (name === "customStartDate" || name === "customEndDate") {
      setFilters((prev) => {
        const nextFilters = {
          ...prev,
          [name]: value,
        };

        if (prev.preset === "custom") {
          if (name === "customStartDate") {
            nextFilters.startDate = value;
          }

          if (name === "customEndDate") {
            nextFilters.endDate = value;
          }
        }

        return nextFilters;
      });
      return;
    }

    setFilters((prev) => ({
      ...prev,
      [name]: name === "amountMin" || name === "amountMax" ? formatAmountInput(value) : value,
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 bg-white p-4 rounded-t-lg shadow-lg z-50 max-w-md mx-auto sm:p-6"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-base font-semibold text-[#003F51] mb-4 sm:text-lg">
              Filter Analytics
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                  Period
                </label>
                <select
                  name="preset"
                  value={filters.preset}
                  onChange={handleChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                >
                  {periodOptions.map((option) => (
                    <option key={option} value={option}>
                      {option === "default"
                        ? `Saved default (${getAnalysisPresetLabel(
                            defaultPreferences?.preset
                          )})`
                        : getAnalysisPresetLabel(option)}
                    </option>
                  ))}
                </select>
              </div>

              {filters.preset === "custom" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="customStartDate"
                      value={filters.customStartDate || ""}
                      onChange={handleChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="customEndDate"
                      value={filters.customEndDate || ""}
                      onChange={handleChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={filters.startDate}
                      onChange={handleChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={filters.endDate}
                      onChange={handleChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                  Category
                </label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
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
                <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                  Transaction Type
                </label>
                <select
                  name="type"
                  value={filters.type}
                  onChange={handleChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                >
                  <option value="all">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expenses</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                    Min Amount
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="amountMin"
                    value={formatAmountInput(filters.amountMin)}
                    onChange={handleChange}
                    placeholder="0"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#003F51] sm:text-sm">
                    Max Amount
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="amountMax"
                    value={formatAmountInput(filters.amountMax)}
                    onChange={handleChange}
                    placeholder="No limit"
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Reset returns this page to your saved app-wide default period.
              </p>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={resetFilters}
                className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md text-sm font-medium hover:bg-[#FFD94C] transition-colors duration-150"
              >
                Reset
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2 bg-[#003F51] text-white rounded-md text-sm font-medium hover:bg-[#002F3D] transition-colors duration-150"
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
