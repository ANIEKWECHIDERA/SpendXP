import React, { useState, useEffect } from "react";
// import { db } from "../firebase-config"; // Adjust path to your Firebase config
// import { collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/HomeComponents/Header";

const AnalyticsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({
    dateRange: "all",
    category: "",
    amountMin: "",
    amountMax: "",
  });
  const [loading, setLoading] = useState(true);

  // Fetch transactions from Firestore
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, "transactions"));
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions(data);
      } catch (err) {
        console.error("Error fetching transactions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  // Filter transactions
  const filteredTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    const now = new Date();
    const amount = t.amount;

    if (filters.dateRange === "month") {
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }
    if (filters.dateRange === "year") {
      return date.getFullYear() === now.getFullYear();
    }
    if (filters.category && t.category !== filters.category) return false;
    if (filters.amountMin && amount < parseFloat(filters.amountMin))
      return false;
    if (filters.amountMax && amount > parseFloat(filters.amountMax))
      return false;
    return true;
  });

  // Calculate analytics
  const expenses = filteredTransactions.filter((t) => t.type === "expense");
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpenses;

  // Percentage calculations
  const percentSpent =
    totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(2) : 0;
  const percentSaved =
    totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(2) : 0;

  // Spending by category
  const spendingByCategory = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  const highestSpendingCategory = Object.entries(spendingByCategory).reduce(
    (max, [cat, amount]) =>
      amount > max.amount ? { category: cat, amount } : max,
    { category: "", amount: 0 }
  );

  // Time-based spending
  const now = new Date();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const daysInYear = now.getFullYear() % 4 === 0 ? 366 : 365;
  const dailySpend = (totalExpenses / daysInMonth).toFixed(2);
  const weeklySpend = (totalExpenses / (daysInMonth / 7)).toFixed(2);
  const monthlySpend = totalExpenses.toFixed(2);
  const yearlySpend = filteredTransactions
    .filter(
      (t) =>
        t.type === "expense" &&
        new Date(t.date).getFullYear() === now.getFullYear()
    )
    .reduce((sum, t) => sum + t.amount, 0)
    .toFixed(2);

  // Monthly expenses for chart
  const monthlyExpenses = Array(12).fill(0);
  expenses.forEach((t) => {
    const month = new Date(t.date).getMonth();
    monthlyExpenses[month] += t.amount;
  });

  // Savings trend (last 12 months)
  const savingsTrend = Array(12).fill(0);
  const currentMonth = now.getMonth();
  filteredTransactions.forEach((t) => {
    const monthDiff =
      (now.getFullYear() - new Date(t.date).getFullYear()) * 12 +
      (currentMonth - new Date(t.date).getMonth());
    if (monthDiff >= 0 && monthDiff < 12) {
      savingsTrend[monthDiff] += t.type === "income" ? t.amount : -t.amount;
    }
  });

  // Recommendations
  const recommendations = [
    highestSpendingCategory.amount > totalExpenses * 0.3
      ? `You can save $${(highestSpendingCategory.amount * 0.2).toFixed(
          2
        )} by reducing spending on ${highestSpendingCategory.category}.`
      : "Your spending is well-balanced. Keep it up!",
    totalExpenses > totalIncome * 0.8
      ? "Consider cutting back on non-essential spending to boost savings."
      : "Great job maintaining a healthy savings rate!",
    dailySpend > 50
      ? "Try reducing daily expenses by 10% to save more each month."
      : "",
  ].filter(Boolean);

  // Categories for filter
  const categories = [...new Set(transactions.map((t) => t.category))];

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      dateRange: "all",
      category: "",
      amountMin: "",
      amountMax: "",
    });
  };

  return (
    <>
      <Header />
      <div className="bg-gray-50 min-h-screen p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
            Analytics
          </h1>

          {loading ? (
            <p className="text-center text-gray-500">Loading analytics...</p>
          ) : (
            <>
              {/* Filters */}
              <section className="bg-white p-4 rounded-lg shadow-md mb-6">
                <h2 className="text-lg font-semibold text-[#003F51] mb-3">
                  Filters
                </h2>
                <div className="space-y-4 md:flex md:gap-4 md:space-y-0">
                  <div className="flex-1">
                    <label
                      htmlFor="dateRange"
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Date Range
                    </label>
                    <select
                      id="dateRange"
                      name="dateRange"
                      value={filters.dateRange}
                      onChange={handleFilterChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="all">All Time</option>
                      <option value="month">This Month</option>
                      <option value="year">This Year</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label
                      htmlFor="category"
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Category
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={filters.category}
                      onChange={handleFilterChange}
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label
                      htmlFor="amountMin"
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Min Amount
                    </label>
                    <input
                      type="number"
                      id="amountMin"
                      name="amountMin"
                      value={filters.amountMin}
                      onChange={handleFilterChange}
                      placeholder="0"
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="flex-1">
                    <label
                      htmlFor="amountMax"
                      className="block text-sm font-medium text-[#003F51]"
                    >
                      Max Amount
                    </label>
                    <input
                      type="number"
                      id="amountMax"
                      name="amountMax"
                      value={filters.amountMax}
                      onChange={handleFilterChange}
                      placeholder="∞"
                      className="mt-1 w-full p-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
                <button
                  onClick={handleResetFilters}
                  className="mt-4 w-full py-2 bg-[#FFE379] text-[#003F51] rounded-md font-medium hover:bg-[#FFD94C] transition-colors duration-150"
                >
                  Reset Filters
                </button>
              </section>

              {/* Overview Charts */}
              <section className="space-y-6 mb-6">
                <div className="bg-white p-4 rounded-lg shadow-md">
                  <h2 className="text-lg font-semibold text-[#003F51] mb-3">
                    Total Expenses by Month
                  </h2>
                  <div className="h-64 flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      [Bar Chart:{" "}
                      {monthlyExpenses
                        .map((val, i) => `Month ${i + 1}: $${val}`)
                        .join(", ")}
                      ]
                    </div>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-md">
                  <h2 className="text-lg font-semibold text-[#003F51] mb-3">
                    Savings Trend
                  </h2>
                  <div className="h-64 flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      [Line Chart:{" "}
                      {savingsTrend
                        .map((val, i) => `Month ${i + 1}: $${val}`)
                        .join(", ")}
                      ]
                    </div>
                  </div>
                </div>
              </section>

              {/* Detailed Insights */}
              <section className="bg-white p-4 rounded-lg shadow-md">
                <h2 className="text-lg font-semibold text-[#003F51] mb-3">
                  Detailed Insights
                </h2>
                <div className="space-y-4">
                  {/* Spending Patterns */}
                  <div>
                    <h3 className="text-md font-medium text-[#003F51]">
                      Spending Patterns
                    </h3>
                    <p className="text-sm text-gray-600">
                      Highest Spending Category:{" "}
                      <span className="font-semibold">
                        {highestSpendingCategory.category}
                      </span>{" "}
                      (${highestSpendingCategory.amount.toFixed(2)})
                    </p>
                    <p className="text-sm text-gray-600">
                      Total Income: ${totalIncome.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Spent: ${totalExpenses.toFixed(2)} ({percentSpent}% of
                      income)
                    </p>
                    <p className="text-sm text-gray-600">
                      Saved: ${savings.toFixed(2)} ({percentSaved}% of income)
                    </p>
                  </div>
                  {/* Time-Based Spending */}
                  <div>
                    <h3 className="text-md font-medium text-[#003F51]">
                      Spending Over Time
                    </h3>
                    <p className="text-sm text-gray-600">
                      Daily: ${dailySpend}
                    </p>
                    <p className="text-sm text-gray-600">
                      Weekly: ${weeklySpend}
                    </p>
                    <p className="text-sm text-gray-600">
                      Monthly: ${monthlySpend}
                    </p>
                    <p className="text-sm text-gray-600">
                      Yearly: ${yearlySpend}
                    </p>
                  </div>
                  {/* Recommendations */}
                  <div>
                    <h3 className="text-md font-medium text-[#003F51]">
                      Recommendations
                    </h3>
                    <ul className="text-sm text-gray-600 italic space-y-1">
                      {recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default AnalyticsPage;
