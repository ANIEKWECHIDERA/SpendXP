import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { IoMdAdd } from "react-icons/io";
import Header from "../components/Header";
import ExpenseBreakdown from "../components/DashboardComponents/ExpenseBreakdown";
import SummaryCard from "../components/DashboardComponents/SummaryCard";
import BudgetvsActual from "../components/DashboardComponents/BudgetvsActual";
import RecentTransactions from "../components/DashboardComponents/RecentTransactions";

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
    <div className="min-h-screen bg-gray-50 text-gray-800 relative">
      <Header />
      {/* Main Content */}
      <main className="p-4 pb-20 md:p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
          DashBoard
        </h1>
        {/* Summary Cards */}
        <SummaryCard summary={summary} />
        {/* Expense Breakdown */}
        <ExpenseBreakdown expenseBreakdown={expenseBreakdown} />
        {/* Budget vs. Actual */}
        <BudgetvsActual budgetVsActual={budgetVsActual} />

        {/* Recent Transactions */}
        <RecentTransactions recentTransactions={recentTransactions} />
      </main>

      {/* Floating Add Button */}
      <Link to="/input">
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] transition-colors duration-200"
          aria-label="Add expense or income"
        >
          <IoMdAdd size={24} />
        </motion.button>
      </Link>
    </div>
  );
};

export default Dashboard;
