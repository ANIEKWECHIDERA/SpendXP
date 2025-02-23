import React from "react";
import Header from "../components/HomeComponents/Header";
import HeroSection from "../components/HomeComponents/HeroSection";
import FeaturesSection from "../components/HomeComponents/FeaturesSection";
import TestimonialsSection from "../components/HomeComponents/TestimonialsSection";
import FinancialManagementSection from "../components/HomeComponents/FinancialManagementSection";
import ValuePropositionSection from "../components/HomeComponents/ValuePropositionSection";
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
