import React from "react";
import Step from "../HomeUI/Step";

const HowItWorksSection = () => {
  return (
    <section className="py-8 px-4 bg-white">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">How It Works</h2>
        <div className="space-y-4">
          <Step
            number="1"
            title="Sign Up"
            description="Create an account to get started with SpendXP."
          />
          <Step
            number="2"
            title="Track Your Expenses"
            description="Link your accounts and monitor your spending habits."
          />
          <Step
            number="3"
            title="Save More"
            description="Get personalized insights and tips to improve your savings."
          />
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
