import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { db, auth } from "../firebase-config";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  getDocs,
  runTransaction,
} from "firebase/firestore";
import { IoAdd, IoFilterOutline } from "react-icons/io5";
import SummaryCards from "../components/DashboardComponents/SummaryCard";
import ExpenseBreakdown from "../components/DashboardComponents/ExpenseBreakdown";
import BudgetVsActual from "../components/DashboardComponents/BudgetvsActual";
import RecentTransactions from "../components/DashboardComponents/RecentTransactions";
import FilterModal from "../components/DashboardComponents/FilterModal";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import { useSettings } from "../Context/CurrencyContext";
import OnboardingChecklist from "../components/OnboardingChecklist";
import {
  getAnalysisDateRangeFromPreferences,
  formatDateForInput,
  getAnalysisPresetLabel,
  isDateWithinRange,
} from "../utils/settingsDefaults";
import {
  buildOnboardingSteps,
  shouldShowOnboardingChecklist,
} from "../utils/onboardingUtils";
import { buildSelectionCalculatorSummaries } from "../utils/calculatorUtils";
import { createAccountTransaction } from "../utils/wealthTransactionService";
import { convertFromBaseCurrency } from "../utils/currencyUtils";

const isCycleDueToday = (cycle, now) => {
  if (cycle.day === null || cycle.day === undefined || cycle.day === "") {
    return false;
  }

  if (cycle.frequency === "monthly") {
    return now.getDate() === Number(cycle.day);
  }

  if (cycle.frequency === "weekly") {
    return now.getDay() === Number(cycle.day);
  }

  return false;
};

