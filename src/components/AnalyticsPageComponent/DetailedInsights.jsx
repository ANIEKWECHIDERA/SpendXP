/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { useSettings } from "../../Context/CurrencyContext";

const DetailedInsights = ({
  transactions,
  monthlySavingsGoal = 0,
  monthlyExpenseLimit = 0,
  filters,
  hasAnyTransactions = false,
}) => {
  const { formatDisplayAmount } = useSettings();
  const expenses = transactions.filter((transaction) => transaction.type === "expense");
  const totalExpenses = expenses.reduce(
    (sum, transaction) => sum + transaction.amount,
    0
  );
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const savings = totalIncome - totalExpenses;
  const hasTransactions = transactions.length > 0;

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
    return expenses.reduce((acc, transaction) => {
      acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount;
      return acc;
    }, {});
  }, [expenses]);

  const topCategories = useMemo(() => {
    return Object.entries(spendingByCategory)
      .sort(([, amountA], [, amountB]) => amountB - amountA)
      .slice(0, 3)
      .map(([category, amount]) => ({
        category,
        amount,
        share: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }));
  }, [spendingByCategory, totalExpenses]);

  const highestSpendingCategory = topCategories[0] || {
    category: "None",
    amount: 0,
    share: 0,
  };

  const selectedPeriod = useMemo(() => {
    if (filters?.startDate || filters?.endDate) {
      const transactionDates = transactions.map(
        (transaction) => new Date(transaction.date)
      );

      const start = filters.startDate
        ? new Date(filters.startDate)
        : transactionDates.length
        ? new Date(Math.min(...transactionDates))
        : new Date();
      const end = filters.endDate
        ? new Date(filters.endDate)
        : transactionDates.length
        ? new Date(Math.max(...transactionDates))
        : start;

      return { start, end };
    }

    if (!transactions.length) return null;

    const sortedDates = transactions
      .map((transaction) => new Date(transaction.date))
      .sort((dateA, dateB) => dateA - dateB);

    return {
      start: sortedDates[0],
      end: sortedDates[sortedDates.length - 1],
    };
  }, [filters, transactions]);

  const periodDays = useMemo(() => {
    if (!selectedPeriod) return 1;
    const diffInMs = selectedPeriod.end - selectedPeriod.start;
    return Math.max(Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1, 1);
  }, [selectedPeriod]);

  const periodWeeks = Math.max(Math.ceil(periodDays / 7), 1);
  const periodMonths = Math.max(Math.ceil(periodDays / 30), 1);

  const strongestSavingOpportunity = highestSpendingCategory.amount
    ? {
        category: highestSpendingCategory.category,
        amount: highestSpendingCategory.amount * 0.1,
      }
    : null;

  const recommendations = [
    highestSpendingCategory.amount > totalExpenses * 0.4
      ? `Your top category, ${highestSpendingCategory.category}, takes up ${highestSpendingCategory.share.toFixed(
          1
        )}% of expenses. Cutting 15% could save ${formatDisplayAmount(
          highestSpendingCategory.amount * 0.15
        )}.`
      : totalExpenses > 0
      ? "Spending is relatively balanced across categories, so smaller cuts in a few places may work better than one big cut."
      : "",
    totalExpenses > monthlyExpenseLimit && monthlyExpenseLimit > 0
      ? `You're ${expensesVsLimit}% over your ${formatDisplayAmount(
          monthlyExpenseLimit
        )} expense limit. Reducing expenses by ${formatDisplayAmount(
          totalExpenses - monthlyExpenseLimit
        )} would bring you back on target.`
      : monthlyExpenseLimit > 0
      ? `You're under your ${formatDisplayAmount(
          monthlyExpenseLimit
        )} expense limit by ${formatDisplayAmount(
          monthlyExpenseLimit - totalExpenses
        )}.`
      : "",
    savings < monthlySavingsGoal && monthlySavingsGoal > 0
      ? `You're ${formatDisplayAmount(
          monthlySavingsGoal - savings
        )} below your ${formatDisplayAmount(
          monthlySavingsGoal
        )} savings goal. Closing that gap should be your next savings target.`
      : monthlySavingsGoal > 0
      ? `You've exceeded your ${formatDisplayAmount(
          monthlySavingsGoal
        )} savings goal by ${formatDisplayAmount(savings - monthlySavingsGoal)}.`
      : "",
    totalIncome > 0 && totalExpenses > totalIncome * 0.85
      ? `You're spending ${percentSpent}% of your income. Trimming about ${formatDisplayAmount(
          totalExpenses * 0.1
        )} from discretionary categories would improve your savings buffer.`
      : totalIncome > 0
      ? "Your current savings buffer looks healthy relative to your income."
      : "Add income entries as well as expenses to unlock more accurate savings advice.",
    strongestSavingOpportunity
      ? `The quickest place to save more is ${strongestSavingOpportunity.category}. A 10% reduction there would free up about ${formatDisplayAmount(
          strongestSavingOpportunity.amount
        )}.`
      : "",
  ].filter(Boolean);

  return (
    <section className="bg-white p-4 rounded-lg shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3 sm:text-xl sm:mb-4">
        Detailed Insights
      </h2>
      {!hasTransactions ? (
        <p className="text-sm text-gray-500 sm:text-base">
          {hasAnyTransactions
            ? "No transactions match the current analytics filters. Broaden the period or clear filters to restore insight generation."
            : "Add a few transactions to see where your money goes, what dominates your budget, and where savings can be improved."}
        </p>
      ) : null}

      <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-6 sm:space-y-0">
        <div>
          <h3 className="text-sm font-medium text-[#003F51] mb-2 sm:text-lg">
            Financial Summary
          </h3>
          <dl className="space-y-1 text-xs text-gray-700 sm:space-y-2 sm:text-sm">
            <div className="flex justify-between gap-3">
              <dt>Total Income:</dt>
              <dd className="font-semibold text-right">
                {formatDisplayAmount(totalIncome)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Total Expenses:</dt>
              <dd className="font-semibold text-right">
                {formatDisplayAmount(totalExpenses)} ({percentSpent}%)
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Savings:</dt>
              <dd
                className={`font-semibold text-right ${
                  savings < 0 ? "text-red-500" : "text-green-500"
                }`}
              >
                {formatDisplayAmount(savings)} ({percentSaved}%)
              </dd>
            </div>
            {monthlySavingsGoal > 0 && (
              <div className="flex justify-between gap-3">
                <dt>Savings Goal:</dt>
                <dd className="font-semibold text-right">
                  {formatDisplayAmount(monthlySavingsGoal)} ({savingsVsGoal}%)
                </dd>
              </div>
            )}
            {monthlyExpenseLimit > 0 && (
              <div className="flex justify-between gap-3">
                <dt>Expense Limit:</dt>
                <dd className="font-semibold text-right">
                  {formatDisplayAmount(monthlyExpenseLimit)} ({expensesVsLimit}
                  %)
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt>Top Category:</dt>
              <dd className="font-semibold text-right">
                {highestSpendingCategory.category} (
                {formatDisplayAmount(highestSpendingCategory.amount)})
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Analysis Period:</dt>
              <dd className="font-semibold text-right">
                {periodDays} day{periodDays === 1 ? "" : "s"}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="text-sm font-medium text-[#003F51] mb-2 sm:text-lg">
            Average Spending Over Time
          </h3>
          <dl className="space-y-1 text-xs text-gray-700 sm:space-y-2 sm:text-sm">
            <div className="flex justify-between gap-3">
              <dt>Daily Avg:</dt>
              <dd className="font-semibold text-right">
                {formatDisplayAmount(totalExpenses / periodDays)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Weekly Avg:</dt>
              <dd className="font-semibold text-right">
                {formatDisplayAmount(totalExpenses / periodWeeks)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Monthly Avg:</dt>
              <dd className="font-semibold text-right">
                {formatDisplayAmount(totalExpenses / periodMonths)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-4 sm:mt-6">
        <h3 className="text-sm font-medium text-[#003F51] mb-2 sm:text-lg">
          Top Spending Categories
        </h3>
        {topCategories.length > 0 ? (
          <div className="space-y-2">
            {topCategories.map((category) => (
              <div
                key={category.category}
                className="rounded-lg bg-gray-50 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#003F51] sm:text-sm">
                    {category.category}
                  </p>
                  <p className="text-xs font-semibold text-gray-700 sm:text-sm">
                    {formatDisplayAmount(category.amount)} (
                    {category.share.toFixed(1)}%)
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 sm:text-sm">
            No expense categories to analyze yet.
          </p>
        )}
      </div>

      <div className="mt-4 sm:mt-6">
        <h3 className="text-sm font-medium text-[#003F51] mb-2 sm:text-lg">
          Personalized Recommendations
        </h3>
        <ul className="list-disc pl-4 text-xs text-gray-600 space-y-1 sm:pl-5 sm:space-y-2 sm:text-sm">
          {recommendations.length > 0 ? (
            recommendations.map((recommendation, index) => (
              <li key={index}>{recommendation}</li>
            ))
          ) : (
            <li>No specific recommendations - keep tracking your spending!</li>
          )}
        </ul>
      </div>
    </section>
  );
};

export default DetailedInsights;
