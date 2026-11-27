import express from 'express';
import { Enquiry } from '../models/Enquiry.js';
import { generateTicketId } from '../services/ticketService.js';
import { sendEnquiryNotification } from '../services/emailService.js';
import { validateEnquiry } from '../middleware/validateEnquiry.js';
import { enquiryRateLimiter } from '../middleware/rateLimiter.js';
import { getDBStatus } from '../config/db.js';

const router = express.Router();

/**
 * Health check endpoint
 * GET /api/health
 */
router.get('/health', (req, res) => {
  const dbStatus = getDBStatus();
  res.status(dbStatus.isConnected ? 200 : 503).json({
    status: dbStatus.isConnected ? 'UP' : 'DEGRADED',
    service: 'V & N Business Services API',
    database: { isConnected: dbStatus.isConnected },
    timestamp: new Date().toISOString(),
  });
});

/**
 * Public Enquiry Submission Endpoint
 * POST /api/enquiries
 */
router.post('/enquiries', enquiryRateLimiter, validateEnquiry, async (req, res, next) => {
  const dbStatus = getDBStatus();
  console.log('[Enquiry Stage]', {
    stage: 'REQUEST_RECEIVED',
    method: 'POST',
    path: '/api/enquiries',
    serviceId: req.body?.serviceId || 'unknown',
    databaseState: dbStatus.state,
    isDatabaseConnected: dbStatus.isConnected,
  });

  try {
    const data = req.sanitizedEnquiry;

    console.log('[Enquiry Stage]', {
      stage: 'SERVICE_VALIDATED',
      serviceName: data.serviceName,
      serviceCategory: data.serviceCategory,
    });

    // Save to database with collision-resistant ticket ID retry logic
    let savedEnquiry = null;
    let attempts = 0;
    const maxAttempts = 3;

    while (!savedEnquiry && attempts < maxAttempts) {
      attempts++;
      const ticketId = generateTicketId();

      console.log('[Enquiry Stage]', {
        stage: 'MODEL_INITIALIZED',
        attempt: attempts,
        ticketId,
      });

      try {
        const enquiryDoc = new Enquiry({
          ...data,
          ticketId,
          status: 'NEW',
          notificationStatus: 'PENDING',
        });

        console.log('[Enquiry Stage]', {
          stage: 'SAVE_STARTED',
          ticketId,
          attempt: attempts,
        });

        savedEnquiry = await enquiryDoc.save();

        console.log('[Enquiry Stage]', {
          stage: 'SAVE_SUCCEEDED',
          ticketId: savedEnquiry.ticketId,
        });
      } catch (err) {
        // If duplicate ticket ID collision (E11000), retry with new suffix
        if (err.code === 11000 && err.keyPattern?.ticketId && attempts < maxAttempts) {
          console.warn(`[Enquiry] Collision detected for ticket ID ${ticketId}. Retrying attempt ${attempts + 1}...`);
          continue;
        }

        console.error('[Enquiry Stage]', {
          stage: 'SAVE_FAILED',
          attempt: attempts,
          errorName: err.name,
          errorMessage: err.message,
          errorCode: err.code,
        });
        throw err;
      }
    }

    if (!savedEnquiry) {
      throw new Error('Failed to generate a unique ticket reference. Please try submitting again.');
    }

    console.log(`[Enquiry] Successfully saved enquiry. Ticket: ${savedEnquiry.ticketId} (${savedEnquiry.serviceName})`);

    // Attempt business email notification AFTER successful database save
    let notificationResult = { status: 'PENDING' };
    try {
      notificationResult = await sendEnquiryNotification(savedEnquiry);

      // Record notification status on saved document
      savedEnquiry.notificationStatus = notificationResult.status;
      if (notificationResult.error) {
        savedEnquiry.notificationError = notificationResult.error;
      }
      await savedEnquiry.save();
    } catch (emailErr) {
      // Email failure MUST NOT erase or fail the saved enquiry
      console.error(`[Enquiry] Unexpected error during notification dispatch for ${savedEnquiry.ticketId}:`, emailErr.message);
      savedEnquiry.notificationStatus = 'FAILED';
      savedEnquiry.notificationError = emailErr.message;
      await savedEnquiry.save().catch(() => {});
    }

    // Return authoritative success response with real ticket ID
    return res.status(201).json({
      success: true,
      message: 'Your enquiry has been received and registered.',
      ticketId: savedEnquiry.ticketId,
      serviceName: savedEnquiry.serviceName,
      serviceCategory: savedEnquiry.serviceCategory,
      createdAt: savedEnquiry.createdAt,
      notificationStatus: savedEnquiry.notificationStatus,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
