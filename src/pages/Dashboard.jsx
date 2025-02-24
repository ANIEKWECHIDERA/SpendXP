import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
// import { db } from "../firebase-config"; // Adjust path
// import { collection, getDocs } from "firebase/firestore";
// import { auth } from "../firebase-config"; // Adjust path
import { IoMdAdd } from "react-icons/io";
import { IoFilter } from "react-icons/io5";
import SummaryCards from "../components/DashboardComponents/SummaryCard";
import ExpenseBreakdown from "../components/DashboardComponents/ExpenseBreakdown";
import BudgetVsActual from "../components/DashboardComponents/BudgetvsActual";
import RecentTransactions from "../components/DashboardComponents/RecentTransactions";
import FilterModal from "../components/DashboardComponents/FilterModal";
import Header from "../components/Header";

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
  const [budgetVsActual, setBudgetVsActual] = useState([]); // Empty by default
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterMonth, setFilterMonth] = useState("");

  // Fetch data from Firestore (no default budgets)
  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // Fetch transactions
      const transactionsRef = collection(db, "transactions");
      const transactionsSnapshot = await getDocs(transactionsRef);
      const transactionsData = transactionsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Process Transactions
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
      const categoryArray = Object.entries(categories).map(([name, value]) => ({
        name,
        value,
      }));

      const weeklyExpenses = [500, 600, 700, 800, 600]; // Mock; replace with real weekly logic

      setSummary({ totalIncome, totalExpenses, monthlySavings });
      setExpenseBreakdown({ categories: categoryArray, weeklyExpenses });
      setRecentTransactions(transactionsData.slice(0, 4));

      // Fetch budgets (no defaults set here)
      const budgetsRef = collection(db, "budgets");
      const budgetsSnapshot = await getDocs(budgetsRef);
      const budgetDoc = budgetsSnapshot.docs.find((doc) => doc.id === user.uid);
      const budgets = budgetDoc ? budgetDoc.data().budgets : [];
      setBudgetVsActual(
        budgets.map((b) => ({
          ...b,
          actual: categories[b.category] || 0,
        }))
      );
    };

    fetchData();
  }, []);

  // Mock filter function (replace with real Firestore filtering)
  const applyFilter = () => {
    if (!filterMonth) {
      // Reset logic would fetch all data again; for now, we leave as-is
    } else {
      const filteredSummary = {
        totalIncome: summary.totalIncome * 0.8,
        totalExpenses: summary.totalExpenses * 0.8,
        monthlySavings: summary.monthlySavings * 0.8,
      };
      const filteredExpenseBreakdown = {
        categories: expenseBreakdown.categories.map((c) => ({
          ...c,
          value: c.value * 0.8,
        })),
        weeklyExpenses: expenseBreakdown.weeklyExpenses.map((w) => w * 0.8),
      };
      const filteredBudgetVsActual = budgetVsActual.map((item) => ({
        ...item,
        budget: item.budget,
        actual: item.actual * 0.8,
      }));
      const filteredTransactions = recentTransactions.map((t) => ({
        ...t,
        amount: t.amount * 0.8,
        date: "2025-01-" + t.date.split("-")[2],
      }));

      setSummary(filteredSummary);
      setExpenseBreakdown(filteredExpenseBreakdown);
      setBudgetVsActual(filteredBudgetVsActual);
      setRecentTransactions(filteredTransactions);
    }
    setIsFilterOpen(false);
  };

  // Reset filter
  const resetFilter = () => {
    setFilterMonth("");
    applyFilter();
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 text-gray-800 relative">
        <main className="p-4 pb-20 md:p-6">
          <SummaryCards summary={summary} />
          <ExpenseBreakdown expenseBreakdown={expenseBreakdown} />
          <BudgetVsActual
            budgetVsActual={budgetVsActual}
            setBudgetVsActual={setBudgetVsActual}
          />
          <RecentTransactions recentTransactions={recentTransactions} />
        </main>

        {/* Floating Add Button */}
        <div className="flex flex-col-reverse items-end gap-4 fixed bottom-6 right-6">
          {/* Floating Add Button */}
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

          {/* Floating Filter Button */}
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

        {/* Filter Modal */}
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
