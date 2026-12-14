import { env } from "../config/env.js";

const BREVO_EMAIL_API_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_ACCOUNT_API_URL = "https://api.brevo.com/v3/account";

/**
 * Dispatches a transactional email using Brevo's official v3 API
 *
 * @param {Object} options
 * @param {Array<{ email: string, name?: string }> | string} options.to - Recipient or array of recipients
 * @param {string} options.subject - Subject line
 * @param {string} options.htmlContent - Formatted HTML email body
 * @param {string} [options.textContent] - Plain text fallback alternative
 * @param {{ email: string, name?: string } | string} [options.replyTo] - Reply-To contact
 * @returns {Promise<{ success: boolean, status: string, messageId?: string, error?: string }>}
 */
async function sendBrevoTransactionalEmail({
  to,
  subject,
  htmlContent,
  textContent,
  replyTo,
}) {
  if (!env.isEmailConfigured()) {
    console.warn(
      "[EmailService] Brevo API credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) are not configured in environment variables.",
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "Brevo API credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) are not configured in environment variables.",
    };
  }

  const sender = {
    name: env.EMAIL_FROM_NAME || "V & N Business Services",
    email: env.EMAIL_FROM_ADDRESS.trim(),
  };

  let recipients = [];
  if (Array.isArray(to)) {
    recipients = to
      .map((r) =>
        typeof r === "string"
          ? { email: r.trim() }
          : { email: r.email?.trim(), name: r.name },
      )
      .filter((r) => Boolean(r.email));
  } else if (typeof to === "string" && to.trim()) {
    recipients = [{ email: to.trim() }];
  } else if (to && to.email) {
    recipients = [{ email: to.email.trim(), name: to.name }];
  }

  if (recipients.length === 0) {
    return {
      success: false,
      status: "FAILED",
      error: "No valid recipient email address provided.",
    };
  }

  let replyToObj;
  if (typeof replyTo === "string" && replyTo.trim()) {
    replyToObj = { email: replyTo.trim() };
  } else if (replyTo && replyTo.email) {
    replyToObj = { email: replyTo.email.trim(), name: replyTo.name };
  }

  const payload = {
    sender,
    to: recipients,
    subject,
    htmlContent,
    textContent: textContent || undefined,
  };

  if (replyToObj) {
    payload.replyTo = replyToObj;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(BREVO_EMAIL_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": env.BREVO_API_KEY.trim(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg =
        data.message ||
        `Brevo Transactional Email API responded with HTTP status ${response.status}`;
      console.error(
        `[EmailService] Brevo API rejected email dispatch (HTTP ${response.status}):`,
        errorMsg,
      );
      return {
        success: false,
        status: "FAILED",
        error: errorMsg,
      };
    }

    const messageId =
      data.messageId ||
      (Array.isArray(data.messageIds) && data.messageIds[0]) ||
      "brevo-accepted";

    return {
      success: true,
      status: "SENT",
      messageId,
    };
  } catch (err) {
    const isTimeout = err.name === "AbortError";
    const errorMsg = isTimeout
      ? "Brevo API connection timed out after 15 seconds."
      : err.message;
    console.error(
      "[EmailService] Failed to dispatch transactional email via Brevo API:",
      errorMsg,
    );
    return {
      success: false,
      status: "FAILED",
      error: errorMsg,
    };
  }
}

/**
 * Validates Brevo API connectivity and account authentication
 * @returns {Promise<{ configured: boolean, verified: boolean, error?: string }>}
 */
