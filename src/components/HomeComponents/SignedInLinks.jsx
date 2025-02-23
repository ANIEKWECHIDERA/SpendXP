// SignedInLinks.jsx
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

  // Disable scrolling when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Animation variants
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

  const linkVariants = {
    hover: { scale: 1.05, color: "#FFE379", transition: { duration: 0.2 } },
  };

  return (
    <div className="relative">
      {/* Desktop Navigation */}
      <nav className="hidden lg:flex items-center space-x-6">
        {[
          { to: "/dashboard", icon: <IoMdHome size={20} />, label: "Home" },
          {
            to: "/input",
            icon: <IoMdAddCircle size={20} />,
            label: "Add Expense",
          },
          {
            to: "/analytics",
            icon: <SiGoogleanalytics size={20} />,
            label: "Analytics",
          },
          {
            to: "/settings",
            icon: <IoSettings size={20} />,
            label: "Settings",
          },
          { to: "/", icon: <IoLogOut size={20} />, label: "Sign Out" },
        ].map((link, index) => (
          <motion.div key={index} whileHover="hover" variants={linkVariants}>
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-200 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? "bg-[#084757] text-[#FFE379]"
                    : "hover:bg-[#084757] hover:text-[#FFE379]"
                }`
              }
            >
              {link.icon}
              {link.label}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Hamburger Icon (Mobile) */}
      <div className="lg:hidden flex items-center">
        <button
          onClick={() => setIsOpen(true)}
          className="text-gray-200 hover:text-[#FFE379] focus:outline-none p-2 transition-colors duration-200"
          aria-label="Open menu"
        >
          <svg
            className="w-7 h-7"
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

      {/* Mobile Side Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setIsOpen(false)}
            />

            {/* Side Menu */}
            <motion.div
              className="fixed top-0 right-0 w-3/4 sm:w-1/2 md:w-1/3 h-full bg-white shadow-2xl z-50 p-6 flex flex-col"
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="text-xl font-semibold text-[#003F51]">
                  Menu
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-600 hover:text-[#003F51] focus:outline-none"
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
              </div>

              <nav className="flex flex-col gap-4">
                {[
                  {
                    to: "/dashboard",
                    icon: <IoMdHome size={24} />,
                    label: "Home",
                  },
                  {
                    to: "/input",
                    icon: <IoMdAddCircle size={24} />,
                    label: "Add Expense",
                  },
                  {
                    to: "/analytics",
                    icon: <SiGoogleanalytics size={24} />,
                    label: "Analytics",
                  },
                  {
                    to: "/settings",
                    icon: <IoSettings size={24} />,
                    label: "Settings",
                  },
                  { to: "/", icon: <IoLogOut size={24} />, label: "Sign Out" },
                ].map((link, index) => (
                  <NavLink
                    key={index}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-700 rounded-lg transition-colors duration-200 ${
                        isActive
                          ? "bg-[#FFE379] text-[#003F51]"
                          : "hover:bg-gray-100"
                      }`
                    }
                  >
                    {link.icon}
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SignedInLinks;
