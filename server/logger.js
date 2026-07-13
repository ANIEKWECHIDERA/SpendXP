import { createLogger, format, transports } from "winston";

const { combine, timestamp, errors, json, colorize, printf } = format;

const consoleFormat =
  process.env.NODE_ENV === "production"
    ? combine(timestamp(), errors({ stack: true }), json())
    : combine(
        colorize(),
        timestamp(),
        errors({ stack: true }),
        printf(({ timestamp: time, level, message, ...meta }) => {
          const serializedMeta =
            Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
          return `${time} ${level}: ${message}${serializedMeta}`;
        })
      );

export const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  defaultMeta: {
    service: "spendxp-email-api",
    environment: process.env.NODE_ENV || "development",
  },
  format: combine(timestamp(), errors({ stack: true }), json()),
  transports: [new transports.Console({ format: consoleFormat })],
});
