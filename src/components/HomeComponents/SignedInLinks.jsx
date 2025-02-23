import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IoMdHome } from "react-icons/io";
import { SiGoogleanalytics } from "react-icons/si";
import { IoSettings } from "react-icons/io5";
import { IoLogOut } from "react-icons/io5";
import { IoMdAddCircle } from "react-icons/io";

const SignedInLinks = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Disable scrolling on the body when the menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto"; // Cleanup on unmount
    };
  }, [isOpen]);

  const menuVariants = {
    hidden: { x: "100%", opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: {
      x: "100%",
      opacity: 0,
      transition: { duration: 0.2, ease: "easeIn" },
    },
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.2 } },
  };

  return (
    <div className="relative">
      {/* Desktop Links (Visible above 1024px) */}
      <div className="hidden lg:flex space-x-2">
        <NavLink to="/dashboard">
          <button
            type="button"
            className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 hover:text-white transition-colors duration-150 "
          >
            <IoMdHome /> Home
          </button>
        </NavLink>
        <NavLink to="/input" onClick={() => setIsOpen(false)}>
          <button className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] hover:text-white transition-colors duration-150 rounded w-full outline-1">
            <IoMdAddCircle /> Create Expense
          </button>
        </NavLink>
        <NavLink to="/analytics">
          <button
            type="button"
            className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5  hover:text-white transition-colors duration-150"
          >
            <SiGoogleanalytics /> Analytics
          </button>
        </NavLink>

        <NavLink to="/settings">
          <button
            type="button"
            className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5  hover:text-white transition-colors duration-150"
          >
            <IoSettings /> Settings
          </button>
        </NavLink>
        <NavLink to="">
          <button
            type="button"
            className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5  hover:text-white transition-colors duration-150"
          >
            <IoLogOut /> Sign Out
          </button>
        </NavLink>
      </div>

      {/* Hamburger Icon (Visible below 1024px) */}
      <div className="lg:hidden flex items-center">
        <button
          onClick={() => setIsOpen(true)}
          className="text-gray-400 focus:outline-none p-2"
          aria-label="Open menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16m-7 6h7"
            />
          </svg>
        </button>
      </div>

      {/* Side Menu with Animation */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop with Blur */}
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsOpen(false)}
            />

            {/* Side Menu */}
            <motion.div
              className="fixed top-0 right-0 w-1/2 md:w-[25%] h-full bg-white shadow-lg z-50 p-4 flex flex-col items-start gap-4"
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="self-end text-gray-600 hover:text-gray-800 focus:outline-none"
                aria-label="Close menu"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {/* Menu Links */}
              <div className="flex flex-col gap-4 w-full mt-10">
                <NavLink to="/dashboard" onClick={() => setIsOpen(false)}>
                  <button className="text-gray-400 font-medium flex items-center gap-2 text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] rounded w-full outline-1">
                    <IoMdHome /> Home
                  </button>
                </NavLink>
                <NavLink to="/input" onClick={() => setIsOpen(false)}>
                  <button className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] rounded w-full outline-1">
                    <IoMdAddCircle /> Add Expense
                  </button>
                </NavLink>
                <NavLink to="/analytics" onClick={() => setIsOpen(false)}>
                  <button className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] rounded w-full outline-1">
                    <SiGoogleanalytics /> Analytics
                  </button>
                </NavLink>
                <NavLink to="/settings" onClick={() => setIsOpen(false)}>
                  <button className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] rounded w-full outline-1">
                    <IoSettings /> Settings
                  </button>
                </NavLink>
                <NavLink to="" onClick={() => setIsOpen(false)}>
                  <button className="text-gray-400 flex items-center gap-2 font-medium text-sm px-3 py-1 md:px-5 md:py-2.5 focus:bg-[#084757] rounded w-full outline-1">
                    <IoLogOut /> Sign Out
                  </button>
                </NavLink>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SignedInLinks;
