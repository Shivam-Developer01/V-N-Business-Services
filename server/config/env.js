import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT || 8080,
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  BUSINESS_EMAIL: process.env.BUSINESS_EMAIL || "vnbusinessservices@gmail.com",
  EMAIL_FROM:
    process.env.EMAIL_FROM ||
    '"V & N Business Services" <vnbusinessservices@gmail.com>',

  // SMTP credentials for email dispatch (Nodemailer)
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: parseInt(process.env.SMTP_PORT || "587", 10),
  SMTP_SECURE: process.env.SMTP_SECURE === "true",
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",

  // Dedicated POSH Notification Recipient (Must NOT fall back to BUSINESS_EMAIL)
  POSH_NOTIFICATION_EMAIL: process.env.POSH_NOTIFICATION_EMAIL || "",

  isSmtpConfigured() {
    return Boolean(this.SMTP_HOST && this.SMTP_USER && this.SMTP_PASS);
  },

  isPoshEmailConfigured() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return Boolean(
      this.POSH_NOTIFICATION_EMAIL &&
      emailRegex.test(this.POSH_NOTIFICATION_EMAIL.trim()) &&
      this.isSmtpConfigured(),
    );
  },
};
