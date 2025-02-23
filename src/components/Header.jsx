// Header.jsx
import React from "react";
import SignedInLinks from "./HomeComponents/SignedInLinks"; // Assuming we're using SignedInLinks
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import SignedOutLinks from "./HomeComponents/SignedOutLinks";

const Header = () => {
  return (
    <header className="flex justify-between items-center px-6 py-4 bg-[#003F51] shadow-lg sticky top-0 z-20 bg-gradient-to-r from-[#003F51] to-[#084757]">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="text-2xl font-semibold text-white tracking-tight"
      >
        <Link
          to="/"
          className="hover:text-[#FFE379] transition-colors duration-200"
        >
          SpendXP
        </Link>
      </motion.div>
      <SignedOutLinks />
      {/* <SignedInLinks /> */}
    </header>
  );
};

export default Header;
