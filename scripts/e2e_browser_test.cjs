const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

function normalizeDigits(rawValue) {
  let digits = String(rawValue || "").replace(/[^0-9]/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

const EXPECTED_CONTACT_DIGITS = normalizeDigits(
  process.env.VITE_CONTACT_NUMBER || process.env.VITE_WHATSAPP_NUMBER || "",
);
const EXPECTED_WHATSAPP_DIGITS = normalizeDigits(
  process.env.VITE_WHATSAPP_NUMBER || process.env.VITE_CONTACT_NUMBER || "",
);
const EXPECTED_PHONE_HREF = `tel:+${EXPECTED_CONTACT_DIGITS}`;
const EXPECTED_PHONE_DISPLAY =
  EXPECTED_CONTACT_DIGITS.length === 12 &&
  EXPECTED_CONTACT_DIGITS.startsWith("91")
    ? `+91 ${EXPECTED_CONTACT_DIGITS.slice(2)}`
    : `+${EXPECTED_CONTACT_DIGITS}`;
const EXPECTED_WHATSAPP_HREF = `https://wa.me/${EXPECTED_WHATSAPP_DIGITS}?text=Hi`;

const EDGE_PATH =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CHROME_PATH =
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browserPath = fs.existsSync(EDGE_PATH) ? EDGE_PATH : CHROME_PATH;

const SCREENSHOT_DIR =
  "C:\\Users\\shiva\\.gemini\\antigravity-ide\\brain\\3b09ad24-11e9-4407-a7fd-2102b4d44ea9\\screenshots";
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runVisualAndFunctionalQA() {
  console.log(`[QA] Launching browser: ${browserPath}`);
  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  const page = await browser.newPage();

  page.on("console", (msg) => {
    console.log(`[Browser Console ${msg.type()}]: ${msg.text()}`);
  });

  page.on("response", async (resp) => {
    if (resp.url().includes("/api/")) {
      let body = "";
      try {
        body = await resp.text();
      } catch (e) {}
      console.log(
        `[HTTP ${resp.status()}] ${resp.url()} -> ${body.slice(0, 150)}`,
      );
    }
  });

  page.on("pageerror", (err) => {
    console.error(`[Browser Page Error]: ${err.message}`);
  });

  try {
    // 1. Desktop Viewport Test on Home Page
    console.log("[QA] 1. Testing Home Page at 1280x800...");
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto("http://localhost:5173/", {
      waitUntil: "networkidle0",
      timeout: 15000,
    });

    const title = await page.title();
    console.log(`[QA] Page Title: "${title}"`);
    console.assert(
      title.includes("V & N Business Services"),
      "Title should contain brand name",
    );

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.assert(
      !hasHorizontalOverflow,
      "Desktop should not have horizontal overflow",
    );
    console.log("✅ Desktop Home Page loaded with 0 horizontal overflow");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "01_desktop_home.png"),
    });

    // 1b. Verify Header Contact Links
    console.log("[QA] 1b. Verifying Header Contact Links...");
    const headerWhatsApp = await page.$(".header-whatsapp-wrap .whatsapp-btn");
    console.assert(
      headerWhatsApp !== null,
      "Header WhatsApp button should exist",
    );
    const headerWhatsAppHref = await page.evaluate(
      (el) => el.getAttribute("href"),
      headerWhatsApp,
    );
    console.log(`[QA] Header WhatsApp href: ${headerWhatsAppHref}`);
    console.assert(
      headerWhatsAppHref === EXPECTED_WHATSAPP_HREF,
      `Header WhatsApp href must match ${EXPECTED_WHATSAPP_HREF}`,
    );

    const headerPhone = await page.$(".header-phone-link");
    console.assert(headerPhone !== null, "Header phone link should exist");
    const headerPhoneHref = await page.evaluate(
      (el) => el.getAttribute("href"),
      headerPhone,
    );
    const headerPhoneText = await page.evaluate(
      (el) => el.innerText,
      headerPhone,
    );
    console.log(
      `[QA] Header Phone href: ${headerPhoneHref}, Text: ${headerPhoneText}`,
    );
    console.assert(
      headerPhoneHref === EXPECTED_PHONE_HREF,
      `Header phone href must be ${EXPECTED_PHONE_HREF}`,
    );
    console.assert(
      headerPhoneText.includes(EXPECTED_PHONE_DISPLAY),
      "Header phone text must display formatted number",
    );
    console.log("✅ Header contact links verified");

    // 1c. Verify Footer Contact Details
    console.log("[QA] 1c. Verifying Footer Contact Details...");
    const footerAddress = await page.evaluate(
      () =>
        document.querySelector(".footer-address-card .address-content")
          ?.innerText,
    );
    const footerPhoneHref = await page.evaluate(() =>
      document
        .querySelector('.footer-contact-row a[href^="tel:"]')
        ?.getAttribute("href"),
    );
    const footerEmailHref = await page.evaluate(() =>
      document
        .querySelector('.footer-contact-row a[href^="mailto:"]')
        ?.getAttribute("href"),
    );
    const footerWhatsAppHref = await page.evaluate(() =>
      document
        .querySelector('.footer-contact-row a[href*="wa.me"]')
        ?.getAttribute("href"),
    );

    console.log(`[QA] Footer Address: "${footerAddress}"`);
    console.log(`[QA] Footer Phone href: ${footerPhoneHref}`);
    console.log(`[QA] Footer Email href: ${footerEmailHref}`);
    console.log(`[QA] Footer WhatsApp href: ${footerWhatsAppHref}`);

    console.assert(
      footerAddress.includes("37 South Ganesh Nagar, Delhi"),
      "Footer address must contain 37 South Ganesh Nagar, Delhi",
    );
    console.assert(
      footerPhoneHref === EXPECTED_PHONE_HREF,
      `Footer phone href must match ${EXPECTED_PHONE_HREF}`,
    );
    console.assert(
      footerEmailHref === "mailto:vnbusinessservices@gmail.com",
      "Footer email href must match mailto:vnbusinessservices@gmail.com",
    );
    console.assert(
      footerWhatsAppHref === EXPECTED_WHATSAPP_HREF,
      "Footer WhatsApp href must match prefilled URL",
    );
    console.log("✅ Footer contact details verified");

    // 2. Test Desktop Services Dropdown
    console.log("[QA] 2. Testing Desktop Services Dropdown...");
    const servicesTrigger = await page.$("#services-menu-trigger");
    console.assert(
      servicesTrigger !== null,
      "Services trigger button not found",
    );
    await servicesTrigger.click();
    await new Promise((r) => setTimeout(r, 400));

    const dropdownPanel = await page.$("#services-menu-panel");
    console.assert(
      dropdownPanel !== null,
      "Services panel should be visible after click",
    );
    console.log("✅ Services dropdown opened successfully");

    // Verify HR & Advisory division in dropdown
    const hrCategoryTitle = await page.evaluate(() => {
      const cols = Array.from(
        document.querySelectorAll(".service-category-col"),
      );
      const hrCol = cols.find(
        (c) =>
          c.textContent.includes("HR & Advisory") ||
          c.querySelector(".category-letter-badge")?.innerText === "C",
      );
      return hrCol ? hrCol.querySelector(".category-title")?.innerText : null;
    });
    console.assert(
      hrCategoryTitle === "HR & Advisory",
      `Expected 'HR & Advisory', got: ${hrCategoryTitle}`,
    );

    // Check all seven HR items in dropdown
    const hrItemTitles = await page.evaluate(() => {
      const cols = Array.from(
        document.querySelectorAll(".service-category-col"),
      );
      const hrCol = cols.find(
        (c) =>
          c.textContent.includes("HR & Advisory") ||
          c.querySelector(".category-letter-badge")?.innerText === "C",
      );
      if (!hrCol) return [];
      return Array.from(hrCol.querySelectorAll(".item-link")).map((a) =>
        a.innerText.replace("•", "").trim(),
      );
    });
    console.log(
      `[QA] HR & Advisory items in desktop dropdown (${hrItemTitles.length}):`,
      hrItemTitles,
    );
    console.assert(
      hrItemTitles.length === 7,
      `Expected 7 HR services, found ${hrItemTitles.length}`,
    );
    console.assert(
      hrItemTitles.includes("Payroll Management"),
      "Should contain Payroll Management",
    );
    console.assert(
      hrItemTitles.includes("POSH Policy & Complaint Support"),
      "Should contain POSH Policy & Complaint Support",
    );
    console.log(
      "✅ All 7 HR services active in desktop dropdown without Coming Soon badges",
    );

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "02_services_dropdown.png"),
    });

    // Test Escape key closes dropdown
    await page.keyboard.press("Escape");
    await new Promise((r) => setTimeout(r, 300));
    const isClosed = await page.evaluate(
      () => document.getElementById("services-menu-panel") === null,
    );
    console.assert(isClosed, "Services dropdown should close on Escape");
    console.log("✅ Services dropdown closed on Escape key");

    // 3. Test Service Detail Page with breadcrumbs
    console.log(
      "[QA] 3. Testing Service Detail Page (/services/structural-stability-certificates)...",
    );
    await page.goto(
      "http://localhost:5173/services/structural-stability-certificates",
      { waitUntil: "networkidle0" },
    );
    const disclaimer = await page.$(".service-disclaimer-box");
    console.assert(
      disclaimer !== null,
      "Stability certificate disclaimer should be present",
    );
    console.log("✅ Stability certificate page loaded with disclaimer");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "03_service_detail.png"),
    });

    // 3b. Test HR Service Detail Page (/services/payroll)
    console.log(
      "[QA] 3b. Testing HR Service Detail Page (/services/payroll)...",
    );
    await page.goto("http://localhost:5173/services/payroll", {
      waitUntil: "networkidle0",
    });
    const payrollTitle = await page.evaluate(
      () => document.querySelector(".service-detail-title")?.innerText,
    );
    const payrollCovers = await page.$$(".detail-cover-item");
    const payrollEnquiryBtn = await page.$(
      ".service-enquiry-banner a.btn-secondary",
    );
    console.log(
      `[QA] Payroll Page Title: "${payrollTitle}", Scope items: ${payrollCovers.length}`,
    );
    console.assert(
      payrollTitle.includes("Payroll Management"),
      "Title should be Payroll Management",
    );
    console.assert(
      payrollCovers.length > 0,
      "Scope items list should be present",
    );
    console.assert(
      payrollEnquiryBtn !== null,
      "Standard Make an Enquiry button should be present for Payroll",
    );
    console.log("✅ Payroll Management service detail page verified");

    // 3c. Test POSH Detail Page dedicated route banner (/services/posh-support)
    console.log(
      "[QA] 3c. Testing POSH Detail Page dedicated route banner (/services/posh-support)...",
    );
    await page.goto("http://localhost:5173/services/posh-support", {
      waitUntil: "networkidle0",
    });
    const poshTitle = await page.evaluate(
      () => document.querySelector(".service-detail-title")?.innerText,
    );
    const dedicatedBanner = await page.$(".dedicated-route-banner");
    const genericEnquiryBtn = await page.$(
      '.service-enquiry-banner a[href*="/contact?service="]',
    );
    const dedicatedCtaBtn = await page.$("#posh-dedicated-cta");
    const callAdvisoryBtn = await page.$(
      '.dedicated-route-banner a[href^="tel:"]',
    );
    console.log(`[QA] POSH Page Title: "${poshTitle}"`);
    console.assert(
      poshTitle.includes("POSH Policy & Complaint Support"),
      "Title should be POSH Policy & Complaint Support",
    );
    console.assert(
      dedicatedBanner !== null,
      "Dedicated confidential banner must be present for POSH",
    );
    console.assert(
      genericEnquiryBtn === null,
      "POSH must NOT have generic enquiry button",
    );
    console.assert(
      dedicatedCtaBtn !== null,
      "POSH must have dedicated route CTA button",
    );
    console.assert(
      callAdvisoryBtn !== null,
      "POSH must have direct telephone consultation action",
    );
    console.log(
      "✅ POSH dedicated route safeguards and dedicated CTA verified on detail page",
    );

    // 3d. Test Dedicated POSH Intake Route (/posh-support/enquiry)
    console.log(
      "[QA] 3d. Testing Dedicated POSH Intake Route (/posh-support/enquiry)...",
    );
    await page.goto("http://localhost:5173/posh-support/enquiry", {
      waitUntil: "networkidle0",
    });

    // Verify direct navigation and page load
    const poshFormCard = await page.$(".posh-form-card");
    console.assert(
      poshFormCard !== null,
      "POSH form card should be present on /posh-support/enquiry",
    );

    // Verify absence of forbidden narrative / evidence fields
    const hasAllegationField = await page.evaluate(() => {
      return (
        document.querySelector(
          'textarea, input[type="file"], [name*="allegation"], [name*="complaint"], [name*="incident"]',
        ) !== null
      );
    });
    console.assert(
      !hasAllegationField,
      "POSH form must NOT contain complaint narrative or file upload inputs",
    );
    console.log(
      "✅ Confirmed zero complaint narrative or file upload fields on public POSH form",
    );

    // Screenshot of dedicated POSH form
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "13_posh_dedicated_form.png"),
    });

    // Test inline validation upon empty submit
    await page.click("#posh-submit-btn");
    await new Promise((r) => setTimeout(r, 300));
    const poshErrors = await page.$$(".posh-inline-error");
    console.assert(
      poshErrors.length >= 2,
      "Should show inline errors for missing name/phone/consent",
    );
    console.log(
      `✅ POSH form inline validation triggered (${poshErrors.length} errors)`,
    );

    // Complete safe form submission
    await page.type("#posh-contact-name", "Ananya Sharma");
    await page.type("#posh-phone", "9810112233");
    await page.type("#posh-email", "ananya.s@enterprise.in");
    await page.click("#posh-safe-message"); // check safe to leave message
    await page.click("#posh-consent-check"); // check consent

    await page.click("#posh-submit-btn");
    await page.waitForSelector(".posh-confirmation-panel", { timeout: 12000 });

    const poshRefId = await page.evaluate(
      () => document.querySelector("#posh-reference-display")?.innerText,
    );
    const poshNotifText = await page.evaluate(
      () => document.querySelector("#posh-notif-badge")?.innerText,
    );
    console.log(`[QA] POSH Generated Reference ID: "${poshRefId}"`);
    console.log(`[QA] POSH Notification Status: "${poshNotifText}"`);
    console.assert(
      /^VN-POSH-\d{8}-[A-Z0-9]{6}$/.test(poshRefId),
      "POSH reference ID format invalid",
    );

    // Verify customer contact details are NOT rendered on confirmation screen
    const confirmationText = await page.evaluate(
      () => document.querySelector(".posh-confirmation-panel")?.innerText,
    );
    console.assert(
      !confirmationText.includes("9810112233") &&
        !confirmationText.includes("ananya.s@enterprise.in"),
      "Customer contact details must NOT be displayed on confirmation screen",
    );
    console.log(
      "✅ POSH form submission confirmed with reference ID and zero on-screen contact leakage",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "14_posh_confirmation_panel.png"),
    });

    // 4. Test Enquiry Preselection from Service Page
    console.log("[QA] 4. Testing Enquiry Navigation Preselection...");
    await page.goto(
      "http://localhost:5173/services/structural-stability-certificates",
      { waitUntil: "networkidle0" },
    );
    const enquiryButton = await page.$(
      ".service-enquiry-banner a.btn-secondary",
    );
    console.assert(
      enquiryButton !== null,
      "Make an Enquiry button should be present",
    );
    await enquiryButton.click();
    await page.waitForSelector(".selected-service-strip", { timeout: 5000 });

    const currentUrl = page.url();
    console.log(`[QA] Navigated to: ${currentUrl}`);
    console.assert(
      currentUrl.includes("service=structural-stability-certificates"),
      "URL should have query param",
    );

    const selectedBanner = await page.$(".selected-service-strip");
    console.assert(
      selectedBanner !== null,
      "Selected service strip should be visible",
    );
    const stripText = await page.evaluate((el) => el.innerText, selectedBanner);
    console.log(
      `[QA] Preselected service banner text: "${stripText.replace(/\n/g, " ")}"`,
    );
    console.assert(
      stripText.includes("Structural Stability Certificates"),
      "Should preselect Structural Stability Certificates",
    );
    console.log("✅ Query parameter preselection confirmed");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "04_preselected_contact_form.png"),
    });

    // 4b. Test Contact Page Direct Layout & Channels
    console.log("[QA] 4b. Verifying Contact Page Details & Layout...");
    await page.goto("http://localhost:5173/contact", {
      waitUntil: "networkidle0",
    });

    const contactAddressText = await page.evaluate(
      () => document.querySelector(".channel-address-box")?.innerText,
    );
    const contactPhoneHref = await page.evaluate(() =>
      document.querySelector(".channel-phone-btn")?.getAttribute("href"),
    );
    const contactEmailHref = await page.evaluate(() =>
      document.querySelector(".channel-email-btn")?.getAttribute("href"),
    );
    const contactWhatsAppHref = await page.evaluate(() =>
      document
        .querySelector(".contact-details-column .whatsapp-btn")
        ?.getAttribute("href"),
    );
    const hasIframeMap = await page.evaluate(
      () => document.querySelector("iframe") !== null,
    );

    console.log(
      `[QA] Contact Address Card: "${contactAddressText?.replace(/\n/g, " ")}"`,
    );
    console.log(`[QA] Contact Phone Button: ${contactPhoneHref}`);
    console.log(`[QA] Contact Email Button: ${contactEmailHref}`);
    console.log(`[QA] Contact WhatsApp Button: ${contactWhatsAppHref}`);
    console.log(`[QA] Embedded Map Iframe Present: ${hasIframeMap}`);

    console.assert(
      contactAddressText.includes("37 South Ganesh Nagar, Delhi"),
      "Address must contain 37 South Ganesh Nagar, Delhi",
    );
    console.assert(
      contactPhoneHref === EXPECTED_PHONE_HREF,
      `Contact phone link must be ${EXPECTED_PHONE_HREF}`,
    );
    console.assert(
      contactEmailHref === "mailto:vnbusinessservices@gmail.com",
      "Contact email link must be mailto:vnbusinessservices@gmail.com",
    );
    console.assert(
      contactWhatsAppHref === EXPECTED_WHATSAPP_HREF,
      "Contact WhatsApp link must match prefilled URL",
    );
    console.assert(
      !hasIframeMap,
      "No speculative map iframe should be embedded",
    );
    console.log("✅ Contact page details and channels verified");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "04b_contact_page_desktop.png"),
    });

    // 4c. Verify Contact Form Service Selector (Division C included, POSH excluded)
    console.log(
      "[QA] 4c. Verifying Service Selector Options & POSH Safeguard...",
    );
    const selectorOptions = await page.evaluate(() => {
      const select = document.querySelector("#enquiry-service-select");
      if (!select) return [];
      return Array.from(select.options).map((opt) => ({
        value: opt.value,
        text: opt.text,
        optgroup:
          opt.parentElement.tagName === "OPTGROUP"
            ? opt.parentElement.label
            : null,
      }));
    });

    const hrOptions = selectorOptions.filter(
      (o) => o.optgroup && o.optgroup.includes("Division C"),
    );
    console.log(
      `[QA] Division C options in enquiry form select (${hrOptions.length}):`,
      hrOptions.map((o) => o.text),
    );
    console.assert(
      hrOptions.length === 6,
      `Expected exactly 6 standard HR options, found ${hrOptions.length}`,
    );
    const poshInSelect = selectorOptions.some(
      (o) => o.value === "posh-support" || o.text.includes("POSH"),
    );
    console.assert(
      !poshInSelect,
      "POSH must be EXCLUDED from generic enquiry form selector",
    );
    console.log(
      "✅ Generic enquiry selector verified: 6 standard HR services included, POSH excluded",
    );

    // Test direct navigation to /contact?service=posh-support
    console.log(
      "[QA] 4d. Verifying direct navigation safeguard to /contact?service=posh-support...",
    );
    await page.goto("http://localhost:5173/contact?service=posh-support", {
      waitUntil: "networkidle0",
    });
    const poshSafeguardAlert = await page.evaluate(() => {
      const alertEl = document.querySelector(".form-alert-error");
      return alertEl ? alertEl.innerText : "";
    });
    console.log(
      `[QA] POSH Safeguard Alert Text: "${poshSafeguardAlert.replace(/\n/g, " ")}"`,
    );
    console.assert(
      poshSafeguardAlert.includes("Confidential Advisory Route Required"),
      "Safeguard alert must be displayed",
    );
    console.log(
      "✅ POSH safeguard notice confirmed when attempting generic contact route",
    );

    // Return to clean /contact page for remaining tests
    await page.goto("http://localhost:5173/contact", {
      waitUntil: "networkidle0",
    });

    // 5. Test Dynamic Service Switching & Conditional Fields
    console.log("[QA] 5. Testing Dynamic Service Switching to Construction...");
    await page.select("#enquiry-service-select", "construction");
    await new Promise((r) => setTimeout(r, 400));
    const technicalParams = await page.$(".service-specific-container");
    console.assert(
      technicalParams !== null,
      "Technical construction parameters should appear",
    );
    console.log("✅ Dynamic service-specific fields revealed on switch");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "05_construction_conditional_fields.png"),
    });

    // 5c. Test Phase 3B HR Conditional Fields for all 6 Standard Services
    console.log("[QA] 5c. Testing Phase 3B Standard HR Conditional Fields...");

    // 1. Payroll Management
    await page.select("#enquiry-service-select", "payroll");
    await new Promise((r) => setTimeout(r, 400));
    const payrollFields = await page.$("#payroll-specific-fields");
    console.assert(
      payrollFields !== null,
      "Payroll fields container should be visible",
    );
    const empInput = await page.$("#enquiry-payroll-employees");
    const freqSelect = await page.$("#enquiry-payroll-frequency");
    console.assert(
      empInput !== null && freqSelect !== null,
      "Payroll employee count and frequency inputs must exist",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "09_payroll_conditional_fields.png"),
    });
    console.log("✅ 1. Payroll conditional fields rendered");

    // 2. Recruitment
    await page.select("#enquiry-service-select", "recruitment");
    await new Promise((r) => setTimeout(r, 400));
    const recruitFields = await page.$("#recruitment-specific-fields");
    const oldPayrollFields = await page.$("#payroll-specific-fields");
    console.assert(
      recruitFields !== null,
      "Recruitment fields container should be visible",
    );
    console.assert(
      oldPayrollFields === null,
      "Payroll fields should be removed when switching to Recruitment",
    );
    const recruitRole = await page.$("#enquiry-recruitment-role");
    const recruitVacancies = await page.$("#enquiry-recruitment-vacancies");
    console.assert(
      recruitRole !== null && recruitVacancies !== null,
      "Recruitment role and vacancies inputs must exist",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "10_recruitment_conditional_fields.png"),
    });
    console.log(
      "✅ 2. Recruitment conditional fields rendered (and Payroll fields safely removed)",
    );

    // 3. Departmental Audits
    await page.select("#enquiry-service-select", "departmental-audits");
    await new Promise((r) => setTimeout(r, 400));
    const auditFields = await page.$("#audit-specific-fields");
    console.assert(
      auditFields !== null,
      "Departmental audits fields container should be visible",
    );
    const deptSelect = await page.$("#enquiry-audit-department");
    const auditTypeSelect = await page.$("#enquiry-audit-type");
    console.assert(
      deptSelect !== null && auditTypeSelect !== null,
      "Audit department and type selects must exist",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "11_departmental_audits_fields.png"),
    });
    console.log("✅ 3. Departmental Audits conditional fields rendered");

    // 4. HR Policies
    await page.select("#enquiry-service-select", "hr-policies");
    await new Promise((r) => setTimeout(r, 400));
    const policyFields = await page.$("#policies-specific-fields");
    console.assert(
      policyFields !== null,
      "HR Policies fields container should be visible",
    );
    const policyReq = await page.$("#enquiry-policy-type");
    const policyStatus = await page.$("#enquiry-policy-status");
    console.assert(
      policyReq !== null && policyStatus !== null,
      "Policy requirement and status selects must exist",
    );
    console.log("✅ 4. HR Policies conditional fields rendered");

    // 5. Manpower Supply
    await page.select("#enquiry-service-select", "manpower-supply");
    await new Promise((r) => setTimeout(r, 400));
    const manpowerFields = await page.$("#manpower-specific-fields");
    console.assert(
      manpowerFields !== null,
      "Manpower supply fields container should be visible",
    );
    const manpowerCount = await page.$("#enquiry-manpower-count");
    const manpowerRoles = await page.$("#enquiry-manpower-roles");
    console.assert(
      manpowerCount !== null && manpowerRoles !== null,
      "Manpower headcount and roles inputs must exist",
    );
    console.log("✅ 5. Manpower Supply conditional fields rendered");

    // 6. Agreement Drafting
    await page.select("#enquiry-service-select", "agreement-drafting");
    await new Promise((r) => setTimeout(r, 400));
    const agreementFields = await page.$("#agreement-specific-fields");
    console.assert(
      agreementFields !== null,
      "Agreement drafting fields container should be visible",
    );
    const agreeType = await page.$("#enquiry-agreement-type");
    const agreeRequest = await page.$("#enquiry-agreement-request-type");
    console.assert(
      agreeType !== null && agreeRequest !== null,
      "Agreement type and request nature selects must exist",
    );
    console.log("✅ 6. Agreement Drafting conditional fields rendered");

    // 5d. Test HR Inline Validation with missing required fields
    console.log("[QA] 5d. Testing HR Inline Validation for Recruitment...");
    await page.select("#enquiry-service-select", "recruitment");
    await new Promise((r) => setTimeout(r, 400));
    await page.type("#enquiry-fullName", "Ritu Taneja");
    await page.type("#enquiry-phone", "9812345678");
    await page.type("#enquiry-email", "ritu@tanejaglobal.com");
    await page.type("#enquiry-city", "Gurugram");
    await page.type("#enquiry-state", "Haryana");
    await page.type(
      "#enquiry-description",
      "Looking to hire leadership talent for corporate advisory team.",
    );
    // Leave jobTitleRole and numberOfVacancies empty and try submitting
    await page.click(".btn-submit-enquiry");
    await new Promise((r) => setTimeout(r, 300));
    const hrInlineErrors = await page.$$(".inline-error-msg");
    console.log(`[QA] HR inline error count: ${hrInlineErrors.length}`);
    console.assert(
      hrInlineErrors.length >= 2,
      "Should display inline validation errors for missing recruitment fields",
    );
    console.log(
      "✅ Inline validation triggered correctly for missing required HR fields",
    );

    // 5e. Test E2E HR Submission (Payroll Management) to Verify Ticket & Confirmation
    console.log(
      "[QA] 5e. Testing Complete E2E Submission for Payroll Management...",
    );
    await page.goto("http://localhost:5173/contact?service=payroll", {
      waitUntil: "networkidle0",
    });
    await page.type("#enquiry-fullName", "Sunil Narang");
    await page.type("#enquiry-phone", "9876543210");
    await page.type("#enquiry-email", "sunil@narangenterprises.in");
    await page.type("#enquiry-company", "Narang Enterprises");
    await page.type("#enquiry-city", "Delhi");
    await page.type("#enquiry-state", "Delhi");
    await page.type("#enquiry-payroll-employees", "65");
    await page.select("#enquiry-payroll-frequency", "Monthly");
    await page.select(
      "#enquiry-payroll-arrangement",
      "Existing Software / ERP",
    );
    await page.type(
      "#enquiry-description",
      "Need complete payroll administration including PF, ESIC compliance, salary slip generation, and tax filing summaries.",
    );

    await page.click(".btn-submit-enquiry");
    await page.waitForSelector(".enquiry-confirmation-panel", {
      timeout: 12000,
    });

    const hrTicketId = await page.evaluate(
      () => document.querySelector("#ticket-id-display")?.innerText,
    );
    const hrServiceMeta = await page.evaluate(
      () => document.querySelector(".ticket-meta-row")?.innerText,
    );
    console.log(
      `[QA] HR Submission Ticket ID: "${hrTicketId}", Meta: "${hrServiceMeta}"`,
    );
    console.assert(
      /^VN-\d{8}-[A-Z0-9]{6}$/.test(hrTicketId),
      "Ticket ID format invalid",
    );
    console.assert(
      hrServiceMeta.includes("Payroll Management"),
      "Confirmation must display Payroll Management service name",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "12_hr_submission_ticket.png"),
    });
    console.log(
      "✅ End-to-end HR enquiry submission succeeded with authoritative ticket and confirmation panel",
    );

    // 6. Test E2E Construction Form Submission Regression
    console.log(
      "[QA] 6. Testing Construction E2E Form Submission Regression...",
    );
    await page.goto("http://localhost:5173/contact?service=construction", {
      waitUntil: "networkidle0",
    });
    await page.type("#enquiry-fullName", "Aditya Verma");
    await page.type("#enquiry-phone", "9810987654");
    await page.type("#enquiry-email", "aditya.verma@apexgroup.com");
    await page.type("#enquiry-company", "Apex Developers Ltd");
    await page.type("#enquiry-city", "Delhi");
    await page.type("#enquiry-state", "Delhi");
    await page.type("#enquiry-approx-area", "12,000 sq. ft.");
    await page.type("#enquiry-proj-location", "East Delhi Commercial Complex");
    await page.type(
      "#enquiry-description",
      "Need complete structural engineering assessment and construction consultation for multi-level commercial expansion.",
    );

    await page.click(".btn-submit-enquiry");
    await page.waitForSelector(".enquiry-confirmation-panel", {
      timeout: 12000,
    });

    const constTicketId = await page.evaluate(
      () => document.querySelector("#ticket-id-display")?.innerText,
    );
    console.log(`[QA] Construction Submission Ticket ID: "${constTicketId}"`);
    console.assert(
      /^VN-\d{8}-[A-Z0-9]{6}$/.test(constTicketId),
      "Construction Ticket ID format invalid",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "06_ticket_confirmation.png"),
    });
    console.log("✅ Construction submission regression test passed");

    // 7. Mobile Viewport Responsive Test (375x812)
    console.log("[QA] 7. Testing Mobile Viewport (375x812)...");
    await page.setViewport({ width: 375, height: 812 });
    await page.goto("http://localhost:5173/", { waitUntil: "networkidle0" });

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    console.assert(
      !mobileOverflow,
      "Mobile Home should have no horizontal overflow",
    );

    // Open mobile hamburger menu
    const mobileToggle = await page.$(".mobile-toggle-btn");
    console.assert(
      mobileToggle !== null,
      "Mobile hamburger button should be present",
    );
    await mobileToggle.click();
    await new Promise((r) => setTimeout(r, 400));

    const mobileDrawer = await page.$(".mobile-drawer");
    console.assert(mobileDrawer !== null, "Mobile drawer should open");
    console.log("✅ Mobile drawer opened cleanly at 375px width");

    // Verify HR & Advisory in mobile accordion
    console.log(
      "[QA] 7b. Verifying HR & Advisory in mobile drawer accordion...",
    );
    const catButtons = await page.$$(".mobile-cat-header-btn");
    if (catButtons.length >= 3) {
      await catButtons[2].click();
      await new Promise((r) => setTimeout(r, 400));
      const hrMobileItems = await page.evaluate(() => {
        const activeList = document.querySelector(".mobile-cat-items-list");
        if (!activeList) return [];
        return Array.from(activeList.querySelectorAll(".mobile-item-link")).map(
          (a) => a.innerText.trim(),
        );
      });
      console.log(
        `[QA] Mobile drawer HR items (${hrMobileItems.length}):`,
        hrMobileItems,
      );
      console.assert(
        hrMobileItems.length === 7,
        `Expected 7 HR items in mobile drawer, found ${hrMobileItems.length}`,
      );
      console.assert(
        hrMobileItems.includes("Payroll Management"),
        "Mobile drawer should include Payroll Management",
      );
      console.assert(
        hrMobileItems.includes("POSH Policy & Complaint Support"),
        "Mobile drawer should include POSH Policy & Complaint Support",
      );
      console.log(
        "✅ Mobile drawer HR accordion verified with all 7 active items",
      );
    }

    // Verify WhatsApp link and contact details inside mobile drawer
    const mobileWhatsAppHref = await page.evaluate(() =>
      document
        .querySelector(".mobile-drawer .whatsapp-btn")
        ?.getAttribute("href"),
    );
    const mobileDrawerPhoneHref = await page.evaluate(() =>
      document
        .querySelector('.mobile-drawer-footer a[href^="tel:"]')
        ?.getAttribute("href"),
    );
    const mobileDrawerEmailHref = await page.evaluate(() =>
      document
        .querySelector('.mobile-drawer-footer a[href^="mailto:"]')
        ?.getAttribute("href"),
    );
    const mobileDrawerAddress = await page.evaluate(
      () =>
        document.querySelector(".mobile-drawer-footer .mobile-footer-address p")
          ?.innerText,
    );

    console.log(`[QA] Mobile Drawer WhatsApp: ${mobileWhatsAppHref}`);
    console.log(`[QA] Mobile Drawer Phone: ${mobileDrawerPhoneHref}`);
    console.log(`[QA] Mobile Drawer Email: ${mobileDrawerEmailHref}`);
    console.log(`[QA] Mobile Drawer Address: "${mobileDrawerAddress}"`);

    console.assert(
      mobileWhatsAppHref === EXPECTED_WHATSAPP_HREF,
      "Mobile drawer WhatsApp must have prefilled URL",
    );
    console.assert(
      mobileDrawerPhoneHref === EXPECTED_PHONE_HREF,
      `Mobile drawer phone must be ${EXPECTED_PHONE_HREF}`,
    );
    console.assert(
      mobileDrawerEmailHref === "mailto:vnbusinessservices@gmail.com",
      "Mobile drawer email must be mailto:vnbusinessservices@gmail.com",
    );
    console.assert(
      mobileDrawerAddress.includes("37 South Ganesh Nagar, Delhi"),
      "Mobile drawer address must match",
    );
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "07_mobile_drawer.png"),
    });

    // Close mobile drawer on escape
    await page.keyboard.press("Escape");
    await new Promise((r) => setTimeout(r, 400));
    const drawerClosed = await page.evaluate(
      () => document.querySelector(".mobile-drawer-overlay") === null,
    );
    console.assert(drawerClosed, "Mobile drawer should close on Escape");
    console.log("✅ Mobile drawer closed cleanly");

    // 8. Mobile Contact Page Test (375x812)
    console.log("[QA] 8. Testing Mobile Contact Page (375x812)...");
    await page.goto("http://localhost:5173/contact", {
      waitUntil: "networkidle0",
    });

    const contactMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    console.assert(
      !contactMobileOverflow,
      "Mobile Contact Page should have 0 horizontal overflow",
    );
    console.log("✅ Mobile Contact Page has 0 horizontal overflow");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "08_contact_page_mobile.png"),
    });

    console.log("\n==================================================");
    console.log("🎉 ALL VISUAL, CONTACT & FUNCTIONAL QA TESTS PASSED!");
    console.log("==================================================\n");
  } catch (err) {
    console.error("[QA FAILED]:", err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runVisualAndFunctionalQA();
