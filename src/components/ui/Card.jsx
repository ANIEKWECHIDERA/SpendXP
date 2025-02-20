import React from "react";

const Card = ({ children, className }) => {
  return (
    <div className={`rounded bg-transparent ${className}`}>{children}</div>
  );
};

export default Card;
