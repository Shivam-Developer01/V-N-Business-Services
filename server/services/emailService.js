import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

/**
 * Initializes or returns the cached Nodemailer SMTP transporter
 */
function getTransporter() {
  if (transporter) return transporter;

  if (!env.isSmtpConfigured()) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE, // true for 465, false for 587
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    // Reasonable timeouts
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return transporter;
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
 * Sends a corporate enquiry notification to the business inbox
 * @param {Object} enquiry - The saved Mongoose Enquiry document
 * @returns {Promise<{ success: boolean, status: string, error?: string }>}
 */
export async function sendEnquiryNotification(enquiry) {
  // If SMTP is not configured in this environment, record status safely without crashing
  if (!env.isSmtpConfigured()) {
    console.warn(
      `[EmailService] SMTP credentials not configured. Skipping email dispatch for Ticket ${enquiry.ticketId}. ` +
        `Enquiry remains safely stored in MongoDB.`,
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured in environment variables.",
    };
  }

  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    return {
      success: false,
      status: "FAILED",
      error: "Unable to initialize SMTP transport.",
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
        <p style="margin:4px 0 0;">Office Address: 37 South Ganesh Nagar, Delhi &bull; Phone: +91 9716132723</p>
      </div>

    </div>
  </div>
</body>
</html>
`;

  try {
    const recipients = [env.BUSINESS_EMAIL];
    if (env.BUSINESS_EMAIL !== "vnbusinessservices@gmail.com") {
      recipients.push("vnbusinessservices@gmail.com");
    }

    const info = await mailTransporter.sendMail({
      from: env.EMAIL_FROM || `"V & N Business Services" <${env.SMTP_USER}>`,
      to: recipients,
      replyTo: enquiry.email,
      subject: subject,
      text: textBody,
      html: htmlBody,
    });

    console.log(
      `[EmailService] Notification sent for Ticket ${enquiry.ticketId}. MessageId: ${info.messageId}`,
    );
    return {
      success: true,
      status: "SENT",
      messageId: info.messageId,
    };
  } catch (err) {
    console.error(
      `[EmailService] Failed to send email for Ticket ${enquiry.ticketId}:`,
      err.message,
    );
    return {
      success: false,
      status: "FAILED",
      error: err.message,
    };
  }
}

/**
 * Validates the SMTP transport connection
 * @returns {Promise<{ configured: boolean, verified: boolean, error?: string }>}
 */
export async function verifyTransport() {
  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    return {
      configured: false,
      verified: false,
      error: "SMTP credentials not configured.",
    };
  }
  try {
    const verified = await mailTransporter.verify();
    return { configured: true, verified: Boolean(verified) };
  } catch (err) {
    return { configured: true, verified: false, error: err.message };
  }
}

/**
 * Sends a discreet POSH follow-up notification ONLY to the designated POSH_NOTIFICATION_EMAIL

 * Never falls back to the generic business inbox.
 * Never includes complaint narratives, allegations, or party names.
 *
 * @param {Object} poshRequest - The saved Mongoose PoshRequest document
 * @returns {Promise<{ success: boolean, status: string, error?: string }>}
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

  // 2. SMTP transport verification
  if (!env.isSmtpConfigured()) {
    console.warn(
      `[PoshNotification] SMTP credentials unconfigured. Skipping email dispatch for Reference ${poshRequest.referenceId}.`,
    );
    return {
      success: false,
      status: "FAILED",
      error:
        "SMTP transport credentials are not configured in environment variables.",
    };
  }

  const mailTransporter = getTransporter();
  if (!mailTransporter) {
    return {
      success: false,
      status: "FAILED",
      error: "Unable to initialize SMTP transport.",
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

  try {
    const info = await mailTransporter.sendMail({
      from: env.EMAIL_FROM,
      to: poshRecipient,
      subject,
      text: textBody,
      html: htmlBody,
    });

    console.log(
      `[PoshNotification] Notification sent for Reference ${poshRequest.referenceId}. MessageId: ${info.messageId}`,
    );

    return {
      success: true,
      status: "SENT",
      messageId: info.messageId,
      recipient: poshRecipient,
    };
  } catch (err) {
    console.error(
      `[PoshNotification] SMTP dispatch error for ${poshRequest.referenceId}:`,
      err.message,
    );
    return {
      success: false,
      status: "FAILED",
      error: err.message,
    };
  }
}

export default {
  sendEnquiryNotification,
  sendPoshNotification,
  verifyTransport,
};
