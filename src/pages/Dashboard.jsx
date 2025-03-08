import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { db, auth } from "../firebase-config";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  addDoc,
  getDocs,
} from "firebase/firestore";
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
    transactions: [],
  });
  const [budgetVsActual, setBudgetVsActual] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterMonth, setFilterMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const { currencySymbol, incomeCycles, budgetSettings } = useSettings();

  useEffect(() => {
    const fetchData = () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);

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

          const filteredTransactions = filterMonth
            ? transactionsData.filter((t) => {
                const date = new Date(t.date);
                const [year, month] = filterMonth.split("-");
                return (
                  date.getFullYear() === parseInt(year) &&
                  date.getMonth() === parseInt(month) - 1
                );
              })
            : transactionsData;

          const totalIncome = filteredTransactions
            .filter((t) => t.type === "income")
            .reduce((sum, t) => sum + t.amount, 0);
          const totalExpenses = filteredTransactions
            .filter((t) => t.type === "expense")
            .reduce((sum, t) => sum + t.amount, 0);
          const monthlySavings = totalIncome - totalExpenses;

          const categories = {};
          filteredTransactions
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

          setSummary({ totalIncome, totalExpenses, monthlySavings });
          setExpenseBreakdown({
            categories: categoryArray,
            transactions: filteredTransactions,
          });
          setRecentTransactions(filteredTransactions.slice(0, 4));
        },
        (err) => console.error("Error fetching transactions:", err)
      );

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
          setLoading(false);
        },
        (err) => {
          console.error("Error fetching budgets:", err);
          setLoading(false);
        }
      );

      return () => {
        unsubscribeTransactions();
        unsubscribeBudgets();
      };
    };

    fetchData();
  }, [filterMonth]);

  // Function to handle income cycle transactions
  useEffect(() => {
    const addIncomeCycleTransactions = async () => {
      const user = auth.currentUser;
      if (!user || !incomeCycles) return;

      const now = new Date();
      const transactionsCol = collection(db, "transactions");

      const cycles = [
        { ...incomeCycles.salary, id: "salary", name: "Salary" },
        ...(incomeCycles.recurring || []).map((cycle, index) => ({
          ...cycle,
          id: `recurring-${index}`,
        })),
      ];

      for (const cycle of cycles) {
        const { amount, frequency, day, name, id: cycleId } = cycle;
        if (!amount || day === null || day === undefined) continue;

        let targetDate;

        if (frequency === "monthly") {
          targetDate = new Date(now.getFullYear(), now.getMonth(), day);
          if (now.getDate() > day) {
            targetDate.setMonth(targetDate.getMonth() + 1); // Move to next month if day has passed
          }
        } else if (frequency === "weekly") {
          targetDate = new Date(now);
          const currentDay = now.getDay();
          const daysToTarget = (day - currentDay + 7) % 7 || 7; // Days until next occurrence
          targetDate.setDate(now.getDate() + daysToTarget);
          if (now.getDay() > day) {
            targetDate.setDate(targetDate.getDate() - 7); // Adjust if today is past the target day
            if (now.getDate() <= day) {
              targetDate.setDate(now.getDate() + daysToTarget); // Ensure it’s the next occurrence
            }
          }
        } else {
          continue;
        }

        const dateString = targetDate.toISOString().split("T")[0];
        const cycleIdentifier = `${cycleId}-${dateString}`;

        // Only add if today matches the target date
        if (
          now.getFullYear() === targetDate.getFullYear() &&
          now.getMonth() === targetDate.getMonth() &&
          now.getDate() === targetDate.getDate()
        ) {
          const existingQuery = query(
            transactionsCol,
            where("userId", "==", user.uid),
            where("cycleIdentifier", "==", cycleIdentifier)
          );
          const existingDocs = await getDocs(existingQuery);

          if (existingDocs.empty) {
            await addDoc(transactionsCol, {
              userId: user.uid,
              type: "income",
              amount: parseFloat(amount),
              category: name || "Income",
              date: dateString,
              timestamp: new Date().toISOString(),
              cycleIdentifier,
              description: `${frequency} income cycle`,
            });
            console.log(`Added income transaction for ${dateString}`);
          }
        }
      }
    };

    // Calculate time until next midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0); // Set to midnight
    const timeToMidnight = tomorrow - now;

    // Run initially and schedule daily at midnight
    addIncomeCycleTransactions();
    const timeout = setTimeout(() => {
      addIncomeCycleTransactions();
      const interval = setInterval(addIncomeCycleTransactions, 86400000); // 24 hours
      return () => clearInterval(interval); // Cleanup interval on unmount
    }, timeToMidnight);

    return () => clearTimeout(timeout); // Cleanup timeout on unmount
  }, [incomeCycles]);

  const applyFilter = () => {
    setIsFilterOpen(false);
  };

  const resetFilter = () => {
    setFilterMonth("");
    setIsFilterOpen(false);
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 text-gray-800 relative">
        <main className="p-4 pb-24 md:p-6 max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
            Dashboard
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
            filterMonth={filterMonth}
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
            filterMonth={filterMonth}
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
