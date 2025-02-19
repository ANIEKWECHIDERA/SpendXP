import React from "react";
import { NavLink } from "react-router-dom";

const SignedOutLinks = () => {
  return (
    <div className="space-x-2">
      <button
        type="button"
        className="text-gray-400 outline-1 outline-gray-400 bg-[#084757] hover:bg- font-medium rounded-lg text-sm px-5 py-2.5 me-2 dark:hover:bg-[#072A40] transition-colors duration-150"
      >
        <NavLink to="/signin">Sign In</NavLink>
      </button>
      <button
        type="button"
        className="text-[#084757] bg-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 outline-1 hover:bg-gray-300 hover:text-gray-100 transition-colors duration-150"
      >
        <NavLink to="/signup">Sign Up</NavLink>
      </button>
    </div>
  );
};

export default SignedOutLinks;
