import React from "react";

const Input = ({ type, placeholder, className, ...props }) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      className={`w-full p-3 border rounded-md focus:outline-none focus:ring focus:ring-teal-400 ${className}`}
      {...props}
    />
  );
};

export default Input;
