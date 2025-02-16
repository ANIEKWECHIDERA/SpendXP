import React from "react";
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import FeaturesSection from "../components/FeaturesSection";
import TestimonialsSection from "../components/TestimonialsSection";
import HowItWorksSection from "../components/HowItWorksSection";
import FinancialManagementSection from "../components/FinancialManagementSection";
import ValuePropositionSection from "../components/ValuePropositionSection";
import Footer from "../components/Footer";

const Home = () => {
  return (
    <div>
      <Header />
      <HeroSection />
      <FeaturesSection />
      <ValuePropositionSection />
      {/* <HowItWorksSection /> */}
      <TestimonialsSection />
      <FinancialManagementSection />
      <Footer />
    </div>
  );
};

export default Home;
