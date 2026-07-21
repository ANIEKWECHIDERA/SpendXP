import { adminAuth, adminDb, isFirebaseAdminConfigured } from "./firebaseAdmin.js";
import { logger } from "./logger.js";
import {
  buildBudgetAlertEmail,
  buildDailyExpenseReportEmail,
  buildExpenseReminderEmail,
  buildWeeklySummaryEmail,
} from "./emailTemplates.js";

const DEFAULT_TIMEZONE =
  process.env.DEFAULT_NOTIFICATION_TIMEZONE || "Africa/Lagos";
const SCHEDULER_INTERVAL_MS = Number(
  process.env.NOTIFICATION_SCHEDULER_INTERVAL_MS || 60000
);

const sentCollection = adminDb ? adminDb.collection("notificationDispatches") : null;

const formatAmount = (amountInNgn, currencyCode = "NGN") => {
  const amount = Number(amountInNgn || 0);
  const symbolMap = {
    NGN: "\u20A6",
    USD: "$",
    EUR: "\u20AC",
    GBP: "\u00A3",
    JPY: "\u00A5",
  };
  const symbol = symbolMap[currencyCode] || symbolMap.NGN;
  return `${symbol}${amount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })}`;
};

const toLocalParts = (date, timeZone) => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    weekday: "short",
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value])
  );

  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday,
  };
};

const getMonthKey = (dateKey) => dateKey.slice(0, 7);

const getWeekKey = (date, timeZone) => {
  const localReference = new Date(
    date.toLocaleString("en-US", {
      timeZone,
    })
  );
  const day = localReference.getDay() || 7;
  localReference.setDate(localReference.getDate() + 4 - day);
  const yearStart = new Date(localReference.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((localReference - yearStart) / 86400000 + 1) / 7);
  return `${localReference.getFullYear()}-W${String(weekNo).padStart(2, "0")}`;
};

const hasReachedReminderHour = (reminderHour, localParts) => {
  const [hour, minute] = (reminderHour || "20:00")
    .split(":")
    .map((value) => parseInt(value, 10));

  if (localParts.hour > hour) return true;
  if (localParts.hour === hour && localParts.minute >= minute) return true;
  return false;
};

const getDispatchId = (uid, notificationType, periodKey) =>
  `${uid}_${notificationType}_${periodKey}`.replace(/[^\w-]/g, "_");

const hasAlreadySent = async (uid, notificationType, periodKey) => {
  const snapshot = await sentCollection
    .doc(getDispatchId(uid, notificationType, periodKey))
    .get();
  return snapshot.exists();
};

const markAsSent = async ({
  uid,
  recipient,
  notificationType,
  periodKey,
  metadata,
}) => {
  await sentCollection.doc(getDispatchId(uid, notificationType, periodKey)).set({
    uid,
    recipient,
    notificationType,
    periodKey,
    metadata,
    sentAt: new Date().toISOString(),
  });
};

const resolveRecipientEmail = async (uid, settingsData) => {
  if (settingsData.notificationEmail) {
    return settingsData.notificationEmail;
  }

  const userRecord = await adminAuth.getUser(uid);
  return userRecord.email || "";
};

const sendViaBrevo = async ({
  brevoApiKey,
  defaultFromName,
  defaultFromEmail,
  recipient,
  subject,
  html,
  text,
  notificationType,
  metadata,
}) => {
  logger.info("Scheduler sending notification email.", {
    notificationType,
    recipient,
    subject,
    metadata,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": brevoApiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: defaultFromName,
        email: defaultFromEmail,
      },
      to: [{ email: recipient }],
      subject,
      htmlContent: html || undefined,
      textContent: text || undefined,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Brevo rejected the email request.");
  }

  logger.info("Scheduler notification email sent successfully.", {
    notificationType,
    recipient,
    subject,
    messageId: payload.messageId || null,
    metadata,
  });
};

const buildUserAnalytics = (transactions, dateKey, monthKey, weekKey) => {
  const todaysTransactions = transactions.filter(
    (transaction) => transaction.date === dateKey
  );
  const todaysExpenses = todaysTransactions.filter(
    (transaction) => transaction.type === "expense"
  );
  const todaysExpenseTotal = todaysExpenses.reduce(
    (sum, transaction) => sum + Number(transaction.amount || 0),
    0
  );

  const monthlyExpenses = transactions
    .filter(
      (transaction) =>
        transaction.type === "expense" && transaction.date?.startsWith(monthKey)
    )
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

  const now = new Date();
  const weeklyExpenses = transactions.filter((transaction) => {
    if (transaction.type !== "expense") return false;
    const transactionDate = new Date(transaction.date);
    const diff = now - transactionDate;
    return diff >= 0 && diff <= 6 * 24 * 60 * 60 * 1000;
  });

  const weeklyTotals = weeklyExpenses.reduce(
    (acc, transaction) => {
      acc.total += Number(transaction.amount || 0);
      acc.categories[transaction.category] =
        (acc.categories[transaction.category] || 0) +
        Number(transaction.amount || 0);
      return acc;
    },
    { total: 0, categories: {} }
  );

  const weeklyTopCategory = Object.entries(weeklyTotals.categories).reduce(
    (top, [category, amount]) => {
      if (!top || amount > top.amount) {
        return { category, amount };
      }
      return top;
    },
    null
  );

  return {
    dateKey,
    monthKey,
    weekKey,
    todaysTransactions,
    todaysExpenses,
    todaysExpenseTotal,
    monthlyExpenses,
    weeklyTotal: weeklyTotals.total,
    weeklyTopCategory,
  };
};

