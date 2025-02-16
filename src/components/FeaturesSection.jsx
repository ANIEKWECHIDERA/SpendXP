import React from "react";
import FeatureCard from "./ui/FeatureCard";

const FeaturesSection = () => {
  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Why Choose SpendXP?
        </h2>
        <div className="grid grid-cols-1 gap-6">
          <FeatureCard
            title="Automated Expense Tracking"
            description="Easily monitor your expenses in real-time without the hassle."
            icon="/path-to-icon1.svg"
          />
          <FeatureCard
            title="Insights & Analytics"
            description="Get actionable insights to improve your financial health."
            icon="/path-to-icon2.svg"
          />
          <FeatureCard
            title="Smart Saving Tips"
            description="Receive personalized suggestions to save more every month."
            icon="/path-to-icon3.svg"
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
