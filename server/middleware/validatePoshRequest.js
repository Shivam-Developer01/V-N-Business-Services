// Regex for basic email format
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Regex for phone (allowing digits, spaces, hyphens, and leading +)
const PHONE_REGEX = /^[0-9+\-\s()]{10,20}$/;

export const ALLOWED_ASSISTANCE_TYPES = [
  'POSH policy and workplace compliance assistance',
  'Confidential complaint-support discussion',
  'General POSH-related consultation',
];

export const ALLOWED_CONTACT_METHODS = [
  'Telephone',
  'Email',
  'WhatsApp',
];

/**
 * Sanitizes string by trimming and slicing to maxLen
 */
function cleanString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

/**
 * Authoritative Server-side Validation Middleware for Dedicated POSH Requests
 * Never logs request bodies to protect customer confidentiality.
 */
export function validatePoshRequest(req, res, next) {
  const body = req.body || {};

  // 1. Honeypot check for automated bots
  if (body._hp_website && String(body._hp_website).trim() !== '') {
    // Silently return success to mislead bots without recording data
    return res.status(200).json({
      success: true,
      message: 'Follow-up request received.',
    });
  }

  const errors = [];

  // 2. Strict Check Against Complaint Narratives / Incident Allegations
  const forbiddenFields = [
    'allegation',
    'allegations',
    'complaintDetails',
    'complaintNarrative',
    'incidentDetails',
    'incidentDescription',
    'incidentDate',
    'accusedName',
    'witnessNames',
    'evidence',
    'attachments',
  ];

  for (const field of forbiddenFields) {
    if (body[field] && String(body[field]).trim() !== '') {
      return res.status(400).json({
        success: false,
        message: 'This form is for discreet follow-up requests only. Please do not include allegation details, incident narratives, or party names. An authorized advisor will arrange a confidential discussion directly.',
        errors: ['Incident narratives and allegation descriptions are strictly forbidden on public forms.'],
      });
    }
  }

  // 3. Assistance Type
  const assistanceType = cleanString(body.assistanceType, 150);
  if (!assistanceType || !ALLOWED_ASSISTANCE_TYPES.includes(assistanceType)) {
    errors.push('Please select a valid type of assistance requested.');
  }

  // 4. Contact Name
  const contactName = cleanString(body.contactName, 100);
  if (!contactName || contactName.length < 2) {
    errors.push('Your name or preferred contact name is required (at least 2 characters).');
  }

  // 5. Preferred Safe Contact Method
  const preferredContactMethod = cleanString(body.preferredContactMethod, 50);
  if (!preferredContactMethod || !ALLOWED_CONTACT_METHODS.includes(preferredContactMethod)) {
    errors.push('Please select your preferred safe contact method (Telephone, Email, or WhatsApp).');
  }

  // 6. Contact Details Validation (matching preferred method)
  const phone = cleanString(body.phone, 20);
  const email = cleanString(body.email, 120).toLowerCase();

  if (preferredContactMethod === 'Telephone' || preferredContactMethod === 'WhatsApp') {
    if (!phone) {
      errors.push(`A valid contact telephone number is required when ${preferredContactMethod} is selected as your preferred safe contact method.`);
    } else if (!PHONE_REGEX.test(phone)) {
      errors.push('Please provide a valid contact telephone number (10–20 digits).');
    }
  }

  if (preferredContactMethod === 'Email') {
    if (!email) {
      errors.push('A valid email address is required when Email is selected as your preferred safe contact method.');
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push('Please provide a valid email address.');
    }
  }

  // Validate optional second contact method if supplied
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.push('The provided telephone number format is invalid.');
  }
  if (email && !EMAIL_REGEX.test(email)) {
    errors.push('The provided email address format is invalid.');
  }

  // 7. Safe Contact Preference (Voicemail / Message)
  const safeToLeaveMessage = Boolean(
    body.safeToLeaveMessage === true ||
    body.safeToLeaveMessage === 'true' ||
    body.safeToLeaveMessage === 'yes'
  );

  // 8. Preferred Contact Time Window
  const preferredContactTime = cleanString(body.preferredContactTime, 100) || 'Anytime during business hours';

  // 9. Organisation Name (Optional)
  const organisationName = cleanString(body.organisationName, 150);

  // 10. Consent & Privacy Notice Acknowledgement (Mandatory)
  const consentAcknowledged = Boolean(
    body.consentAcknowledged === true ||
    body.consentAcknowledged === 'true' ||
    body.consentAcknowledged === 1 ||
    body.consentAcknowledged === '1'
  );

  if (!consentAcknowledged) {
    errors.push('You must acknowledge the privacy notice and consent to discreet follow-up before submitting.');
  }

  // Return validation failure if any errors detected
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  // Store clean payload on req
  req.sanitizedPoshRequest = {
    assistanceType,
    contactName,
    preferredContactMethod,
    phone,
    email,
    safeToLeaveMessage,
    preferredContactTime,
    organisationName,
    consentAcknowledged: true,
    consentTimestamp: new Date(),
  };

  next();
}

export default { validatePoshRequest, ALLOWED_ASSISTANCE_TYPES, ALLOWED_CONTACT_METHODS };
