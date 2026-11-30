import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT || 8080,
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || "http://localhost:5173",

  // Business Communications
  BUSINESS_EMAIL: process.env.BUSINESS_EMAIL || "vnbusinessservices@gmail.com",
  EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME || "V & N Business Services",
  EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS || "",

  // Brevo Transactional Email Configuration
  BREVO_API_KEY: process.env.BREVO_API_KEY || "",

  // Dedicated POSH Notification Recipient (Must NOT fall back to BUSINESS_EMAIL)
  POSH_NOTIFICATION_EMAIL: process.env.POSH_NOTIFICATION_EMAIL || "",

  isEmailConfigured() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return Boolean(
      this.BREVO_API_KEY &&
      this.BREVO_API_KEY.trim() &&
      this.EMAIL_FROM_ADDRESS &&
      emailRegex.test(this.EMAIL_FROM_ADDRESS.trim())
    );
  },

  // Backward-compatibility alias for callers of isSmtpConfigured
  isSmtpConfigured() {
    return this.isEmailConfigured();
  },

  isPoshEmailConfigured() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return Boolean(
      this.POSH_NOTIFICATION_EMAIL &&
      emailRegex.test(this.POSH_NOTIFICATION_EMAIL.trim()) &&
      this.isEmailConfigured()
    );
  },
};
