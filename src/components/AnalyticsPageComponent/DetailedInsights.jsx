import React, { useMemo } from "react";

const DetailedInsights = ({
  transactions,
  currencySymbol,
  monthlySavingsGoal = 0,
  monthlyExpenseLimit = 0,
}) => {
  const expenses = transactions.filter((t) => t.type === "expense");
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpenses;

  const percentSpent =
    totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(1) : 0;
  const percentSaved =
    totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0;
  const savingsVsGoal =
    monthlySavingsGoal > 0
      ? ((savings / monthlySavingsGoal) * 100).toFixed(1)
      : 0;
  const expensesVsLimit =
    monthlyExpenseLimit > 0
      ? ((totalExpenses / monthlyExpenseLimit) * 100).toFixed(1)
      : 0;

  const spendingByCategory = useMemo(() => {
    return expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  }, [expenses]);
  const highestSpendingCategory = Object.entries(spendingByCategory).reduce(
    (max, [cat, amount]) =>
      amount > max.amount ? { category: cat, amount } : max,
    { category: "None", amount: 0 }
  );

  const transactionDays = useMemo(() => {
    const dates = expenses.map((t) => new Date(t.date).toDateString());
    return new Set(dates).size || 1;
  }, [expenses]);
  const transactionWeeks = Math.ceil(transactionDays / 7) || 1;
  const transactionMonths = Math.ceil(transactionDays / 30) || 1;
  const avgDailySpend = (totalExpenses / transactionDays).toLocaleString(
    undefined,
    { maximumFractionDigits: 2 }
  );
  const avgWeeklySpend = (totalExpenses / transactionWeeks).toLocaleString(
    undefined,
    { maximumFractionDigits: 2 }
  );
  const avgMonthlySpend = (totalExpenses / transactionMonths).toLocaleString(
    undefined,
    { maximumFractionDigits: 2 }
  );

  const recommendations = [
    highestSpendingCategory.amount > totalExpenses * 0.4
      ? `Your top category, ${highestSpendingCategory.category}, takes up ${(
          (highestSpendingCategory.amount / totalExpenses) *
          100
        ).toFixed(1)}% of expenses. Cutting 15% could save ${currencySymbol}${(
          highestSpendingCategory.amount * 0.15
        ).toLocaleString(undefined, { maximumFractionDigits: 2 })} monthly.`
      : "Spending is well-distributed across categories.",
    totalExpenses > monthlyExpenseLimit && monthlyExpenseLimit > 0
      ? `You’re ${expensesVsLimit}% over your ${currencySymbol}${monthlyExpenseLimit.toLocaleString()} expense limit. Reduce by ${currencySymbol}${(
          totalExpenses - monthlyExpenseLimit
        ).toLocaleString()} to stay on track.`
      : monthlyExpenseLimit > 0
      ? `You’re under your ${currencySymbol}${monthlyExpenseLimit.toLocaleString()} limit by ${currencySymbol}${(
          monthlyExpenseLimit - totalExpenses
        ).toLocaleString()}—great job!`
      : "",
    savings < monthlySavingsGoal && monthlySavingsGoal > 0
      ? `You’re ${currencySymbol}${(
          monthlySavingsGoal - savings
        ).toLocaleString()} below your ${currencySymbol}${monthlySavingsGoal.toLocaleString()} savings goal. Cut back by ${currencySymbol}${(
          monthlySavingsGoal - savings
        ).toLocaleString()} to meet it.`
      : monthlySavingsGoal > 0
      ? `You’ve exceeded your ${currencySymbol}${monthlySavingsGoal.toLocaleString()} savings goal by ${currencySymbol}${(
          savings - monthlySavingsGoal
        ).toLocaleString()}—awesome!`
      : "",
    totalExpenses > totalIncome * 0.85
      ? `Spending is ${percentSpent}% of income. Trim ${currencySymbol}${(
          totalExpenses * 0.1
        ).toLocaleString()} from discretionary items to boost savings.`
      : "Your savings buffer is solid—well done!",
  ].filter(Boolean);

  return (
    <section className="bg-white p-4 rounded-lg shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3 sm:text-xl sm:mb-4">
        Detailed Insights
      </h2>
      <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-6 sm:space-y-0">
        <div>
          <h3 className="text-base font-medium text-[#003F51] mb-2 sm:text-lg">
            Financial Summary
          </h3>
          <dl className="space-y-1 text-sm text-gray-700 sm:space-y-2">
            <div className="flex justify-between">
              <dt>Total Income:</dt>
              <dd className="font-semibold">
                {currencySymbol}
                {totalIncome.toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Total Expenses:</dt>
              <dd className="font-semibold">
                {currencySymbol}
                {totalExpenses.toLocaleString()} ({percentSpent}%)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Savings:</dt>
              <dd
                className={`font-semibold ${
                  savings < 0 ? "text-red-500" : "text-green-500"
                }`}
              >
                {currencySymbol}
                {savings.toLocaleString()} ({percentSaved}%)
              </dd>
            </div>
            {monthlySavingsGoal > 0 && (
              <div className="flex justify-between">
                <dt>Savings Goal:</dt>
                <dd className="font-semibold">
                  {currencySymbol}
                  {monthlySavingsGoal.toLocaleString()} ({savingsVsGoal}%)
                </dd>
              </div>
            )}
            {monthlyExpenseLimit > 0 && (
              <div className="flex justify-between">
                <dt>Expense Limit:</dt>
                <dd className="font-semibold">
                  {currencySymbol}
                  {monthlyExpenseLimit.toLocaleString()} ({expensesVsLimit}%)
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Top Category:</dt>
              <dd className="font-semibold">
                {highestSpendingCategory.category} ({currencySymbol}
                {highestSpendingCategory.amount.toLocaleString()})
              </dd>
            </div>
          </dl>
        </div>
        <div>
          <h3 className="text-base font-medium text-[#003F51] mb-2 sm:text-lg">
            Average Spending Over Time
          </h3>
          <dl className="space-y-1 text-sm text-gray-700 sm:space-y-2">
            <div className="flex justify-between">
              <dt>Daily Avg:</dt>
              <dd className="font-semibold">
                {currencySymbol}
                {avgDailySpend}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Weekly Avg:</dt>
              <dd className="font-semibold">
                {currencySymbol}
                {avgWeeklySpend}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Monthly Avg:</dt>
              <dd className="font-semibold">
                {currencySymbol}
                {avgMonthlySpend}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="mt-4 sm:mt-6">
        <h3 className="text-base font-medium text-[#003F51] mb-2 sm:text-lg">
          Personalized Recommendations
        </h3>
        <ul className="list-disc pl-4 text-sm text-gray-600 space-y-1 sm:pl-5 sm:space-y-2">
          {recommendations.length > 0 ? (
            recommendations.map((rec, index) => <li key={index}>{rec}</li>)
          ) : (
            <li>No specific recommendations—keep tracking your spending!</li>
          )}
        </ul>
      </div>
    </section>
  );
};

export default DetailedInsights;
