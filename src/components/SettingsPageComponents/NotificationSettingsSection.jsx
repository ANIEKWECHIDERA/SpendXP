import { useMemo, useState } from "react";
import { auth, db } from "../../firebase-config";
import { doc, setDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import {
  defaultNotifications,
  normalizeNotifications,
} from "../../utils/settingsDefaults";
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
  sendNotificationEmail,
  buildExpenseReminderEmail,
} from "../../utils/notificationUtils";

const NotificationSettingsSection = ({
  notifications,
  setNotifications,
  loading,
  setLoading,
  setError,
  expanded,
  toggleSection,
  userEmail,
}) => {
  const [pushPermission, setPushPermission] = useState(
    getBrowserNotificationPermission()
  );
  const isDevelopment = import.meta.env.DEV;

  const normalizedNotifications = useMemo(() => {
    return normalizeNotifications(notifications);
  }, [notifications]);

  const handleChange = (e) => {
    const { name, checked, value, type } = e.target;
    setNotifications((prev) => ({
      ...normalizeNotifications(prev),
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEnablePushPermission = async () => {
    setLoading(true);
    let permission;
    try {
      permission = await requestBrowserNotificationPermission();
    } finally {
      setLoading(false);
    }
    setPushPermission(permission);

    if (permission === "granted") {
      setNotifications((prev) => ({
        ...normalizeNotifications(prev),
        push: true,
      }));
      Swal.fire({
        icon: "success",
        title: "Push enabled",
        text: "Browser push notifications are now allowed for SpendXP.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    if (permission === "denied") {
      Swal.fire({
        icon: "warning",
        title: "Push blocked",
        text: "Your browser blocked notifications. Enable them in browser settings to use push alerts.",
        confirmButtonColor: "#003F51",
      });
    }
  };

  const handleSendTestPush = () => {
    const sent = sendBrowserNotification({
      title: "SpendXP test notification",
      body: "Push notifications are working on this device.",
    });

    if (!sent) {
      Swal.fire({
        icon: "warning",
        title: "Push unavailable",
        text: "Grant browser notification permission first, then try again.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Test sent",
      text: "A browser notification was sent to this device.",
      confirmButtonColor: "#003F51",
    });
  };

  const handleSendTestEmail = async () => {
    if (!userEmail) {
      Swal.fire({
        icon: "error",
        title: "No email found",
        text: "Update your profile email first, then try again.",
        confirmButtonColor: "#003F51",
      });
      return;
    }

    setLoading(true);
    try {
      await sendNotificationEmail({
        to: userEmail,
        notificationType: "test_email",
        metadata: {
          recipient: userEmail,
          triggeredFrom: "settings",
        },
        ...buildExpenseReminderEmail({
          reportDate: new Date().toISOString().split("T")[0],
        }),
      });
      Swal.fire({
        icon: "success",
        title: "Test sent",
        text: "A test email was sent through the notification server.",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Email failed",
        text: err.message,
        confirmButtonColor: "#003F51",
      });
    } finally {
      setLoading(false);
    }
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
      const updatedNotifications = {
        ...normalizeNotifications(notifications),
        timezone:
          Intl.DateTimeFormat().resolvedOptions().timeZone ||
          normalizeNotifications(notifications).timezone ||
          "Africa/Lagos",
      };
      const fallbackEmail =
        userEmail ||
        user.email ||
        user.providerData?.find((provider) => provider?.email)?.email ||
        "";
      await setDoc(
        doc(db, "userSettings", user.uid),
        {
          notifications: updatedNotifications,
          notificationEmail: fallbackEmail,
        },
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
          <form onSubmit={handleSettingsSave} className="space-y-5">
            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
              Push notifications work directly in the browser after permission
              is granted. Email notifications are evaluated by the backend
              scheduler after you save these settings, so they no longer depend
              on the app staying open.
            </div>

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
                checked={normalizedNotifications.email}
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
                checked={normalizedNotifications.push}
                onChange={handleChange}
                className="accent-[#003F51]"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#003F51]">
                Browser Permission
              </span>
              <span className="text-xs font-semibold uppercase text-gray-500">
                {pushPermission}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-3 ${
                isDevelopment ? "sm:grid-cols-2" : ""
              }`}
            >
              <button
                type="button"
                onClick={handleEnablePushPermission}
                className="py-2 bg-[#FFE379] text-[#003F51] rounded-md text-sm font-medium hover:bg-[#FFD94C] transition-colors duration-150"
              >
                Enable Push Permission
              </button>
              {isDevelopment && (
                <button
                  type="button"
                  onClick={handleSendTestPush}
                  className="py-2 bg-gray-100 text-[#003F51] rounded-md text-sm font-medium hover:bg-gray-200 transition-colors duration-150"
                >
                  Send Test Push
                </button>
              )}
            </div>

            {isDevelopment && (
              <button
                type="button"
                onClick={handleSendTestEmail}
                className="w-full py-2 bg-gray-100 text-[#003F51] rounded-md text-sm font-medium hover:bg-gray-200 transition-colors duration-150"
              >
                Send Test Email
              </button>
            )}

            <div className="space-y-4 border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="budgetAlerts"
                  className="text-sm font-medium text-[#003F51]"
                >
                  Budget Alerts
                </label>
                <input
                  type="checkbox"
                  id="budgetAlerts"
                  name="budgetAlerts"
                  checked={normalizedNotifications.budgetAlerts}
                  onChange={handleChange}
                  className="accent-[#003F51]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="dailyReminder"
                    className="text-sm font-medium text-[#003F51]"
                  >
                    Daily Activity Reminder
                  </label>
                  <input
                    type="checkbox"
                    id="dailyReminder"
                    name="dailyReminder"
                    checked={normalizedNotifications.dailyReminder}
                    onChange={handleChange}
                    className="accent-[#003F51]"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Sends a reminder if you do not log any expense or income for
                  the day. If you had no money activity that day, you can ignore
                  it.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="dailyExpenseReport"
                    className="text-sm font-medium text-[#003F51]"
                  >
                    Daily Expense Report
                  </label>
                  <input
                    type="checkbox"
                    id="dailyExpenseReport"
                    name="dailyExpenseReport"
                    checked={normalizedNotifications.dailyExpenseReport}
                    onChange={handleChange}
                    className="accent-[#003F51]"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Sends a detailed end-of-day list of every expense you logged.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <label
                  htmlFor="weeklySummary"
                  className="text-sm font-medium text-[#003F51]"
                >
                  Weekly Summary
                </label>
                <input
                  type="checkbox"
                  id="weeklySummary"
                  name="weeklySummary"
                  checked={normalizedNotifications.weeklySummary}
                  onChange={handleChange}
                  className="accent-[#003F51]"
                />
              </div>

              <div>
                <label
                  htmlFor="reminderHour"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Daily Notification Time
                </label>
                <input
                  type="time"
                  id="reminderHour"
                  name="reminderHour"
                  value={normalizedNotifications.reminderHour}
                  onChange={handleChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Backend schedule timezone:{" "}
                  {Intl.DateTimeFormat().resolvedOptions().timeZone ||
                    normalizedNotifications.timezone ||
                    "Africa/Lagos"}
                </p>
              </div>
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

NotificationSettingsSection.defaultProps = {
  notifications: defaultNotifications,
  userEmail: "",
};

export default NotificationSettingsSection;
