import React from "react";
import { motion } from "framer-motion";

const Dashboard = () => {
  // Mock data (replace with real data from your app)
  const summary = {
    totalIncome: 4500,
    totalExpenses: 3200,
    monthlySavings: 1300,
  };

  const expenseBreakdown = {
    categories: [
      { name: "Food", value: 800 },
      { name: "Rent", value: 1200 },
      { name: "Transport", value: 300 },
      { name: "Entertainment", value: 400 },
      { name: "Other", value: 500 },
    ],
    weeklyExpenses: [500, 600, 700, 800, 600],
  };

  const budgetVsActual = [
    { category: "Food", budget: 700, actual: 800 },
    { category: "Rent", budget: 1200, actual: 1200 },
    { category: "Transport", budget: 350, actual: 300 },
    { category: "Entertainment", budget: 300, actual: 400 },
  ];

  const recentTransactions = [
    { date: "2025-02-20", amount: 45, category: "Food" },
    { date: "2025-02-19", amount: 1200, category: "Rent" },
    { date: "2025-02-18", amount: 15, category: "Transport" },
    { date: "2025-02-17", amount: 60, category: "Entertainment" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Main Content */}
      <main className="p-4 pb-20 md:p-6">
        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-[#003F51] text-white p-4 rounded-lg shadow-md"
          >
            <h3 className="text-sm font-medium">Total Income</h3>
            <p className="text-2xl font-bold mt-1">
              ${summary.totalIncome.toLocaleString()}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-[#003F51] text-white p-4 rounded-lg shadow-md"
          >
            <h3 className="text-sm font-medium">Total Expenses</h3>
            <p className="text-2xl font-bold mt-1">
              ${summary.totalExpenses.toLocaleString()}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-[#FFE379] text-[#003F51] p-4 rounded-lg shadow-md"
          >
            <h3 className="text-sm font-medium">Monthly Savings</h3>
            <p className="text-2xl font-bold mt-1">
              ${summary.monthlySavings.toLocaleString()}
            </p>
          </motion.div>
        </section>

        {/* Expense Breakdown */}
        <section className="space-y-6 mb-6">
          {/* Pie Chart */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-[#003F51] mb-3">
              Spending by Category
            </h2>
            <div className="h-64 flex items-center justify-center">
              {/* Placeholder for Pie Chart */}
              <div className="text-center text-gray-500">
                [Pie Chart:{" "}
                {expenseBreakdown.categories
                  .map((c) => `${c.name}: $${c.value}`)
                  .join(", ")}
                ]
              </div>
            </div>
          </div>

          {/* Bar Graph */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-[#003F51] mb-3">
              Weekly Expenses
            </h2>
            <div className="h-64 flex items-center justify-center">
              {/* Placeholder for Bar Graph */}
              <div className="text-center text-gray-500">
                [Bar Graph: Week 1-5: $
                {expenseBreakdown.weeklyExpenses.join(", $")}]
              </div>
            </div>
          </div>
        </section>

        {/* Budget vs. Actual */}
        <section className="bg-white p-4 rounded-lg shadow-md mb-6">
          <h2 className="text-lg font-semibold text-[#003F51] mb-3">
            Budget vs. Actual
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#003F51] text-white">
                  <th className="p-2 text-left rounded-tl-lg">Category</th>
                  <th className="p-2 text-right">Budget</th>
                  <th className="p-2 text-right rounded-tr-lg">Actual</th>
                </tr>
              </thead>
              <tbody>
                {budgetVsActual.map((item, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-200 last:border-b-0 hover:bg-gray-100"
                  >
                    <td className="p-2">{item.category}</td>
                    <td className="p-2 text-right">
                      ${item.budget.toLocaleString()}
                    </td>
                    <td className="p-2 text-right ${item.actual > item.budget ? 'text-red-500' : 'text-green-500'}">
                      ${item.actual.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-[#003F51] mb-3">
            Recent Transactions
          </h2>
          <ul className="space-y-3">
            {recentTransactions.map((transaction, index) => (
              <li
                key={index}
                className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium">{transaction.category}</p>
                  <p className="text-xs text-gray-500">{transaction.date}</p>
                </div>
                <p className="text-sm font-semibold text-[#003F51]">
                  ${transaction.amount.toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
          {/* View All Button */}
          <button className="mt-4 w-full text-center text-[#003F51] hover:text-[#FFE379] font-medium text-sm">
            View All Transactions
          </button>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
