import React from "react";
import Testimonial from "./ui/Testimonial";

const TestimonialsSection = () => {
  return (
    <section className="py-8 px-4 bg-gray-50">
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          What Our Customers Are Saying
        </h2>
        <div className="space-y-6">
          <Testimonial
            quote="SpendXP has revolutionized how I manage my finances. It's simple, efficient, and effective."
            author="- Jane Doe"
          />
          <Testimonial
            quote="With SpendXP, I finally have control over my expenses. The insights are invaluable!"
            author="- John Smith"
          />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
