import React from "react";
import Button from "../HomeUI/Button";
import valuesec1 from "../../assets/valuesec1.png";
import valuesec2 from "../../assets/valuesec2.png"; // Added for potential use
import valuesec3 from "../../assets/valuesec3.png";
import valuesec4 from "../../assets/valuesec4.png";
import { Link } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { motion } from "framer-motion";

const ValuePropositionSection = () => {
  // Animation variants for subtle fade-in
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <section className="py-12 px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.h1
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={itemVariants}
          className="text-3xl md:text-4xl font-bold text-[#003F51] text-center mb-12"
        >
          Unlock Your Financial Potential with SpendXP
        </motion.h1>

        {/* Value Propositions */}
        <div className="space-y-12">
          {/* Proposition 1 */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={itemVariants}
            className="flex flex-col lg:flex-row-reverse items-center gap-8 bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
          >
            <img
              src={valuesec1}
              alt="Real-time expense tracking"
              className="w-full lg:w-1/2 rounded-lg object-cover"
            />
            <div className="lg:w-1/2 text-center lg:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#003F51] mb-4">
                Take Control with Real-Time Insights
              </h2>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                SpendXP empowers you with real-time expense tracking and
                actionable insights to make informed financial decisions
                effortlessly.
              </p>
            </div>
          </motion.div>

          {/* Proposition 2 */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={itemVariants}
            className="flex flex-col lg:flex-row items-center gap-8 bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
          >
            <img
              src={valuesec4}
              alt="Set realistic budgets"
              className="w-full lg:w-1/2 rounded-lg object-cover"
            />
            <div className="lg:w-1/2 text-center lg:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#003F51] mb-4">
                Budget Smarter, Live Better
              </h2>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                Create realistic budgets tailored to your lifestyle. SpendXP’s
                intuitive tools help you set limits and track progress
                seamlessly.
              </p>
            </div>
          </motion.div>

          {/* Proposition 3 */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={itemVariants}
            className="flex flex-col lg:flex-row-reverse items-center gap-8 bg-white p-6 rounded-xl shadow hover:shadow-xl transition-shadow duration-300"
          >
            <img
              src={valuesec3}
              alt="Personalized savings advice"
              className="w-full lg:w-1/2 rounded-lg object-cover"
            />
            <div className="lg:w-1/2 text-center lg:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold text-[#003F51] mb-4">
                Save Smarter with Tailored Advice
              </h2>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                Get personalized recommendations based on your spending habits
                to accelerate your savings and hit your financial goals faster.
              </p>
            </div>
          </motion.div>
        </div>

        {/* CTA Button */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={itemVariants}
          className="text-center mt-12"
        >
          <Link to="/signup">
            <Button className="inline-flex items-center gap-2 px-6 py-3 text-lg font-semibold text-[#084757] bg-[#FFE379] rounded-full hover:bg-[#FFD94C] transition-colors duration-200 shadow-md">
              Join SpendXP Today
              <IoIosArrowForward />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default ValuePropositionSection;
