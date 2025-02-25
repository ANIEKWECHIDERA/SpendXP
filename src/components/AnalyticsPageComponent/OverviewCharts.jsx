import React from "react";

const OverviewCharts = ({ transactions, currencySymbol }) => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const monthlyExpenses = Array(12).fill(0);
  expenses.forEach((t) => {
    const month = new Date(t.date).getMonth();
    monthlyExpenses[month] += t.amount;
  });

  const savingsTrend = Array(12).fill(0);
  const now = new Date();
  const currentMonth = now.getMonth();
  transactions.forEach((t) => {
    const monthDiff =
      (now.getFullYear() - new Date(t.date).getFullYear()) * 12 +
      (currentMonth - new Date(t.date).getMonth());
    if (monthDiff >= 0 && monthDiff < 12) {
      savingsTrend[monthDiff] += t.type === "income" ? t.amount : -t.amount;
    }
  });

  return (
    <section className="space-y-6 mb-6">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-[#003F51] mb-3">
          Total Expenses by Month
        </h2>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center text-gray-500">
            [Bar Chart:{" "}
            {monthlyExpenses
              .map((val, i) => `Month ${i + 1}: ${currencySymbol}${val}`)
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
              .map((val, i) => `Month ${i + 1}: ${currencySymbol}${val}`)
              .join(", ")}
            ]
          </div>
        </div>
      </div>
    </section>
  );
};

export default OverviewCharts;