export async function verifyTransport() {
  if (!env.isEmailConfigured()) {
    return {
      configured: false,
      verified: false,
      error:
        "Brevo credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) not configured in environment variables.",
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(BREVO_ACCOUNT_API_URL, {
      method: "GET",
      headers: {
        accept: "application/json",
        "api-key": env.BREVO_API_KEY.trim(),
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      return { configured: true, verified: true };
    }

    const data = await response.json().catch(() => ({}));
    return {
      configured: true,
      verified: false,
      error:
        data.message ||
        `Brevo Account verification returned HTTP status ${response.status}`,
    };
  } catch (err) {
    return {
      configured: true,
      verified: false,
      error: err.message,
    };
  }
}

/**
 * HTML escaping helper to prevent XSS in email clients
 */
function escapeHtml(str) {
  if (typeof str !== "string") return String(str ?? "");
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const FIELD_LABEL_MAP = {
  numberOfEmployees: "Number of Employees",
  payrollFrequency: "Payroll Frequency",
  currentPayrollArrangement: "Current Payroll Arrangement",
  jobTitleRole: "Job Title / Target Role",
  numberOfVacancies: "Number of Vacancies",
  hiringTimeline: "Hiring Timeline",
  jobLocation: "Job Location",
  departmentToAudit: "Department to Audit",
  departmentOther: "Custom Department Specified",
  auditType: "Audit Type",
  auditTypeOther: "Custom Audit Type Specified",
  organisationSize: "Approximate Organisation Size",
  policyRequirements: "Policy Requirement",
  policyOther: "Custom Policy Requirement",
  existingPolicyStatus: "Existing Policy Status",
  employeeCountRange: "Employee Count Range",
  numberOfPersonnel: "Number of Personnel Required",
  rolesSkillCategories: "Required Roles / Skill Categories",
  deploymentLocation: "Deployment Location",
  deploymentDuration: "Expected Deployment Duration",
  workArrangementShift: "Work Arrangement / Shift",
  agreementType: "Agreement Type",
  agreementTypeOther: "Custom Agreement Type",
  requestType: "Request Nature",
  partiesInvolved: "Parties Involved",
  desiredCompletionDate: "Desired Completion Timeline",
  propertyType: "Property Type",
  projectType: "Project Nature / Scope",
  approximateArea: "Approximate Built-up / Plot Area",
  projectLocation: "Project Site Location",
  stateJurisdiction: "State / Territory Jurisdiction",
  authority: "Regulatory Body / Authority",
  licenceType: "Licence / Registration Type",
};

/**
 * Sends a corporate enquiry notification to the business inbox via Brevo
 * Also dispatches a customer acknowledgement email if an email address was provided.
 *
 * @param {Object} enquiry - The enquiry record
 * @returns {Promise<{ success: boolean, status: string, error?: string, messageId?: string }>}
 */
export async function sendEnquiryNotification(enquiry) {
  if (!env.isEmailConfigured()) {
    console.warn(
      `[EmailService] Brevo credentials not configured. Skipping email dispatch for Ticket ${enquiry.ticketId}.`,
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "Brevo email credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) are not configured in environment variables.",
    };
  }

  const formattedDate = new Date(
    enquiry.createdAt || Date.now(),
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `New Enquiry — ${enquiry.ticketId} — ${enquiry.serviceName}`;

  // Extract service-specific fields for clean display
  const specificFields = enquiry.serviceSpecificFields
    ? Object.fromEntries(
        enquiry.serviceSpecificFields instanceof Map
          ? enquiry.serviceSpecificFields
          : Object.entries(enquiry.serviceSpecificFields),
      )
    : {};

  let specificDetailsHtml = "";
  let specificDetailsText = "";

  for (const [key, rawVal] of Object.entries(specificFields)) {
    if (rawVal !== undefined && rawVal !== null && rawVal !== "") {
      const label =
        FIELD_LABEL_MAP[key] ||
        key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (str) => str.toUpperCase());
      const valStr = String(rawVal);
      specificDetailsHtml += `<tr><td style="padding:6px 12px; font-weight:600; color:#0c2340; width:35%;">${escapeHtml(label)}:</td><td style="padding:6px 12px; color:#334155;">${escapeHtml(valStr)}</td></tr>`;
      specificDetailsText += `  * ${label}: ${valStr}\n`;
    }
  }

  // Plain-text Fallback
  const textBody = `
V & N BUSINESS SERVICES — NEW ENQUIRY NOTIFICATION
==================================================
Ticket ID:       ${enquiry.ticketId}
Date & Time:     ${formattedDate} (IST)
Status:          ${enquiry.status}

CUSTOMER DETAILS:
-----------------
Name:            ${enquiry.fullName}
Phone:           ${enquiry.phone}
Email:           ${enquiry.email}
Company/Entity:  ${enquiry.companyName || "N/A"}
City / State:    ${enquiry.city || "Delhi"}, ${enquiry.state || "Delhi"}
Location:        ${enquiry.locationDetails || "N/A"}

SERVICE DETAILS:
----------------
Category:        ${enquiry.serviceCategory}
Service:         ${enquiry.serviceName} (${enquiry.serviceId})
${specificDetailsText ? "\nADDITIONAL SPECIFICATIONS:\n" + specificDetailsText : ""}
CUSTOMER REQUIREMENT:
---------------------
${enquiry.requirementDescription}

==================================================
This is an automated notification from the V & N Business Services enquiry system.
Office Address: 37 South Ganesh Nagar, Delhi
`;

  // HTML Email
  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height:1.6; color:#1e293b; background-color:#f1f5f9; margin:0; padding:24px;">
  <div style="max-width:640px; margin:0 auto; background-color:#ffffff; border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; box-shadow:0 4px 6px -1px rgba(12,35,64,0.08);">
    
    <!-- Header -->
    <div style="background-color:#0c2340; color:#ffffff; padding:20px 24px; border-bottom:3px solid #c59b27;">
      <h1 style="margin:0; font-size:20px; font-weight:700; letter-spacing:-0.02em;">V &amp; N Business Services</h1>
      <p style="margin:4px 0 0; font-size:13px; color:#cbd5e1;">New Client Consultation Enquiry</p>
    </div>

    <!-- Ticket Strip -->
    <div style="background-color:#f8fafc; padding:12px 24px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
      <span style="font-size:13px; color:#64748b;">Ticket Reference:</span>
      <span style="font-size:15px; font-weight:700; color:#0c2340; background-color:#e0f2fe; padding:2px 8px; border-radius:4px; letter-spacing:0.04em;">${escapeHtml(enquiry.ticketId)}</span>
    </div>

    <!-- Body Content -->
    <div style="padding:24px;">
      
      <!-- Customer Information -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        1. Customer Details
      </h2>
      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:14px;">
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340; width:35%;">Full Name:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.fullName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Phone Number:</td>
          <td style="padding:8px 12px; color:#1e293b;">
            <a href="tel:${escapeHtml(enquiry.phone.replace(/[^0-9+]/g, ""))}" style="color:#0c2340; font-weight:600; text-decoration:underline;">${escapeHtml(enquiry.phone)}</a>
          </td>
        </tr>
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Email Address:</td>
          <td style="padding:8px 12px; color:#1e293b;">
            <a href="mailto:${escapeHtml(enquiry.email)}" style="color:#0c2340; text-decoration:underline;">${escapeHtml(enquiry.email)}</a>
          </td>
        </tr>
        ${
          enquiry.companyName
            ? `
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Company / Entity:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.companyName)}</td>
        </tr>`
            : ""
        }
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Location:</td>
          <td style="padding:8px 12px; color:#1e293b;">${enquiry.locationDetails ? `${escapeHtml(enquiry.locationDetails)}, ` : ""}${escapeHtml(enquiry.city || "Delhi")}, ${escapeHtml(enquiry.state || "Delhi")}</td>
        </tr>
      </table>

      <!-- Service Information -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        2. Service Requirement
      </h2>
      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:14px;">
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340; width:35%;">Service Division:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.serviceCategory)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Selected Service:</td>
          <td style="padding:8px 12px; font-weight:700; color:#0c2340;">${escapeHtml(enquiry.serviceName)}</td>
        </tr>
        ${specificDetailsHtml}
      </table>

      <!-- Requirement Scope -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        3. Requirement Scope &amp; Details
      </h2>
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-left:3px solid #c59b27; padding:14px; border-radius:4px; font-size:14px; color:#334155; white-space:pre-wrap; margin-bottom:20px;">
${escapeHtml(enquiry.requirementDescription)}
      </div>

      <!-- Footer Info -->
      <div style="border-top:1px solid #e2e8f0; padding-top:16px; font-size:12px; color:#64748b; line-height:1.5;">
        <p style="margin:0;">Received on: <strong>${escapeHtml(formattedDate)}</strong> &bull; Initial Status: <strong>${escapeHtml(enquiry.status)}</strong></p>
        <p style="margin:4px 0 0;">Office Address: 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` &bull; Phone: ${escapeHtml(env.CONTACT_PHONE_DISPLAY)}` : ""}</p>
      </div>

    </div>
  </div>
</body>
</html>
`;

  const recipients = [env.BUSINESS_EMAIL];
  if (env.BUSINESS_EMAIL !== "vnbusinessservices@gmail.com") {
    recipients.push("vnbusinessservices@gmail.com");
  }

  const dispatchResult = await sendBrevoTransactionalEmail({
    to: recipients,
    replyTo: enquiry.email ? { email: enquiry.email, name: enquiry.fullName } : undefined,
    subject,
    htmlContent: htmlBody,
    textContent: textBody,
  });

  if (!dispatchResult.success) {
    console.error(
      `[EmailService] Failed to send email for Ticket ${enquiry.ticketId}:`,
      dispatchResult.error,
    );
    return dispatchResult;
  }

  console.log(
    `[EmailService] Notification sent for Ticket ${enquiry.ticketId}. MessageId: ${dispatchResult.messageId}`,
  );

  // Customer acknowledgement (best effort)
  if (enquiry.email) {
    sendBrevoTransactionalEmail({
      to: [{ email: enquiry.email, name: enquiry.fullName }],
      subject: `Enquiry Acknowledgement: ${enquiry.ticketId} — V & N Business Services`,
      textContent: `Dear ${enquiry.fullName},\n\nThank you for reaching out to V & N Business Services regarding ${enquiry.serviceName}.\n\nYour enquiry has been registered under ticket reference: ${enquiry.ticketId}.\nOur technical and advisory team will review your requirements and get in touch with you shortly.\n\nWarm regards,\nV & N Business Services\nOffice: 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? `\nPhone: ${env.CONTACT_PHONE_DISPLAY}` : ""}`,
      htmlContent: `
<div style="font-family:'Segoe UI', Arial, sans-serif; max-width:580px; margin:0 auto; padding:20px; border:1px solid #cbd5e1; border-radius:8px;">
  <div style="background-color:#0c2340; padding:16px 20px; border-radius:6px 6px 0 0;">
    <h2 style="color:#ffffff; margin:0; font-size:18px;">V &amp; N Business Services</h2>
    <span style="color:#fde68a; font-size:12px;">Corporate Consultation Desk</span>
  </div>
  <div style="padding:20px; color:#1e293b; line-height:1.6;">
    <p>Dear <strong>${escapeHtml(enquiry.fullName)}</strong>,</p>
    <p>Thank you for reaching out to <strong>V &amp; N Business Services</strong> regarding <strong>${escapeHtml(enquiry.serviceName)}</strong>.</p>
    <div style="background-color:#f1f5f9; padding:12px 16px; border-left:4px solid #c59b27; border-radius:4px; margin:16px 0;">
      <span style="font-size:12px; color:#64748b;">Enquiry Reference Ticket:</span>
      <div style="font-size:16px; font-weight:700; color:#0c2340;">${escapeHtml(enquiry.ticketId)}</div>
    </div>
    <p>Our consulting team will review your details and contact you via your preferred communication method.</p>
    <p style="margin-top:24px; font-size:12px; color:#64748b; border-top:1px solid #e2e8f0; padding-top:12px;">
      V &amp; N Business Services &bull; 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` &bull; Tel: ${escapeHtml(env.CONTACT_PHONE_DISPLAY)}` : ""}
    </p>
  </div>
</div>`,
    }).catch((ackErr) => {
      console.warn(
        `[EmailService] Customer acknowledgement could not be dispatched for Ticket ${enquiry.ticketId}:`,
        ackErr.message,
      );
    });
  }

  return {
    success: true,
    status: "SENT",
    messageId: dispatchResult.messageId,
  };
}

/**
 * Sends a discreet POSH follow-up notification ONLY to the designated POSH_NOTIFICATION_EMAIL via Brevo.
 *
 * Never falls back to the generic business inbox.
 * Never includes complaint narratives, allegations, or party names.
 * Does not dispatch a customer acknowledgement email (to preserve requester safety).
 *
 * @param {Object} poshRequest - The POSH request document
 * @returns {Promise<{ success: boolean, status: string, error?: string, messageId?: string, recipient?: string }>}
 */
export async function sendPoshNotification(poshRequest) {
  // 1. Dedicated recipient verification
  const rawRecipient = env.POSH_NOTIFICATION_EMAIL
    ? env.POSH_NOTIFICATION_EMAIL.trim()
    : "";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isRecipientValid = rawRecipient && emailRegex.test(rawRecipient);

  if (!isRecipientValid) {
    const reason = !rawRecipient ? "unconfigured" : "invalid format";
    console.warn(
      `[PoshNotification] POSH_NOTIFICATION_EMAIL is ${reason}. ` +
        `Request Reference: ${poshRequest.referenceId}. Contact details withheld from general inbox.`,
    );
    return {
      success: false,
      status: "UNCONFIGURED",
      error: !rawRecipient
        ? "Dedicated POSH notification mailbox is unconfigured."
        : "Dedicated POSH notification mailbox format is invalid.",
    };
  }

  const poshRecipient = rawRecipient;

  // 2. Brevo service verification
  if (!env.isEmailConfigured()) {
    console.warn(
      `[PoshNotification] Brevo credentials unconfigured. Skipping email dispatch for Reference ${poshRequest.referenceId}.`,
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "Brevo email credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) are not configured in environment variables.",
    };
  }

  const formattedDate = new Date(
    poshRequest.createdAt || Date.now(),
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `New POSH Follow-up Request — ${poshRequest.referenceId}`;

  const safeMsgDesc = poshRequest.safeToLeaveMessage
    ? "Yes — safe to leave voicemail or text message"
    : "NO — discreet live callback only (do not leave voicemail/message)";

  // Plain-text Fallback
  const textBody = `
V & N BUSINESS SERVICES — CONFIDENTIAL POSH FOLLOW-UP REQUEST
=============================================================
Reference ID:             ${poshRequest.referenceId}
Date & Time:              ${formattedDate} (IST)
Status:                   ${poshRequest.status}

REQUEST PARAMETERS:
-------------------
Assistance Type:          ${poshRequest.assistanceType}
Contact Name:             ${poshRequest.contactName}
Preferred Contact Method: ${poshRequest.preferredContactMethod}
Contact Phone:            ${poshRequest.phone || "Not provided"}
Contact Email:            ${poshRequest.email || "Not provided"}
Safe to Leave Message:    ${safeMsgDesc}
Preferred Contact Time:   ${poshRequest.preferredContactTime}
Organisation Name:        ${poshRequest.organisationName || "N/A (Individual request)"}

DISCRETION NOTICE:
------------------
This notification contains a follow-up request submitted through the dedicated POSH route.
In accordance with POSH confidentiality standards, please contact the person strictly through
their specified safe channel and time window.
=============================================================
`.trim();

  // HTML Email Body with escaping
  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0; padding:20px; background-color:#f1f5f9; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px; margin:0 auto; background-color:#ffffff; border-radius:8px; border:1px solid #cbd5e1; overflow:hidden;">
    <tr>
      <td style="background-color:#0f172a; padding:24px 28px; border-bottom:3px solid #b45309;">
        <span style="font-size:11px; text-transform:uppercase; letter-spacing:1.5px; color:#fde68a; font-weight:700;">Confidential Advisory Channel</span>
        <h1 style="color:#ffffff; font-size:20px; margin:6px 0 0 0; font-weight:600;">Discreet POSH Follow-up Request</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <div style="background-color:#eff6ff; border-left:4px solid #1d4ed8; padding:12px 16px; border-radius:4px; margin-bottom:20px;">
          <span style="font-size:12px; color:#1e40af; font-weight:600;">Reference Tracking ID</span>
          <div style="font-size:18px; font-weight:700; color:#0f172a; margin-top:2px;">${escapeHtml(poshRequest.referenceId)}</div>
        </div>

        <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:1px; color:#475569; margin:0 0 12px 0; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
          Request Parameters
        </h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px; margin-bottom:20px; line-height:1.6;">
          <tr>
            <td style="padding:6px 12px; font-weight:600; color:#0f172a; width:38%;">Assistance Type:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(poshRequest.assistanceType)}</td>
          </tr>
          <tr style="background-color:#f8fafc;">
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Contact Name:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(poshRequest.contactName)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Preferred Contact Method:</td>
            <td style="padding:6px 12px; color:#334155;"><strong>${escapeHtml(poshRequest.preferredContactMethod)}</strong></td>
          </tr>
          ${
            poshRequest.phone
              ? `
          <tr style="background-color:#f8fafc;">
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Telephone:</td>
            <td style="padding:6px 12px; color:#334155;"><a href="tel:${escapeHtml(poshRequest.phone)}" style="color:#0f172a; text-decoration:none; font-weight:600;">${escapeHtml(poshRequest.phone)}</a></td>
          </tr>`
              : ""
          }
          ${
            poshRequest.email
              ? `
          <tr>
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Email Address:</td>
            <td style="padding:6px 12px; color:#334155;"><a href="mailto:${escapeHtml(poshRequest.email)}" style="color:#0f172a; text-decoration:none; font-weight:600;">${escapeHtml(poshRequest.email)}</a></td>
          </tr>`
              : ""
          }
          <tr style="background-color:#f8fafc;">
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Safe to Leave Message:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(safeMsgDesc)}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Preferred Contact Time:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(poshRequest.preferredContactTime)}</td>
          </tr>
          <tr style="background-color:#f8fafc;">
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Organisation:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(poshRequest.organisationName || "N/A (Individual request)")}</td>
          </tr>
          <tr>
            <td style="padding:6px 12px; font-weight:600; color:#0f172a;">Submission Time:</td>
            <td style="padding:6px 12px; color:#334155;">${escapeHtml(formattedDate)} (IST)</td>
          </tr>
        </table>

        <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:12px; font-size:12px; color:#64748b;">
          <strong>Confidentiality Notice:</strong> This notification was generated by the V &amp; N Business Services dedicated POSH intake channel. Please ensure follow-up is conducted strictly by authorized personnel via the customer's safe contact preference.
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim();

  const dispatchResult = await sendBrevoTransactionalEmail({
    to: [{ email: poshRecipient, name: "Confidential POSH Advisory Desk" }],
    subject,
    htmlContent: htmlBody,
    textContent: textBody,
  });

  if (!dispatchResult.success) {
    console.error(
      `[PoshNotification] Brevo dispatch error for ${poshRequest.referenceId}:`,
      dispatchResult.error,
    );
    return dispatchResult;
  }

  console.log(
    `[PoshNotification] Notification sent for Reference ${poshRequest.referenceId}. MessageId: ${dispatchResult.messageId}`,
  );

  return {
    success: true,
    status: "SENT",
    messageId: dispatchResult.messageId,
    recipient: poshRecipient,
  };
}

/**
 * Sends a POSH Compliance business enquiry notification to the business advisory inbox via Brevo.
 * Also dispatches a customer acknowledgement email if email was provided.
 *
 * @param {Object} enquiry - The POSH compliance enquiry record
 * @returns {Promise<{ success: boolean, status: string, error?: string, messageId?: string }>}
 */
export async function sendPoshComplianceNotification(enquiry) {
  if (!env.isEmailConfigured()) {
    console.warn(
      `[EmailService] Brevo credentials not configured. Skipping email dispatch for POSH Compliance Ticket ${enquiry.ticketId}.`,
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "Brevo credentials (BREVO_API_KEY, EMAIL_FROM_ADDRESS) are not configured in environment variables.",
    };
  }

  const formattedDate = new Date(
    enquiry.createdAt || Date.now(),
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `New POSH Compliance Enquiry — ${enquiry.ticketId} — ${enquiry.organisationName}`;

  const servicesListText = Array.isArray(enquiry.services)
    ? enquiry.services.map((s) => `  • ${s}`).join("\n")
    : enquiry.services;

  const servicesListHtml = Array.isArray(enquiry.services)
    ? enquiry.services
        .map(
          (s) =>
            `<li style="padding:4px 0; color:#0c2340; font-weight:600;"><span style="color:#047857; margin-right:6px;">✔</span>${escapeHtml(s)}</li>`,
        )
        .join("")
    : `<li>${escapeHtml(enquiry.services)}</li>`;

  // Plain-text Fallback
  const textBody = `
V & N BUSINESS SERVICES — SERVICE D (POSH COMPLIANCE) ENQUIRY
=============================================================
Ticket Reference ID:      ${enquiry.ticketId}
Date & Time:              ${formattedDate} (IST)
Status:                   ${enquiry.status}

ORGANISATION DETAILS:
---------------------
Organisation Name:        ${enquiry.organisationName}
Contact Person:           ${enquiry.contactPerson}
Designation:              ${enquiry.designation || "Not specified"}
Official Email:           ${enquiry.email}
Contact Number:           ${enquiry.phone}
City / Location:          ${enquiry.city}

SELECTED SERVICES REQUIRED:
---------------------------
${servicesListText}

ADDITIONAL INFORMATION / MESSAGE:
---------------------------------
${enquiry.message || "None provided"}

=============================================================
This notification was generated from the V & N Business Services POSH Compliance dedicated portal.
Delhi Office: 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` | Phone: ${env.CONTACT_PHONE_DISPLAY}` : ""}
`.trim();

  // HTML Email Body
  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height:1.6; color:#1e293b; background-color:#f1f5f9; margin:0; padding:24px;">
  <div style="max-width:640px; margin:0 auto; background-color:#ffffff; border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; box-shadow:0 4px 6px -1px rgba(12,35,64,0.08);">
    
    <!-- Header -->
    <div style="background-color:#0c2340; color:#ffffff; padding:20px 24px; border-bottom:3px solid #c59b27;">
      <span style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:#fde68a; font-weight:700;">Division D: POSH Compliance</span>
      <h1 style="margin:4px 0 0; font-size:20px; font-weight:700; letter-spacing:-0.02em;">Corporate POSH Compliance Enquiry</h1>
    </div>

    <!-- Ticket Strip -->
    <div style="background-color:#f8fafc; padding:12px 24px; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
      <span style="font-size:13px; color:#64748b;">Ticket Reference ID:</span>
      <span style="font-size:15px; font-weight:700; color:#0c2340; background-color:#e0f2fe; padding:2px 8px; border-radius:4px; letter-spacing:0.04em;">${escapeHtml(enquiry.ticketId)}</span>
    </div>

    <!-- Body Content -->
    <div style="padding:24px;">
      
      <!-- Organisation Information -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        1. Organisation &amp; Contact Details
      </h2>
      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:14px;">
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340; width:38%;">Organisation / Company:</td>
          <td style="padding:8px 12px; color:#1e293b; font-weight:700;">${escapeHtml(enquiry.organisationName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Contact Person:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.contactPerson)}</td>
        </tr>
        ${
          enquiry.designation
            ? `
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Designation:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.designation)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Official Email:</td>
          <td style="padding:8px 12px; color:#1e293b;">
            <a href="mailto:${escapeHtml(enquiry.email)}" style="color:#0c2340; text-decoration:underline;">${escapeHtml(enquiry.email)}</a>
          </td>
        </tr>
        <tr style="background-color:#f8fafc;">
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">Contact Number:</td>
          <td style="padding:8px 12px; color:#1e293b;">
            <a href="tel:${escapeHtml(enquiry.phone.replace(/[^0-9+]/g, ""))}" style="color:#0c2340; font-weight:600; text-decoration:underline;">${escapeHtml(enquiry.phone)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 12px; font-weight:600; color:#0c2340;">City / Location:</td>
          <td style="padding:8px 12px; color:#1e293b;">${escapeHtml(enquiry.city)}</td>
        </tr>
      </table>

      <!-- Services Required -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        2. Selected Services Required
      </h2>
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:12px 18px; margin-bottom:20px;">
        <ul style="margin:0; padding-left:16px; list-style:none;">
          ${servicesListHtml}
        </ul>
      </div>

      <!-- Additional Information -->
      <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.06em; color:#c59b27; margin:0 0 12px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
        3. Additional Requirements / Notes
      </h2>
      <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-left:3px solid #c59b27; padding:14px; border-radius:4px; font-size:14px; color:#334155; white-space:pre-wrap; margin-bottom:20px;">
${escapeHtml(enquiry.message || "No additional notes provided.")}
      </div>

      <!-- Footer Info -->
      <div style="border-top:1px solid #e2e8f0; padding-top:16px; font-size:12px; color:#64748b; line-height:1.5;">
        <p style="margin:0;">Received on: <strong>${escapeHtml(formattedDate)}</strong> &bull; Initial Status: <strong>${escapeHtml(enquiry.status)}</strong></p>
        <p style="margin:4px 0 0;">V &amp; N Business Services &bull; 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` &bull; Phone: ${escapeHtml(env.CONTACT_PHONE_DISPLAY)}` : ""}</p>
      </div>

    </div>
  </div>