const isTransactionInDashboardPeriod = (transaction, filters) =>
  isDateWithinRange(transaction.date, filters.startDate, filters.endDate);

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    monthlySavings: 0,
  });
  const [allTransactions, setAllTransactions] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState({
    categories: [],
    transactions: [],
  });
  const [budgets, setBudgets] = useState([]);
  const [budgetVsActual, setBudgetVsActual] = useState([]);
  const [actualSpendByCategory, setActualSpendByCategory] = useState({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    preset: "default",
    startDate: "",
    endDate: "",
    customStartDate: "",
    customEndDate: "",
  });
  const [hasAppliedDefaultPeriod, setHasAppliedDefaultPeriod] = useState(false);
  const [hasLoadedTransactions, setHasLoadedTransactions] = useState(false);
  const [hasLoadedBudgets, setHasLoadedBudgets] = useState(false);
  const [excludedTransactionIds, setExcludedTransactionIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMutationBusy, setIsMutationBusy] = useState(false);
  const displayName = auth.currentUser?.displayName?.trim() || auth.currentUser?.providerData?.find((provider) => provider.displayName?.trim())?.displayName?.trim() || "";
  const firstName = displayName.split(/\s+/)[0];
  const {
    currencySymbol,
    incomeCycles,
    analyticsPreferences,
    isInitialized,
    budgetSettings,
    notifications,
    categories,
    onboardingPreferences,
    updateOnboardingPreferences,
    exchangeRates,
  } = useSettings();

  useEffect(() => {
    if (!isInitialized || hasAppliedDefaultPeriod) return;

    const defaultRange =
      getAnalysisDateRangeFromPreferences(analyticsPreferences);

    setFilters((prev) => ({
      ...prev,
      preset: "default",
      startDate: defaultRange.startDate,
      endDate: defaultRange.endDate,
      customStartDate: analyticsPreferences?.customStartDate || "",
      customEndDate: analyticsPreferences?.customEndDate || "",
    }));
    setHasAppliedDefaultPeriod(true);
  }, [analyticsPreferences, hasAppliedDefaultPeriod, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;

    const fetchData = () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);

      const transactionsQuery = query(
        collection(db, "transactions"),
        where("userId", "==", user.uid),
      );
      const unsubscribeTransactions = onSnapshot(
        transactionsQuery,
        (snapshot) => {
          const transactionsData = snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...docSnapshot.data(),
          }));
          setAllTransactions(transactionsData);
          setHasLoadedTransactions(true);
        },
        (err) => {
          console.error("Error fetching transactions:", err);
          setHasLoadedTransactions(true);
        },
      );

      const unsubscribeBudgets = onSnapshot(
        doc(db, "budgets", user.uid),
        (docSnapshot) => {
          const budgetData = docSnapshot.exists()
            ? docSnapshot.data().budgets
            : [];
          setBudgets(budgetData);
          setHasLoadedBudgets(true);
          setLoading(false);
        },
        (err) => {
          console.error("Error fetching budgets:", err);
          setHasLoadedBudgets(true);
          setLoading(false);
        },
      );

      return () => {
        unsubscribeTransactions();
        unsubscribeBudgets();
      };
    };

    return fetchData();
  }, [isInitialized]);

  useEffect(() => {
    const periodTransactions = allTransactions.filter((transaction) =>
      isTransactionInDashboardPeriod(transaction, filters),
    );
    const analysisTransactions = periodTransactions.filter(
      (transaction) => !excludedTransactionIds.includes(transaction.id),
    );
    const totalIncome = analysisTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const totalExpenses = analysisTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const categoryTotals = {};

    analysisTransactions
      .filter((transaction) => transaction.type === "expense")
      .forEach((transaction) => {
        categoryTotals[transaction.category] =
          (categoryTotals[transaction.category] || 0) + transaction.amount;
      });

    setActualSpendByCategory(categoryTotals);
    setSummary({
      totalIncome,
      totalExpenses,
      monthlySavings: totalIncome - totalExpenses,
    });
    setExpenseBreakdown({
      categories: Object.entries(categoryTotals).map(([name, value]) => ({
        name,
        value,
      })),
      transactions: analysisTransactions,
    });
  }, [
    allTransactions,
    excludedTransactionIds,
    filters.endDate,
    filters.startDate,
  ]);

  useEffect(() => {
    setExcludedTransactionIds([]);
  }, [filters.endDate, filters.startDate]);

  useEffect(() => {
    const updatedBudgets = budgets.map((budget) => ({
      ...budget,
      actual:
        expenseBreakdown.categories.find((category) => {
          return category.name === budget.category;
        })?.value || 0,
    }));

    setBudgetVsActual(updatedBudgets);
  }, [budgets, expenseBreakdown.categories]);

  useEffect(() => {
    const addIncomeCycleTransactions = async () => {
      const user = auth.currentUser;
      if (!user || !incomeCycles) return;

      const now = new Date();
      const transactionsCol = collection(db, "transactions");
      const todayKey = formatDateForInput(now);

      const cycles = [
        { ...incomeCycles.salary, id: "salary", name: "Salary" },
        ...(incomeCycles.recurring || []).map((cycle, index) => ({
          ...cycle,
          id: `recurring-${index}`,
        })),
      ];

      for (const cycle of cycles) {
        const { amount, frequency, name, id: cycleId } = cycle;
        if (!amount || !isCycleDueToday(cycle, now)) continue;

        const cycleIdentifier = `${cycleId}-${todayKey}`;
        const existingQuery = query(
          transactionsCol,
          where("userId", "==", user.uid),
          where("cycleIdentifier", "==", cycleIdentifier),
        );
        const existingDocs = await getDocs(existingQuery);

        if (existingDocs.empty) {
          const transactionData = {
            userId: user.uid,
            type: "income",
            amount: parseFloat(amount),
            category: name || "Income",
            date: todayKey,
            timestamp: new Date().toISOString(),
            cycleIdentifier,
            description: `${frequency} income cycle`,
          };
          const transactionId = `cycle-${user.uid}-${cycleIdentifier}`;
          try {
            if (cycle.accountId) {
              await createAccountTransaction(
                user.uid,
                cycle.accountId,
                transactionData,
                (value, currency) =>
                  convertFromBaseCurrency(value, currency, exchangeRates),
                transactionId,
              );
            } else {
              const transactionRef = doc(db, "transactions", transactionId);
              await runTransaction(db, async (tx) => {
                const existing = await tx.get(transactionRef);
                if (!existing.exists()) tx.set(transactionRef, transactionData);
              });
            }
          } catch (err) {
            console.error("Failed to record income cycle:", err);
          }
        }
      }
    };

    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);
    const timeToMidnight = nextMidnight - now;

    addIncomeCycleTransactions();

    let intervalId;
    const timeoutId = setTimeout(() => {
      addIncomeCycleTransactions();
      intervalId = setInterval(addIncomeCycleTransactions, 86400000);
    }, timeToMidnight);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [incomeCycles, exchangeRates]);

  const applyFilter = () => {
    setIsFilterOpen(false);
  };

  const resetFilter = () => {
    const defaultRange =
      getAnalysisDateRangeFromPreferences(analyticsPreferences);
    setFilters({
      preset: "default",
      startDate: defaultRange.startDate,
      endDate: defaultRange.endDate,
      customStartDate: analyticsPreferences?.customStartDate || "",
      customEndDate: analyticsPreferences?.customEndDate || "",
    });
    setIsFilterOpen(false);
  };

  const onboardingSteps = buildOnboardingSteps({
    transactionCount: allTransactions.length,
    budgets,
    budgetSettings,
    incomeCycles,
    notifications,
    categories,
  });
  const showOnboarding = shouldShowOnboardingChecklist({
    isReady: isInitialized && hasLoadedTransactions && hasLoadedBudgets,
    onboardingPreferences,
    steps: onboardingSteps,
  });
  const hasAnyTransactions = allTransactions.length > 0;
  const hasAnyExpenseTransactions = allTransactions.some(
    (transaction) => transaction.type === "expense",
  );
  const toggleTransactionExclusion = (transactionId) => {
    setExcludedTransactionIds((currentIds) =>
      currentIds.includes(transactionId)
        ? currentIds.filter((id) => id !== transactionId)
        : [...currentIds, transactionId],
    );
  };

  useEffect(() => {
    const hasPeriodFilter = filters.startDate || filters.endDate;
    const label =
      excludedTransactionIds.length > 0
        ? "Dashboard adjusted totals"
        : hasPeriodFilter
          ? "Dashboard filtered totals"
          : "Dashboard totals";

    window.dispatchEvent(
      new CustomEvent("spendxp-calculator-context", {
        detail: {
          path: "/dashboard",
          ...buildSelectionCalculatorSummaries(
            expenseBreakdown.transactions,
            label,
          ),
        },
      }),
    );
  }, [
    excludedTransactionIds.length,
    expenseBreakdown.transactions,
    filters.endDate,
    filters.startDate,
  ]);

  return (
    <>
      <div inert={isMutationBusy ? true : undefined} aria-busy={isMutationBusy}>
      <Header />
      <div className="min-h-screen bg-gray-50 text-gray-800 relative">
        <main className="p-4 pb-24 md:p-6 max-w-4xl mx-auto">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#607D8B]">
              {firstName ? `Welcome back, ${firstName}` : "Your money at a glance"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[#003F51]">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              See where your money goes and how your plans are taking shape.
            </p>
          </div>
          {showOnboarding ? (
            <div className="mb-6">
              <OnboardingChecklist
                title="Set up your money workspace"
                description="Use these four steps to move from a blank dashboard to meaningful insights, budgets, and reminders."
                steps={onboardingSteps}
                onDismiss={() =>
                  updateOnboardingPreferences({ checklistDismissed: true })
                }
              />
            </div>
          ) : null}
          <SummaryCards
            summary={summary}
            currencySymbol={currencySymbol}
            loading={loading}
            hasAnyTransactions={hasAnyTransactions}
          />
          <ExpenseBreakdown
            expenseBreakdown={expenseBreakdown}
            currencySymbol={currencySymbol}
            loading={loading}
            startDate={filters.startDate}
            endDate={filters.endDate}
            hasAnyTransactions={hasAnyTransactions}
            hasAnyExpenseTransactions={hasAnyExpenseTransactions}
          />
          <BudgetVsActual
            onBusyChange={setIsMutationBusy}
            budgetVsActual={budgetVsActual}
            setBudgetVsActual={setBudgetVsActual}
            actualSpendByCategory={actualSpendByCategory}
            currencySymbol={currencySymbol}
            loading={loading}
            hasAnyTransactions={hasAnyTransactions}
          />
          <RecentTransactions
            onBusyChange={setIsMutationBusy}
            currencySymbol={currencySymbol}
            loading={loading}
            defaultStartDate={filters.startDate}
            defaultEndDate={filters.endDate}
            hasAnyTransactions={hasAnyTransactions}
            excludedTransactionIds={excludedTransactionIds}
            onToggleTransactionExclusion={toggleTransactionExclusion}
            onIncludeAllTransactions={() => setExcludedTransactionIds([])}
            analysisExpenseTotal={summary.totalExpenses}
          />
        </main>
        <div className="flex flex-col-reverse items-end gap-4 fixed bottom-6 right-6">
          <Link to="/input">
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15 }}
              className="bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] duration-[100ms]"
              aria-label="Add expense or income"
            >
              <IoAdd size={24} />
            </motion.button>
          </Link>
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsFilterOpen(true)}
            className="bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] duration-[100ms]"
            aria-label="Filter dashboard data"
          >
            <IoFilterOutline size={24} />
          </motion.button>
        </div>
        <FilterModal
          isOpen={isFilterOpen}
          setIsOpen={setIsFilterOpen}
          filters={filters}
          setFilters={setFilters}
          onApplyFilter={applyFilter}
          onResetFilter={resetFilter}
          defaultPresetLabel={getAnalysisPresetLabel(
            analyticsPreferences?.preset,
          )}
          defaultPreferences={analyticsPreferences}
        />
      </div>
      </div>
      {isMutationBusy && <BusyOverlay label="Saving changes..." />}
    </>
  );
};

export default Dashboard;
