const BRAND = {
  primary: "#003F51",
  accent: "#FFE379",
  text: "#1F2937",
  muted: "#6B7280",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  border: "#E5E7EB",
};

const buildEmailShell = ({
  eyebrow = "SpendXP",
  title,
  intro,
  highlightLabel,
  highlightValue,
  bodySections = [],
  footer = "Keep logging consistently so your dashboard stays clear, useful, and honest.",
}) => {
  const bodyHtml = bodySections.join("");
  const highlightBlock =
    highlightLabel && highlightValue
      ? `
        <div style="margin: 24px 0; padding: 18px 20px; border-radius: 14px; background: ${BRAND.accent}; color: ${BRAND.primary};">
          <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">${highlightLabel}</div>
          <div style="margin-top: 6px; font-size: 24px; font-weight: 800;">${highlightValue}</div>
        </div>
      `
      : "";

  return `
    <div style="margin: 0; padding: 32px 16px; background: ${BRAND.background}; font-family: Arial, sans-serif; color: ${BRAND.text};">
      <div style="max-width: 640px; margin: 0 auto; background: ${BRAND.surface}; border: 1px solid ${BRAND.border}; border-radius: 20px; overflow: hidden;">
        <div style="padding: 24px 28px; background: ${BRAND.primary}; color: white;">
          <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.85;">${eyebrow}</div>
          <h1 style="margin: 10px 0 0; font-size: 28px; line-height: 1.2;">${title}</h1>
        </div>
        <div style="padding: 28px;">
          <p style="margin: 0; font-size: 16px; line-height: 1.7; color: ${BRAND.text};">${intro}</p>
          ${highlightBlock}
          ${bodyHtml}
          <div style="margin-top: 28px; padding-top: 18px; border-top: 1px solid ${BRAND.border}; font-size: 13px; line-height: 1.7; color: ${BRAND.muted};">
            ${footer}
          </div>
        </div>
      </div>
    </div>
  `;
};

export const getBrowserNotificationPermission = () => {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  return Notification.permission;
};

export const requestBrowserNotificationPermission = async () => {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  try {
    return await Notification.requestPermission();
  } catch (error) {
    console.error("Failed to request browser notification permission:", error);
    return "unsupported";
  }
};

export const sendBrowserNotification = ({ title, body }) => {
  if (getBrowserNotificationPermission() !== "granted") {
    return false;
  }

  if (typeof window === "undefined" || typeof Notification !== "function") {
    return false;
  }

  try {
    new Notification(title, { body });
    return true;
  } catch (error) {
    console.error("Failed to send browser notification:", error);
    return false;
  }
};

export const sendNotificationEmail = async ({
  to,
  subject,
  html,
  text,
  notificationType = "unknown",
  metadata = {},
}) => {
  let response;
  const apiBaseUrl = (
    import.meta.env.VITE_NOTIFICATION_API_BASE_URL || ""
  ).trim();
  const endpoint = apiBaseUrl
    ? `${apiBaseUrl.replace(/\/$/, "")}/api/notifications/email`
    : "/api/notifications/email";

  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to,
        subject,
        html,
        text,
        notificationType,
        metadata,
      }),
    });
  } catch {
    throw new Error(
      "Email server is unreachable. Check the notification API base URL and make sure the email server is running."
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Failed to send email notification.");
  }

  return payload;
};

export const buildBudgetAlertMessage = ({
  currencySymbol,
  formatAmount,
  totalExpenses,
  monthlyExpenseLimit,
}) => {
  const overBy = totalExpenses - monthlyExpenseLimit;
  if (formatAmount) {
    return `Budget alert: you've gone ${formatAmount(
      overBy
    )} over your monthly limit. Review today's spending and tighten the categories rising fastest.`;
  }
  return `Budget alert: you've gone ${currencySymbol}${overBy.toLocaleString()} over your monthly limit. Review today's spending and tighten the categories rising fastest.`;
};

