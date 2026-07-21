import "dotenv/config";
import cors from "cors";
import express from "express";
import { randomUUID } from "crypto";
import { logger } from "./logger.js";
import { createNotificationScheduler } from "./notificationScheduler.js";
import {
  getFirebaseAdminStatus,
  isFirebaseAdminConfigured,
} from "./firebaseAdmin.js";

const app = express();
const port = Number(process.env.PORT || process.env.EMAIL_SERVER_PORT || 8787);
const brevoApiKey = process.env.BREVO_API_KEY;
const defaultFromEmail =
  process.env.BREVO_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || "";
const defaultFromName = process.env.BREVO_FROM_NAME || "SpendXP";
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const schedulerEnabled = process.env.ENABLE_NOTIFICATION_SCHEDULER !== "false";
const scheduler = schedulerEnabled
  ? createNotificationScheduler({
      brevoApiKey,
      defaultFromName,
      defaultFromEmail,
    })
  : null;

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }

    const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    if (localhostPattern.test(origin) || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    logger.warn("Blocked request from disallowed origin.", {
      origin,
    });
    callback(new Error("Origin not allowed by CORS."));
  },
};

const sendBrevoEmail = async ({
  recipient,
  subject,
  html,
  text,
  notificationType,
  metadata,
  requestId = null,
}) => {
  logger.info("Sending notification email.", {
    requestId,
    notificationType,
    recipients: [recipient],
    subject,
    metadata,
    senderEmail: defaultFromEmail,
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
    logger.error("Brevo rejected notification email.", {
      requestId,
      notificationType,
      recipients: [recipient],
      subject,
      statusCode: response.status,
      brevoMessage: payload.message || null,
      metadata,
    });
    throw new Error(payload.message || "Brevo rejected the email request.");
  }

  logger.info("Notification email sent successfully.", {
    requestId,
    notificationType,
    recipients: [recipient],
    subject,
    messageId: payload.messageId || null,
    metadata,
  });

  return payload;
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use((req, _res, next) => {
  req.requestId = randomUUID();
  next();
});
app.use((req, res, next) => {
  const startTime = Date.now();

  logger.info("Incoming request.", {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    origin: req.headers.origin || null,
  });

  res.on("finish", () => {
    logger.info("Request completed.", {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startTime,
    });
  });

  next();
});

app.get("/api/health", (req, res) => {
  logger.info("Health check requested.", {
    requestId: req.requestId,
  });
  res.status(200).json({ ok: true });
});

app.get("/api/scheduler/health", (req, res) => {
  logger.info("Scheduler health requested.", {
    requestId: req.requestId,
  });

  const firebaseAdmin = getFirebaseAdminStatus();
  const schedulerStatus = scheduler?.getStatus
    ? scheduler.getStatus()
    : {
        enabled: schedulerEnabled,
        started: false,
        intervalMs: null,
        isRunning: false,
        intervalActive: false,
        hasBrevoApiKey: Boolean(brevoApiKey),
        hasDefaultFromEmail: Boolean(defaultFromEmail),
        lastTickStartedAt: null,
        lastTickCompletedAt: null,
        lastSuccessfulTickAt: null,
        lastErrorAt: null,
        lastErrorMessage: null,
        lastRunSummary: null,
        skippedWhileRunningCount: 0,
        totalTicks: 0,
      };

  res.status(200).json({
    ok: true,
    date: new Date().toISOString(),
    scheduler: schedulerStatus,
    firebaseAdmin,
    environment: {
      schedulerEnabled,
      firebaseAdminConfigured: isFirebaseAdminConfigured(),
      hasBrevoApiKey: Boolean(brevoApiKey),
      hasDefaultFromEmail: Boolean(defaultFromEmail),
      allowedOrigins,
    },
  });
});

app.post("/api/notifications/email", async (req, res) => {
  const {
    to,
    subject,
    html,
    text,
    notificationType = "unknown",
    metadata = {},
  } = req.body || {};
  const recipients = Array.isArray(to) ? to : [to].filter(Boolean);

  if (!brevoApiKey) {
    logger.error("Email send rejected: missing BREVO_API_KEY.", {
      requestId: req.requestId,
      notificationType,
      recipients,
    });
    res.status(500).json({
      error: "Missing BREVO_API_KEY on the email server.",
    });
    return;
  }

  if (!to || !subject || (!html && !text)) {
    logger.warn("Email send rejected: invalid payload.", {
      requestId: req.requestId,
      notificationType,
      recipients,
      subject: subject || null,
      hasHtml: Boolean(html),
      hasText: Boolean(text),
    });
    res.status(400).json({
      error: "Required fields: to, subject, and html or text.",
    });
    return;
  }

  if (!defaultFromEmail) {
    logger.error("Email send rejected: missing BREVO_FROM_EMAIL.", {
      requestId: req.requestId,
      notificationType,
      recipients,
    });
    res.status(500).json({
      error: "Missing BREVO_FROM_EMAIL on the email server.",
    });
    return;
  }

  try {
    const payload = await sendBrevoEmail({
      recipient: recipients[0],
      subject,
      html,
      text,
      notificationType,
      metadata,
      requestId: req.requestId,
    });
    res.status(200).json({
      ok: true,
      id: payload.messageId || null,
    });
  } catch (error) {
    logger.error("Notification email send failed.", {
      requestId: req.requestId,
      notificationType,
      recipients,
      subject,
      metadata,
      error: error instanceof Error ? error.message : String(error),
    });
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to send email.",
    });
  }
});

app.listen(port, () => {
  logger.info("SpendXP email server started.", {
    port,
    allowedOrigins,
  });
});

if (schedulerEnabled && scheduler) {
  scheduler.start();
}
