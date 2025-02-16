import React from "react";

const FeatureCard = ({ title, description, icon }) => {
  return (
    <div className="flex flex-col items-center text-center p-4 bg-gray-50 rounded-lg shadow">
      <div className="mb-3">{icon}</div>
      {/* <img src={icon} alt="Icon" className="w-12 h-12 mb-4" /> */}
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default FeatureCard;
