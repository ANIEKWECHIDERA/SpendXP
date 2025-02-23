import React from "react";

const RecentTransactions = ({ recentTransactions }) => {
  return (
    <section className="bg-white p-4 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3">
        Recent Transactions
      </h2>
      <ul className="space-y-3">
        {recentTransactions.map((transaction, index) => (
          <li
            key={index}
            className="flex justify-between items-center border-b border-gray-200 pb-2 last:border-b-0"
          >
            <div>
              <p className="text-sm font-medium">{transaction.category}</p>
              <p className="text-xs text-gray-500">{transaction.date}</p>
            </div>
            <p className="text-sm font-semibold text-[#003F51]">
              ${transaction.amount.toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
      {/* View All Button */}
      <button className="mt-4 w-full text-center text-[#003F51] hover:text-[#FFE379] font-medium text-sm">
        View All Transactions
      </button>
    </section>
  );
};

export default RecentTransactions;
