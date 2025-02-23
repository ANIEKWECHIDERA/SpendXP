import React from "react";
import { motion } from "framer-motion";

const Footer = () => {
  // Animation variants
  const footerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };
  const linkVariants = {
    hover: { color: "#FFE379", transition: { duration: 0.2 } },
  };

  return (
    <footer className="py-12 px-4 bg-gradient-to-t from-[#003F51] to-[#084757] text-gray-200">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={footerVariants}
        className="max-w-5xl mx-auto text-center"
      >
        {/* Branding */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            SpendXP
          </h2>
          <p className="text-base md:text-lg text-gray-300 mt-2">
            Empowering your financial journey with clarity and control.
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex justify-center space-x-6 md:space-x-8 mb-8">
          {[
            { href: "/privacy-policy", label: "Privacy Policy" },
            { href: "/terms", label: "Terms of Service" },
            { href: "/about", label: "About Us" },
          ].map((link, index) => (
            <motion.a
              key={index}
              href={link.href}
              whileHover="hover"
              variants={linkVariants}
              className="text-sm md:text-base text-gray-300 hover:underline underline-offset-4 transition-colors duration-200"
            >
              {link.label}
            </motion.a>
          ))}
        </div>

        {/* Copyright */}
        <p className="text-xs md:text-sm text-gray-400">
          © {new Date().getFullYear()} SpendXP. All rights reserved.
        </p>
      </motion.div>

      {/* Decorative Top Gradient */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FFE379]/50 to-transparent pointer-events-none" />
    </footer>
  );
};

export default Footer;
