/**
 * Authoritative Server-Side Services Directory
 * Trusted mapping of service IDs, official titles, categories, and activation statuses.
 */

export const TRUSTED_SERVICES = {
  // Category A: Construction & Technical Consultancy
  'construction': {
    id: 'construction',
    name: 'Construction Advisory',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'renovation': {
    id: 'renovation',
    name: 'Renovation Advisory',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'interior-work': {
    id: 'interior-work',
    name: 'Interior Work Fit-Outs',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'exterior-work': {
    id: 'exterior-work',
    name: 'Exterior Work & Façade',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'architecture': {
    id: 'architecture',
    name: 'Architecture & Spatial Planning',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'structural-engineering': {
    id: 'structural-engineering',
    name: 'Structural Engineering Assessment',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },
  'structural-stability-certificates': {
    id: 'structural-stability-certificates',
    name: 'Structural Stability Certificates Liaison',
    category: 'Construction & Technical Consultancy',
    categoryId: 'construction-technical',
    isActive: true,
  },

  // Category B: Licensing & Statutory Compliance
  'municipal-licences': {
    id: 'municipal-licences',
    name: 'Municipal Licences (General)',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'mcd': {
    id: 'mcd',
    name: 'Municipal Corporation of Delhi (MCD) Licence',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'mcg': {
    id: 'mcg',
    name: 'Municipal Corporation of Gurugram (MCG) Licence',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'mcf': {
    id: 'mcf',
    name: 'Municipal Corporation of Faridabad (MCF) Licence',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'pollution-control': {
    id: 'pollution-control',
    name: 'Pollution-Control Permissions (General)',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'dpcc': {
    id: 'dpcc',
    name: 'Delhi Pollution Control Committee (DPCC) Consent',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'hspcb': {
    id: 'hspcb',
    name: 'Haryana State Pollution Control Board (HSPCB) Consent',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'factory-licence': {
    id: 'factory-licence',
    name: 'Factory Licence (Factories Act)',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'labour-licence': {
    id: 'labour-licence',
    name: 'Labour / Contract Labour Licence',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'shops-establishments': {
    id: 'shops-establishments',
    name: 'Shops and Establishments Registration',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'trade-licence': {
    id: 'trade-licence',
    name: 'Municipal Trade Licence',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'annual-return-filing': {
    id: 'annual-return-filing',
    name: 'Annual Return Filing',
    category: 'Licensing & Statutory Compliance',
    categoryId: 'licensing-compliance',
    isActive: true,
  },
  'general': {
    id: 'general',
    name: 'General Business & Licensing Consultation',
    category: 'General Advisory',
    categoryId: 'general',
    isActive: true,
  },

  // Category C: HR & Advisory
  'payroll': {
    id: 'payroll',
    name: 'Payroll Management',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'payroll-management': {
    id: 'payroll',
    name: 'Payroll Management',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'recruitment': {
    id: 'recruitment',
    name: 'Recruitment',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'departmental-audits': {
    id: 'departmental-audits',
    name: 'Departmental Audits',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'hr-policies': {
    id: 'hr-policies',
    name: 'HR Policies',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'posh-support': {
    id: 'posh-support',
    name: 'POSH Policy & Complaint Support',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
    requiresDedicatedRoute: true,
  },
  'manpower-supply': {
    id: 'manpower-supply',
    name: 'Manpower Supply',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
  'agreement-drafting': {
    id: 'agreement-drafting',
    name: 'Agreement Drafting',
    category: 'HR & Advisory',
    categoryId: 'hr-advisory',
    isActive: true,
  },
};

/**
 * Validates and resolves a service ID
 * Returns { valid: true, service } or { valid: false, reason }
 */
export function resolveService(serviceId) {
  if (!serviceId) {
    // Default to general if empty string
    return { valid: true, service: TRUSTED_SERVICES['general'] };
  }

  const normalized = String(serviceId).toLowerCase().trim();
  const found = TRUSTED_SERVICES[normalized];

  if (!found) {
    return { valid: false, reason: 'Unknown or unsupported service identifier.' };
  }

  if (!found.isActive) {
    return {
      valid: false,
      isComingSoon: true,
      reason: 'This service is currently under preparation (Coming Soon) and is not open for online enquiries.'
    };
  }

  // POSH Policy & Complaint Support Safeguard:
  // Must not be submitted through the standard public enquiry form or generic enquiry API.
  if (found.requiresDedicatedRoute) {
    return {
      valid: false,
      isDedicatedRouteRequired: true,
      reason: 'POSH Policy & Complaint Support requires confidential dedicated routing and cannot be submitted via the generic enquiry form.'
    };
  }

  return { valid: true, service: found };
}
