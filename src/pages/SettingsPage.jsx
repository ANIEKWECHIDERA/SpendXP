import React, { useState, useEffect } from "react";
// import { auth, db } from "../firebase-config";
// import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import UserProfileSection from "../components/SettingsPageComponents/UserProfileSection";
import BudgetSettingsSection from "../components/SettingsPageComponents/BudgetSettingsSection";
import CurrencySection from "../components/SettingsPageComponents/CurrencySection";
import IncomeCycleSection from "../components/SettingsPageComponents/IncomeCycleSection";
import NotificationSettingsSection from "../components/SettingsPageComponents/NotificationSettingsSection";
import { useNavigate } from "react-router-dom";

const Settings = () => {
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
  const navigate = useNavigate();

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

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleDeleteProfile = async () => {
    const user = auth.currentUser;
    if (!user) return;

    if (
      window.confirm(
        "Are you sure you want to delete your profile? This action cannot be undone."
      )
    ) {
      setLoading(true);
      setError("");
      setSuccess("");
      try {
        await deleteDoc(doc(db, "userSettings", user.uid));
        await deleteDoc(doc(db, "budgets", user.uid));
        await user.delete();
        setSuccess("Profile deleted successfully.");
        navigate("/");
      } catch (err) {
        setError("Failed to delete profile: " + err.message);
      } finally {
        setLoading(false);
      }
    }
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
          <CurrencySection
            loading={loading}
            setLoading={setLoading}
            error={error}
            setError={setError}
            success={success}
            setSuccess={setSuccess}
            expanded={expandedSection === "currency"}
            toggleSection={() => toggleSection("currency")}
          />
          <IncomeCycleSection
            loading={loading}
            setLoading={setLoading}
            error={error}
            setError={setError}
            success={success}
            setSuccess={setSuccess}
            expanded={expandedSection === "income"}
            toggleSection={() => toggleSection("income")}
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
          <div className="mt-6">
            <button
              onClick={handleDeleteProfile}
              disabled={loading}
              className={`w-full py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Deleting..." : "Delete Profile"}
            </button>
          </div>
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

export default Settings;
