import React from "react";
import FeatureCard from "../HomeUI/FeatureCard";
import { FaCircleDollarToSlot } from "react-icons/fa6";
import { IoMdAnalytics } from "react-icons/io";
import { FaCogs } from "react-icons/fa";

const FeaturesSection = () => {
  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-[80%] mx-auto text-center xl:max-w-[60%]">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Why Choose SpendXP?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <FeatureCard
            title="Automated Expense Tracking"
            description="Easily monitor your expenses in real-time without the hassle."
            icon={<FaCogs size={40} color="00CA63" />}
          />
          <FeatureCard
            title="Insights & Analytics"
            description="Get actionable insights to improve your finances."
            icon={<IoMdAnalytics size={40} color="00CA63" />}
          />
          <FeatureCard
            title="Smart Saving Tips"
            description="Receive personalized suggestions to save more every month."
            icon={<FaCircleDollarToSlot size={40} color="#00CA63" />}
          />
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
