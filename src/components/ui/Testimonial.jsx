import React from "react";

const Testimonial = ({ quote, author }) => {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <p className="text-gray-800 italic">"{quote}"</p>
      <p className="text-gray-600 mt-2 text-sm">{author}</p>
    </div>
  );
};

export default Testimonial;
