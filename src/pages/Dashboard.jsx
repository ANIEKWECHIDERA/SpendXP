import React from "react";

import SummaryCard from "../components/DashboardComponents/SummaryCard";
import Header from "../components/HomeComponents/Header";
import ExpenseBreakdown from "../components/DashboardComponents/ExpenseBreakdown";
import BudgetvsActual from "../components/DashboardComponents/BudgetvsActual";
import RecentTransactions from "../components/DashboardComponents/RecentTransactions";

const Dashboard = () => {
  // Mock data for the dashboard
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
    <div className="bg-gray-50">
      <Header />
      <div className="min-h-screen  text-gray-800 max-w-4xl mx-auto">
        {/* Main Content */}
        <main className="p-4 pb-20 md:p-6">
          <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
            DashBoard
          </h1>
          <SummaryCard summary={summary} />

          <ExpenseBreakdown expenseBreakdown={expenseBreakdown} />

          <BudgetvsActual budgetVsActual={budgetVsActual} />

          <RecentTransactions recentTransactions={recentTransactions} />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
