import express from 'express';
import { PoshRequest } from '../models/PoshRequest.js';
import { generatePoshReferenceId } from '../services/ticketService.js';
import { sendPoshNotification } from '../services/emailService.js';
import { validatePoshRequest } from '../middleware/validatePoshRequest.js';
import { poshRateLimiter } from '../middleware/rateLimiter.js';
import { getDBStatus } from '../config/db.js';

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
  const dbStatus = getDBStatus();
  console.log('[POSH Stage]', {
    stage: 'REQUEST_RECEIVED',
    method: 'POST',
    path: '/api/posh-enquiries',
    assistanceType: req.body?.assistanceType || 'unspecified',
    databaseState: dbStatus.state,
    isDatabaseConnected: dbStatus.isConnected,
  });

  try {
    const data = req.sanitizedPoshRequest;

    console.log('[POSH Stage]', {
      stage: 'SERVICE_VALIDATED',
      assistanceType: data.assistanceType,
      preferredContactMethod: data.preferredContactMethod,
    });

    // Retry loop for collision-resistant unique reference ID
    let savedRequest = null;
    let attempts = 0;
    const maxAttempts = 3;

    while (!savedRequest && attempts < maxAttempts) {
      attempts++;
      const referenceId = generatePoshReferenceId();

      console.log('[POSH Stage]', {
        stage: 'MODEL_INITIALIZED',
        attempt: attempts,
        referenceId,
      });

      try {
        const requestDoc = new PoshRequest({
          ...data,
          referenceId,
          status: 'NEW',
          notificationStatus: 'PENDING',
        });

        console.log('[POSH Stage]', {
          stage: 'SAVE_STARTED',
          referenceId,
          attempt: attempts,
        });

        savedRequest = await requestDoc.save();

        console.log('[POSH Stage]', {
          stage: 'SAVE_SUCCEEDED',
          referenceId: savedRequest.referenceId,
        });
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.referenceId && attempts < maxAttempts) {
          console.warn(`[POSH] Collision detected for Reference ID ${referenceId}. Retrying attempt ${attempts + 1}...`);
          continue;
        }

        console.error('[POSH Stage]', {
          stage: 'SAVE_FAILED',
          attempt: attempts,
          errorName: err.name,
          errorMessage: err.message,
          errorCode: err.code,
        });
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
