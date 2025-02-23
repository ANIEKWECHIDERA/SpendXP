// Testimonial.jsx
import React from "react";

const Testimonial = ({ quote, author, image, star }) => {
  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-72 md:w-80 h-72 flex flex-col border border-gray-100 hover:shadow-xl transition-shadow duration-300">
      <div className="mb-4 flex-shrink-0">
        <span className="text-xl text-[#FFE379]">{star}</span>
      </div>
      <p className="text-gray-700 text-base italic flex-grow overflow-hidden text-center leading-relaxed">
        "{quote}"
      </p>
      <div className="mt-4 pt-4 flex items-center gap-4 flex-shrink-0 border-t border-gray-100">
        <img
          src={image}
          alt={`${author} profile`}
          className="w-12 h-12 rounded-full object-cover border-2 border-[#FFE379] shadow-sm"
        />
        <p className="text-gray-800 font-medium text-sm">{author}</p>
      </div>
    </div>
  );
};

export default Testimonial;
