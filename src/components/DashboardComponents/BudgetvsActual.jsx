import React from "react";

const BudgetvsActual = ({ budgetVsActual }) => {
  return (
    <section className="bg-white p-4 rounded-lg shadow-md mb-6">
      <h2 className="text-lg font-semibold text-[#003F51] mb-3">
        Budget vs. Actual
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#003F51] text-white">
              <th className="p-2 text-left rounded-tl-lg">Category</th>
              <th className="p-2 text-right">Budget</th>
              <th className="p-2 text-right rounded-tr-lg">Actual</th>
            </tr>
          </thead>
          <tbody>
            {budgetVsActual.map((item, index) => (
              <tr
                key={index}
                className="border-b border-gray-200 last:border-b-0 hover:bg-gray-100"
              >
                <td className="p-2">{item.category}</td>
                <td className="p-2 text-right">
                  ${item.budget.toLocaleString()}
                </td>
                <td className="p-2 text-right ${item.actual > item.budget ? 'text-red-500' : 'text-green-500'}">
                  ${item.actual.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default BudgetvsActual;