export const buildWeeklySummaryMessage = ({
  currencySymbol,
  formatAmount,
  totalExpenses,
  topCategory,
}) => {
  if (formatAmount) {
    if (!topCategory) {
      return `Weekly summary: you spent ${formatAmount(
        totalExpenses
      )} this week. Open SpendXP to review your patterns before the new week begins.`;
    }

    return `Weekly summary: you spent ${formatAmount(
      totalExpenses
    )} this week. Your top category was ${topCategory.category} at ${formatAmount(
      topCategory.amount
    )}.`;
  }

  if (!topCategory) {
    return `Weekly summary: you spent ${currencySymbol}${totalExpenses.toLocaleString()} this week. Open SpendXP to review your patterns before the new week begins.`;
  }

  return `Weekly summary: you spent ${currencySymbol}${totalExpenses.toLocaleString()} this week. Your top category was ${topCategory.category} at ${currencySymbol}${topCategory.amount.toLocaleString()}.`;
};

export const buildDailyExpenseReportEmail = ({
  formatAmount,
  expenses,
  totalExpenses,
  reportDate,
}) => {
  const rows = expenses
    .map((expense) => {
      const description = expense.description
        ? `<div style="font-size: 12px; color: ${BRAND.muted}; margin-top: 4px;">${expense.description}</div>`
        : "";

      return `
        <li style="margin-bottom: 12px; padding: 14px 16px; border: 1px solid ${BRAND.border}; border-radius: 12px; list-style: none;">
          <div style="display: flex; justify-content: space-between; gap: 12px; align-items: flex-start;">
            <div>
              <div style="font-weight: 700; color: ${BRAND.primary};">${expense.category}</div>
              ${description}
            </div>
            <div style="font-weight: 700; white-space: nowrap;">${formatAmount(expense.amount)}</div>
          </div>
        </li>
      `;
    })
    .join("");

  const textRows = expenses
    .map((expense) => {
      const description = expense.description ? ` - ${expense.description}` : "";
      return `- ${expense.category}${description}: ${formatAmount(
        expense.amount
      )}`;
    })
    .join("\n");

  return {
    subject: `SpendXP daily expense report for ${reportDate}`,
    text: `SpendXP daily expense report for ${reportDate}\n\nTotal expenses: ${formatAmount(
      totalExpenses
    )}\n\nLogged expenses:\n${textRows}\n\nKeep logging consistently so your dashboard stays clear, useful, and honest.`,
    html: buildEmailShell({
      eyebrow: "Daily Expense Report",
      title: "Your day in SpendXP",
      intro: `Here is your full expense report for ${reportDate}. This gives you a clean end-of-day snapshot of where your money went.`,
      highlightLabel: "Total spent today",
      highlightValue: formatAmount(totalExpenses),
      bodySections: [
        `<div style="margin-top: 8px;">
          <h2 style="margin: 0 0 14px; font-size: 17px; color: ${BRAND.primary};">Logged expenses</h2>
          <ul style="padding: 0; margin: 0;">${rows}</ul>
        </div>`,
      ],
    }),
  };
};

export const buildExpenseReminderEmail = ({ reportDate }) => {
  return {
    subject: `SpendXP reminder for ${reportDate}`,
    text: `SpendXP reminder for ${reportDate}\n\nYou have not logged any expense or income today. Open SpendXP and record today's activity so your reports stay accurate and your budget habits stay strong. If you had no expense or income activity today, you can ignore this reminder.`,
    html: buildEmailShell({
      eyebrow: "Daily Reminder",
      title: "You have not logged any activity today",
      intro: `SpendXP has not seen an expense or income entry for ${reportDate} yet. If you had any money activity today, log it before the day closes so your reports stay accurate.`,
      highlightLabel: "Action",
      highlightValue: "Log today's activity",
      bodySections: [
        `<p style="margin: 0 0 14px; font-size: 15px; line-height: 1.7;">Even a quick entry helps you protect your budget accuracy, improve your weekly insights, and avoid under-reporting your real money movement.</p>`,
        `<p style="margin: 0; font-size: 14px; line-height: 1.7; color: ${BRAND.muted};">If you had no expense or income activity today, you can safely ignore this reminder.</p>`,
      ],
    }),
  };
};

