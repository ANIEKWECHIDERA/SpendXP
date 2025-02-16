import React from "react";
import Button from "./ui/Button";

const ValuePropositionSection = () => {
  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Why SpendXP is Your Perfect Financial Partner
        </h2>
        <p className="text-gray-700 mb-4">
          SpendXP empowers you to take charge of your financial journey. With
          real-time expense tracking, actionable insights, and personalized
          saving tips, you can make informed decisions and achieve your
          financial goals effortlessly.
        </p>
        <ul className="list-disc list-inside text-left mx-auto max-w-md text-gray-600">
          <li>Track and categorize expenses automatically.</li>
          <li>Visualize spending patterns to uncover hidden habits.</li>
          <li>Receive personalized advice to save smarter.</li>
          <li>Set realistic budgets and stick to them.</li>
        </ul>
        <Button variant="default" className="mt-6 px-4 py-2 text-base">
          Join SpendXP Today
        </Button>
      </div>
    </section>
  );
};

export default ValuePropositionSection;
