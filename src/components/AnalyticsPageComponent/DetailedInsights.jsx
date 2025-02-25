import React from "react";

const DetailedInsights = ({ transactions, savingsBudget, currencySymbol }) => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpenses;

  const percentSpent =
    totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(2) : 0;
  const percentSaved =
    totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(2) : 0;
  const savingsVsBudgetPercent =
    savingsBudget > 0 ? ((savings / savingsBudget) * 100).toFixed(2) : 0;

  const spendingByCategory = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  const highestSpendingCategory = Object.entries(spendingByCategory).reduce(
    (max, [cat, amount]) =>
      amount > max.amount ? { category: cat, amount } : max,
    { category: "", amount: 0 }
  );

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
  const yearlySpend = transactions
    .filter(
      (t) =>
        t.type === "expense" &&
        new Date(t.date).getFullYear() === now.getFullYear()
    )
    .reduce((sum, t) => sum + t.amount, 0)
    .toFixed(2);

  const recommendations = [
    highestSpendingCategory.amount > totalExpenses * 0.3
      ? `You can save ${currencySymbol}${(
          highestSpendingCategory.amount * 0.2
        ).toFixed(2)} by reducing spending on ${
          highestSpendingCategory.category
        }.`
      : "Your spending is well-balanced. Keep it up!",
    totalExpenses > totalIncome * 0.8
      ? "Consider cutting back on non-essential spending to boost savings."
      : "Great job maintaining a healthy savings rate!",
    dailySpend > 50
      ? "Try reducing daily expenses by 10% to save more each month."
      : "",
    savings < savingsBudget
      ? `You're ${currencySymbol}${(savingsBudget - savings).toFixed(
          2
        )} below your savings goal. Cut back on discretionary spending.`
      : "You’ve exceeded your savings goal—well done!",
  ].filter(Boolean);

  return (
    <section className="bg-white p-4 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3">
        Detailed Insights
      </h2>
      <div className="space-y-4">
        <div>
          <h3 className="text-md font-medium text-[#003F51]">
            Spending Patterns
          </h3>
          <p className="text-sm text-gray-600">
            Highest Spending Category:{" "}
            <span className="font-semibold">
              {highestSpendingCategory.category}
            </span>{" "}
            ({currencySymbol}
            {highestSpendingCategory.amount.toFixed(2)})
          </p>
          <p className="text-sm text-gray-600">
            Total Income: {currencySymbol}
            {totalIncome.toFixed(2)}
          </p>
          <p className="text-sm text-gray-600">
            Spent: {currencySymbol}
            {totalExpenses.toFixed(2)} ({percentSpent}% of income)
          </p>
          <p className="text-sm text-gray-600">
            Saved: {currencySymbol}
            {savings.toFixed(2)} ({percentSaved}% of income)
          </p>
          <p className="text-sm text-gray-600">
            Savings Goal: {currencySymbol}
            {savingsBudget.toFixed(2)} ({savingsVsBudgetPercent}% achieved)
          </p>
        </div>
        <div>
          <h3 className="text-md font-medium text-[#003F51]">
            Spending Over Time
          </h3>
          <p className="text-sm text-gray-600">
            Daily: {currencySymbol}
            {dailySpend}
          </p>
          <p className="text-sm text-gray-600">
            Weekly: {currencySymbol}
            {weeklySpend}
          </p>
          <p className="text-sm text-gray-600">
            Monthly: {currencySymbol}
            {monthlySpend}
          </p>
          <p className="text-sm text-gray-600">
            Yearly: {currencySymbol}
            {yearlySpend}
          </p>
        </div>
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
  );
};

export default DetailedInsights;
