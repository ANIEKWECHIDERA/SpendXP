import React from "react";
import { motion } from "framer-motion";
import Testimonial from "./ui/Testimonial";
import testimonial1 from "../assets/testimonial1.jpg";
import testimonial2 from "../assets/testimonial2.jpg";
import testimonial3 from "../assets/testimonial3.jpg";
import testimonial4 from "../assets/testimonial4.jpg";

// Testimonials array
const testimonials = [
  {
    quote:
      "SpendXP has revolutionized how I manage my finances. It's simple, efficient, and effective.",
    author: "- Jane Doe",
    image: testimonial1,
    star: "⭐⭐⭐⭐⭐",
  },
  {
    quote:
      "With SpendXP, I finally have control over my expenses. The insights are invaluable!",
    author: "- John Smith",
    image: testimonial4,
    star: "⭐⭐⭐⭐⭐",
  },
  {
    quote:
      "SpendXP has completely changed how I handle my budget. It’s so intuitive, and I feel more in control of my spending.",
    author: "- Emily Williams",
    image: testimonial3,
    star: "⭐⭐⭐⭐⭐",
  },
  {
    quote:
      "I love how easy it is to track my expenses. SpendXP makes budgeting feel effortless, and I’m finally saving more!",
    author: "- Alex Brown",
    image: testimonial2,
    star: "⭐⭐⭐⭐⭐",
  },
];

const TestimonialsSection = () => {
  return (
    <div className="max-w-[80%] mx-auto py-5 relative">
      <div className="flex my-gradient overflow-x-hidden">
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: "-100%" }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="flex flex-shrink-0 "
        >
          {testimonials.map((testimonial, index) => {
            return (
              <div
                key={index}
                className="flex flex-col cursor-pointer items-center justify-center w-96 md:mx-3"
              >
                <Testimonial
                  quote={testimonial.quote}
                  author={testimonial.author}
                  image={testimonial.image}
                  star={testimonial.star}
                  className="border-b-2 border-gray-100"
                />
              </div>
            );
          })}
        </motion.div>
        <motion.div
          initial={{ x: 0 }}
          animate={{ x: "-100%" }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="flex flex-shrink-0 "
        >
          {testimonials.map((testimonial, index) => {
            return (
              <div
                key={index}
                className="flex flex-col cursor-pointer items-center justify-center w-96 md:mx-3"
              >
                <Testimonial
                  quote={testimonial.quote}
                  author={testimonial.author}
                  image={testimonial.image}
                  star={testimonial.star}
                  className="border-b-2 border-gray-100"
                />
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
};

export default TestimonialsSection;
