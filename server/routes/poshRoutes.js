import express from 'express';
import { PoshRequest } from '../models/PoshRequest.js';
import { generatePoshReferenceId } from '../services/ticketService.js';
import { sendPoshNotification } from '../services/emailService.js';
import { validatePoshRequest } from '../middleware/validatePoshRequest.js';
import { poshRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

/**
 * Dedicated POSH Follow-up Request Intake Endpoint
 * POST /api/posh-enquiries
 *
 * Confidentiality & Privacy Controls:
 * - Completely separate from generic enquiry system.
 * - Does not accept complaint narratives, allegations, or party names.
 * - Never logs request bodies or contact information in server console logs.
 * - Generates collision-resistant reference ID (VN-POSH-YYYYMMDD-XXXXXX).
 * - Saves to dedicated 'posh_requests' collection.
 * - Dispatches notifications strictly to dedicated POSH_NOTIFICATION_EMAIL (never generic inbox).
 */
router.post('/posh-enquiries', poshRateLimiter, validatePoshRequest, async (req, res, next) => {
  try {
    const data = req.sanitizedPoshRequest;

    // Retry loop for collision-resistant unique reference ID
    let savedRequest = null;
    let attempts = 0;
    const maxAttempts = 3;

    while (!savedRequest && attempts < maxAttempts) {
      attempts++;
      const referenceId = generatePoshReferenceId();

      try {
        const requestDoc = new PoshRequest({
          ...data,
          referenceId,
          status: 'NEW',
          notificationStatus: 'PENDING',
        });

        savedRequest = await requestDoc.save();
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.referenceId && attempts < maxAttempts) {
          console.warn(`[POSH] Collision detected for Reference ID ${referenceId}. Retrying attempt ${attempts + 1}...`);
          continue;
        }
        throw err;
      }
    }

    if (!savedRequest) {
      throw new Error('Failed to generate a unique POSH reference identifier. Please try submitting again.');
    }

    // Log ONLY safe diagnostic data (NO names, phones, emails, or personal parameters)
    console.log(`[POSH] Registered follow-up request securely. Reference: ${savedRequest.referenceId} (${savedRequest.assistanceType})`);

    // Dispatch notification via dedicated POSH channel
    let notificationResult = { status: 'PENDING' };
    try {
      notificationResult = await sendPoshNotification(savedRequest);

      savedRequest.notificationStatus = notificationResult.status;
      if (notificationResult.recipient) {
        savedRequest.notificationRecipient = notificationResult.recipient;
      }
      if (notificationResult.error) {
        savedRequest.notificationError = notificationResult.error;
      }
      await savedRequest.save();
    } catch (notifErr) {
      console.error(`[POSH] Unexpected notification dispatch error for Reference ${savedRequest.referenceId}:`, notifErr.message);
      savedRequest.notificationStatus = 'FAILED';
      savedRequest.notificationError = notifErr.message;
      await savedRequest.save().catch(() => {});
    }

    // Return discreet success confirmation
    return res.status(201).json({
      success: true,
      message: 'Your discreet follow-up request has been securely recorded.',
      referenceId: savedRequest.referenceId,
      assistanceType: savedRequest.assistanceType,
      preferredContactMethod: savedRequest.preferredContactMethod,
      notificationStatus: savedRequest.notificationStatus,
      createdAt: savedRequest.createdAt,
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
