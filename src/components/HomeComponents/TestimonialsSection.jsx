// TestimonialsSection.jsx
import React from "react";
import { motion } from "framer-motion";
import Testimonial from "../HomeUI/Testimonial";
import testimonial1 from "../../assets/testimonial1.jpg";
import testimonial2 from "../../assets/testimonial2.jpg";
import testimonial3 from "../../assets/testimonial3.jpg";
import testimonial4 from "../../assets/testimonial4.jpg";

// Testimonials array
const testimonials = [
  {
    quote:
      "SpendXP has revolutionized how I manage my finances. It's simple, efficient, and effective.",
    author: "Jane Doe",
    image: testimonial1,
    star: "★★★★★",
  },
  {
    quote:
      "With SpendXP, I finally have control over my expenses. The insights are invaluable!",
    author: "John Smith",
    image: testimonial4,
    star: "★★★★★",
  },
  {
    quote:
      "SpendXP has completely changed how I handle my budget. It’s intuitive and empowering.",
    author: "Emily Williams",
    image: testimonial3,
    star: "★★★★★",
  },
  {
    quote:
      "Tracking expenses is a breeze with SpendXP. Budgeting feels effortless, and I’m saving more!",
    author: "Alex Brown",
    image: testimonial2,
    star: "★★★★★",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-[#003F51] text-center mb-12">
          What Our Users Say
        </h2>
        <div className="overflow-hidden">
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: "-1500%" }} // Adjusted to match doubled array length
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="flex gap-8 flex-shrink-0"
          >
            {[
              ...testimonials,
              ...testimonials,
              ...testimonials,
              ...testimonials,
              ...testimonials,
              ...testimonials,
              ...testimonials,
              ...testimonials,
            ].map((testimonial, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-center w-72 md:w-80 flex-shrink-0"
              >
                <Testimonial
                  quote={testimonial.quote}
                  author={testimonial.author}
                  image={testimonial.image}
                  star={testimonial.star}
                />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
