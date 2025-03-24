import React, { useMemo } from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from "chart.js";

// Register Chart.js components for pie and bar charts
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const ExpenseBreakdown = ({
  expenseBreakdown,
  loading,
  currencySymbol,
  filterMonth = "",
}) => {
  // Calculate weekly expenses with Sunday starts, dynamic labels, and edge case handling
  const weeklyExpenses = useMemo(() => {
    // Return default if no transactions exist
    if (
      !expenseBreakdown.transactions ||
      expenseBreakdown.transactions.length === 0
    ) {
      return {
        amounts: [0, 0, 0, 0],
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      };
    }

    // Determine the month’s start and end dates
    let startOfMonth, endOfMonth;
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sept",
      "Oct",
      "Nov",
      "Dec",
    ];
    if (filterMonth) {
      const [year, month] = filterMonth.split("-"); // e.g., "2025-03"
      startOfMonth = new Date(parseInt(year), parseInt(month) - 1, 1);
      endOfMonth = new Date(parseInt(year), parseInt(month), 0);
    } else {
      const now = new Date();
      startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    const firstDayOfMonth = startOfMonth.getDay(); // 0 = Sunday, 6 = Saturday
    const daysInMonth = endOfMonth.getDate();
    const monthName = monthNames[startOfMonth.getMonth()];

    // Calculate week ranges (Sunday to Saturday, with last week extending to month end)
    const weekRanges = [];
    let currentDay = 1 - firstDayOfMonth; // Start at first Sunday (or before if partial)
    while (currentDay <= daysInMonth && weekRanges.length < 6) {
      // Cap at 5 weeks
      const weekStart = Math.max(currentDay, 1); // No negative or zero days
      // Extend the last week to the end of the month if it’s the final range
      const isLastWeek =
        currentDay + 6 >= daysInMonth || weekRanges.length === 4;
      const weekEnd = isLastWeek
        ? daysInMonth
        : Math.min(currentDay + 6, daysInMonth);
      weekRanges.push({
        start: weekStart,
        end: weekEnd,
        label: `${monthName} ${weekStart}-${weekEnd}`,
      });
      currentDay += 7; // Move to next Sunday
    }

    // Initialize amounts for each week
    const amounts = Array(weekRanges.length).fill(0);

    // Assign transactions to weeks
    expenseBreakdown.transactions
      .filter((t) => t.type === "expense")
      .forEach((transaction) => {
        const date = new Date(transaction.date);
        if (date >= startOfMonth && date <= endOfMonth) {
          const dayOfMonth = date.getDate();
          // Find which week this day belongs to
          const weekIndex = weekRanges.findIndex(
            (range) => dayOfMonth >= range.start && dayOfMonth <= range.end
          );
          if (weekIndex !== -1) {
            amounts[weekIndex] = (amounts[weekIndex] || 0) + transaction.amount;
          }
        }
      });

    // Return amounts and dynamic labels
    return {
      amounts,
      labels: weekRanges.map((range) => range.label),
    };
  }, [expenseBreakdown.transactions, filterMonth]);

  // Data for Pie Chart (Spending by Category)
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
      legend: {
        position: "bottom",
        labels: { color: "#003F51", font: { size: 14, weight: "bold" } },
      },
      tooltip: {
        backgroundColor: "#003F51",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        borderColor: "#FFE379",
        borderWidth: 1,
      },
    },
  };

  // Data for Bar Chart (Weekly Expenses)
  const barData = {
    labels: weeklyExpenses.labels,
    datasets: [
      {
        label: "Weekly Expenses",
        data: weeklyExpenses.amounts,
        backgroundColor: "#003F51",
        borderColor: "#FFE379",
        borderWidth: 1,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { color: "#003F51", font: { size: 10 } },
        grid: { display: false },
      },
      y: {
        ticks: { color: "#003F51", font: { size: 10 } },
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
          label: (context) =>
            `${currencySymbol}${context.parsed.y.toLocaleString()}`,
        },
      },
    },
  };

  return (
    <section className="space-y-6 mb-6">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Spending by Category
        </h2>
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
          <p className="text-gray-500 text-center py-4">
            No expense data available yet.
          </p>
        ) : (
          <div className="h-64">
            <Pie data={pieData} options={pieOptions} />
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Weekly Expenses
        </h2>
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
        ) : weeklyExpenses.amounts.every((w) => w === 0) ? (
          <p className="text-gray-500 text-center py-4">
            No weekly expense data available yet.
          </p>
        ) : (
          <div className="h-64">
            <Bar data={barData} options={barOptions} />
          </div>
        )}
      </div>
    </section>
  );
};

export default ExpenseBreakdown;
