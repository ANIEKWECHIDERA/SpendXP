import React from "react";
import Testimonial from "./ui/Testimonial";
import testimonial1 from "../assets/testimonial1.jpg";
import testimonial2 from "../assets/testimonial2.jpg";
import testimonial3 from "../assets/testimonial3.jpg";
import testimonial4 from "../assets/testimonial4.jpg";

const TestimonialsSection = () => {
  return (
    <section className="py-8 px-4 bg-gray-50">
      <div className="max-w-[95%] mx-auto text-center md:text-left xl:max-w-[60%]">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          What Our Customers Are Saying
        </h2>
        <div className="space-y-6 md:space-y-0 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Testimonial
            quote="SpendXP has revolutionized how I manage my finances. It's simple, efficient, and effective."
            author="- Jane Doe"
            image={testimonial1}
            star={<span>⭐⭐⭐⭐⭐</span>}
          />
          <Testimonial
            quote="With SpendXP, I finally have control over my expenses. The insights are invaluable!"
            author="- John Smith"
            image={testimonial4}
            star={<span>⭐⭐⭐⭐⭐</span>}
          />
          <Testimonial
            quote="SpendXP has completely changed how I handle my budget. It’s so intuitive, and I feel more in control of my spending."
            author="- Emily Williams"
            image={testimonial3}
            star={<span>⭐⭐⭐⭐⭐</span>}
          />
          <Testimonial
            quote="I love how easy it is to track my expenses. SpendXP makes budgeting feel effortless, and I’m finally saving more!"
            author="- Alex Brown"
            image={testimonial2}
            star={<span>⭐⭐⭐⭐⭐</span>}
          />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