</body>
</html>
`.trim();

  const recipients = [env.BUSINESS_EMAIL];
  if (env.BUSINESS_EMAIL !== "vnbusinessservices@gmail.com") {
    recipients.push("vnbusinessservices@gmail.com");
  }

  const dispatchResult = await sendBrevoTransactionalEmail({
    to: recipients,
    replyTo: enquiry.email ? { email: enquiry.email, name: enquiry.contactPerson } : undefined,
    subject,
    htmlContent: htmlBody,
    textContent: textBody,
  });

  if (!dispatchResult.success) {
    console.error(
      `[EmailService] Failed to send POSH Compliance email for Ticket ${enquiry.ticketId}:`,
      dispatchResult.error,
    );
    return dispatchResult;
  }

  console.log(
    `[EmailService] POSH Compliance notification sent for Ticket ${enquiry.ticketId}. MessageId: ${dispatchResult.messageId}`,
  );

  // Optional customer acknowledgement (best effort)
  if (enquiry.email) {
    sendBrevoTransactionalEmail({
      to: [{ email: enquiry.email, name: enquiry.contactPerson }],
      subject: `Enquiry Received: ${enquiry.ticketId} — POSH Compliance Services`,
      textContent: `Dear ${enquiry.contactPerson},\n\nThank you for reaching out to V & N Business Services regarding POSH Compliance support for ${enquiry.organisationName}.\n\nYour enquiry has been assigned reference ticket: ${enquiry.ticketId}.\nOur senior compliance team will review your selected service requirements and contact you shortly.\n\nWarm regards,\nV & N Business Services\nOffice: 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? `\nPhone: ${env.CONTACT_PHONE_DISPLAY}` : ""}`,
      htmlContent: `
