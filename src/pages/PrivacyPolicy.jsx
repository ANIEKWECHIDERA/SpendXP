import React from "react";
import { motion } from "framer-motion";
import Header from "../components/HomeComponents/Header"; // Adjust path as needed
import Footer from "../components/Footer"; // Adjust path as needed

const PrivacyPolicy = () => {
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
            Privacy Policy
          </h1>
          <div className="space-y-6 text-base md:text-lg leading-relaxed">
            <p className="text-gray-600">
              At SpendXP, we value your privacy and are committed to protecting
              your personal information. This Privacy Policy explains how we
              collect, use, and safeguard your data when you use our expense
              tracking web application.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Information We Collect
            </h2>
            <p className="text-gray-600">
              We may collect the following types of information:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                <strong>Personal Information:</strong> Name, email address, and
                other details you provide during signup or profile updates.
              </li>
              <li>
                <strong>Financial Data:</strong> Expense and income details you
                enter to track your finances.
              </li>
              <li>
                <strong>Usage Data:</strong> Information on how you interact
                with SpendXP, such as page visits and feature usage, collected
                via cookies and analytics tools.
              </li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              How We Use Your Information
            </h2>
            <p className="text-gray-600">Your data is used to:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                Provide and improve SpendXP’s services, including expense
                tracking and analytics.
              </li>
              <li>
                Personalize your experience with tailored saving tips and
                insights.
              </li>
              <li>
                Communicate with you, including sending service updates or
                notifications (if opted in).
              </li>
              <li>Ensure the security and integrity of our platform.</li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Data Sharing and Security
            </h2>
            <p className="text-gray-600">
              We do not sell or share your personal information with third
              parties, except:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                With service providers (e.g., Firebase) who assist in operating
                SpendXP, bound by confidentiality agreements.
              </li>
              <li>When required by law or to protect our rights and users.</li>
            </ul>
            <p className="text-gray-600">
              We use industry-standard encryption and security measures to
              protect your data, but no system is completely immune to risks.
            </p>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Your Choices
            </h2>
            <p className="text-gray-600">You can:</p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>Update or delete your account via the Settings page.</li>
              <li>Opt out of notifications in your preferences.</li>
              <li>
                Contact us at support@spendxp.com to request data access or
                deletion.
              </li>
            </ul>

            <h2 className="text-xl md:text-2xl font-semibold text-[#003F51] mt-6">
              Changes to This Policy
            </h2>
            <p className="text-gray-600">
              We may update this Privacy Policy from time to time. Changes will
              be posted here, and significant updates will be communicated via
              email or in-app notices.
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

export default PrivacyPolicy;
