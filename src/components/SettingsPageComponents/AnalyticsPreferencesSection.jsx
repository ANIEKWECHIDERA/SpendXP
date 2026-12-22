import { useEffect, useState } from "react";
import { auth, db } from "../../firebase-config";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import {
  defaultAnalyticsPreferences,
  normalizeAnalyticsPreferences,
  getAnalysisPresetLabel,
} from "../../utils/settingsDefaults";

const AnalyticsPreferencesSection = ({
  loading,
  setLoading,
  setError,
  expanded,
  toggleSection,
}) => {
  const [analyticsPreferences, setAnalyticsPreferences] = useState(
    defaultAnalyticsPreferences
  );

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsubscribe = onSnapshot(
      doc(db, "userSettings", user.uid),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          setAnalyticsPreferences(
            normalizeAnalyticsPreferences(docSnapshot.data().analyticsPreferences)
          );
        }
      },
      (err) => {
        setError("Failed to load analytics preferences: " + err.message);
      }
    );

    return () => unsubscribe();
  }, [setError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAnalyticsPreferences((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const user = auth.currentUser;
    if (!user) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No authenticated user found.",
        confirmButtonColor: "#003F51",
      });
      setLoading(false);
      return;
    }

    try {
      const updatedPreferences = normalizeAnalyticsPreferences(
        analyticsPreferences
      );
      await setDoc(
        doc(db, "userSettings", user.uid),
        { analyticsPreferences: updatedPreferences },
        { merge: true }
      );
      Swal.fire({
        icon: "success",
        title: "Success",
        text: `Default app period set to ${getAnalysisPresetLabel(
          updatedPreferences.preset
        )}.`,
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save analytics preferences: " + err.message,
        confirmButtonColor: "#003F51",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-4">
      <button
        onClick={toggleSection}
        className="w-full flex justify-between items-center p-4 bg-white rounded-lg shadow-md text-[#003F51] font-semibold"
      >
        Default Period Preferences
        <svg
          className={`w-5 h-5 transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-white p-4 rounded-b-lg shadow-md mt-1"
        >
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <label
                htmlFor="preset"
                className="block text-sm font-medium text-[#003F51]"
              >
                Default App Period
              </label>
              <select
                id="preset"
                name="preset"
                value={analyticsPreferences.preset}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="365d">Last 12 months</option>
                <option value="all">All time</option>
                <option value="custom">Custom range</option>
              </select>
            </div>

            {analyticsPreferences.preset === "custom" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="customStartDate"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="customStartDate"
                    name="customStartDate"
                    value={analyticsPreferences.customStartDate}
                    onChange={handleChange}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="customEndDate"
                    className="block text-sm font-medium text-[#003F51]"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="customEndDate"
                    name="customEndDate"
                    value={analyticsPreferences.customEndDate}
                    onChange={handleChange}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  />
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500">
              This saved period now hydrates Dashboard, Analytics, and the
              transaction date filters by default. You can still apply page
              specific filters after the default period loads.
            </p>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Default Period"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default AnalyticsPreferencesSection;
