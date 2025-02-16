import React from "react";
import Button from "./ui/Button";

const FinancialManagementSection = () => {
  return (
    <section className="py-8 px-4 bg-gray-50">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Your Financial Management Simplified
        </h2>
        <p className="text-gray-700 mb-4">
          SpendXP offers tools to track expenses, create budgets, and manage
          your finances effortlessly.
        </p>
        <Button variant="default" className="px-4 py-2 text-base">
          Start Saving Now
        </Button>
      </div>
    </section>
  );
};

export default FinancialManagementSection;
