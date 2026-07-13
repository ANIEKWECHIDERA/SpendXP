import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "../firebase-config";
import { useSettings } from "../Context/CurrencyContext";
import {
  getBrowserNotificationPermission,
  sendBrowserNotification,
  buildBudgetAlertMessage,
  buildWeeklySummaryMessage,
  buildDailyExpenseReportEmail,
  buildExpenseReminderEmail,
  buildBudgetAlertEmail,
  buildWeeklySummaryEmail,
  sendNotificationEmail,
} from "../utils/notificationUtils";

const getTodayKey = (date = new Date()) => {
  return date.toISOString().split("T")[0];
};

const getCurrentMonthKey = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const getWeekKey = (date = new Date()) => {
  const current = new Date(date);
  const day = current.getDay() || 7;
  current.setDate(current.getDate() + 4 - day);
  const yearStart = new Date(current.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((current - yearStart) / 86400000 + 1) / 7);
  return `${current.getFullYear()}-W${String(weekNo).padStart(2, "0")}`;
};

const hasReachedReminderHour = (reminderHour) => {
  const [hour, minute] = (reminderHour || "20:00")
    .split(":")
    .map((value) => parseInt(value, 10));
  const now = new Date();
  if (now.getHours() > hour) return true;
  if (now.getHours() === hour && now.getMinutes() >= minute) return true;
  return false;
};

const getRecipientEmail = () => {
  const directEmail = auth.currentUser?.email?.trim();
  if (directEmail) return directEmail;

  const providerEmail = auth.currentUser?.providerData?.find((provider) =>
    provider?.email?.trim()
  )?.email;

  return providerEmail?.trim() || "";
};

