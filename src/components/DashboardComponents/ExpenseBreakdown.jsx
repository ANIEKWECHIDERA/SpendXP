// ExpenseBreakdown.jsx
import React from "react";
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

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
);

const ExpenseBreakdown = ({ expenseBreakdown }) => {
  // Data for Pie Chart (Spending by Category)
  const pieData = {
    labels: expenseBreakdown.categories.map((c) => c.name),
    datasets: [
      {
        data: expenseBreakdown.categories.map((c) => c.value),
        backgroundColor: [
          "#003F51", // Primary teal
          "#FFE379", // Accent yellow
          "#084757", // Darker teal
          "#FFD94C", // Lighter yellow
          "#072A40", // Darkest teal
        ],
        borderColor: "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  // Options for Pie Chart
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#003F51",
          font: { size: 14, weight: "bold" },
        },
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
    labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"],
    datasets: [
      {
        label: "Weekly Expenses",
        data: expenseBreakdown.weeklyExpenses,
        backgroundColor: "#003F51",
        borderColor: "#FFE379",
        borderWidth: 1,
      },
    ],
  };

  // Options for Bar Chart
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { color: "#003F51", font: { size: 12 } },
        grid: { display: false },
      },
      y: {
        ticks: { color: "#003F51", font: { size: 12 } },
        grid: { color: "#e5e7eb" },
        beginAtZero: true,
      },
    },
    plugins: {
      legend: {
        display: false, // Hide legend for single dataset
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

  return (
    <section className="space-y-6 mb-6">
      {/* Pie Chart */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Spending by Category
        </h2>
        <div className="h-64">
          <Pie data={pieData} options={pieOptions} />
        </div>
      </div>

      {/* Bar Graph */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Weekly Expenses
        </h2>
        <div className="h-64">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>
    </section>
  );
};

export default ExpenseBreakdown;
