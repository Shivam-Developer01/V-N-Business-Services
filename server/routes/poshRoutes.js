import express from 'express';
import { generatePoshReferenceId } from '../services/ticketService.js';
import { sendPoshNotification } from '../services/emailService.js';
import { validatePoshRequest } from '../middleware/validatePoshRequest.js';
import { poshRateLimiter } from '../middleware/rateLimiter.js';
import { env } from '../config/env.js';

const router = express.Router();

/**
 * Dedicated POSH Follow-up Request Intake Endpoint
 * POST /api/posh-enquiries
 *
 * Confidentiality & Privacy Controls:
 * - Completely separate from generic enquiry system.
 * - Does not accept complaint narratives, allegations, or party names.
 * - Never logs request bodies or contact information in server console logs.
 * - Generates unique reference ID (VN-POSH-YYYYMMDD-XXXXXX).
 * - Dispatches notifications strictly to dedicated POSH_NOTIFICATION_EMAIL (never generic inbox).
 * - Never falls back to BUSINESS_EMAIL.
 */
router.post('/posh-enquiries', poshRateLimiter, validatePoshRequest, async (req, res, next) => {
  const data = req.sanitizedPoshRequest;

  console.log('[POSH Stage]', {
    stage: 'REQUEST_RECEIVED',
    method: 'POST',
    path: '/api/posh-enquiries',
    assistanceType: data.assistanceType,
  });

  try {
    // 1. Generate unique POSH tracking reference ID
    const referenceId = generatePoshReferenceId();

    const poshRecord = {
      ...data,
      referenceId,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };

    console.log('[POSH Stage]', {
      stage: 'REFERENCE_GENERATED',
      referenceId,
      assistanceType: poshRecord.assistanceType,
    });

    // 2. Dispatch notification strictly via dedicated POSH channel
    console.log('[POSH Stage]', {
      stage: 'DISPATCHING_EMAIL',
      referenceId,
    });

    const notificationResult = await sendPoshNotification(poshRecord);

    if (!notificationResult.success) {
      console.error('[POSH Stage]', {
        stage: 'EMAIL_DISPATCH_FAILED',
        referenceId,
        status: notificationResult.status,
      });

      // Clear customer-friendly messaging without leaking internal configuration
      const isUnconfigured = notificationResult.status === 'UNCONFIGURED';
      return res.status(503).json({
        success: false,
        message: isUnconfigured
          ? 'The confidential advisory channel is currently undergoing scheduled maintenance. Please reach out to our office telephone line directly.'
          : 'Unable to deliver your confidential request at this moment. Please try again shortly or contact our desk directly.',
      });
    }

    console.log('[POSH Stage]', {
      stage: 'EMAIL_DISPATCH_SUCCEEDED',
      referenceId,
      messageId: notificationResult.messageId,
    });

    // 3. Return discreet success confirmation
    return res.status(201).json({
      success: true,
      message: 'Your discreet follow-up request has been securely recorded.',
      referenceId,
      assistanceType: poshRecord.assistanceType,
      preferredContactMethod: poshRecord.preferredContactMethod,
      notificationStatus: 'SENT',
      createdAt: poshRecord.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Explicit Method Not Allowed Handler for GET /api/posh-enquiries
 * Strictly forbids public reading, searching, or enumeration of POSH records.
 */
router.all('/posh-enquiries', (req, res) => {
  res.status(405).json({
    success: false,
    message: 'Method not allowed. POSH follow-up requests do not support public query or enumeration.',
  });
});

export default router;
