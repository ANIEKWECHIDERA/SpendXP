// TermsOfService.jsx
import React from "react";
import { motion } from "framer-motion";
import Header from "../components/HomeComponents/Header"; // Adjust path as needed
import Footer from "../components/Footer"; // Adjust path as needed

const TermsOfService = () => {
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
            Terms of Service
          </h1>
          <div className="space-y-6 text-base md:text-lg leading-relaxed">
            <p className="text-gray-600">
              Welcome to SpendXP! These Terms of Service govern your use of our
              expense tracking web application. By accessing or using SpendXP,
              you agree to these terms.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Use of Service
            </h2>
            <p className="text-gray-600">
              SpendXP provides tools to track and manage your finances. You may:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>Use the service for personal financial management.</li>
              <li>Not misuse, disrupt, or attempt to hack the platform.</li>
              <li>Comply with all applicable laws and regulations.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Account Responsibilities
            </h2>
            <p className="text-gray-600">You are responsible for:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                Maintaining the confidentiality of your account credentials.
              </li>
              <li>All activities under your account.</li>
              <li>
                Notifying us at support@spendxp.com if you suspect unauthorized
                access.
              </li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Intellectual Property
            </h2>
            <p className="text-gray-600">
              SpendXP and its content (e.g., design, text, logos) are owned by
              us or our licensors. You may not reproduce, distribute, or create
              derivative works without permission.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Limitation of Liability
            </h2>
            <p className="text-gray-600">
              SpendXP is provided "as is." We are not liable for:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>Indirect, incidental, or consequential damages.</li>
              <li>Loss of data or financial inaccuracies due to user error.</li>
              <li>Service interruptions beyond our reasonable control.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Termination
            </h2>
            <p className="text-gray-600">
              We may suspend or terminate your access if you violate these
              terms. You may delete your account via the Settings page at any
              time.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Changes to Terms
            </h2>
            <p className="text-gray-600">
              We may update these Terms of Service. Changes will be posted here,
              and significant updates will be communicated via email or in-app
              notices.
            </p>

            <p className="mt-8 text-gray-600">
              For questions, contact us at{" "}
              <a
                href="mailto:support@spendxp.com"
                className="text-[#FFE379] hover:underline"
              >
                support@spendxp.com
              </a>
              .
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Last updated: February 23, 2025
            </p>
          </div>
        </motion.section>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfService;
