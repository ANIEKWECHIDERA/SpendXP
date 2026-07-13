import "dotenv/config";
import cors from "cors";
import express from "express";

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

    callback(new Error("Origin not allowed by CORS."));
  },
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.post("/api/notifications/email", async (req, res) => {
  if (!brevoApiKey) {
    res.status(500).json({
      error: "Missing BREVO_API_KEY on the email server.",
    });
    return;
  }

  const { to, subject, html, text } = req.body || {};

  if (!to || !subject || (!html && !text)) {
    res.status(400).json({
      error: "Required fields: to, subject, and html or text.",
    });
    return;
  }

  if (!defaultFromEmail) {
    res.status(500).json({
      error: "Missing BREVO_FROM_EMAIL on the email server.",
    });
    return;
  }

  try {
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
        to: (Array.isArray(to) ? to : [to]).map((email) => ({ email })),
        subject,
        htmlContent: html || undefined,
        textContent: text || undefined,
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      res.status(response.status).json({
        error: payload.message || "Brevo rejected the email request.",
      });
      return;
    }

    res.status(200).json({
      ok: true,
      id: payload.messageId || null,
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to send email.",
    });
  }
});

app.listen(port, () => {
  console.log(`SpendXP email server listening on http://localhost:${port}`);
});
