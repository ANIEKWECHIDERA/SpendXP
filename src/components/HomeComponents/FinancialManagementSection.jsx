import React from "react";
import Button from "../HomeUI/Button";
import { IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const FinancialManagementSection = () => {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };
  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, delay: 0.2 },
    },
  };

  return (
    <section className="py-16 px-4 bg-gray-50 w-full">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
        className="max-w-4xl mx-auto text-center rounded-3xl px-6 py-12 md:p-16 bg-[#003F51] bg-gradient-to-br from-[#003F51] to-[#084757] shadow-xl overflow-hidden relative"
      >
        {/* Decorative Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#003F51]/80 to-transparent pointer-events-none" />

        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight relative z-10">
          Simplify Your Financial Future
        </h2>
        <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto relative z-10">
          Effortlessly manage your finances with SpendXP’s powerful tools,
          designed to streamline your journey to financial success.
        </p>
        <motion.div variants={buttonVariants} className="relative z-10">
          <Link to="/signup">
            <Button className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-[#084757] bg-[#FFE379] rounded-full hover:bg-[#FFD94C] transition-colors duration-200 shadow-md">
              Start Saving Now
              <IoIosArrowForward />
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default FinancialManagementSection;
