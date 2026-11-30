import crypto from 'crypto';

/**
 * Generates a collision-resistant unique ticket ID
 * Format: VN-YYYYMMDD-XXXXXX (e.g., VN-20261026-A1B2C3)
 * Provides 16,777,216 cryptographic hex combinations per day.
 */
export function generateTicketId(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();

  return `VN-${dateStr}-${randomSuffix}`;
}

/**
 * Generates a collision-resistant unique POSH reference ID
 * Format: VN-POSH-YYYYMMDD-XXXXXX (e.g., VN-POSH-20261026-F1E2D3)
 * Provides 16,777,216 cryptographic hex combinations per day.
 * Does not encode personal names or sensitive data.
 */

export function generatePoshReferenceId(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();

  return `VN-POSH-${dateStr}-${randomSuffix}`;
}

/**
 * Generates a collision-resistant unique POSH Compliance business enquiry ticket ID
 * Format: VN-POSH-BIZ-YYYYMMDD-XXXXXX (e.g., VN-POSH-BIZ-20261130-E4F5A6)
 * Distinct from general enquiries (VN-) and confidential follow-up requests (VN-POSH-).
 */
export function generatePoshComplianceTicketId(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();

  return `VN-POSH-BIZ-${dateStr}-${randomSuffix}`;
}

export default { generateTicketId, generatePoshReferenceId, generatePoshComplianceTicketId };

