// FeatureCard.jsx (assumed)
import React from "react";

const FeatureCard = ({ title, description, icon, className }) => {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-[#003F51] mb-2">{title}</h3>
      <p className="text-gray-600 text-base">{description}</p>
    </div>
  );
};

export default FeatureCard;
