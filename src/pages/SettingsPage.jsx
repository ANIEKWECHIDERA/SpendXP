// Settings.jsx
import React, { useState, useEffect } from "react";
// import { auth, db } from "../firebase-config"; // Adjust path to your Firebase config
// import { doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/HomeComponents/Header";
import UserProfileSection from "../components/SettingsPageComponents/UserProfileSection";
import BudgetSettingsSection from "../components/SettingsPageComponents/BudgetSettingsSection";
import NotificationSettingsSection from "../components/SettingsPageComponents/NotificationSettingsSection";

const SettingsPage = () => {
  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [budgetSettings, setBudgetSettings] = useState({
    monthlySavingsGoal: 0,
    monthlyExpenseLimit: 0,
  });
  const [notifications, setNotifications] = useState({
    email: false,
    push: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedSection, setExpandedSection] = useState(null);

  // Fetch initial data
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        setUserProfile({
          name: user.displayName || "",
          email: user.email || "",
          password: "",
        });

        const settingsDoc = await getDoc(doc(db, "userSettings", user.uid));
        if (settingsDoc.exists()) {
          const data = settingsDoc.data();
          setBudgetSettings({
            monthlySavingsGoal: data.monthlySavingsGoal || 0,
            monthlyExpenseLimit: data.monthlyExpenseLimit || 0,
          });
          setNotifications({
            email: data.notifications?.email || false,
            push: data.notifications?.push || false,
          });
        }
      }
    };
    fetchUserData();
  }, []);

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <>
      <Header />
      <div className="bg-gray-50 min-h-screen p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md mx-auto"
        >
          <h1 className="text-2xl font-semibold text-[#003F51] mb-6 text-center">
            Settings
          </h1>

          <UserProfileSection
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            loading={loading}
            setLoading={setLoading}
            error={error}
            setError={setError}
            success={success}
            setSuccess={setSuccess}
            expanded={expandedSection === "profile"}
            toggleSection={() => toggleSection("profile")}
          />

          <BudgetSettingsSection
            budgetSettings={budgetSettings}
            setBudgetSettings={setBudgetSettings}
            loading={loading}
            setLoading={setLoading}
            error={error}
            setError={setError}
            success={success}
            setSuccess={setSuccess}
            expanded={expandedSection === "budget"}
            toggleSection={() => toggleSection("budget")}
          />

          <NotificationSettingsSection
            notifications={notifications}
            setNotifications={setNotifications}
            loading={loading}
            setLoading={setLoading}
            error={error}
            setError={setError}
            success={success}
            setSuccess={setSuccess}
            expanded={expandedSection === "notifications"}
            toggleSection={() => toggleSection("notifications")}
          />

          {/* Global Feedback */}
          {error && (
            <p className="text-red-500 text-sm text-center mt-4">{error}</p>
          )}
          {success && (
            <p className="text-green-500 text-sm text-center mt-4">{success}</p>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default SettingsPage;
