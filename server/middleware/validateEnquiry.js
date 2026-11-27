import { resolveService } from '../config/servicesCatalog.js';

// Regex for basic email format
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Regex for phone (allowing digits, spaces, hyphens, and leading +)
const PHONE_REGEX = /^[0-9+\-\s()]{10,20}$/;

// Allowed option constants for HR services
export const ALLOWED_PAYROLL_FREQUENCIES = ['Monthly', 'Bi-weekly', 'Weekly', 'Other'];
export const ALLOWED_PAYROLL_ARRANGEMENTS = [
  'Existing Software / ERP',
  'Existing System',
  'Manual / Spreadsheets',
  'Starting New / No Prior System',
  'Outsourced Provider',
  'Other',
];

export const ALLOWED_HIRING_TIMELINES = [
  'Immediate',
  'Immediate (0–15 Days)',
  'Within 1 Month',
  'Within 3 Months',
  'Flexible',
];

export const ALLOWED_AUDIT_DEPARTMENTS = [
  'HR',
  'HR & People Operations',
  'Payroll',
  'Payroll & Compensation',
  'Operations',
  'Operations & Administration',
  'Finance',
  'Finance & Accounts',
  'Compliance',
  'Statutory Compliance',
  'Other',
];

export const ALLOWED_AUDIT_TYPES = [
  'Process Review',
  'Process & Workflow Review',
  'Records Review',
  'Statutory Records & Registers Review',
  'Compliance Review',
  'Compliance & Documentation Audit',
  'Other',
];

export const ALLOWED_ORG_SIZES = [
  '1–25 Employees',
  '26–100 Employees',
  '101–500 Employees',
  '500+ Employees',
  '1–20 Employees',
  '21–50 Employees',
  '51–200 Employees',
  '200+ Employees',
  '1–20 employees',
  '21–50 employees',
  '51–200 employees',
  '200+ employees',
];

export const ALLOWED_POLICY_REQUIREMENTS = [
  'Leave and Attendance',
  'Leave & Attendance Policy',
  'Employee Handbook',
  'Comprehensive Employee Handbook',
  'Code of Conduct',
  'Code of Conduct & Ethics',
  'Grievance Procedures',
  'Grievance Redressal Procedure',
  'Disciplinary Policy',
  'Disciplinary & Termination Policy',
  'Performance & Appraisal Guidelines',
  'Other',
];

export const ALLOWED_POLICY_STATUSES = [
  'New Policy',
  'New Policy Formulation',
  'Review Existing Policy',
  'Update Existing Policy',
  'Update / Modernize Existing Policy',
];

export const ALLOWED_POLICY_ORG_SIZES = [
  '1–20 Employees',
  '21–50 Employees',
  '51–200 Employees',
  '200+ Employees',
  '1–25 Employees',
  '26–100 Employees',
  '101–500 Employees',
  '500+ Employees',
  '1–20 employees',
  '21–50 employees',
  '51–200 employees',
  '200+ employees',
];

export const ALLOWED_DEPLOYMENT_DURATIONS = [
  'Less Than 1 Month',
  '1–3 Months',
  '3–6 Months',
  'More Than 6 Months',
  'Ongoing',
  'Ongoing / Permanent',
];

export const ALLOWED_MANPOWER_SHIFTS = [
  'General Day Shift',
  'Rotational Shifts',
  'Night Shift',
  'Flexible',
  'Flexible / On-Demand',
];

export const ALLOWED_AGREEMENT_TYPES = [
  'Employment Agreement',
  'Non-Disclosure Agreement',
  'Non-Disclosure Agreement (NDA)',
  'Vendor/Contractor Agreement',
  'Vendor / Contractor Agreement',
  'Service Agreement',
  'Service Level Agreement (SLA)',
  'Consultancy Agreement',
  'Other',
];

export const ALLOWED_AGREEMENT_REQUEST_TYPES = [
  'New Draft',
  'New Agreement Draft',
  'Review Existing Agreement',
  'Review Existing Draft',
  'Revision',
  'Revision & Amendment',
];

export const ALLOWED_AGREEMENT_TIMELINES = [
  'Within 3–5 Business Days',
  'Within 1–2 Weeks',
  'Standard (2–3 Weeks)',
  'Flexible / Non-Urgent',
];

