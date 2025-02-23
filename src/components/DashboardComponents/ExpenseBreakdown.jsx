import React from "react";

const ExpenseBreakdown = ({ expenseBreakdown }) => {
  return (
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
            [Bar Graph: Week 1-5: ${expenseBreakdown.weeklyExpenses.join(", $")}
            ]
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExpenseBreakdown;
