import React from "react";

const Button = ({
  onClick,
  children,
  className,
  bgColor,
  hoverColor = "hover:bg-opacity-80", // Default hover effect
  type = "button",
  outline = "transparent", // Default outline color
  icon,
  disabled = false,
}) => {
  // Combine hover color
  const hoverStyles =
    hoverColor && !disabled ? `hover:bg-[${hoverColor}]` : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-md bg-[${bgColor}] ${hoverStyles} ${className} ${outline} ${
        disabled ? "cursor-not-allowed" : ""
      }`}
    >
      {icon && <span className="mr-2">{icon}</span>}{" "}
      {/* Render icon if passed */}
      {children}
    </button>
  );
};

export default Button;
