import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase-config";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import OverviewCharts from "../components/AnalyticsPageComponent/OverviewCharts";
import DetailedInsights from "../components/AnalyticsPageComponent/DetailedInsights";
import FilterModal from "../components/AnalyticsPageComponent/FilterModal";
import { useSettings } from "../Context/CurrencyContext";

const AnalyticsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [savingsBudget, setSavingsBudget] = useState(0);
  const [filters, setFilters] = useState({
    dateRange: "all",
    category: "",
    amountMin: "",
    amountMax: "",
  });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { currencySymbol, incomeCycles, budgetSettings } = useSettings();

  // Fetch transactions and savings budget from Firestore
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Fetch Transactions for the current user
        const transactionsQuery = query(
          collection(db, "transactions"),
          where("userId", "==", user.uid)
        );
        const transactionsSnapshot = await getDocs(transactionsQuery);
        const transactionsData = transactionsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTransactions(transactionsData);

        // Fetch Savings Budget for the current user
        const budgetDoc = await getDoc(doc(db, "budgets", user.uid));
        const budgetData = budgetDoc.exists()
          ? budgetDoc.data()
          : { savingsGoal: 0 };
        setSavingsBudget(budgetData.savingsGoal || 0); // Assuming savingsGoal is a field; adjust if different
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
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
    setIsFilterModalOpen(false);
  };

  return (
    <>
      <Header />
      <div className="bg-gray-50 min-h-screen p-4 relative">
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
              <OverviewCharts
                transactions={filteredTransactions}
                currencySymbol={currencySymbol}
              />
              <DetailedInsights
                transactions={filteredTransactions}
                savingsBudget={budgetSettings.monthlySavingsGoal}
                currencySymbol={currencySymbol}
                monthlyExpenseLimit={budgetSettings.monthlyExpenseLimit}
              />
            </>
          )}
        </motion.div>

        {/* Floating Filter Button */}
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="fixed bottom-6 right-6 bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#002F3D] transition-colors duration-150"
          aria-label="Open filters"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
        </button>

        {/* Filter Modal */}
        <FilterModal
          isOpen={isFilterModalOpen}
          setIsOpen={setIsFilterModalOpen}
          filters={filters}
          setFilters={setFilters}
          categories={[...new Set(transactions.map((t) => t.category))]}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />
      </div>
    </>
  );
};

export default AnalyticsPage;
