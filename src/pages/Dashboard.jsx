import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { db, auth } from "../firebase-config";
import { collection, onSnapshot, query, where, doc } from "firebase/firestore"; // Updated imports
import { IoMdAdd } from "react-icons/io";
import { IoFilter } from "react-icons/io5";
import SummaryCards from "../components/DashboardComponents/SummaryCard";
import ExpenseBreakdown from "../components/DashboardComponents/ExpenseBreakdown";
import BudgetVsActual from "../components/DashboardComponents/BudgetvsActual";
import RecentTransactions from "../components/DashboardComponents/RecentTransactions";
import FilterModal from "../components/DashboardComponents/FilterModal";
import Header from "../components/Header";
import { useSettings } from "../Context/CurrencyContext";

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    monthlySavings: 0,
  });
  const [expenseBreakdown, setExpenseBreakdown] = useState({
    categories: [],
    weeklyExpenses: [],
  });
  const [budgetVsActual, setBudgetVsActual] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterMonth, setFilterMonth] = useState("");
  const [loading, setLoading] = useState(true); // Added for loading state
  const { currencySymbol, incomeCycles, budgetSettings } = useSettings();

  useEffect(() => {
    const fetchData = () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);

      // Real-time listener for transactions
      const transactionsQuery = query(
        collection(db, "transactions"),
        where("userId", "==", user.uid)
      );
      const unsubscribeTransactions = onSnapshot(
        transactionsQuery,
        (snapshot) => {
          const transactionsData = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          const totalIncome = transactionsData
            .filter((t) => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);
          const totalExpenses = transactionsData
            .filter((t) => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);
          const monthlySavings = totalIncome - totalExpenses;

          const categories = {};
          transactionsData
            .filter((t) => t.type === "expense")
            .forEach((t) => {
              categories[t.category] = (categories[t.category] || 0) + t.amount;
            });
          const categoryArray = Object.entries(categories).map(
            ([name, value]) => ({
              name,
              value,
            })
          );
          const weeklyExpenses = [500, 600, 700, 800, 600]; // Mock; replace with real logic

          setSummary({ totalIncome, totalExpenses, monthlySavings });
          setExpenseBreakdown({ categories: categoryArray, weeklyExpenses });
          setRecentTransactions(transactionsData.slice(0, 4));
        },
        (err) => console.error("Error fetching transactions:", err)
      );

      // Real-time listener for budgets
      const unsubscribeBudgets = onSnapshot(
        doc(db, "budgets", user.uid),
        (docSnapshot) => {
          const budgets = docSnapshot.exists()
            ? docSnapshot.data().budgets
            : [];
          const updatedBudgets = budgets.map((b) => ({
            ...b,
            actual:
              expenseBreakdown.categories.find((c) => c.name === b.category)
                ?.value || 0,
          }));
          setBudgetVsActual(updatedBudgets);
          setLoading(false); // Set loading false after both fetches complete
        },
        (err) => {
          console.error("Error fetching budgets:", err);
          setLoading(false); // Ensure loading stops even on error
        }
      );

      return () => {
        unsubscribeTransactions();
        unsubscribeBudgets();
      };
    };

    fetchData();
  }, []); // Dependency ensures budgets update with categories

  const applyFilter = () => {
    setIsFilterOpen(false);
  };

  const resetFilter = () => {
    setFilterMonth("");
    applyFilter();
  };

  return (
    <>
      <Header />
      {/* SummaryCards.jsx snippet */}
      {budgetSettings.monthlyExpenseLimit > 0 &&
        summary.totalExpenses > budgetSettings.monthlyExpenseLimit && (
          <p className="text-red-500 text-sm mt-1">Expenses exceed limit!</p>
        )}
      <div className="min-h-screen bg-gray-50 text-gray-800 relative">
        <main className="p-4 pb-20 md:p-6 max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
            DashBoard
          </h1>
          <SummaryCards
            summary={summary}
            currencySymbol={currencySymbol}
            loading={loading}
          />
          <ExpenseBreakdown
            expenseBreakdown={expenseBreakdown}
            currencySymbol={currencySymbol}
            loading={loading}
          />
          <BudgetVsActual
            budgetVsActual={budgetVsActual}
            setBudgetVsActual={setBudgetVsActual}
            currencySymbol={currencySymbol}
            loading={loading}
          />
          <RecentTransactions
            recentTransactions={recentTransactions}
            currencySymbol={currencySymbol}
            loading={loading}
          />
        </main>
        <div className="flex flex-col-reverse items-end gap-4 fixed bottom-6 right-6">
          <Link to="/input">
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] transition-colors duration-200"
              aria-label="Add expense or income"
            >
              <IoMdAdd size={24} />
            </motion.button>
          </Link>
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsFilterOpen(true)}
            className="bg-[#003F51] text-white p-4 rounded-full shadow-lg hover:bg-[#084757] transition-colors duration-200"
            aria-label="Filter dashboard data"
          >
            <IoFilter size={24} />
          </motion.button>
        </div>
        <FilterModal
          isOpen={isFilterOpen}
          setIsOpen={setIsFilterOpen}
          filterMonth={filterMonth}
          setFilterMonth={setFilterMonth}
          onApplyFilter={applyFilter}
          onResetFilter={resetFilter}
        />
      </div>
    </>
  );
};

export default Dashboard;
