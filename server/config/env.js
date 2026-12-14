import dotenv from "dotenv";
dotenv.config();

function parsePhoneNumber(rawValue) {
  const trimmed = typeof rawValue === "string" ? rawValue.trim() : "";
  let digits = trimmed.replace(/[^0-9]/g, "");

  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (!digits || digits.length < 10) {
    return {
      digits: "",
      localNumber: "",
      e164: "",
      display: "",
      isConfigured: false,
    };
  }

  if (digits.length === 10) {
    const e164Digits = `91${digits}`;
    return {
      digits: e164Digits,
      localNumber: digits,
      e164: `+${e164Digits}`,
      display: `+91 ${digits}`,
      isConfigured: true,
    };
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    const localNumber = digits.slice(2);
    return {
      digits,
      localNumber,
      e164: `+${digits}`,
      display: `+91 ${localNumber}`,
      isConfigured: true,
    };
  }

  return {
    digits,
    localNumber: digits,
    e164: `+${digits}`,
    display: trimmed.startsWith("+") ? trimmed : `+${digits}`,
    isConfigured: true,
  };
}

const parsedContact = parsePhoneNumber(
  process.env.CONTACT_NUMBER ||
    process.env.VITE_CONTACT_NUMBER ||
    process.env.VITE_WHATSAPP_NUMBER ||
    "",
);

export const env = {
  PORT: process.env.PORT || 8080,
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || "http://localhost:5173",

  // Business Communications
  BUSINESS_EMAIL: process.env.BUSINESS_EMAIL || "vnbusinessservices@gmail.com",
  EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME || "V & N Business Services",
  EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS || "",
  CONTACT_PHONE: parsedContact.localNumber,
  CONTACT_PHONE_DISPLAY: parsedContact.display,
  CONTACT_PHONE_E164: parsedContact.e164,

  isContactPhoneConfigured() {
    return parsedContact.isConfigured;
  },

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
