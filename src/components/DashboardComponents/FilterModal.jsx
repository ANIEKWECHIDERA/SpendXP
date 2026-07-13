import { motion, AnimatePresence } from "framer-motion";
import {
  getDateRangeFromPreset,
  getAnalysisPresetLabel,
} from "../../utils/settingsDefaults";

const periodOptions = ["7d", "30d", "90d", "365d", "all", "custom"];

const FilterModal = ({
  isOpen,
  setIsOpen,
  filters,
  setFilters,
  onApplyFilter,
  onResetFilter,
  defaultPresetLabel,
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

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  const handlePresetChange = (e) => {
    const selectedPreset = e.target.value;
    const preset =
      selectedPreset === "default"
        ? defaultPreferences?.preset || "30d"
        : selectedPreset;
    const customStartDate =
      selectedPreset === "default"
        ? defaultPreferences?.customStartDate || ""
        : filters.customStartDate;
    const customEndDate =
      selectedPreset === "default"
        ? defaultPreferences?.customEndDate || ""
        : filters.customEndDate;
    const nextRange = getDateRangeFromPreset(
      preset,
      customStartDate,
      customEndDate
    );

    setFilters((prev) => ({
      ...prev,
      preset: selectedPreset,
      customStartDate,
      customEndDate,
      startDate: nextRange.startDate,
      endDate: nextRange.endDate,
    }));
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => {
      const nextFilters = {
        ...prev,
        [name]: value,
      };

      if (name === "customStartDate") {
        nextFilters.startDate = value;
      }

      if (name === "customEndDate") {
        nextFilters.endDate = value;
      }

      return nextFilters;
    });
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
            className="fixed bottom-0 left-0 right-0 bg-white p-4 sm:p-6 rounded-t-lg shadow-lg z-50 max-w-md mx-auto"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <h2 className="text-base sm:text-lg font-semibold text-[#003F51] mb-4">
              Filter Dashboard
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                  Period
                </label>
                <select
                  value={filters.preset}
                  onChange={handlePresetChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                >
                  <option value="default">
                    Saved default ({defaultPresetLabel})
                  </option>
                  {periodOptions.map((option) => (
                    <option key={option} value={option}>
                      {getAnalysisPresetLabel(option)}
                    </option>
                  ))}
                </select>
              </div>

              {filters.preset === "custom" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="customStartDate"
                      value={filters.customStartDate}
                      onChange={handleDateChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-[#003F51]">
                      End Date
                    </label>
                    <input
                      type="date"
                      name="customEndDate"
                      value={filters.customEndDate}
                      onChange={handleDateChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                    />
                  </div>
                </div>
              )}

              <p className="text-xs text-gray-500">
                The saved default period comes from Settings and now applies
                across Dashboard, Analytics, and transaction views.
              </p>
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={onResetFilter}
                className="flex-1 py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150 text-sm sm:text-base"
              >
                Reset
              </button>
              <button
                onClick={onApplyFilter}
                className="flex-1 py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 text-sm sm:text-base"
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
