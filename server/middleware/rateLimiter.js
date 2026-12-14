import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const officeContactHint = env.CONTACT_PHONE_DISPLAY
  ? `contact our Delhi office directly at ${env.CONTACT_PHONE_DISPLAY}.`
  : "contact our Delhi office directly.";

/**
 * Rate limiter for public enquiry submissions
 * Limits requests to 15 per 15 minutes per IP to deter bot spam
 */
export const enquiryRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.RATE_LIMIT_MAX
    ? parseInt(process.env.RATE_LIMIT_MAX, 10)
    : process.env.NODE_ENV === "test"
      ? 500
      : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: `Too many enquiry submissions from this connection. Please try again after 15 minutes or ${officeContactHint}`,
  },
});

/**
 * Dedicated Rate limiter for POSH follow-up requests
 * Protects discreet endpoint against enumeration and abusive volume
 */
export const poshRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.POSH_RATE_LIMIT_MAX
    ? parseInt(process.env.POSH_RATE_LIMIT_MAX, 10)
    : process.env.NODE_ENV === "test"
      ? 500
      : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many follow-up requests received from this connection. Please try again after 15 minutes or connect directly with our advisory desk.",
  },
});
