import express from 'express';
import { generatePoshComplianceTicketId } from '../services/ticketService.js';
import { sendPoshComplianceNotification } from '../services/emailService.js';
import { validatePoshComplianceEnquiry } from '../middleware/validatePoshComplianceEnquiry.js';
import { enquiryRateLimiter } from '../middleware/rateLimiter.js';
import { env } from '../config/env.js';

const router = express.Router();

/**
 * Public Endpoint for Service D — POSH Compliance Business Enquiries
 * POST /api/posh-compliance-enquiries
 *
 * Dedicated to organizations seeking:
 * - POSH Policy Making
 * - Annual Return Filing
 * - POSH Compliances
 * - Reply to Notices and Communication with the Department
 * - POSH Posters
 * - POSH Training and Guidance to Organisations
 * - SHE BOX Registration
 * - Other POSH-related Organisational Assistance
 *
 * Distinct from:
 * - /api/enquiries (General business enquiries)
 * - /api/posh-enquiries (Confidential individual/workplace complaint follow-up)
 */
router.post(
  '/posh-compliance-enquiries',
  enquiryRateLimiter,
  validatePoshComplianceEnquiry,
  async (req, res, next) => {
    const data = req.sanitizedPoshComplianceEnquiry;

    console.log('[POSH Compliance Stage]', {
      stage: 'REQUEST_RECEIVED',
      method: 'POST',
      path: '/api/posh-compliance-enquiries',
      organisation: data.organisationName,
      servicesCount: data.services.length
    });

    try {
      // 1. Generate unique Service D ticket ID (VN-POSH-BIZ-YYYYMMDD-XXXXXX)
      const ticketId = generatePoshComplianceTicketId();

      const enquiryRecord = {
        ...data,
        ticketId,
        status: 'NEW',
        createdAt: new Date().toISOString()
      };

      console.log('[POSH Compliance Stage]', {
        stage: 'TICKET_GENERATED',
        ticketId,
        organisation: enquiryRecord.organisationName
      });

      // 2. Dispatch email notification to general business advisory desk
      const notificationResult = await sendPoshComplianceNotification(enquiryRecord);

      if (!notificationResult.success) {
        console.error('[POSH Compliance Stage]', {
          stage: 'EMAIL_DISPATCH_FAILED',
          ticketId,
          error: notificationResult.error,
          status: notificationResult.status
        });

        const contactHint = env.CONTACT_PHONE_DISPLAY
          ? `contact our Delhi office directly at ${env.CONTACT_PHONE_DISPLAY}.`
          : 'contact our Delhi office directly.';

        return res.status(503).json({
          success: false,
          message: `Unable to deliver your POSH Compliance enquiry notification at this moment. Please try again shortly or ${contactHint}`
        });
      }

      console.log('[POSH Compliance Stage]', {
        stage: 'EMAIL_DISPATCH_SUCCEEDED',
        ticketId,
        messageId: notificationResult.messageId
      });

      // 3. Return authoritative success response
      return res.status(201).json({
        success: true,
        message: 'Your POSH Compliance enquiry has been successfully submitted and delivered to our advisory desk.',
        ticketId,
        organisationName: enquiryRecord.organisationName,
        contactPerson: enquiryRecord.contactPerson,
        services: enquiryRecord.services,
        notificationStatus: 'SENT',
        createdAt: enquiryRecord.createdAt
      });
    } catch (error) {
      console.error('[POSH Compliance Stage] Unexpected execution error:', error);
      next(error);
    }
  }
);

export default router;