const maybeSendNotification = async ({
  uid,
  recipient,
  notificationType,
  periodKey,
  metadata,
  buildEmail,
  sendEmail,
}) => {
  if (await hasAlreadySent(uid, notificationType, periodKey)) {
    return false;
  }

  const email = buildEmail();
  await sendEmail({
    recipient,
    subject: email.subject,
    html: email.html,
    text: email.text,
    notificationType,
    metadata,
  });
  await markAsSent({
    uid,
    recipient,
    notificationType,
    periodKey,
    metadata,
  });
  return true;
};

export const createNotificationScheduler = ({
  brevoApiKey,
  defaultFromName,
  defaultFromEmail,
}) => {
  let isRunning = false;
  let intervalId = null;
  const state = {
    enabled: process.env.ENABLE_NOTIFICATION_SCHEDULER !== "false",
    started: false,
    intervalMs: SCHEDULER_INTERVAL_MS,
    defaultTimeZone: DEFAULT_TIMEZONE,
    lastTickStartedAt: null,
    lastTickCompletedAt: null,
    lastSuccessfulTickAt: null,
    lastErrorAt: null,
    lastErrorMessage: null,
    lastRunSummary: null,
    skippedWhileRunningCount: 0,
    totalTicks: 0,
  };

  const tick = async () => {
    if (isRunning) {
      state.skippedWhileRunningCount += 1;
      logger.warn("Notification scheduler tick skipped because a previous run is still active.");
      return;
    }

    isRunning = true;
    state.totalTicks += 1;
    state.lastTickStartedAt = new Date().toISOString();

    const runSummary = {
      usersScanned: 0,
      usersWithEmailEnabled: 0,
      usersEligibleByType: 0,
      notificationsAttempted: 0,
      notificationsSent: 0,
    };

    try {
      if (!isFirebaseAdminConfigured() || !adminDb || !adminAuth || !sentCollection) {
        state.lastRunSummary = {
          ...runSummary,
          exitedEarly: "firebase_admin_not_ready",
        };
        return;
      }

      const settingsSnapshot = await adminDb
        .collection("userSettings")
        .where("notifications.email", "==", true)
        .get();
      runSummary.usersWithEmailEnabled = settingsSnapshot.size;

      for (const settingsDoc of settingsSnapshot.docs) {
        runSummary.usersScanned += 1;
        const uid = settingsDoc.id;
        const settingsData = settingsDoc.data();
        const notifications = settingsData.notifications || {};

        if (
          !notifications.dailyReminder &&
          !notifications.dailyExpenseReport &&
          !notifications.weeklySummary &&
          !notifications.budgetAlerts
        ) {
          continue;
        }
        runSummary.usersEligibleByType += 1;

        const timeZone = notifications.timezone || DEFAULT_TIMEZONE;
        const localParts = toLocalParts(new Date(), timeZone);
        const reminderHour = notifications.reminderHour || "20:00";

        if (!hasReachedReminderHour(reminderHour, localParts)) {
          continue;
        }

        const recipient = await resolveRecipientEmail(uid, settingsData);
        if (!recipient) {
          logger.warn("Skipping scheduled notification: no recipient email found.", {
            uid,
            timeZone,
          });
          continue;
        }

        const transactionsSnapshot = await adminDb
          .collection("transactions")
          .where("userId", "==", uid)
          .get();
        const transactions = transactionsSnapshot.docs.map((docSnapshot) =>
          docSnapshot.data()
        );

        const monthKey = getMonthKey(localParts.dateKey);
        const weekKey = getWeekKey(new Date(), timeZone);
        const analytics = buildUserAnalytics(
          transactions,
          localParts.dateKey,
          monthKey,
          weekKey
        );
        const currencyCode = settingsData.currency || "NGN";
        const displayAmount = (amount) => formatAmount(amount, currencyCode);

        const sendEmail = ({ subject, html, text, notificationType, metadata }) =>
          sendViaBrevo({
            brevoApiKey,
            defaultFromName,
            defaultFromEmail,
            recipient,
            subject,
            html,
            text,
            notificationType,
            metadata,
          });

        if (
          notifications.dailyReminder &&
          analytics.todaysTransactions.length === 0
        ) {
          runSummary.notificationsAttempted += 1;
          const sent = await maybeSendNotification({
            uid,
            recipient,
            notificationType: "daily_activity_reminder",
            periodKey: analytics.dateKey,
            metadata: {
              reportDate: analytics.dateKey,
              recipient,
              source: "backend_scheduler",
              timeZone,
            },
            buildEmail: () =>
              buildExpenseReminderEmail({
                reportDate: analytics.dateKey,
              }),
            sendEmail,
          });
          if (sent) {
            runSummary.notificationsSent += 1;
          }
        }

        if (
          notifications.dailyExpenseReport &&
          analytics.todaysExpenses.length > 0
        ) {
          runSummary.notificationsAttempted += 1;
          const sent = await maybeSendNotification({
            uid,
            recipient,
            notificationType: "daily_expense_report",
            periodKey: analytics.dateKey,
            metadata: {
              reportDate: analytics.dateKey,
              recipient,
              totalExpenses: analytics.todaysExpenseTotal,
              expenseCount: analytics.todaysExpenses.length,
              source: "backend_scheduler",
              timeZone,
            },
            buildEmail: () =>
              buildDailyExpenseReportEmail({
                formatAmount: displayAmount,
                expenses: analytics.todaysExpenses,
                totalExpenses: analytics.todaysExpenseTotal,
              reportDate: analytics.dateKey,
              }),
            sendEmail,
          });
          if (sent) {
            runSummary.notificationsSent += 1;
          }
        }

        if (
          notifications.budgetAlerts &&
          Number(settingsData.monthlyExpenseLimit || 0) > 0 &&
          analytics.monthlyExpenses > Number(settingsData.monthlyExpenseLimit || 0)
        ) {
          runSummary.notificationsAttempted += 1;
          const sent = await maybeSendNotification({
            uid,
            recipient,
            notificationType: "budget_alert",
            periodKey: analytics.monthKey,
            metadata: {
              monthKey: analytics.monthKey,
              recipient,
              totalExpenses: analytics.monthlyExpenses,
              monthlyExpenseLimit: Number(settingsData.monthlyExpenseLimit || 0),
              source: "backend_scheduler",
              timeZone,
            },
            buildEmail: () =>
              buildBudgetAlertEmail({
                formatAmount: displayAmount,
                totalExpenses: analytics.monthlyExpenses,
                monthlyExpenseLimit: Number(settingsData.monthlyExpenseLimit || 0),
              }),
            sendEmail,
          });
          if (sent) {
            runSummary.notificationsSent += 1;
          }
        }

        if (
          notifications.weeklySummary &&
          localParts.weekday === "Sun" &&
          analytics.weeklyTotal > 0
        ) {
          runSummary.notificationsAttempted += 1;
          const sent = await maybeSendNotification({
            uid,
            recipient,
            notificationType: "weekly_summary",
            periodKey: analytics.weekKey,
            metadata: {
              weekKey: analytics.weekKey,
              recipient,
              totalExpenses: analytics.weeklyTotal,
              topCategory: analytics.weeklyTopCategory?.category || null,
              source: "backend_scheduler",
              timeZone,
            },
            buildEmail: () =>
              buildWeeklySummaryEmail({
                formatAmount: displayAmount,
                totalExpenses: analytics.weeklyTotal,
                topCategory: analytics.weeklyTopCategory,
              }),
            sendEmail,
          });
          if (sent) {
            runSummary.notificationsSent += 1;
          }
        }
      }
      state.lastSuccessfulTickAt = new Date().toISOString();
      state.lastErrorAt = null;
      state.lastErrorMessage = null;
      state.lastRunSummary = runSummary;
    } catch (error) {
      state.lastErrorAt = new Date().toISOString();
      state.lastErrorMessage =
        error instanceof Error ? error.message : String(error);
      state.lastRunSummary = {
        ...runSummary,
        failed: true,
      };
      logger.error("Notification scheduler run failed.", {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      state.lastTickCompletedAt = new Date().toISOString();
      isRunning = false;
    }
  };

  return {
    getStatus() {
      return {
        ...state,
        isRunning,
        hasBrevoApiKey: Boolean(brevoApiKey),
        hasDefaultFromEmail: Boolean(defaultFromEmail),
        intervalActive: Boolean(intervalId),
      };
    },
    start() {
      if (!isFirebaseAdminConfigured()) {
        logger.warn("Notification scheduler was not started because Firebase Admin is not configured.");
        state.started = false;
        state.lastRunSummary = {
          usersScanned: 0,
          usersWithEmailEnabled: 0,
          usersEligibleByType: 0,
          notificationsAttempted: 0,
          notificationsSent: 0,
          exitedEarly: "firebase_admin_not_configured",
        };
        return null;
      }

      logger.info("Starting notification scheduler.", {
        intervalMs: SCHEDULER_INTERVAL_MS,
        defaultTimeZone: DEFAULT_TIMEZONE,
      });
      state.started = true;
      tick();
      intervalId = setInterval(tick, SCHEDULER_INTERVAL_MS);
      return intervalId;
    },
  };
};
