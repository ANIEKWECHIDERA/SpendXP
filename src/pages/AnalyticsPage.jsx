import { useState, useEffect } from "react";
import { db, auth } from "../firebase-config";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import AnalyticsReport from "../components/AnalyticsPageComponent/AnalyticsReport";
import FilterModal from "../components/AnalyticsPageComponent/FilterModal";
import { useSettings } from "../Context/CurrencyContext";
import OnboardingChecklist from "../components/OnboardingChecklist";
import GuidedEmptyState from "../components/GuidedEmptyState";
import TransactionAdjustmentModal from "../components/TransactionAdjustmentModal";
import { IoFilter, IoOptionsOutline } from "react-icons/io5";
import {
  getAnalysisDateRangeFromPreferences,
  isDateWithinRange,
} from "../utils/settingsDefaults";
import {
  buildOnboardingSteps,
  shouldShowOnboardingChecklist,
} from "../utils/onboardingUtils";
import { buildSelectionCalculatorSummaries } from "../utils/calculatorUtils";
import { parseAmountInput } from "../utils/amountInputUtils";
import { previousPeriodRange } from "../utils/analyticsInsights";

const AnalyticsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filters, setFilters] = useState({
    preset: "default",
    startDate: "",
    endDate: "",
    customStartDate: "",
    customEndDate: "",
    category: "",
    type: "all",
    amountMin: "",
    amountMax: "",
  });
  const [hasAppliedDefaultPeriod, setHasAppliedDefaultPeriod] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [hasLoadedTransactions, setHasLoadedTransactions] = useState(false);
  const [excludedTransactionIds, setExcludedTransactionIds] = useState([]);
  const {
    budgetSettings,
    analyticsPreferences,
    isInitialized,
    incomeCycles,
    notifications,
    categories,
    onboardingPreferences,
    updateOnboardingPreferences,
    convertToBaseCurrency,
  } = useSettings();

  useEffect(() => {
    if (!isInitialized) return; // Wait for settings to initialize

    const fetchData = () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);
      const transactionsQuery = query(
        collection(db, "transactions"),
        where("userId", "==", user.uid)
      );
      const unsubscribe = onSnapshot(
        transactionsQuery,
        (snapshot) => {
          const transactionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setTransactions(transactionsData);
          setLoadError("");
          setHasLoadedTransactions(true);
          setLoading(false);
        },
        (err) => {
          console.error("Error fetching transactions:", err);
          setLoadError("We could not load your transactions. Check your connection and try again.");
          setHasLoadedTransactions(true);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    };
    return fetchData();
  }, [isInitialized]);

  useEffect(() => {
    if (!isInitialized || hasAppliedDefaultPeriod) return;

    const dateRange = getAnalysisDateRangeFromPreferences(analyticsPreferences);
    setFilters((prev) => ({
      ...prev,
      preset: "default",
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      customStartDate: analyticsPreferences?.customStartDate || "",
      customEndDate: analyticsPreferences?.customEndDate || "",
    }));
    setHasAppliedDefaultPeriod(true);
  }, [analyticsPreferences, hasAppliedDefaultPeriod, isInitialized]);

  const matchingNonDateFilters = (t) => {
    const amount = Number(t.amount);
    if (!Number.isFinite(amount)) return false;
    if (filters.category && t.category !== filters.category) return false;
    if (filters.type !== "all" && t.type !== filters.type) return false;
    const min = parseAmountInput(filters.amountMin);
    const max = parseAmountInput(filters.amountMax);
    if (filters.amountMin && Number.isFinite(min) && amount < convertToBaseCurrency(min)) return false;
    if (filters.amountMax && Number.isFinite(max) && amount > convertToBaseCurrency(max)) return false;
    return true;
  };
  const filteredTransactions = transactions.filter((t) => isDateWithinRange(t.date, filters.startDate, filters.endDate) && matchingNonDateFilters(t));

  const excludedIds = new Set(excludedTransactionIds);
  const analysisTransactions = filteredTransactions.filter((transaction) => !excludedIds.has(transaction.id));
  const previousRange = previousPeriodRange(filters.startDate, filters.endDate);
  const previousTransactions = previousRange ? transactions.filter((transaction) => isDateWithinRange(transaction.date, previousRange.startDate, previousRange.endDate) && matchingNonDateFilters(transaction)) : [];
  const analysisExpenseTotal = analysisTransactions
    .filter((transaction) => transaction.type === "expense" && Number.isFinite(Number(transaction.amount)) && Number(transaction.amount) >= 0)
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const toggleTransactionExclusion = (transactionId) => {
    setExcludedTransactionIds((currentIds) =>
      currentIds.includes(transactionId)
        ? currentIds.filter((id) => id !== transactionId)
        : [...currentIds, transactionId]
    );
  };

  useEffect(() => {
    setExcludedTransactionIds([]);
  }, [
    filters.amountMax,
    filters.amountMin,
    filters.category,
    filters.endDate,
    filters.preset,
    filters.startDate,
    filters.type,
  ]);

  const resetFilters = () => {
    setExcludedTransactionIds([]);
    const dateRange = getAnalysisDateRangeFromPreferences(analyticsPreferences);
    setFilters({
      preset: "default",
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      customStartDate: analyticsPreferences?.customStartDate || "",
      customEndDate: analyticsPreferences?.customEndDate || "",
      category: "",
      type: "all",
      amountMin: "",
      amountMax: "",
    });
    setIsFilterModalOpen(false);
  };

  const onboardingSteps = buildOnboardingSteps({
    transactionCount: transactions.length,
    budgets: [],
    budgetSettings,
    incomeCycles,
    notifications,
    categories,
  });
  const showOnboarding = shouldShowOnboardingChecklist({
    isReady: isInitialized && hasLoadedTransactions,
    onboardingPreferences,
    steps: onboardingSteps,
  });
  const hasAnyTransactions = transactions.length > 0;

  useEffect(() => {
    const hasFiltersApplied =
      filters.startDate ||
      filters.endDate ||
      filters.category ||
      filters.type !== "all" ||
      filters.amountMin ||
      filters.amountMax;

    window.dispatchEvent(
      new CustomEvent("spendxp-calculator-context", {
        detail: {
          path: "/analytics",
          ...buildSelectionCalculatorSummaries(
            analysisTransactions,
            hasFiltersApplied ? "Analytics filtered totals" : "Analytics totals"
          ),
        },
      })
    );
  }, [
    analysisTransactions,
    filters.amountMax,
    filters.amountMin,
    filters.category,
    filters.endDate,
    filters.startDate,
    filters.type,
  ]);

  return (
    <>
      <Header />
      <div className="bg-gray-50 min-h-screen p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-full sm:max-w-4xl"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 pt-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#607D8B]">Understand your money</p><h1 className="mt-2 text-3xl font-semibold text-[#003F51]">Analytics</h1><p className="mt-2 text-sm text-gray-600">See the patterns behind your spending and find room to save.</p></div>
            <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setIsFilterModalOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-[#D6E3E7] bg-white px-3 py-2 text-sm font-semibold text-[#003F51]"><IoFilter size={16} /> Filter period</button></div>
          </div>
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#607D8B]" aria-label="Active analytics filters"><span className="font-semibold text-[#003F51]">Showing:</span><span className="rounded-full bg-[#E8F0F2] px-3 py-1.5">{filters.startDate || "Beginning"} to {filters.endDate || "latest"}</span>{filters.category && <span className="rounded-full bg-[#E8F0F2] px-3 py-1.5">{filters.category}</span>}{filters.type !== "all" && <span className="rounded-full bg-[#E8F0F2] px-3 py-1.5">{filters.type === "expense" ? "Expenses only" : "Income only"}</span>}{(filters.amountMin || filters.amountMax) && <span className="rounded-full bg-[#E8F0F2] px-3 py-1.5">Amount filter applied</span>}</div>
          {loading || !isInitialized ? (
            <div className="text-center py-6 sm:py-8">
              <svg
                className="inline w-6 h-6 text-gray-200 animate-spin fill-[#FFE379] sm:w-8 sm:h-8"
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
              <p className="text-gray-500 mt-2 text-sm sm:text-base">
                Loading analytics...
              </p>
            </div>
          ) : loadError ? (
            <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{loadError}</p>
          ) : (
            <>
              {showOnboarding && !hasAnyTransactions ? (
                <div className="mb-6">
                  <OnboardingChecklist
                    compact
                    title="Give analytics something real to work with"
                    description="Insights become useful after you log transactions, define income timing, and add at least one control target."
                    steps={onboardingSteps}
                    onDismiss={() =>
                      updateOnboardingPreferences({ checklistDismissed: true })
                    }
                  />
                </div>
              ) : null}
              {!hasAnyTransactions && <div className="mb-6"><GuidedEmptyState eyebrow="Start your analysis" title="Your spending story starts here" description="Add income and expenses to see where your money goes and explore opportunities to save." tips={["Record your first transaction", "Use categories to find patterns"]} actions={[{ label: "Add a transaction", to: "/input", variant: "primary" }]} /></div>}
              {hasAnyTransactions && filteredTransactions.length === 0 ? (
                <div className="mb-6">
                  <GuidedEmptyState
                    eyebrow="No Matching Results"
                    title="Your filters returned no transactions"
                    description="The analytics engine is working, but this date range or category combination has nothing to analyze right now."
                    tips={["Try a wider period", "Clear category filters", "Log a transaction in this range"]}
                    actions={[
                      {
                        label: "Add Transaction",
                        to: "/input",
                        variant: "primary",
                      },
                      {
                        label: "Open Settings",
                        to: "/settings",
                        variant: "secondary",
                      },
                    ]}
                  />
                </div>
              ) : null}
              {filteredTransactions.length > 0 && <AnalyticsReport transactions={analysisTransactions} previousTransactions={previousTransactions} previousRange={previousRange} filters={filters} excludedCount={excludedTransactionIds.length} budgetSettings={budgetSettings} />}
            </>
          )}
        </motion.div>
        <div className="fixed bottom-6 right-6 flex flex-col items-end gap-4">
          {filteredTransactions.length > 0 ? (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsAdjustmentModalOpen(true)}
              className="p-2 text-[#003F51] shadow-lg duration-[100ms] hover:text-[#607D8B]"
              aria-label="Adjust transactions"
            >
              <IoOptionsOutline size={24} />
            </motion.button>
          ) : null}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsFilterModalOpen(true)}
            className="bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] duration-[100ms]"
            aria-label="Filter analytics data"
          >
            <IoFilter size={24} />
          </motion.button>
        </div>

        <FilterModal
          isOpen={isFilterModalOpen}
          setIsOpen={setIsFilterModalOpen}
          filters={filters}
          setFilters={setFilters}
          transactions={transactions}
          resetFilters={resetFilters}
          defaultPreferences={analyticsPreferences}
        />
        <TransactionAdjustmentModal
          isOpen={isAdjustmentModalOpen}
          onClose={() => setIsAdjustmentModalOpen(false)}
          transactions={filteredTransactions}
          excludedTransactionIds={excludedTransactionIds}
          onToggleTransaction={toggleTransactionExclusion}
          onIncludeAll={() => setExcludedTransactionIds([])}
          totalExpenses={analysisExpenseTotal}
        />
      </div>
    </>
  );
};

export default AnalyticsPage;