export const buildBudgetAlertEmail = ({
  formatAmount,
  totalExpenses,
  monthlyExpenseLimit,
}) => {
  const overBy = totalExpenses - monthlyExpenseLimit;
  const message = `Budget alert: you've gone ${formatAmount(
    overBy
  )} over your monthly limit. Review today's spending and tighten the categories rising fastest.`;

  return {
    subject: "SpendXP budget alert",
    text: `SpendXP budget alert\n\n${message}\n\nCurrent expense total: ${formatAmount(
      totalExpenses
    )}\nMonthly limit: ${formatAmount(monthlyExpenseLimit)}`,
    html: buildEmailShell({
      eyebrow: "Budget Alert",
      title: "You are over your monthly expense limit",
      intro: "Your current month spending has pushed past the limit you set in SpendXP. This is a good moment to review the categories driving the overrun.",
      highlightLabel: "Over budget by",
      highlightValue: formatAmount(overBy),
      bodySections: [
        `<div style="display: grid; gap: 12px; margin-top: 8px;">
          <div style="padding: 16px; border: 1px solid ${BRAND.border}; border-radius: 12px;">
            <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: ${BRAND.muted}; font-weight: 700;">Current monthly spend</div>
            <div style="margin-top: 6px; font-size: 20px; font-weight: 800; color: ${BRAND.primary};">${formatAmount(
              totalExpenses
            )}</div>
          </div>
          <div style="padding: 16px; border: 1px solid ${BRAND.border}; border-radius: 12px;">
            <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: ${BRAND.muted}; font-weight: 700;">Monthly limit</div>
            <div style="margin-top: 6px; font-size: 20px; font-weight: 800; color: ${BRAND.primary};">${formatAmount(
              monthlyExpenseLimit
            )}</div>
          </div>
        </div>`,
      ],
    }),
  };
};

export const buildWeeklySummaryEmail = ({
  formatAmount,
  totalExpenses,
  topCategory,
}) => {
  const message = topCategory
    ? `Weekly summary: you spent ${formatAmount(
        totalExpenses
      )} this week. Your top category was ${topCategory.category} at ${formatAmount(
        topCategory.amount
      )}.`
    : `Weekly summary: you spent ${formatAmount(
        totalExpenses
      )} this week. Open SpendXP to review your patterns before the new week begins.`;

  const topCategoryText = topCategory
    ? `${topCategory.category} at ${formatAmount(topCategory.amount)}`
    : "No dominant category this week";

  return {
    subject: "SpendXP weekly summary",
    text: `SpendXP weekly summary\n\n${message}\n\nTop category: ${topCategoryText}`,
    html: buildEmailShell({
      eyebrow: "Weekly Summary",
      title: "Here is how your week looked",
      intro: "Your weekly SpendXP summary gives you a quick read on how much you spent and where the biggest pressure showed up.",
      highlightLabel: "Total spent this week",
      highlightValue: formatAmount(totalExpenses),
      bodySections: [
        `<div style="padding: 16px; border: 1px solid ${BRAND.border}; border-radius: 12px; margin-top: 8px;">
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: ${BRAND.muted}; font-weight: 700;">Top category</div>
          <div style="margin-top: 6px; font-size: 18px; font-weight: 800; color: ${BRAND.primary};">${topCategoryText}</div>
        </div>`,
        `<p style="margin: 16px 0 0; font-size: 15px; line-height: 1.7;">Use this summary to decide what to trim next week and which category needs more discipline before month-end.</p>`,
      ],
    }),
  };
};
