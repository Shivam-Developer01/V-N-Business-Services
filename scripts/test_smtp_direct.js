// Safe SMTP Verification Script
// Tests transporter.verify() and sends ONE test verification email without exposing credentials.

import nodemailer from "nodemailer";
import { env } from "../server/config/env.js";

async function verifySmtpDirect() {
  console.log("[SMTP Verification] Starting verification...");
  console.log(`[SMTP Verification] Host: ${process.env.SMTP_HOST}`);
  console.log(`[SMTP Verification] Port: ${process.env.SMTP_PORT}`);
  console.log(`[SMTP Verification] Secure: ${process.env.SMTP_SECURE}`);
  console.log(
    `[SMTP Verification] Authenticating User: ${process.env.SMTP_USER ? process.env.SMTP_USER.replace(/(?<=.{3}).(?=.*@)/g, "*") : "NOT SET"}`,
  );
  console.log(
    `[SMTP Verification] Target Business Recipient: ${process.env.BUSINESS_EMAIL}`,
  );

  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    console.error(
      "[SMTP Verification FAILED]: Missing required SMTP credentials.",
    );
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  try {
    console.log(
      "[SMTP Verification] Testing connection and authentication via transporter.verify()...",
    );
    const verifySuccess = await transporter.verify();
    console.log(
      "✅ [SMTP Verification SUCCESS]: Server is ready to take our messages:",
      verifySuccess,
    );

    // Send single test email to the designated business email
    const recipient = "vnbusinessservices@gmail.com";
    console.log(
      `[SMTP Verification] Dispatching single test email to ${recipient} (CC: ${process.env.BUSINESS_EMAIL})...`,
    );
    const mailOptions = {
      from: `"V & N Business Services" <${process.env.SMTP_USER}>`,
      to: recipient,
      cc:
        process.env.BUSINESS_EMAIL !== recipient
          ? process.env.BUSINESS_EMAIL
          : undefined,
      replyTo: recipient,
      subject: "TEST — V & N Business Services SMTP Verification",
      text: `V & N BUSINESS SERVICES — SMTP VERIFICATION
==================================================
This is an automated diagnostic test email for the V & N Business Services enquiry system.

Timestamp: ${new Date().toISOString()} (UTC)
Verification Status: PASSED
Office Address: 37 South Ganesh Nagar, Delhi

This message confirms that Nodemailer SMTP transport was successfully validated.`,
      html: `
<div style="font-family:sans-serif; max-width:600px; padding:20px; border:1px solid #cbd5e1; border-radius:8px;">
  <div style="background-color:#0c2340; color:#ffffff; padding:16px 20px; border-bottom:3px solid #c59b27; border-radius:6px 6px 0 0;">
    <h2 style="margin:0;">V &amp; N Business Services</h2>
    <p style="margin:4px 0 0; font-size:13px; color:#cbd5e1;">SMTP Transport Verification</p>
  </div>
  <div style="padding:20px; color:#334155; line-height:1.6;">
    <p>This is a controlled diagnostic test to verify real SMTP email delivery for the Phase 4 enquiry notification workflow.</p>
    <p><strong>Timestamp:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} (IST)</p>
    <p><strong>Status:</strong> <span style="color:#16a34a; font-weight:bold;">Transport Verified &amp; Accepted</span></p>
    <p style="font-size:12px; color:#64748b; margin-top:20px; border-top:1px solid #e2e8f0; padding-top:12px;">
      Office Address: 37 South Ganesh Nagar, Delhi${env.CONTACT_PHONE_DISPLAY ? ` &bull; Phone: ${env.CONTACT_PHONE_DISPLAY}` : ""}
    </p>
  </div>
</div>`,
    };

    const sendResult = await transporter.sendMail(mailOptions);
    console.log("✅ [SMTP Test Email SUCCESS]: Message accepted for delivery!");
    console.log(`[SMTP Test Email] MessageId: ${sendResult.messageId}`);
    console.log(`[SMTP Test Email] Response: ${sendResult.response}`);
    console.log(
      `[SMTP Test Email] Accepted recipients: ${JSON.stringify(sendResult.accepted)}`,
    );

    process.exit(0);
  } catch (err) {
    console.error("❌ [SMTP Verification / Send FAILED]:", err.message);
    process.exit(1);
  }
}

verifySmtpDirect();
