// AboutUs.jsx
import React from "react";
import { motion } from "framer-motion";
import Header from "../components/HomeComponents/Header"; // Adjust path as needed
import Footer from "../components/Footer"; // Adjust path as needed

const AboutUs = () => {
  const contentVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-grow py-16 px-4">
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={contentVariants}
          className="max-w-4xl mx-auto text-gray-800"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-[#003F51] mb-8 text-center">
            About SpendXP
          </h1>
          <div className="space-y-6 text-base md:text-lg leading-relaxed">
            <p className="text-gray-600">
              At SpendXP, our mission is to empower individuals to take control
              of their finances with ease and confidence. We believe that
              financial clarity shouldn’t be complicated, and we’ve built a
              platform to make it simple, intuitive, and effective.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Our Story
            </h2>
            <p className="text-gray-600">
              Founded in 2025, SpendXP was born from a passion for helping
              people achieve their financial goals. Our team of innovators saw a
              need for a tool that combines real-time expense tracking,
              actionable insights, and personalized savings advice—all in one
              place. Today, we’re proud to serve users worldwide who trust
              SpendXP to simplify their financial management.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Our Values
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                <strong>Simplicity:</strong> We design tools that are easy to
                use, no matter your financial expertise.
              </li>
              <li>
                <strong>Transparency:</strong> Clear, honest communication about
                how we operate and handle your data.
              </li>
              <li>
                <strong>Empowerment:</strong> Giving you the insights and
                control to shape your financial future.
              </li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Why Choose SpendXP?
            </h2>
            <p className="text-gray-600">
              SpendXP isn’t just another budgeting app—it’s your partner in
              financial success. With features like automated expense tracking,
              detailed analytics, and smart saving tips, we’re here to help you
              save more and stress less.
            </p>

            <p className="mt-8 text-gray-600">
              Ready to take the next step? Join us or reach out at{" "}
              <a
                href="mailto:support@spendxp.com"
                className="text-[#FFE379] hover:underline"
              >
                support@spendxp.com
              </a>
              .
            </p>
          </div>
        </motion.section>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
