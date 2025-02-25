import React from "react";
import { motion } from "framer-motion";

const SummaryCards = ({ summary, currencySymbol }) => {
  return (
    <section className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-3">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#003F51] text-white p-4 rounded-lg shadow-md"
      >
        <h3 className="text-sm font-medium">Total Income</h3>
        <p className="text-2xl font-bold mt-1">
          {currencySymbol}
          {summary.totalIncome.toLocaleString()}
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
          {currencySymbol}
          {summary.totalExpenses.toLocaleString()}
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
          {currencySymbol}
          {summary.monthlySavings.toLocaleString()}
        </p>
      </motion.div>
    </section>
  );
};

export default SummaryCards;
