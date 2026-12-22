// src/pages/SettingsPage.jsx
import { useState, useEffect } from "react";
import { auth, db } from "../firebase-config";
import {
  doc,
  getDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import { BusyOverlay } from "../components/ui/spinner";
import UserProfileSection from "../components/SettingsPageComponents/UserProfileSection";
import BudgetSettingsSection from "../components/SettingsPageComponents/BudgetSettingsSection";
import CurrencySection from "../components/SettingsPageComponents/CurrencySection";
import IncomeCycleSection from "../components/SettingsPageComponents/IncomeCycleSection";
import NotificationSettingsSection from "../components/SettingsPageComponents/NotificationSettingsSection";
import AnalyticsPreferencesSection from "../components/SettingsPageComponents/AnalyticsPreferencesSection";
import IncomeAdjustmentSection from "../components/SettingsPageComponents/IncomeAdjustmentSection";
import CategoriesSection from "../components/SettingsPageComponents/CategoriesSection";
import OnboardingChecklist from "../components/OnboardingChecklist";
import { useNavigate } from "react-router-dom";
import Swal from "../utils/feedback";
import {
  defaultNotifications,
  normalizeNotifications,
} from "../utils/settingsDefaults";
import { useSettings } from "../Context/CurrencyContext";
import {
  buildOnboardingSteps,
  shouldShowOnboardingChecklist,
} from "../utils/onboardingUtils";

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
  const [notifications, setNotifications] = useState(defaultNotifications);
  const [expandedSection, setExpandedSection] = useState(null);
  const [transactionCount, setTransactionCount] = useState(0);
  const [budgetCount, setBudgetCount] = useState(0);
  const [isOnboardingReady, setIsOnboardingReady] = useState(false);
  const navigate = useNavigate();
  const {
    currencySymbol,
    incomeCycles,
    budgetSettings: savedBudgetSettings,
    notifications: savedNotifications,
    categories,
    isInitialized,
    onboardingPreferences,
    updateOnboardingPreferences,
  } = useSettings();

  const [sectionStates, setSectionStates] = useState({
    profile: { loading: false, error: "", success: "" },
    budget: { loading: false, error: "", success: "" },
    incomeAdjustment: { loading: false, error: "", success: "" },
    currency: { loading: false, error: "", success: "" },
    income: { loading: false, error: "", success: "" },
    analytics: { loading: false, error: "", success: "" },
    notifications: { loading: false, error: "", success: "" },
    categories: { loading: false, error: "", success: "" },
    deleteProfile: { loading: false, error: "", success: "" },
  });

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        const fallbackEmail =
          user.email ||
          user.providerData?.find((provider) => provider?.email)?.email ||
          "";
        setUserProfile({
          name: user.displayName || "",
          email: fallbackEmail,
          password: "",
        });
        const settingsDoc = await getDoc(doc(db, "userSettings", user.uid));
        const budgetsDoc = await getDoc(doc(db, "budgets", user.uid));
        const transactionsSnapshot = await getDocs(
          query(collection(db, "transactions"), where("userId", "==", user.uid))
        );

        setTransactionCount(transactionsSnapshot.size);
        setBudgetCount(budgetsDoc.exists() ? (budgetsDoc.data().budgets || []).length : 0);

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
          setNotifications(normalizeNotifications(data.notifications));
        }
        setIsOnboardingReady(true);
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

  const onboardingSteps = buildOnboardingSteps({
    transactionCount,
    budgets: Array.from({ length: budgetCount }),
    budgetSettings: savedBudgetSettings,
    incomeCycles,
    notifications: savedNotifications,
    categories,
  });
  const isBusy = Object.values(sectionStates).some((section) => section.loading);
  const showOnboarding = shouldShowOnboardingChecklist({
    isReady: isInitialized && isOnboardingReady,
    onboardingPreferences,
    steps: onboardingSteps,
  });

  return (
    <>
      <div inert={isBusy ? true : undefined} aria-busy={isBusy}>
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
          {showOnboarding ? (
            <div className="mb-6">
              <OnboardingChecklist
                compact
                title="Finish your SpendXP setup"
                description="Settings is where the app becomes personal: income timing, budgets, reminders, and categories all make the reports smarter."
                steps={onboardingSteps}
                onDismiss={() =>
                  updateOnboardingPreferences({ checklistDismissed: true })
                }
              />
            </div>
          ) : onboardingPreferences.checklistDismissed ? (
            <div className="mb-6 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  updateOnboardingPreferences({ checklistDismissed: false })
                }
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#003F51] shadow-sm ring-1 ring-[#dce8ec] transition-colors duration-150 hover:bg-gray-100"
              >
                Show setup checklist again
              </button>
            </div>
          ) : null}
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
          <IncomeAdjustmentSection
            loading={sectionStates.incomeAdjustment.loading}
            setLoading={(value) =>
              updateSectionState("incomeAdjustment", { loading: value })
            }
            setError={(value) =>
              updateSectionState("incomeAdjustment", { error: value })
            }
            expanded={expandedSection === "incomeAdjustment"}
            toggleSection={() => toggleSection("incomeAdjustment")}
            currencySymbol={currencySymbol}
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
          <CategoriesSection
            loading={sectionStates.categories.loading}
            setLoading={(value) =>
              updateSectionState("categories", { loading: value })
            }
            error={sectionStates.categories.error}
            setError={(value) =>
              updateSectionState("categories", { error: value })
            }
            success={sectionStates.categories.success}
            setSuccess={(value) =>
              updateSectionState("categories", { success: value })
            }
            expanded={expandedSection === "categories"}
            toggleSection={() => toggleSection("categories")}
          />
          <AnalyticsPreferencesSection
            loading={sectionStates.analytics.loading}
            setLoading={(value) =>
              updateSectionState("analytics", { loading: value })
            }
            error={sectionStates.analytics.error}
            setError={(value) =>
              updateSectionState("analytics", { error: value })
            }
            success={sectionStates.analytics.success}
            setSuccess={(value) =>
              updateSectionState("analytics", { success: value })
            }
            expanded={expandedSection === "analytics"}
            toggleSection={() => toggleSection("analytics")}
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
            userEmail={userProfile.email}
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
      </div>
      {isBusy && <BusyOverlay label="Saving changes..." />}
    </>
  );
};

export default Settings;
