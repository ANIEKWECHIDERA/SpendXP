import React from "react";
import Button from "./ui/Button";

const Header = () => {
  return (
    <header className="flex justify-between items-center px-4 py-4 bg-white shadow-md">
      <div className="text-xl font-bold text-gray-800">SpendXP</div>
      <div className="space-x-2">
        <Button variant="link" className="text-gray-600 text-sm">
          Sign In
        </Button>
        <Button variant="default" className="text-sm">
          Sign Up
        </Button>
      </div>
    </header>
  );
};

export default Header;
