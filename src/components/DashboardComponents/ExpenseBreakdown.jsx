/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import { formatDateForInput } from "../../utils/settingsDefaults";
import { useSettings } from "../../Context/CurrencyContext";
import GuidedEmptyState from "../GuidedEmptyState";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const MAX_WEEKS_PER_PAGE = 10;

const getWeekStart = (date) => {
  const weekStart = new Date(date);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  return weekStart;
};

const formatShortDate = (date) => {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const formatLongDate = (date) => {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const ExpenseBreakdown = ({
  expenseBreakdown,
  loading,
  startDate = "",
  endDate = "",
  hasAnyTransactions = false,
  hasAnyExpenseTransactions = false,
}) => {
  const { formatDisplayAmount } = useSettings();
  const [selectedWeekKey, setSelectedWeekKey] = useState(null);
  const [currentWeekPage, setCurrentWeekPage] = useState(0);

  const weeklyExpenseData = useMemo(() => {
    const expenseTransactions = (expenseBreakdown.transactions || []).filter(
      (transaction) => transaction.type === "expense"
    );

    if (expenseTransactions.length === 0) {
      return {
        weekBuckets: [],
        visibleWeeks: [],
        totalPages: 0,
        dailyBuckets: [],
      };
    }

    const parsedDates = expenseTransactions
      .map((transaction) => new Date(transaction.date))
      .filter((date) => !Number.isNaN(date.getTime()));

    const fallbackStart = parsedDates.reduce(
      (earliest, current) => (current < earliest ? current : earliest),
      parsedDates[0]
    );
    const fallbackEnd = parsedDates.reduce(
      (latest, current) => (current > latest ? current : latest),
      parsedDates[0]
    );

    const rangeStart = startDate ? new Date(startDate) : fallbackStart;
    const rangeEnd = endDate ? new Date(endDate) : fallbackEnd;

    const weekTotals = new Map();
    expenseTransactions.forEach((transaction) => {
      const transactionDate = new Date(transaction.date);
      if (Number.isNaN(transactionDate.getTime())) return;

      const weekStart = getWeekStart(transactionDate);
      const weekKey = formatDateForInput(weekStart);
      const existing = weekTotals.get(weekKey) || {
        key: weekKey,
        weekStart,
        weekEnd: new Date(weekStart),
        total: 0,
        transactions: [],
      };

      existing.weekEnd = new Date(weekStart);
      existing.weekEnd.setDate(existing.weekEnd.getDate() + 6);
      existing.total += transaction.amount;
      existing.transactions.push(transaction);
      weekTotals.set(weekKey, existing);
    });

    const weekBuckets = [];
    const cursor = getWeekStart(rangeStart);
    const finalWeek = getWeekStart(rangeEnd);

    while (cursor <= finalWeek) {
      const key = formatDateForInput(cursor);
      const fromMap = weekTotals.get(key);
      weekBuckets.push(
        fromMap || {
          key,
          weekStart: new Date(cursor),
          weekEnd: new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 6),
          total: 0,
          transactions: [],
        }
      );
      cursor.setDate(cursor.getDate() + 7);
    }

    const totalPages = Math.max(
      1,
      Math.ceil(weekBuckets.length / MAX_WEEKS_PER_PAGE)
    );
    const safePage = Math.min(currentWeekPage, totalPages - 1);
    const startIndex = safePage * MAX_WEEKS_PER_PAGE;
    const visibleWeeks = weekBuckets.slice(
      startIndex,
      startIndex + MAX_WEEKS_PER_PAGE
    );

    const selectedWeek = selectedWeekKey
      ? weekBuckets.find((week) => week.key === selectedWeekKey)
      : null;

    const dailyBuckets = selectedWeek
      ? Array.from({ length: 7 }, (_, index) => {
          const day = new Date(selectedWeek.weekStart);
          day.setDate(day.getDate() + index);
          const dayKey = formatDateForInput(day);
          const total = selectedWeek.transactions
            .filter((transaction) => transaction.date === dayKey)
            .reduce((sum, transaction) => sum + transaction.amount, 0);

          return {
            key: dayKey,
            label: formatLongDate(day),
            total,
          };
        })
      : [];

    return {
      weekBuckets,
      visibleWeeks,
      totalPages,
      safePage,
      selectedWeek,
      dailyBuckets,
    };
  }, [
    currentWeekPage,
    endDate,
    expenseBreakdown.transactions,
    selectedWeekKey,
    startDate,
  ]);

  useEffect(() => {
    setSelectedWeekKey(null);
    setCurrentWeekPage(0);
  }, [startDate, endDate]);

  const pieData = {
    labels: expenseBreakdown.categories.map((c) => c.name),
    datasets: [
      {
        data: expenseBreakdown.categories.map((c) => c.value),
        backgroundColor: [
          "#f9c3d3",
          "#FFE379",
          "#084757",
          "#4d4e8e",
          "#00ca63",
          "#329cff",
          "#329cff",
          "#ff9f43",
        ],
        borderColor: "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || "Category";
            return `${label}: ${formatDisplayAmount(context.parsed)}`;
          },
        },
      },
    },
  };

  const chartRows = selectedWeekKey
    ? weeklyExpenseData.dailyBuckets
    : weeklyExpenseData.visibleWeeks.map((week) => ({
        key: week.key,
        label: `${formatShortDate(week.weekStart)} - ${formatShortDate(
          week.weekEnd
        )}`,
        total: week.total,
      }));

  const barData = {
    labels: chartRows.map((row) => row.label),
    datasets: [
      {
        label: selectedWeekKey ? "Daily Expenses" : "Weekly Expenses",
        data: chartRows.map((row) => row.total),
        backgroundColor: "#003F51",
        borderColor: "#FFE379",
        borderWidth: 1,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event, elements) => {
      if (selectedWeekKey || elements.length === 0) return;
      const clickedIndex = elements[0].index;
      const clickedWeek = weeklyExpenseData.visibleWeeks[clickedIndex];
      if (clickedWeek) {
        setSelectedWeekKey(clickedWeek.key);
      }
    },
    scales: {
      x: {
        ticks: {
          color: "#003F51",
          font: { size: chartRows.length > 8 ? 9 : 10 },
          maxRotation: selectedWeekKey ? 0 : 35,
          minRotation: selectedWeekKey ? 0 : 20,
        },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: "#003F51",
          font: { size: 10 },
          callback: (value) => formatDisplayAmount(value),
        },
        grid: { color: "#e5e7eb" },
        beginAtZero: true,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#003F51",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        borderColor: "#FFE379",
        borderWidth: 1,
        callbacks: {
          label: (context) => formatDisplayAmount(context.parsed.y),
        },
      },
    },
  };

  const showPagination =
    !selectedWeekKey && weeklyExpenseData.totalPages > 1;

  return (
    <section className="space-y-6 mb-6">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Spending by Category
        </h2>
        <p className="mb-3 text-sm text-gray-500">See which categories take the largest share of your spending.</p>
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
        ) : expenseBreakdown.categories.length === 0 ? (
          <GuidedEmptyState
            eyebrow={hasAnyTransactions ? "No Expenses In This View" : "First Report"}
            title={
              hasAnyTransactions
                ? "No expense categories match the current dashboard period"
                : "Your category breakdown will appear here"
            }
            description={
              hasAnyTransactions
                ? "Try a wider date range or add an expense in this period to restore the chart."
                : "Once you record a few expenses, SpendXP will group them by category so you can see where your money goes fastest."
            }
            tips={
              hasAnyTransactions
                ? ["Expand the date filter", "Add an expense for this period"]
                : ["Log your first expense", "Create categories that fit your spending"]
            }
            actions={
              hasAnyTransactions
                ? [
                    { label: "Adjust Filters", to: "/dashboard", variant: "secondary" },
                    { label: "Add Expense", to: "/input", variant: "primary" },
                  ]
                : [
                    { label: "Add First Expense", to: "/input", variant: "primary" },
                    { label: "Manage Categories", to: "/settings", variant: "secondary" },
                  ]
            }
          />
        ) : (
          <div className="h-64">
            <Doughnut data={pieData} options={{ ...pieOptions, cutout: "68%" }} />
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#003F51]">
              {selectedWeekKey ? "Daily Expenses" : "Weekly Expenses"}
            </h2>
            <p className="text-xs text-gray-500">
              {selectedWeekKey
                ? "Viewing a single week. Use the button to return to weekly totals."
                : "Tap a week bar to drill into its daily breakdown."}
            </p>
          </div>
          {selectedWeekKey ? (
            <button
              type="button"
              onClick={() => setSelectedWeekKey(null)}
              className="px-3 py-2 rounded-md bg-[#FFE379] text-[#003F51] text-sm font-medium hover:bg-[#FFD94C] transition-colors duration-150"
            >
              Back to Weeks
            </button>
          ) : null}
        </div>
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
        ) : chartRows.length === 0 || chartRows.every((row) => row.total === 0) ? (
          <GuidedEmptyState
            eyebrow={hasAnyExpenseTransactions ? "Filtered View" : "Weekly Tracking"}
            title={
              hasAnyExpenseTransactions
                ? "No weekly expense movement in this selected period"
                : "Weekly and daily spending rhythm will show up here"
            }
            description={
              hasAnyExpenseTransactions
                ? "Your current range has no expense totals to plot. Broaden the period or log fresh spending."
                : "This chart helps you spot the exact week, then the exact day, where spending spikes."
            }
            tips={
              hasAnyExpenseTransactions
                ? ["Try all-time or last 30 days", "Record an expense for this week"]
                : ["Track expenses consistently", "Use drill-down to inspect busy weeks"]
            }
            actions={
              hasAnyExpenseTransactions
                ? [{ label: "Add Expense", to: "/input", variant: "primary" }]
                : [
                    { label: "Add First Expense", to: "/input", variant: "primary" },
                    { label: "Review Budgets", to: "/dashboard", variant: "secondary" },
                  ]
            }
          />
        ) : (
          <>
            <div className="h-72">
              <Bar data={barData} options={barOptions} />
            </div>
            {showPagination ? (
              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentWeekPage((prev) => Math.max(prev - 1, 0))
                  }
                  disabled={weeklyExpenseData.safePage === 0}
                  className="px-3 py-2 rounded-md bg-gray-100 text-[#003F51] text-sm font-medium hover:bg-gray-200 disabled:opacity-50"
                >
                  Newer Weeks
                </button>
                <p className="text-xs text-gray-500 text-center">
                  Page {weeklyExpenseData.safePage + 1} of{" "}
                  {weeklyExpenseData.totalPages}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentWeekPage((prev) =>
                      Math.min(prev + 1, weeklyExpenseData.totalPages - 1)
                    )
                  }
                  disabled={
                    weeklyExpenseData.safePage >= weeklyExpenseData.totalPages - 1
                  }
                  className="px-3 py-2 rounded-md bg-gray-100 text-[#003F51] text-sm font-medium hover:bg-gray-200 disabled:opacity-50"
                >
                  Older Weeks
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
};

export default ExpenseBreakdown;
