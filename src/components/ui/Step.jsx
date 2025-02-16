import React from "react";

const Step = ({ number, title, description }) => {
  return (
    <div className="flex items-start space-x-4">
      <div className="w-8 h-8 flex items-center justify-center bg-blue-500 text-white rounded-full font-bold">
        {number}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default Step;
