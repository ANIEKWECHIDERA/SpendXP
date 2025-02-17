import React from "react";

const Footer = () => {
  return (
    <footer className="py-8 px-4 bg-white text-gray-800">
      <div className="max-w-xl mx-auto text-center">
        <div className="mb-6">
          <h2 className="text-lg font-bold">SpendXP</h2>
          <p className="text-sm text-gray-400 border-b border-b-gray-100 pb-4">
            Empowering your financial decisions, one step at a time.
          </p>
        </div>
        <div className="flex justify-center space-x-4 mb-6 text-gray-400 border-b border-b-gray-100 pb-4">
          <a href="/privacy" className="text-sm text-gray-300 hover:underline">
            Privacy Policy
          </a>
          <a href="/terms" className="text-sm text-gray-300 hover:underline">
            Terms of Service
          </a>
          <a href="/about" className="text-sm text-gray-300 hover:underline">
            About Us
          </a>
        </div>
        <p className="text-xs text-gray-500">
          &copy; {new Date().getFullYear()} SpendXP. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
