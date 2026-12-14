import express from "express";
import { generateTicketId } from "../services/ticketService.js";
import {
  sendEnquiryNotification,
  verifyTransport,
} from "../services/emailService.js";
import { validateEnquiry } from "../middleware/validateEnquiry.js";
import { enquiryRateLimiter } from "../middleware/rateLimiter.js";
import { env } from "../config/env.js";

const router = express.Router();

/**
 * Health check endpoint
 * GET /api/health
 * Reports application and email service availability without exposing internal credentials.
 */
router.get("/health", (req, res) => {
  const isEmailConfigured = env.isEmailConfigured();
  const isPoshConfigured = env.isPoshEmailConfigured();

  res.status(200).json({
    status: "UP",
    service: "V & N Business Services API",
    architecture: "Email-Only",
    emailService: {
      provider: "Brevo",
      isConfigured: isEmailConfigured,
      isPoshConfigured,
    },
    timestamp: new Date().toISOString(),
  });
});

/**
 * Public Enquiry Submission Endpoint
 * POST /api/enquiries
 * Validates, generates ticket ID, dispatches email notification to business advisory desk.
 */
router.post(
  "/enquiries",
  enquiryRateLimiter,
  validateEnquiry,
  async (req, res, next) => {
    const data = req.sanitizedEnquiry;

    console.log("[Enquiry Stage]", {
      stage: "REQUEST_RECEIVED",
      method: "POST",
      path: "/api/enquiries",
      serviceId: data.serviceId,
    });

    try {
      // 1. Generate unique ticket reference ID
      const ticketId = generateTicketId();

      const enquiryRecord = {
        ...data,
        ticketId,
        status: "NEW",
        createdAt: new Date().toISOString(),
      };

      console.log("[Enquiry Stage]", {
        stage: "TICKET_GENERATED",
        ticketId,
        serviceName: enquiryRecord.serviceName,
      });

      // 2. Dispatch business email notification
      console.log("[Enquiry Stage]", {
        stage: "DISPATCHING_EMAIL",
        ticketId,
      });

      const notificationResult = await sendEnquiryNotification(enquiryRecord);

      if (!notificationResult.success) {
        console.error("[Enquiry Stage]", {
          stage: "EMAIL_DISPATCH_FAILED",
          ticketId,
          error: notificationResult.error,
          status: notificationResult.status,
        });

        const contactHint = env.CONTACT_PHONE_DISPLAY
          ? `contact our Delhi office directly at ${env.CONTACT_PHONE_DISPLAY}.`
          : "contact our Delhi office directly.";

        return res.status(503).json({
          success: false,
          message: `Unable to deliver your enquiry notification at this moment. Please try again shortly or ${contactHint}`,
        });
      }

      console.log("[Enquiry Stage]", {
        stage: "EMAIL_DISPATCH_SUCCEEDED",
        ticketId,
        messageId: notificationResult.messageId,
      });

      // 3. Return authoritative success response
      return res.status(201).json({
        success: true,
        message: "Your enquiry has been received and registered.",
        ticketId,
        serviceName: enquiryRecord.serviceName,
        serviceCategory: enquiryRecord.serviceCategory,
        createdAt: enquiryRecord.createdAt,
        notificationStatus: "SENT",
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