<div style="font-family:'Segoe UI', Arial, sans-serif; max-width:580px; margin:0 auto; padding:20px; border:1px solid #cbd5e1; border-radius:8px;">
  <div style="background-color:#0c2340; padding:16px 20px; border-radius:6px 6px 0 0;">
    <h2 style="color:#ffffff; margin:0; font-size:18px;">V &amp; N Business Services</h2>
    <span style="color:#fde68a; font-size:12px;">POSH Compliance Advisory Desk</span>
  </div>
  <div style="padding:20px; color:#1e293b; line-height:1.6;">
    <p>Dear <strong>${escapeHtml(enquiry.contactPerson)}</strong>,</p>
    <p>Thank you for contacting <strong>V &amp; N Business Services</strong> regarding POSH Compliance services for <strong>${escapeHtml(enquiry.organisationName)}</strong>.</p>
    <div style="background-color:#f1f5f9; padding:12px 16px; border-left:4px solid #c59b27; border-radius:4px; margin:16px 0;">
      <span style="font-size:12px; color:#64748b;">Enquiry Reference Ticket:</span>
      <div style="font-size:16px; font-weight:700; color:#0c2340;">${escapeHtml(enquiry.ticketId)}</div>
    </div>
    <p>Our senior compliance advisors will examine your requirements and connect with you via email or phone.</p>
    <p style="margin-top:24px; font-size:12px; color:#64748b; border-top:1px solid #e2e8f0; padding-top:12px;">
      V &amp; N Business Services &bull; 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` &bull; Tel: ${escapeHtml(env.CONTACT_PHONE_DISPLAY)}` : ""}
    </p>
  </div>
</div>`,
    }).catch((ackErr) => {
      console.warn(
        `[EmailService] Customer acknowledgement could not be dispatched for ${enquiry.ticketId}:`,
        ackErr.message,
      );
    });
  }

  return {
    success: true,
    status: "SENT",
    messageId: dispatchResult.messageId,
  };
}

export default {
  sendEnquiryNotification,
  sendPoshNotification,
  sendPoshComplianceNotification,
  verifyTransport,
};
