/**
 * Request Validation & Sanitization Middleware for Service D (POSH Compliance Business Enquiry)
 *
 * Requirements:
 * - Organisation / Company Name (required, 2-150 chars)
 * - Contact Person Name (required, 2-100 chars)
 * - Designation (optional, max 100 chars)
 * - Official Email Address (required, valid email)
 * - Contact Number (required, valid 10-15 digit phone)
 * - City / Location (required, 2-100 chars)
 * - Services Required (required, non-empty array of valid POSH service strings)
 * - Additional Information (optional, max 2000 chars)
 * - Honeypot check (bot prevention)
 * - Anti-tampering check: reject complaint/allegation narratives
 */

const VALID_POSH_SERVICES = [
  'POSH Policy Making',
  'Annual Return Filing',
  'POSH Compliances',
  'Reply to Notices and Communication with the Department',
  'POSH Posters',
  'POSH Training and Guidance to Organisations',
  'SHE BOX Registration',
  'Other POSH-related Organisational Assistance'
];

const VALID_POSH_SERVICE_MAP = new Map(
  VALID_POSH_SERVICES.map(s => [s.toLowerCase(), s])
);

function sanitizeString(val) {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
}

export function validatePoshComplianceEnquiry(req, res, next) {
  const body = req.body || {};

  // 1. Honeypot check (bot trap)
  if (body.website_trap || body._hp || body.hp_field) {
    return res.status(200).json({
      success: true,
      message: 'Your enquiry has been received.',
      ticketId: 'VN-POSH-BIZ-RECEIVED'
    });
  }

  const errors = [];

  // 2. Organisation Name
  const organisationName = sanitizeString(body.organisationName);
  if (!organisationName) {
    errors.push('Organisation / Company name is required.');
  } else if (organisationName.length < 2 || organisationName.length > 150) {
    errors.push('Organisation name must be between 2 and 150 characters.');
  }

  // 3. Contact Person Name
  const contactPerson = sanitizeString(body.contactPerson);
  if (!contactPerson) {
    errors.push('Contact person name is required.');
  } else if (contactPerson.length < 2 || contactPerson.length > 100) {
    errors.push('Contact person name must be between 2 and 100 characters.');
  }

  // 4. Designation (optional)
  const designation = sanitizeString(body.designation);
  if (designation && designation.length > 100) {
    errors.push('Designation cannot exceed 100 characters.');
  }

  // 5. Official Email Address
  const email = sanitizeString(body.email).toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.push('Official email address is required.');
  } else if (!emailRegex.test(email) || email.length > 120) {
    errors.push('Please enter a valid official email address.');
  }

  // 6. Contact Number
  const phone = sanitizeString(body.phone);
  const phoneDigits = phone.replace(/[^0-9]/g, '');
  if (!phone) {
    errors.push('Contact number is required.');
  } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.push('Please enter a valid contact phone number (10-15 digits).');
  }

  // 7. City / Location
  const city = sanitizeString(body.city);
  if (!city) {
    errors.push('City / Location is required.');
  } else if (city.length < 2 || city.length > 100) {
    errors.push('City / Location must be between 2 and 100 characters.');
  }

  // 8. Services Required (array of strings)
  let services = body.services;
  if (typeof services === 'string') {
    try {
      services = JSON.parse(services);
    } catch {
      services = [services];
    }
  }

  if (!Array.isArray(services) || services.length === 0) {
    errors.push('Please select at least one POSH service.');
  } else {
    // Validate that selections are recognized (case-insensitive match to canonical label)
    const sanitizedServices = services
      .map(s => VALID_POSH_SERVICE_MAP.get(sanitizeString(s).toLowerCase()))
      .filter(Boolean);

    if (sanitizedServices.length === 0) {
      errors.push('Please select at least one valid POSH service option.');
    } else {
      services = sanitizedServices;
    }
  }

  // 9. Additional Information (optional)
  const message = sanitizeString(body.message);
  if (message && message.length > 2000) {
    errors.push('Additional information message cannot exceed 2000 characters.');
  }

  // Safety check: ensure sensitive complaints aren't funneled here
  const sensitiveKeywords = [
    /\bsexual\s+harassment\s+complaint\b/i,
    /\ballegation\s+against\b/i,
    /\bperpetrator\b/i,
    /\bvictim\b/i,
    /\bincident\s+occurred\b/i
  ];
  const hasSensitiveContent = sensitiveKeywords.some(pattern =>
    pattern.test(message) || pattern.test(organisationName)
  );

  if (hasSensitiveContent) {
    return res.status(400).json({
      success: false,
      message: 'This form is strictly for organizational POSH compliance advisory, policies, and training. For individual or confidential complaint-related assistance, please use our discreet POSH follow-up channel under HR & Advisory.'
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors
    });
  }

  req.sanitizedPoshComplianceEnquiry = {
    organisationName,
    contactPerson,
    designation,
    email,
    phone,
    city,
    services,
    message
  };

  next();
}

export default validatePoshComplianceEnquiry;