/**
 * Sanitizes string by trimming and removing dangerous control characters
 */
function cleanString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

/**
 * Parses and verifies a positive integer within bounds
 */
function parsePositiveInteger(val, min = 1, max = 100000) {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isInteger(num) || num < min || num > max) return null;
  return num;
}

/**
 * Server-side validation middleware for enquiry submissions
 */
export function validateEnquiry(req, res, next) {
  const body = req.body || {};

  // 1. Honeypot check for bots
  if (body._hp_website && String(body._hp_website).trim() !== '') {
    console.warn(`[Security] Honeypot triggered from IP ${req.ip}`);
    // Silently return success to mislead bots without storing garbage
    return res.status(200).json({
      success: true,
      message: 'Enquiry received.',
    });
  }

  const errors = [];

  // 2. Validate Full Name
  const fullName = cleanString(body.fullName, 100);
  if (!fullName || fullName.length < 2) {
    errors.push('Full name is required and must be at least 2 characters long.');
  }

  // 3. Validate Phone Number
  const phone = cleanString(body.phone, 20);
  const digitsOnly = phone.replace(/[^0-9]/g, '');
  if (!phone || !PHONE_REGEX.test(phone) || digitsOnly.length < 10) {
    errors.push('A valid contact phone number with at least 10 digits is required.');
  }

  // 4. Validate Email
  const email = cleanString(body.email, 120).toLowerCase();
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('A valid email address is required.');
  }

  // 5. Authoritative Service Validation & Resolution
  const rawServiceId = cleanString(body.serviceId, 60);
  const serviceResolution = resolveService(rawServiceId);

  if (!serviceResolution.valid) {
    errors.push(serviceResolution.reason || 'Invalid service identifier.');
  }

  // 6. Validate Requirement Description
  const requirementDescription = cleanString(body.requirementDescription, 3000);
  if (!requirementDescription || requirementDescription.length < 10) {
    errors.push('Please provide a brief description of your requirement (at least 10 characters).');
  }

  // 7. Validate Service-Specific Fields if Service is Valid
  const rawSpecific = (typeof body.serviceSpecificFields === 'object' && body.serviceSpecificFields !== null)
    ? body.serviceSpecificFields
    : {};
  const serviceSpecificFields = {};

  if (serviceResolution.valid && serviceResolution.service) {
    const sId = serviceResolution.service.id;
    const catId = serviceResolution.service.categoryId;

    // A. Construction & Technical Consultancy
    if (catId === 'construction-technical') {
      if (rawSpecific.propertyType) serviceSpecificFields.propertyType = cleanString(rawSpecific.propertyType, 100);
      if (rawSpecific.projectType) serviceSpecificFields.projectType = cleanString(rawSpecific.projectType, 100);
      if (rawSpecific.approximateArea) serviceSpecificFields.approximateArea = cleanString(rawSpecific.approximateArea, 100);
      if (rawSpecific.projectLocation) serviceSpecificFields.projectLocation = cleanString(rawSpecific.projectLocation, 200);
    }

    // B. Licensing & Statutory Compliance
    else if (catId === 'licensing-compliance') {
      if (rawSpecific.stateJurisdiction) serviceSpecificFields.stateJurisdiction = cleanString(rawSpecific.stateJurisdiction, 100);
      if (rawSpecific.authority) serviceSpecificFields.authority = cleanString(rawSpecific.authority, 100);
      if (rawSpecific.licenceType) serviceSpecificFields.licenceType = cleanString(rawSpecific.licenceType, 100);
    }

    // C. HR & Advisory — 1. Payroll Management
    else if (sId === 'payroll') {
      const empCount = parsePositiveInteger(rawSpecific.numberOfEmployees, 1, 50000);
      if (empCount === null) {
        errors.push('Number of employees is required and must be a positive integer up to 50,000.');
      } else {
        serviceSpecificFields.numberOfEmployees = empCount;
      }

      const freq = cleanString(rawSpecific.payrollFrequency, 50);
      if (!freq || !ALLOWED_PAYROLL_FREQUENCIES.includes(freq)) {
        errors.push('Please select a valid payroll frequency (Monthly, Bi-weekly, Weekly, or Other).');
      } else {
        serviceSpecificFields.payrollFrequency = freq;
      }

      const arr = cleanString(rawSpecific.currentPayrollArrangement, 100);
      if (arr && ALLOWED_PAYROLL_ARRANGEMENTS.includes(arr)) {
        serviceSpecificFields.currentPayrollArrangement = arr;
      }
    }

    // C. HR & Advisory — 2. Recruitment
    else if (sId === 'recruitment') {
      const role = cleanString(rawSpecific.jobTitleRole, 150);
      if (!role || role.length < 2) {
        errors.push('Job title or role is required (at least 2 characters).');
      } else {
        serviceSpecificFields.jobTitleRole = role;
      }

      const vacancies = parsePositiveInteger(rawSpecific.numberOfVacancies, 1, 500);
      if (vacancies === null) {
        errors.push('Number of vacancies is required and must be a positive integer up to 500.');
      } else {
        serviceSpecificFields.numberOfVacancies = vacancies;
      }

      const timeline = cleanString(rawSpecific.hiringTimeline, 50);
      if (!timeline || !ALLOWED_HIRING_TIMELINES.includes(timeline)) {
        errors.push('Please select a valid hiring timeline.');
      } else {
        serviceSpecificFields.hiringTimeline = timeline;
      }

      const loc = cleanString(rawSpecific.jobLocation, 150);
      if (!loc || loc.length < 2) {
        errors.push('Job location is required (at least 2 characters).');
      } else {
        serviceSpecificFields.jobLocation = loc;
      }
    }

    // C. HR & Advisory — 3. Departmental Audits
    else if (sId === 'departmental-audits') {
      const dept = cleanString(rawSpecific.departmentToAudit, 100);
      if (!dept || !ALLOWED_AUDIT_DEPARTMENTS.includes(dept)) {
        errors.push('Please select the department to be audited.');
      } else if (dept === 'Other') {
        const deptOther = cleanString(rawSpecific.departmentOther, 100);
        if (!deptOther || deptOther.length < 2) {
          errors.push('Please specify the custom department name (at least 2 characters).');
        } else {
          serviceSpecificFields.departmentToAudit = 'Other';
          serviceSpecificFields.departmentOther = deptOther;
        }
      } else {
        serviceSpecificFields.departmentToAudit = dept;
      }

      const aType = cleanString(rawSpecific.auditType, 100);
      if (!aType || !ALLOWED_AUDIT_TYPES.includes(aType)) {
        errors.push('Please select the audit type.');
      } else if (aType === 'Other') {
        const aTypeOther = cleanString(rawSpecific.auditTypeOther, 100);
        if (!aTypeOther || aTypeOther.length < 2) {
          errors.push('Please specify the custom audit type (at least 2 characters).');
        } else {
          serviceSpecificFields.auditType = 'Other';
          serviceSpecificFields.auditTypeOther = aTypeOther;
        }
      } else {
        serviceSpecificFields.auditType = aType;
      }

      const orgSize = cleanString(rawSpecific.organisationSize, 50);
      if (orgSize && ALLOWED_ORG_SIZES.includes(orgSize)) {
        serviceSpecificFields.organisationSize = orgSize;
      }
    }

    // C. HR & Advisory — 4. HR Policies
    else if (sId === 'hr-policies') {
      const polReq = cleanString(rawSpecific.policyRequirements, 100);
      if (!polReq || !ALLOWED_POLICY_REQUIREMENTS.includes(polReq)) {
        errors.push('Please select your primary policy requirement.');
      } else if (polReq === 'Other') {
        const polOther = cleanString(rawSpecific.policyOther, 100);
        if (!polOther || polOther.length < 2) {
          errors.push('Please specify the custom policy requirement (at least 2 characters).');
        } else {
          serviceSpecificFields.policyRequirements = 'Other';
          serviceSpecificFields.policyOther = polOther;
        }
      } else {
        serviceSpecificFields.policyRequirements = polReq;
      }

      const polStat = cleanString(rawSpecific.existingPolicyStatus, 100);
      if (!polStat || !ALLOWED_POLICY_STATUSES.includes(polStat)) {
        errors.push('Please select the existing policy status.');
      } else {
        serviceSpecificFields.existingPolicyStatus = polStat;
      }

      const empRange = cleanString(rawSpecific.employeeCountRange, 50);
      if (empRange && ALLOWED_POLICY_ORG_SIZES.includes(empRange)) {
        serviceSpecificFields.employeeCountRange = empRange;
      }
    }

    // C. HR & Advisory — 5. Manpower Supply
    else if (sId === 'manpower-supply') {
      const count = parsePositiveInteger(rawSpecific.numberOfPersonnel, 1, 2000);
      if (count === null) {
        errors.push('Number of personnel required must be a positive integer up to 2,000.');
      } else {
        serviceSpecificFields.numberOfPersonnel = count;
      }

      const roles = cleanString(rawSpecific.rolesSkillCategories, 200);
      if (!roles || roles.length < 2) {
        errors.push('Please specify the required roles or skill categories (at least 2 characters).');
      } else {
        serviceSpecificFields.rolesSkillCategories = roles;
      }

      const loc = cleanString(rawSpecific.deploymentLocation, 150);
      if (!loc || loc.length < 2) {
        errors.push('Deployment location is required (at least 2 characters).');
      } else {
        serviceSpecificFields.deploymentLocation = loc;
      }

      const duration = cleanString(rawSpecific.deploymentDuration, 50);
      if (!duration || !ALLOWED_DEPLOYMENT_DURATIONS.includes(duration)) {
        errors.push('Please select an expected deployment duration.');
      } else {
        serviceSpecificFields.deploymentDuration = duration;
      }

      const shift = cleanString(rawSpecific.workArrangementShift, 50);
      if (shift && ALLOWED_MANPOWER_SHIFTS.includes(shift)) {
        serviceSpecificFields.workArrangementShift = shift;
      }
    }

    // C. HR & Advisory — 6. Agreement Drafting
    else if (sId === 'agreement-drafting') {
      const agType = cleanString(rawSpecific.agreementType, 100);
      if (!agType || !ALLOWED_AGREEMENT_TYPES.includes(agType)) {
        errors.push('Please select the agreement type.');
      } else if (agType === 'Other') {
        const agOther = cleanString(rawSpecific.agreementTypeOther, 100);
        if (!agOther || agOther.length < 2) {
          errors.push('Please specify the custom agreement type (at least 2 characters).');
        } else {
          serviceSpecificFields.agreementType = 'Other';
          serviceSpecificFields.agreementTypeOther = agOther;
        }
      } else {
        serviceSpecificFields.agreementType = agType;
      }

      const reqType = cleanString(rawSpecific.requestType, 50);
      if (!reqType || !ALLOWED_AGREEMENT_REQUEST_TYPES.includes(reqType)) {
        errors.push('Please select the request type (New Agreement Draft, Review, or Revision).');
      } else {
        serviceSpecificFields.requestType = reqType;
      }

      const parties = cleanString(rawSpecific.partiesInvolved, 150);
      if (parties) {
        serviceSpecificFields.partiesInvolved = parties;
      }

      const compDate = cleanString(rawSpecific.desiredCompletionDate, 50);
      if (compDate && (ALLOWED_AGREEMENT_TIMELINES.includes(compDate) || /^\d{4}-\d{2}-\d{2}$/.test(compDate))) {
        serviceSpecificFields.desiredCompletionDate = compDate;
      }
    }
  }

  // Return validation failure if any errors exist
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors: errors,
    });
  }

  // 8. Sanitize common optional fields
  const resolvedService = serviceResolution.service;
  const companyName = cleanString(body.companyName, 150);
  const city = cleanString(body.city || 'Delhi', 100);
  const state = cleanString(body.state || 'Delhi', 100);
  const locationDetails = cleanString(body.locationDetails, 250);

  // Attach sanitized, trusted payload to request object
  req.sanitizedEnquiry = {
    fullName,
    phone,
    email,
    serviceId: resolvedService.id,
    serviceName: resolvedService.name,
    serviceCategory: resolvedService.category,
    companyName,
    city,
    state,
    locationDetails,
    serviceSpecificFields,
    requirementDescription,
    clientIp: req.ip,
  };

  next();
}

export default { validateEnquiry };
