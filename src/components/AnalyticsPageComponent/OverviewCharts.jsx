/* eslint-disable react/prop-types */
import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { useSettings } from "../../Context/CurrencyContext";
import GuidedEmptyState from "../GuidedEmptyState";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const OverviewCharts = ({ transactions, hasAnyTransactions = false }) => {
  const { formatDisplayAmount } = useSettings();

  const monthlyExpenses = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const expenses = Array(12).fill(0);

    transactions
      .filter((transaction) => transaction.type === "expense")
      .forEach((transaction) => {
        const transactionDate = new Date(transaction.date);
        if (transactionDate.getFullYear() === currentYear) {
          expenses[transactionDate.getMonth()] += transaction.amount;
        }
      });

    return expenses;
  }, [transactions]);

  const weeklyExpenses = useMemo(() => {
    const weeks = Array(4).fill(0);
    const today = new Date();
    const fourWeeksAgo = new Date(today);
    fourWeeksAgo.setDate(today.getDate() - 28);

    transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          new Date(transaction.date) >= fourWeeksAgo
      )
      .forEach((transaction) => {
        const daysDiff = Math.floor(
          (today - new Date(transaction.date)) / (1000 * 60 * 60 * 24)
        );
        const weekIndex = Math.min(Math.floor(daysDiff / 7), 3);
        weeks[weekIndex] += transaction.amount;
      });

    return weeks.reverse();
  }, [transactions]);

  const savingsTrend = useMemo(() => {
    const now = new Date();
    const trend = {};
    const startDate = new Date();
    startDate.setMonth(now.getMonth() - 11);

    transactions.forEach((transaction) => {
      const transactionDate = new Date(transaction.date);
      if (transactionDate >= startDate) {
        const yearMonthKey = `${transactionDate.getFullYear()}-${String(
          transactionDate.getMonth() + 1
        ).padStart(2, "0")}`;

        trend[yearMonthKey] =
          (trend[yearMonthKey] || 0) +
          (transaction.type === "income"
            ? transaction.amount
            : -transaction.amount);
      }
    });

    const data = [];
    const labels = [];
    const current = new Date(startDate);

    for (let i = 0; i < 12; i += 1) {
      const key = `${current.getFullYear()}-${String(
        current.getMonth() + 1
      ).padStart(2, "0")}`;

      data.push(trend[key] || 0);
      labels.push(MONTH_LABELS[current.getMonth()]);
      current.setMonth(current.getMonth() + 1);
    }

    return { data, labels };
  }, [transactions]);

  const monthlyExpensesData = {
    labels: MONTH_LABELS,
    datasets: [
      {
        label: "Monthly Expenses",
        data: monthlyExpenses,
        backgroundColor: "#003F51",
        borderColor: "#FFE379",
        borderWidth: 1,
      },
    ],
  };

  const weeklyExpensesData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Weekly Expenses",
        data: weeklyExpenses,
        backgroundColor: "#084757",
        borderColor: "#FFD94C",
        borderWidth: 1,
      },
    ],
  };

  const savingsTrendData = {
    labels: savingsTrend.labels,
    datasets: [
      {
        label: "Savings Trend",
        data: savingsTrend.data,
        borderColor: "#003F51",
        backgroundColor: "rgba(0, 63, 81, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#003F51",
          boxWidth: 12,
          font: { size: 10 },
        },
      },
      tooltip: {
        backgroundColor: "#003F51",
        titleColor: "#FFFFFF",
        bodyColor: "#FFFFFF",
        borderColor: "#FFE379",
        borderWidth: 1,
        callbacks: {
          label: (context) => formatDisplayAmount(context.parsed.y),
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#003F51",
          maxRotation: 0,
          minRotation: 0,
          font: { size: 9 },
        },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: "#003F51",
          font: { size: 9 },
          callback: (value) => formatDisplayAmount(value),
        },
        grid: { color: "#E5E7EB" },
        beginAtZero: true,
      },
    },
  };

  const hasData = (data) => data.some((value) => value !== 0);

  return (
    <section className="space-y-4 mb-6 sm:space-y-6">
      <div className="bg-white p-3 rounded-lg shadow-sm sm:p-4">
        <h2 className="text-sm font-semibold text-[#003F51] mb-2 sm:text-lg">
          Monthly Expenses
        </h2>
        <div className="h-56 sm:h-72 md:h-80">
          {hasData(monthlyExpenses) ? (
            <Bar data={monthlyExpensesData} options={chartOptions} />
          ) : (
            <GuidedEmptyState
              eyebrow={hasAnyTransactions ? "Filtered Result" : "Monthly View"}
              title={
                hasAnyTransactions
                  ? "No expense activity for the selected monthly view"
                  : "Monthly spending will trend here"
              }
              description={
                hasAnyTransactions
                  ? "Widen the analysis period or add an expense to see monthly bars again."
                  : "Once you start recording expenses, this chart will reveal which months carry the most pressure."
              }
              tips={hasAnyTransactions ? ["Try all time", "Add an expense"] : ["Track expenses each week", "Use categories consistently"]}
              actions={[
                { label: "Add Expense", to: "/input", variant: "primary" },
                { label: "Open Dashboard", to: "/dashboard", variant: "secondary" },
              ]}
            />
          )}
        </div>
      </div>

      <div className="bg-white p-3 rounded-lg shadow-sm sm:p-4">
        <h2 className="text-sm font-semibold text-[#003F51] mb-2 sm:text-lg">
          Weekly Expenses (Last 4 Weeks)
        </h2>
        <div className="h-56 sm:h-72 md:h-80">
          {hasData(weeklyExpenses) ? (
            <Bar data={weeklyExpensesData} options={chartOptions} />
          ) : (
            <GuidedEmptyState
              eyebrow={hasAnyTransactions ? "Recent Window" : "Weekly Rhythm"}
              title={
                hasAnyTransactions
                  ? "No expense movement in the last four plotted weeks"
                  : "Weekly pace will appear after your first few entries"
              }
              description={
                hasAnyTransactions
                  ? "Recent-week analysis is empty right now, which usually means your chosen period has no nearby expenses."
                  : "This view is useful for spotting short-term spikes and whether your spending is becoming more disciplined week by week."
              }
              tips={hasAnyTransactions ? ["Record a recent expense", "Check the selected period"] : ["Log consistently", "Review weekly spikes"]}
              actions={[{ label: "Add Expense", to: "/input", variant: "primary" }]}
            />
          )}
        </div>
      </div>

      <div className="bg-white p-3 rounded-lg shadow-sm sm:p-4">
        <h2 className="text-sm font-semibold text-[#003F51] mb-2 sm:text-lg">
          Savings Trend (12 Months)
        </h2>
        <div className="h-56 sm:h-72 md:h-80">
          {hasData(savingsTrend.data) ? (
            <Line data={savingsTrendData} options={chartOptions} />
          ) : (
            <GuidedEmptyState
              eyebrow={hasAnyTransactions ? "Savings Signal" : "Savings Trend"}
              title={
                hasAnyTransactions
                  ? "Not enough income-versus-expense history to plot savings"
                  : "Savings trend will appear once both income and expenses are tracked"
              }
              description={
                hasAnyTransactions
                  ? "Savings requires enough income and expense activity across time. Add both sides of the cash flow for a reliable line."
                  : "A good savings chart depends on complete money flow, not just expenses."
              }
              tips={["Add income entries", "Track expenses in the same periods"]}
              actions={[
                { label: "Add Income or Expense", to: "/input", variant: "primary" },
                { label: "Set Income Cycle", to: "/settings", variant: "secondary" },
              ]}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default OverviewCharts;
