/**
 * Site configuration for V & N Business Services
 * Centralized business data and configuration values.
 * Contact numbers are loaded from Vite environment variables (.env).
 */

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
      telLink: "",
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
      telLink: `tel:+${e164Digits}`,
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
      telLink: `tel:+${digits}`,
      isConfigured: true,
    };
  }

  return {
    digits,
    localNumber: digits,
    e164: `+${digits}`,
    display: trimmed.startsWith("+") ? trimmed : `+${digits}`,
    telLink: `tel:+${digits}`,
    isConfigured: true,
  };
}

const envVars = (typeof import.meta !== "undefined" && import.meta.env) || {};
const parsedContact = parsePhoneNumber(
  envVars.VITE_CONTACT_NUMBER || envVars.VITE_WHATSAPP_NUMBER || "",
);
const parsedWhatsApp = parsePhoneNumber(
  envVars.VITE_WHATSAPP_NUMBER || envVars.VITE_CONTACT_NUMBER || "",
);

export const siteConfig = {
  companyName: "V & N Business Services",
  shortName: "V & N",
  tagline: "Business, Construction & Licensing Consultancy",

  address: {
    label: "Office Address",
    line1: "37 South Ganesh Nagar",
    city: "Delhi",
    full: "37 South Ganesh Nagar, Delhi",
  },

  // Central contact configuration (driven by VITE_CONTACT_NUMBER, falling back to VITE_WHATSAPP_NUMBER)
  contact: {
    email: "vnbusinessservices@gmail.com",
    emailLink: "mailto:vnbusinessservices@gmail.com",
    phone: parsedContact.localNumber,
    phoneDisplay: parsedContact.display,
    phoneLink: parsedContact.telLink,
    isConfigured() {
      return parsedContact.isConfigured;
    },
  },

  // WhatsApp configuration (driven by VITE_WHATSAPP_NUMBER, falling back to VITE_CONTACT_NUMBER)
  whatsapp: {
    number: parsedWhatsApp.digits,
    displayNumber: parsedWhatsApp.display,
    defaultMessage: "Hi",

    // Returns wa.me URL with prefilled message
    getWhatsAppUrl(customMessage) {
      const cleanNumber = (this.number || "").replace(/[^0-9]/g, "");
      if (!cleanNumber || cleanNumber.length < 10) {
        return null;
      }
      const msg =
        typeof customMessage === "string" && customMessage.trim()
          ? customMessage
          : this.defaultMessage;
      return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
    },

    isConfigured() {
      const cleanNumber = (this.number || "").replace(/[^0-9]/g, "");
      return Boolean(cleanNumber && cleanNumber.length >= 10);
    },
  },

  navLinks: [
    { label: "Home", path: "/" },
    { label: "About Us", path: "/about" },
    { label: "Services", path: "/services", isDropdown: true },
    { label: "Contact Us", path: "/contact" },
  ],
};
