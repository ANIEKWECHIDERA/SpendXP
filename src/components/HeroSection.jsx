import React from "react";
import Button from "./ui/Button";

const HeroSection = () => {
  return (
    <section className="flex flex-col items-center text-center py-12 px-4 bg-gradient-to-b from-blue-100 to-white">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-4">
        Track Your Spending, Save More
      </h1>
      <p className="text-base text-gray-700 mb-6">
        Discover where your money goes and get tips to improve your savings.
      </p>
      <Button variant="default" className="px-4 py-2 text-base">
        Get Started
      </Button>
      <img
        src="/path-to-illustration.png"
        alt="App Illustration"
        className="mt-6 max-w-xs w-full"
      />
    </section>
  );
};

export default HeroSection;