const NotificationManager = () => {
  const {
    notifications,
    budgetSettings,
    currencySymbol,
    formatDisplayAmount,
    isInitialized,
  } = useSettings();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!isInitialized) return;

    const user = auth.currentUser;
    if (!user) {
      setTransactions([]);
      return;
    }

    if (!notifications.push && !notifications.email) {
      setTransactions([]);
      return;
    }

    const transactionsQuery = query(
      collection(db, "transactions"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      transactionsQuery,
      (snapshot) => {
        setTransactions(
          snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...docSnapshot.data(),
          }))
        );
      },
      (err) => {
        console.error("Failed to fetch transactions for notifications:", err);
      }
    );

    return () => unsubscribe();
  }, [isInitialized, notifications.email, notifications.push]);

  const analytics = useMemo(() => {
    const now = new Date();
    const todayKey = getTodayKey(now);
    const monthKey = getCurrentMonthKey(now);
    const weekKey = getWeekKey(now);

    const todaysTransactions = transactions.filter((transaction) => {
      return transaction.date === todayKey;
    });
    const todaysExpenses = todaysTransactions.filter((transaction) => {
      return transaction.type === "expense";
    });

    const monthlyExpenses = transactions
      .filter((transaction) => {
        return (
          transaction.type === "expense" &&
          transaction.date?.startsWith(monthKey)
        );
      })
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    const weeklyExpenses = transactions.filter((transaction) => {
      if (transaction.type !== "expense") return false;
      const date = new Date(transaction.date);
      const current = new Date(now);
      const diff = current - date;
      return diff >= 0 && diff <= 6 * 24 * 60 * 60 * 1000;
    });

    const weeklyTotals = weeklyExpenses.reduce(
      (acc, transaction) => {
        acc.total += transaction.amount;
        acc.categories[transaction.category] =
          (acc.categories[transaction.category] || 0) + transaction.amount;
        return acc;
      },
      { total: 0, categories: {} }
    );

    const topCategory = Object.entries(weeklyTotals.categories).reduce(
      (top, [category, amount]) => {
        if (!top || amount > top.amount) {
          return { category, amount };
        }
        return top;
      },
      null
    );

    const todaysExpenseTotal = todaysExpenses.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    return {
      todayKey,
      monthKey,
      weekKey,
      todaysTransactions,
      todaysExpenses,
      todaysExpenseTotal,
      monthlyExpenses,
      weeklyTotal: weeklyTotals.total,
      weeklyTopCategory: topCategory,
    };
  }, [transactions]);

  useEffect(() => {
    if (!isInitialized || !notifications.push) return;
    if (getBrowserNotificationPermission() !== "granted") return;

    const maybeSendNotifications = () => {
      if (!hasReachedReminderHour(notifications.reminderHour)) return;

      if (
        notifications.dailyReminder &&
        analytics.todaysTransactions.length === 0
      ) {
        const reminderKey = `spendxp-daily-reminder-${analytics.todayKey}`;
        if (!localStorage.getItem(reminderKey)) {
          const sent = sendBrowserNotification({
            title: "SpendXP reminder",
            body: "You have not logged any expense or income today. Add today's activity to keep your analytics accurate. If you had no activity today, you can ignore this reminder.",
          });
          if (sent) localStorage.setItem(reminderKey, "sent");
        }
      }

      if (
        notifications.budgetAlerts &&
        budgetSettings.monthlyExpenseLimit > 0 &&
        analytics.monthlyExpenses > budgetSettings.monthlyExpenseLimit
      ) {
        const budgetKey = `spendxp-budget-alert-${analytics.monthKey}`;
        if (!localStorage.getItem(budgetKey)) {
          const sent = sendBrowserNotification({
            title: "SpendXP budget alert",
            body: buildBudgetAlertMessage({
              currencySymbol,
              formatAmount: formatDisplayAmount,
              totalExpenses: analytics.monthlyExpenses,
              monthlyExpenseLimit: budgetSettings.monthlyExpenseLimit,
            }),
          });
          if (sent) localStorage.setItem(budgetKey, "sent");
        }
      }

      if (
        notifications.weeklySummary &&
        new Date().getDay() === 0 &&
        analytics.weeklyTotal > 0
      ) {
        const weeklyKey = `spendxp-weekly-summary-${analytics.weekKey}`;
        if (!localStorage.getItem(weeklyKey)) {
          const sent = sendBrowserNotification({
            title: "SpendXP weekly summary",
            body: buildWeeklySummaryMessage({
              currencySymbol,
              formatAmount: formatDisplayAmount,
              totalExpenses: analytics.weeklyTotal,
              topCategory: analytics.weeklyTopCategory,
            }),
          });
          if (sent) localStorage.setItem(weeklyKey, "sent");
        }
      }
    };

    maybeSendNotifications();
    const interval = setInterval(maybeSendNotifications, 60000);

    return () => clearInterval(interval);
  }, [
    analytics,
    budgetSettings.monthlyExpenseLimit,
    currencySymbol,
    formatDisplayAmount,
    isInitialized,
    notifications.budgetAlerts,
    notifications.dailyReminder,
    notifications.push,
    notifications.reminderHour,
    notifications.weeklySummary,
  ]);

  useEffect(() => {
    if (!isInitialized || !notifications.email) return;
    if (!hasReachedReminderHour(notifications.reminderHour)) return;

    const recipient = getRecipientEmail();
    if (!recipient) return;

    const sendDailyReminder = async () => {
      if (
        notifications.dailyReminder &&
        analytics.todaysTransactions.length === 0
      ) {
        const storageKey = `spendxp-email-daily-${analytics.todayKey}`;
        if (!localStorage.getItem(storageKey)) {
          const email = buildExpenseReminderEmail({
            reportDate: analytics.todayKey,
          });
          await sendNotificationEmail({
            to: recipient,
            subject: email.subject,
            html: email.html,
            text: email.text,
            notificationType: "daily_activity_reminder",
            metadata: {
              reportDate: analytics.todayKey,
              recipient,
            },
          });
          localStorage.setItem(storageKey, "sent");
        }
      }
    };

    const sendBudgetAlert = async () => {
      if (
        notifications.budgetAlerts &&
        budgetSettings.monthlyExpenseLimit > 0 &&
        analytics.monthlyExpenses > budgetSettings.monthlyExpenseLimit
      ) {
        const storageKey = `spendxp-email-budget-${analytics.monthKey}`;
        if (!localStorage.getItem(storageKey)) {
          const email = buildBudgetAlertEmail({
            formatAmount: formatDisplayAmount,
            totalExpenses: analytics.monthlyExpenses,
            monthlyExpenseLimit: budgetSettings.monthlyExpenseLimit,
          });
          await sendNotificationEmail({
            to: recipient,
            subject: email.subject,
            html: email.html,
            text: email.text,
            notificationType: "budget_alert",
            metadata: {
              monthKey: analytics.monthKey,
              recipient,
              totalExpenses: analytics.monthlyExpenses,
              monthlyExpenseLimit: budgetSettings.monthlyExpenseLimit,
            },
          });
          localStorage.setItem(storageKey, "sent");
        }
      }
    };

    const sendWeeklySummary = async () => {
      if (
        notifications.weeklySummary &&
        new Date().getDay() === 0 &&
        analytics.weeklyTotal > 0
      ) {
        const storageKey = `spendxp-email-weekly-${analytics.weekKey}`;
        if (!localStorage.getItem(storageKey)) {
          const email = buildWeeklySummaryEmail({
            formatAmount: formatDisplayAmount,
            totalExpenses: analytics.weeklyTotal,
            topCategory: analytics.weeklyTopCategory,
          });
          await sendNotificationEmail({
            to: recipient,
            subject: email.subject,
            html: email.html,
            text: email.text,
            notificationType: "weekly_summary",
            metadata: {
              weekKey: analytics.weekKey,
              recipient,
              totalExpenses: analytics.weeklyTotal,
              topCategory: analytics.weeklyTopCategory?.category || null,
            },
          });
          localStorage.setItem(storageKey, "sent");
        }
      }
    };

    const sendDailyExpenseReport = async () => {
      if (
        notifications.dailyExpenseReport &&
        analytics.todaysExpenses.length > 0
      ) {
        const storageKey = `spendxp-email-report-${analytics.todayKey}`;
        if (!localStorage.getItem(storageKey)) {
          const email = buildDailyExpenseReportEmail({
            formatAmount: formatDisplayAmount,
            expenses: analytics.todaysExpenses,
            totalExpenses: analytics.todaysExpenseTotal,
            reportDate: analytics.todayKey,
          });
          await sendNotificationEmail({
            to: recipient,
            subject: email.subject,
            html: email.html,
            text: email.text,
            notificationType: "daily_expense_report",
            metadata: {
              reportDate: analytics.todayKey,
              recipient,
              totalExpenses: analytics.todaysExpenseTotal,
              expenseCount: analytics.todaysExpenses.length,
            },
          });
          localStorage.setItem(storageKey, "sent");
        }
      }
    };

    Promise.allSettled([
      sendDailyReminder(),
      sendBudgetAlert(),
      sendWeeklySummary(),
      sendDailyExpenseReport(),
    ]).then((results) => {
      results.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Failed to send email notification:", result.reason);
        }
      });
    });
  }, [
    analytics,
    budgetSettings.monthlyExpenseLimit,
    currencySymbol,
    formatDisplayAmount,
    isInitialized,
    notifications.budgetAlerts,
    notifications.dailyExpenseReport,
    notifications.dailyReminder,
    notifications.email,
    notifications.reminderHour,
    notifications.weeklySummary,
  ]);

  return null;
};

export default NotificationManager;
