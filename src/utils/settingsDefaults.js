export const defaultBudgetSettings = {
  monthlySavingsGoal: 0,
  monthlyExpenseLimit: 0,
};

export const defaultNotifications = {
  email: false,
  push: false,
  budgetAlerts: true,
  dailyReminder: false,
  weeklySummary: false,
  dailyExpenseReport: false,
  reminderHour: "20:00",
  timezone: "Africa/Lagos",
};

export const defaultAnalyticsPreferences = {
  preset: "30d",
  customStartDate: "",
  customEndDate: "",
};

export const defaultOnboardingPreferences = {
  checklistDismissed: false,
};

export const normalizeNotifications = (notifications = {}) => ({
  ...defaultNotifications,
  ...notifications,
});

export const normalizeAnalyticsPreferences = (preferences = {}) => ({
  ...defaultAnalyticsPreferences,
  ...preferences,
});

export const normalizeOnboardingPreferences = (preferences = {}) => ({
  ...defaultOnboardingPreferences,
  ...preferences,
});

export const formatDateForInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getDateRangeFromPreset = (
  preset,
  customStartDate = "",
  customEndDate = "",
  today = new Date()
) => {
  if (preset === "all") {
    return { startDate: "", endDate: "" };
  }

  if (preset === "custom") {
    return {
      startDate: customStartDate || "",
      endDate: customEndDate || "",
    };
  }

  const endDate = formatDateForInput(today);
  const start = new Date(today);
  const presetDays = {
    "7d": 6,
    "30d": 29,
    "90d": 89,
    "365d": 364,
  };

  const offset = presetDays[preset] ?? 29;
  start.setDate(start.getDate() - offset);

  return {
    startDate: formatDateForInput(start),
    endDate,
  };
};

export const getAnalysisDateRangeFromPreferences = (
  preferences,
  today = new Date()
) => {
  const normalized = normalizeAnalyticsPreferences(preferences);

  return getDateRangeFromPreset(
    normalized.preset,
    normalized.customStartDate,
    normalized.customEndDate,
    today
  );
};

const normalizeDateValue = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return formatDateForInput(parsed);
};

export const isDateWithinRange = (value, startDate = "", endDate = "") => {
  const normalizedValue = normalizeDateValue(value);
  const normalizedStart = normalizeDateValue(startDate);
  const normalizedEnd = normalizeDateValue(endDate);

  if (!normalizedValue) return false;
  if (normalizedStart && normalizedValue < normalizedStart) return false;
  if (normalizedEnd && normalizedValue > normalizedEnd) return false;

  return true;
};

export const getAnalysisPresetLabel = (preset) => {
  const labels = {
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    "90d": "Last 90 days",
    "365d": "Last 12 months",
    all: "All time",
    custom: "Custom range",
  };

  return labels[preset] || "Last 30 days";
};
