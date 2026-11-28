/**
 * Site configuration for V & N Business Services
 * Centralized business data and configuration values
 * Temporary contact details for this version - easily replaceable.
 */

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

  // Central contact configuration
  contact: {
    email: "vnbusinessservices@gmail.com",
    emailLink: "mailto:vnbusinessservices@gmail.com",
    phone: "9716143484",
    phoneDisplay: "+91 9716143484",
    phoneLink: "tel:+919716143484",
  },

  // WhatsApp configuration:
  // Using Indian country code +91 with phone 9716143484
  // Environment variable VITE_WHATSAPP_NUMBER can override if set
  whatsapp: {
    number:
      (typeof import.meta !== "undefined" &&
        import.meta.env &&
        import.meta.env.VITE_WHATSAPP_NUMBER) ||
      "919716143484",
    displayNumber: "+91 9716143484",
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
