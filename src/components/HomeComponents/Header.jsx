import React from "react";
import SignedOutLinks from "./SignedOutLinks";
import { Link } from "react-router-dom";
import SignedInLinks from "./SignedInLinks";

const Header = () => {
  return (
    <header className="flex justify-between  items-center px-4 py-4 bg-[#003F51] shadow-md h-full sticky top-0 z-20">
      <div className="text-xl font-bold text-white">
        {" "}
        <Link to="/">SpendXP</Link>
      </div>
      {/* <SignedOutLinks /> */}
      <SignedInLinks />
    </header>
  );
};

export default Header;
