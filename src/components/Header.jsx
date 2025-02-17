import React from "react";

const Header = () => {
  return (
    <header className="flex justify-between  items-center px-4 py-4 bg-[#003F51] shadow-md h-full sticky top-0 z-20">
      <div className="text-xl font-bold text-white">SpendXP</div>
      <div className="space-x-2">
        <button
          type="button"
          className="text-gray-400 outline-1 outline-gray-400 bg-[#084757] hover:bg- font-medium rounded-lg text-sm px-5 py-2.5 me-2 dark:hover:bg-[#072A40] transition-colors duration-150"
        >
          Sign In
        </button>
        <button
          type="button"
          className="text-[#084757] bg-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 outline-1 hover:bg-gray-300 hover:text-gray-100 transition-colors duration-150"
        >
          Sign Up
        </button>
      </div>
    </header>
  );
};

export default Header;
