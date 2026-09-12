/* eslint-disable react/prop-types */
import { AnimatePresence, motion } from "framer-motion";
import { IoClose } from "react-icons/io5";
import { useSettings } from "../Context/CurrencyContext";

const sortByTransactionDate = (a, b) => {
  const dateComparison = String(b.date || "").localeCompare(String(a.date || ""));
  if (dateComparison !== 0) return dateComparison;

  return new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime();
};

const TransactionAdjustmentModal = ({
  isOpen,
  onClose,
  transactions = [],
  excludedTransactionIds = [],
  onToggleTransaction,
  onIncludeAll,
  totalExpenses = 0,
}) => {
  const { formatDisplayAmount } = useSettings();
  const excludedIds = new Set(excludedTransactionIds);
  const sortedTransactions = [...transactions].sort(sortByTransactionDate);

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50"
            aria-label="Close transaction adjustment"
          />
          <motion.section
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-h-[80vh] max-w-2xl flex-col rounded-t-2xl bg-white p-4 shadow-2xl sm:p-5"
            aria-label="Adjust analysis transactions"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5EDF0] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#607D8B]">
                  Temporary analysis
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[#003F51]">
                  Adjust Transactions
                </h2>
                <p className="mt-1 text-sm font-medium text-[#607D8B]">
                  Expense total: {" "}
                  <span className="font-semibold text-[#003F51]">
                    {formatDisplayAmount(totalExpenses)}
                  </span>
                </p>
                <p className="mt-1 text-xs leading-5 text-[#607D8B] sm:text-sm">
                  Use − to remove a transaction from this analysis or + to restore it. Your records stay unchanged.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-[#003F51] transition-colors hover:bg-[#E8F0F2]"
                aria-label="Close adjustment modal"
              >
                <IoClose size={20} />
              </button>
            </div>

            {excludedTransactionIds.length > 0 ? (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#FFF8D9] px-3 py-2 text-xs text-[#5B4A00] sm:text-sm">
                <span>
                  {excludedTransactionIds.length} transaction{excludedTransactionIds.length === 1 ? " is" : "s are"} removed from this analysis.
                </span>
                <button
                  type="button"
                  onClick={onIncludeAll}
                  className="shrink-0 font-semibold text-[#003F51] underline underline-offset-2"
                >
                  Reset
                </button>
              </div>
            ) : null}

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {sortedTransactions.map((transaction) => {
                const isExcluded = excludedIds.has(transaction.id);

                return (
                  <div
                    key={transaction.id}
                    className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                      isExcluded
                        ? "border-[#E6C95C] bg-[#FFFBEA] opacity-70"
                        : "border-[#E5EDF0] bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#003F51]">
                        {transaction.category || "Uncategorised"}
                      </p>
                      <p className="truncate text-xs text-[#607D8B]">
                        {[transaction.description, transaction.date].filter(Boolean).join(" - ") || "No description"}
                      </p>
                      <p
                        className={`mt-1 text-xs font-semibold ${
                          transaction.type === "income" ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatDisplayAmount(transaction.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleTransaction(transaction.id)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center text-xl font-bold transition-colors ${
                        isExcluded
                          ? "text-[#003F51] hover:text-[#607D8B]"
                          : "text-[#B42318] hover:text-[#7A271A]"
                      }`}
                      aria-label={
                        isExcluded
                          ? "Add transaction back to analysis"
                          : "Remove transaction from analysis"
                      }
                    >
                      {isExcluded ? "+" : "−"}
                    </button>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-[#78909C]">
              Changing or resetting the page filters restores every transaction automatically.
            </p>
          </motion.section>
        </>
      ) : null}
    </AnimatePresence>
  );
};

export default TransactionAdjustmentModal;
