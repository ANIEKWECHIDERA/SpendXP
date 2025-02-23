import React from "react";

const Testimonial = ({ quote, author, image, star }) => {
  return (
    <div className="p-2 md:p-5 bg-white rounded-lg shadow w-60 md:w-72 h-64 flex flex-col">
      <div className="border-b border-b-gray-100 mb-4 pb-4 flex-shrink-0">
        {star}
      </div>
      <p className="text-gray-800 text-sm md:text-base italic flex-grow overflow-hidden text-center">
        "{quote}"
      </p>
      <div className="border-t border-t-gray-100 mt-4 pt-4 flex justify-start items-center gap-5 flex-shrink-0">
        <img
          src={image}
          alt="author"
          className="w-12 h-12 rounded-full object-cover"
        />
        <p className="text-gray-600 text-sm">{author}</p>
      </div>
    </div>
  );
};

export default Testimonial;
