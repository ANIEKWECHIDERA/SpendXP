// src/components/SettingsPageComponents/NotificationSettingsSection.jsx
import React from "react";
import { auth, db } from "../../firebase-config";
import { doc, setDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

const NotificationSettingsSection = ({
  notifications,
  setNotifications,
  loading,
  setLoading,
  error,
  setError,
  success,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const handleChange = (e) => {
    const { name, checked } = e.target;
    setNotifications((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSettingsSave = async (e) => {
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
      await setDoc(
        doc(db, "userSettings", user.uid),
        { notifications },
        { merge: true }
      );
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Notification settings saved successfully!",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save notification settings: " + err.message,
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
        Notification Settings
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
          <form onSubmit={handleSettingsSave} className="space-y-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="emailNotif"
                className="text-sm font-medium text-[#003F51]"
              >
                Email Notifications
              </label>
              <input
                type="checkbox"
                id="emailNotif"
                name="email"
                checked={notifications.email}
                onChange={handleChange}
                className="accent-[#003F51]"
              />
            </div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="pushNotif"
                className="text-sm font-medium text-[#003F51]"
              >
                Push Notifications
              </label>
              <input
                type="checkbox"
                id="pushNotif"
                name="push"
                checked={notifications.push}
                onChange={handleChange}
                className="accent-[#003F51]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Notifications"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default NotificationSettingsSection;
