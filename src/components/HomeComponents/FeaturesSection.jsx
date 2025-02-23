import React from "react";
import FeatureCard from "../HomeUI/FeatureCard";
import { FaCircleDollarToSlot } from "react-icons/fa6";
import { IoMdAnalytics } from "react-icons/io";
import { FaCogs } from "react-icons/fa";
import { motion } from "framer-motion";

const FeaturesSection = () => {
  // Animation variants for fade-in effect
  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto text-center">
        {/* Section Header */}
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-bold text-[#003F51] mb-12"
        >
          Discover the Power of SpendXP
        </motion.h2>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={cardVariants}
            transition={{ delay: 0.1 }}
          >
            <FeatureCard
              title="Automated Expense Tracking"
              description="Effortlessly monitor your spending in real-time with advanced automation."
              icon={<FaCogs size={48} color="#00CA63" />}
              className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
            />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={cardVariants}
            transition={{ delay: 0.2 }}
          >
            <FeatureCard
              title="Insights & Analytics"
              description="Unlock actionable financial insights to optimize your money management."
              icon={<IoMdAnalytics size={48} color="#00CA63" />}
              className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
            />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={cardVariants}
            transition={{ delay: 0.3 }}
          >
            <FeatureCard
              title="Smart Saving Tips"
              description="Receive tailored advice to boost your savings effortlessly each month."
              icon={<FaCircleDollarToSlot size={48} color="#00CA63" />}
              className="bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
