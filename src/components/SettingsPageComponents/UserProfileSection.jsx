// src/components/SettingsPageComponents/UserProfileSection.jsx
import React, { useState } from "react";
import {
  updateEmail,
  updatePassword,
  updateProfile,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { auth } from "../../firebase-config";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

const UserProfileSection = ({
  userProfile,
  setUserProfile,
  loading,
  setLoading,
  error,
  setError,
  success,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const user = auth.currentUser;

    try {
      if (!user) throw new Error("No authenticated user found.");

      // Handle name update
      if (userProfile.name && userProfile.name !== user.displayName) {
        await updateProfile(user, { displayName: userProfile.name });
      }

      // Handle email update
      if (userProfile.email && userProfile.email !== user.email) {
        await updateEmail(user, userProfile.email);
      }

      // Handle password update
      if (newPassword) {
        if (!oldPassword)
          throw new Error("Please enter your current password.");
        if (newPassword !== confirmPassword)
          throw new Error("New passwords do not match.");

        // Reauthenticate user before password change
        const credential = EmailAuthProvider.credential(
          user.email,
          oldPassword
        );
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
      }

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Profile updated successfully!",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update profile: " + err.message,
        confirmButtonColor: "#003F51",
      });
    } finally {
      setLoading(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <section className="mb-4">
      <button
        onClick={toggleSection}
        className="w-full flex justify-between items-center p-4 bg-white rounded-lg shadow-md text-[#003F51] font-semibold"
      >
        User Profile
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
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#003F51]"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={userProfile.name}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#003F51]"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={userProfile.email}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <div>
              <label
                htmlFor="oldPassword"
                className="block text-sm font-medium text-[#003F51]"
              >
                Current Password (required for password change)
              </label>
              <input
                type="password"
                id="oldPassword"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-[#003F51]"
              >
                New Password
              </label>
              <input
                type="password"
                id="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#003F51]"
              >
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default UserProfileSection;
