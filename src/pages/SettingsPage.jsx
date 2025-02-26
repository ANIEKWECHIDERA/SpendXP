// src/pages/SettingsPage.jsx
import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase-config";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import UserProfileSection from "../components/SettingsPageComponents/UserProfileSection";
import BudgetSettingsSection from "../components/SettingsPageComponents/BudgetSettingsSection";
import CurrencySection from "../components/SettingsPageComponents/CurrencySection";
import IncomeCycleSection from "../components/SettingsPageComponents/IncomeCycleSection";
import NotificationSettingsSection from "../components/SettingsPageComponents/NotificationSettingsSection";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const Settings = () => {
  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [budgetSettings, setBudgetSettings] = useState({
    monthlySavingsGoal: "",
    monthlyExpenseLimit: "",
  });
  const [notifications, setNotifications] = useState({
    email: false,
    push: false,
  });
  const [expandedSection, setExpandedSection] = useState(null);
  const navigate = useNavigate();

  const [sectionStates, setSectionStates] = useState({
    profile: { loading: false, error: "", success: "" },
    budget: { loading: false, error: "", success: "" },
    currency: { loading: false, error: "", success: "" },
    income: { loading: false, error: "", success: "" },
    notifications: { loading: false, error: "", success: "" },
    deleteProfile: { loading: false, error: "", success: "" },
  });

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
            monthlySavingsGoal:
              data.monthlySavingsGoal !== undefined
                ? data.monthlySavingsGoal
                : "",
            monthlyExpenseLimit:
              data.monthlyExpenseLimit !== undefined
                ? data.monthlyExpenseLimit
                : "",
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

  const updateSectionState = (section, updates) => {
    setSectionStates((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...updates },
    }));
  };

  const handleDeleteProfile = async () => {
    const user = auth.currentUser;
    if (!user) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No authenticated user found.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Deleting your profile is permanent and cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#003F51",
      cancelButtonColor: "#FFE379",
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "No, cancel",
    });

    if (result.isConfirmed) {
      updateSectionState("deleteProfile", {
        loading: true,
        error: "",
        success: "",
      });
      try {
        await deleteDoc(doc(db, "userSettings", user.uid));
        await deleteDoc(doc(db, "budgets", user.uid));
        await user.delete();
        Swal.fire({
          icon: "success",
          title: "Profile Deleted",
          text: "Your profile has been successfully deleted.",
          confirmButtonColor: "#003F51",
        });
        navigate("/");
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete profile: " + err.message,
          confirmButtonColor: "#003F51",
        });
        updateSectionState("deleteProfile", {
          error: "Failed to delete profile: " + err.message,
        });
      } finally {
        updateSectionState("deleteProfile", { loading: false });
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
            loading={sectionStates.profile.loading}
            setLoading={(value) =>
              updateSectionState("profile", { loading: value })
            }
            error={sectionStates.profile.error}
            setError={(value) =>
              updateSectionState("profile", { error: value })
            }
            success={sectionStates.profile.success}
            setSuccess={(value) =>
              updateSectionState("profile", { success: value })
            }
            expanded={expandedSection === "profile"}
            toggleSection={() => toggleSection("profile")}
          />
          <BudgetSettingsSection
            budgetSettings={budgetSettings}
            setBudgetSettings={setBudgetSettings}
            loading={sectionStates.budget.loading}
            setLoading={(value) =>
              updateSectionState("budget", { loading: value })
            }
            error={sectionStates.budget.error}
            setError={(value) => updateSectionState("budget", { error: value })}
            success={sectionStates.budget.success}
            setSuccess={(value) =>
              updateSectionState("budget", { success: value })
            }
            expanded={expandedSection === "budget"}
            toggleSection={() => toggleSection("budget")}
          />
          <CurrencySection
            loading={sectionStates.currency.loading}
            setLoading={(value) =>
              updateSectionState("currency", { loading: value })
            }
            error={sectionStates.currency.error}
            setError={(value) =>
              updateSectionState("currency", { error: value })
            }
            success={sectionStates.currency.success}
            setSuccess={(value) =>
              updateSectionState("currency", { success: value })
            }
            expanded={expandedSection === "currency"}
            toggleSection={() => toggleSection("currency")}
          />
          <IncomeCycleSection
            loading={sectionStates.income.loading}
            setLoading={(value) =>
              updateSectionState("income", { loading: value })
            }
            error={sectionStates.income.error}
            setError={(value) => updateSectionState("income", { error: value })}
            success={sectionStates.income.success}
            setSuccess={(value) =>
              updateSectionState("income", { success: value })
            }
            expanded={expandedSection === "income"}
            toggleSection={() => toggleSection("income")}
          />
          <NotificationSettingsSection
            notifications={notifications}
            setNotifications={setNotifications}
            loading={sectionStates.notifications.loading}
            setLoading={(value) =>
              updateSectionState("notifications", { loading: value })
            }
            error={sectionStates.notifications.error}
            setError={(value) =>
              updateSectionState("notifications", { error: value })
            }
            success={sectionStates.notifications.success}
            setSuccess={(value) =>
              updateSectionState("notifications", { success: value })
            }
            expanded={expandedSection === "notifications"}
            toggleSection={() => toggleSection("notifications")}
          />
          <div className="mt-6">
            <button
              onClick={handleDeleteProfile}
              disabled={sectionStates.deleteProfile.loading}
              className={`w-full py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 transition-colors duration-150 ${
                sectionStates.deleteProfile.loading
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              {sectionStates.deleteProfile.loading
                ? "Deleting..."
                : "Delete Profile"}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Settings;
