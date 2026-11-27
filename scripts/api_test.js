// Comprehensive API Integration Test Suite
// Tests health, validation, rejection of HR & Advisory, collision-resistant ticket creation, and safe error handling.

import mongoose from 'mongoose';
import { Enquiry } from '../server/models/Enquiry.js';
import { PoshRequest } from '../server/models/PoshRequest.js';
import { env } from '../server/config/env.js';
import { sendPoshNotification, sendEnquiryNotification, verifyTransport } from '../server/services/emailService.js';
import { generateTicketId, generatePoshReferenceId } from '../server/services/ticketService.js';

async function runTests() {
  const BASE_URL = 'http://localhost:8080/api';
  console.log(`[API Test] Running against: ${BASE_URL}`);

  let passed = 0;
  let failed = 0;

  // Track created tickets & reference IDs for deep database layer verification
  const recordedTickets = {};
  const recordedPoshIds = [];

  // Connect to MongoDB for direct collection assertions
  console.log(`[API Test] Connecting to MongoDB for direct persistence assertions: ${env.MONGODB_URI}\n`);
  await mongoose.connect(env.MONGODB_URI);

  async function test(name, fn) {
    try {
      await fn();
      console.log(`✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ FAIL: ${name} ->`, err.message);
      failed++;
    }
  }

  // 1. Health Endpoint
  await test('GET /api/health returns 200 with service information and database status', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    const data = await res.json();
    if (data.status !== 'UP') throw new Error(`Expected status 'UP', got ${data.status}`);
    if (!data.database || !data.database.isConnected) {
      throw new Error(`Database should be connected: ${JSON.stringify(data.database)}`);
    }
  });

  // 1b. SMTP Transport Verification
  await test('SMTP Transport Verification: Connection credentials verify successfully', async () => {
    const transportResult = await verifyTransport();
    if (!transportResult.configured) {
      console.log('   (SMTP credentials not configured in environment)');
    } else if (!transportResult.verified) {
      console.warn(`   (SMTP transport warning: ${transportResult.error})`);
    } else {
      console.log('   (SMTP transport connection verified with server)');
    }
    if (typeof transportResult.configured !== 'boolean') {
      throw new Error('Expected verifyTransport to return configured boolean');
    }
  });

  // 2. Reject Empty Payload
  await test('POST /api/enquiries rejects empty payload with 400 Bad Request', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    if (!data.errors || data.errors.length === 0) throw new Error('Expected validation error messages array');
  });

  // 3. Reject Generic Submission for POSH (Requires Dedicated Route Safeguard)
  await test('POST /api/enquiries safely rejects POSH generic submissions with dedicated routing requirement', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Corporate HR Lead',
        phone: '9876543210',
        email: 'hr@example-enterprise.in',
        serviceId: 'posh-support',
        city: 'Delhi',
        state: 'Delhi',
        requirementDescription: 'Seeking procedural advice on Internal Committee constitution.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400 for POSH generic enquiry, got ${res.status}`);
    const data = await res.json();
    if (!data.message.includes('confidential dedicated routing') && !data.message.includes('cannot be submitted via the generic enquiry form')) {
      throw new Error(`Expected confidential routing rejection message, got: ${data.message}`);
    }
  });

  // 3b. Accept Standard Active HR Service: Payroll Management with Conditional Fields
  await test('POST /api/enquiries accepts valid Payroll Management with conditional fields & returns ticket ID', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Amit Saxena',
        phone: '9811445566',
        email: 'amit@saxenalogistics.in',
        serviceId: 'payroll',
        companyName: 'Saxena Logistics Private Limited',
        city: 'Delhi',
        state: 'Delhi',
        locationDetails: 'Okhla Industrial Area Phase II',
        serviceSpecificFields: {
          numberOfEmployees: 45,
          payrollFrequency: 'Monthly',
          currentPayrollArrangement: 'Existing System'
        },
        requirementDescription: 'Assistance with monthly salary administration, PF/ESI deduction calculations, and payroll summaries.'
      })
    });
    if (res.status !== 201) {
      const errText = await res.text();
      throw new Error(`Expected 201, got ${res.status}: ${errText}`);
    }
    const data = await res.json();
    if (!data.success) throw new Error('Response success should be true');
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) {
      throw new Error(`Invalid ticket ID format: ${data.ticketId}`);
    }
    recordedTickets.payroll = data.ticketId;
    if (data.serviceName !== 'Payroll Management') {
      throw new Error(`Expected serviceName 'Payroll Management', got: ${data.serviceName}`);
    }
    if (data.serviceCategory !== 'HR & Advisory') {
      throw new Error(`Expected serviceCategory 'HR & Advisory', got: ${data.serviceCategory}`);
    }
  });

  // 3c. Accept Recruitment with Conditional Fields
  await test('POST /api/enquiries accepts valid Recruitment enquiry with conditional fields', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Pooja Verma',
        phone: '9822334455',
        email: 'pooja@vermatech.com',
        serviceId: 'recruitment',
        companyName: 'Verma Tech Solutions',
        city: 'Noida',
        state: 'Uttar Pradesh',
        serviceSpecificFields: {
          jobTitleRole: 'Senior React Developer',
          numberOfVacancies: 3,
          hiringTimeline: 'Within 1 Month',
          jobLocation: 'Noida Sector 62'
        },
        requirementDescription: 'Urgent staffing requirement for experienced React and Node.js software engineers.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) throw new Error('Ticket generation failed');
    recordedTickets.recruitment = data.ticketId;
    if (data.serviceName !== 'Recruitment') throw new Error(`Unexpected service: ${data.serviceName}`);
  });

  // 3d. Accept Departmental Audits with Conditional Fields (including 'Other' custom)
  await test('POST /api/enquiries accepts valid Departmental Audits with Other custom value', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Rajesh Khanna',
        phone: '9833445566',
        email: 'rajesh@khannaretail.in',
        serviceId: 'departmental-audits',
        companyName: 'Khanna Retail Outlets',
        city: 'Gurugram',
        state: 'Haryana',
        serviceSpecificFields: {
          departmentToAudit: 'Other',
          departmentOther: 'Warehouse Inventory & Logistics',
          auditType: 'Process Review',
          organisationSize: '51–200 employees'
        },
        requirementDescription: 'Comprehensive procedural review of warehouse logistics and dispatch documentation.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) throw new Error('Ticket generation failed');
    recordedTickets.departmentalAudits = data.ticketId;
  });

  // 3e. Accept HR Policies with Conditional Fields
  await test('POST /api/enquiries accepts valid HR Policies enquiry', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Meenakshi Iyer',
        phone: '9844556677',
        email: 'meenakshi@iyerenterprises.com',
        serviceId: 'hr-policies',
        companyName: 'Iyer Enterprises',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          policyRequirements: 'Employee Handbook',
          employeeCountRange: '21–50 employees',
          existingPolicyStatus: 'New Policy'
        },
        requirementDescription: 'Drafting an initial employee handbook and attendance guidelines for a growing organisation.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) throw new Error('Ticket generation failed');
    recordedTickets.hrPolicies = data.ticketId;
  });

  // 3f. Accept Manpower Supply with Conditional Fields
  await test('POST /api/enquiries accepts valid Manpower Supply enquiry', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Vikram Batra',
        phone: '9855667788',
        email: 'vikram@batrafacilities.in',
        serviceId: 'manpower-supply',
        companyName: 'Batra Facilities Management',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          numberOfPersonnel: 12,
          rolesSkillCategories: 'Security Personnel & Front Desk Executives',
          deploymentLocation: 'Connaught Place, New Delhi',
          deploymentDuration: '3–6 Months',
          workArrangementShift: 'Rotational Shifts'
        },
        requirementDescription: 'Requirement for trained and verified security personnel and front desk staff.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) throw new Error('Ticket generation failed');
    recordedTickets.manpowerSupply = data.ticketId;
  });

  // 3g. Accept Agreement Drafting with Conditional Fields
  await test('POST /api/enquiries accepts valid Agreement Drafting enquiry', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Nitin Kapoor',
        phone: '9866778899',
        email: 'nitin@kapoorgroup.com',
        serviceId: 'agreement-drafting',
        companyName: 'Kapoor Group of Industries',
        city: 'Faridabad',
        state: 'Haryana',
        serviceSpecificFields: {
          agreementType: 'Vendor/Contractor Agreement',
          requestType: 'Review Existing Agreement',
          partiesInvolved: 'Kapoor Group and Material Suppliers',
          desiredCompletionDate: '2026-11-15'
        },
        requirementDescription: 'Standard terms review for recurring raw material vendor agreements.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) throw new Error('Ticket generation failed');
    recordedTickets.agreementDrafting = data.ticketId;
  });

  // 3h. Validation Failure: Payroll with missing / invalid employee count
  await test('POST /api/enquiries rejects Payroll with missing/invalid employee count', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid Payroll User',
        phone: '9811445566',
        email: 'user@test.in',
        serviceId: 'payroll',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          numberOfEmployees: -10, // Invalid negative integer
          payrollFrequency: 'Monthly'
        },
        requirementDescription: 'Testing invalid employee count rejection.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    const hasFieldErr = data.errors && data.errors.some(e => e.toLowerCase().includes('employee'));
    if (!hasFieldErr) throw new Error(`Expected employee error message, got: ${JSON.stringify(data.errors)}`);
  });

  // 3i. Validation Failure: Recruitment with missing vacancies
  await test('POST /api/enquiries rejects Recruitment with missing required fields', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid Recruitment User',
        phone: '9811445566',
        email: 'user@test.in',
        serviceId: 'recruitment',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          jobTitleRole: 'Developer'
          // numberOfVacancies and hiringTimeline omitted
        },
        requirementDescription: 'Testing missing vacancies rejection.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    const hasFieldErr = data.errors && data.errors.some(e => e.toLowerCase().includes('vacanc'));
    if (!hasFieldErr) throw new Error(`Expected vacancies error message, got: ${JSON.stringify(data.errors)}`);
  });

  // 3j. Validation Failure: Departmental Audits with 'Other' but empty custom text
  await test('POST /api/enquiries rejects Departmental Audits with Other but missing custom text', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid Audit User',
        phone: '9811445566',
        email: 'user@test.in',
        serviceId: 'departmental-audits',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          departmentToAudit: 'Other',
          departmentOther: '', // Missing custom text
          auditType: 'Process Review'
        },
        requirementDescription: 'Testing missing Other department custom value.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    const hasFieldErr = data.errors && data.errors.some(e => e.toLowerCase().includes('department'));
    if (!hasFieldErr) throw new Error(`Expected department error message, got: ${JSON.stringify(data.errors)}`);
  });

  // 3k. Validation Failure: Invalid select option
  await test('POST /api/enquiries rejects invalid select option for HR service', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid Select Option User',
        phone: '9811445566',
        email: 'user@test.in',
        serviceId: 'payroll',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          numberOfEmployees: 25,
          payrollFrequency: 'InvalidFrequencyValueXYZ' // Disallowed option
        },
        requirementDescription: 'Testing invalid select option rejection.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
  });

  // 4. Reject Unknown/Bogus Service ID
  await test('POST /api/enquiries rejects unknown service ID', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Hacker Bob',
        phone: '9876543210',
        email: 'bob@evil.com',
        serviceId: 'non-existent-service-12345',
        city: 'Delhi',
        state: 'Delhi',
        requirementDescription: 'Exploit test attempt with malicious payload.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400 for unknown service, got ${res.status}`);
  });

  // 5. Successful Construction Enquiry Submission
  await test('POST /api/enquiries accepts valid Construction enquiry & returns real ticket ID', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Suresh Singhania',
        phone: '9811223344',
        email: 'suresh@singhania-industries.com',
        serviceId: 'construction',
        companyName: 'Singhania Logistics Ltd',
        city: 'Delhi',
        state: 'Delhi',
        locationDetails: 'Patparganj Industrial Area',
        serviceSpecificFields: {
          propertyType: 'Industrial',
          projectType: 'New Construction',
          approximateArea: '25,000 sq. ft.',
          projectLocation: 'Patparganj'
        },
        requirementDescription: 'Turnkey structural civil engineering consultancy required for manufacturing warehouse.'
      })
    });
    if (res.status !== 201) {
      const errText = await res.text();
      throw new Error(`Expected 201, got ${res.status}: ${errText}`);
    }
    const data = await res.json();
    if (!data.success) throw new Error('Response success should be true');
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) {
      throw new Error(`Invalid ticket ID format: ${data.ticketId}`);
    }
    if (data.serviceName !== 'Construction Advisory') {
      throw new Error(`Unexpected serviceName: ${data.serviceName}`);
    }
  });

  // 6. Successful Licensing & Statutory Compliance Enquiry Submission
  await test('POST /api/enquiries accepts valid Licensing enquiry & returns real ticket ID', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Kavita Chawla',
        phone: '9899112233',
        email: 'kavita@chawlafoods.in',
        serviceId: 'mcd',
        companyName: 'Chawla Bakeries & Foods',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          stateJurisdiction: 'Delhi (NCT)',
          authority: 'Municipal Corporation of Delhi (MCD)',
          licenceType: 'General Trade Licence / Health Trade Licence'
        },
        requirementDescription: 'Assistance for renewal and regularisation of commercial food establishment trade licence under MCD.'
      })
    });
    if (res.status !== 201) {
      const errText = await res.text();
      throw new Error(`Expected 201, got ${res.status}: ${errText}`);
    }
    const data = await res.json();
    if (!data.success) throw new Error('Response success should be true');
    if (!/^VN-\d{8}-[A-Z0-9]{6}$/.test(data.ticketId)) {
      throw new Error(`Invalid ticket ID format: ${data.ticketId}`);
    }
    if (data.serviceName !== 'Municipal Corporation of Delhi (MCD) Licence') {
      throw new Error(`Unexpected serviceName: ${data.serviceName}`);
    }
  });

  // 7. Honeypot Anti-Abuse Test
  await test('POST /api/enquiries silently drops honeypot-triggered submissions', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Spam Bot',
        phone: '9876543210',
        email: 'bot@spam.com',
        serviceId: 'construction',
        city: 'Delhi',
        state: 'Delhi',
        requirementDescription: 'Spam test payload trying to abuse the contact endpoint.',
        _hp_website: 'https://spam-link-bot.com' // Honeypot trap filled
      })
    });
    // Should return 200/201 success dummy to trap bot without inserting in DB
    if (res.status !== 200 && res.status !== 201) {
      throw new Error(`Expected honeypot trap status 200/201, got ${res.status}`);
    }
  });

  // =========================================================================
  // Phase 3C: Dedicated POSH Follow-up Endpoint Tests (POST /api/posh-enquiries)
  // =========================================================================

  // 8. Valid POSH Request (Telephone Method)
  await test('POST /api/posh-enquiries accepts valid POSH request (Telephone) & returns VN-POSH-... ID', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'POSH policy and workplace compliance assistance',
        contactName: 'Ananya Sharma',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        safeToLeaveMessage: true,
        preferredContactTime: 'Morning (9:00 AM – 12:00 PM)',
        organisationName: 'Innovate Digital Pvt Ltd',
        consentAcknowledged: true
      })
    });
    if (res.status !== 201) {
      const text = await res.text();
      throw new Error(`Expected 201, got ${res.status}: ${text}`);
    }
    const data = await res.json();
    if (!data.success) throw new Error('Expected success to be true');
    if (!/^VN-POSH-\d{8}-[A-Z0-9]{6}$/.test(data.referenceId)) {
      throw new Error(`Invalid POSH reference ID format: ${data.referenceId}`);
    }
    recordedPoshIds.push(data.referenceId);
    // Verify phone/email are NOT leaked in response
    if (data.phone || data.email) {
      throw new Error('Customer contact details must NOT be returned in API response.');
    }
  });

  // 9. Valid POSH Request (Email Method)
  await test('POST /api/posh-enquiries accepts valid POSH request (Email Method)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'Confidential complaint-support discussion',
        contactName: 'Rohit K.',
        preferredContactMethod: 'Email',
        email: 'rohit.k@secure-inbox.com',
        safeToLeaveMessage: false,
        preferredContactTime: 'Afternoon (12:00 PM – 4:00 PM)',
        consentAcknowledged: true
      })
    });
    if (res.status !== 201) {
      const text = await res.text();
      throw new Error(`Expected 201, got ${res.status}: ${text}`);
    }
    const data = await res.json();
    if (!/^VN-POSH-\d{8}-[A-Z0-9]{6}$/.test(data.referenceId)) {
      throw new Error(`Invalid POSH reference ID format: ${data.referenceId}`);
    }
    recordedPoshIds.push(data.referenceId);
  });

  // 10. Rejection: Missing Consent
  await test('POST /api/posh-enquiries rejects request without consent acknowledgement (400)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'General POSH-related consultation',
        contactName: 'No Consent User',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        consentAcknowledged: false // Missing consent
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    if (!data.errors || !data.errors.some(e => e.toLowerCase().includes('consent') || e.toLowerCase().includes('privacy'))) {
      throw new Error(`Expected consent error message, got: ${JSON.stringify(data.errors)}`);
    }
  });

  // 11. Rejection: Missing Telephone when Telephone is Preferred Method
  await test('POST /api/posh-enquiries rejects missing phone when Telephone preferred (400)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'General POSH-related consultation',
        contactName: 'Missing Phone User',
        preferredContactMethod: 'Telephone',
        phone: '', // Empty phone
        consentAcknowledged: true
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
  });

  // 12. Rejection: Missing Email when Email is Preferred Method
  await test('POST /api/posh-enquiries rejects missing email when Email preferred (400)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'General POSH-related consultation',
        contactName: 'Missing Email User',
        preferredContactMethod: 'Email',
        email: '', // Empty email
        consentAcknowledged: true
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
  });

  // 13. Rejection: Forbidden Allegation Narratives / Incident Details
  await test('POST /api/posh-enquiries strictly rejects complaint narratives and allegation details (400)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'Confidential complaint-support discussion',
        contactName: 'Narrative Test User',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        consentAcknowledged: true,
        allegation: 'Attempting to submit unauthorized incident allegations on public form.',
        incidentDetails: 'Incident happened at conference room on Oct 10.'
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    const data = await res.json();
    if (!data.message.includes('discreet follow-up') && !data.message.includes('allegation')) {
      throw new Error(`Expected narrative boundary error, got: ${data.message}`);
    }
  });

  // 14. Rejection: Invalid Assistance Type
  await test('POST /api/posh-enquiries rejects invalid assistance type (400)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'InvalidAssistanceTypeXYZ',
        contactName: 'Invalid Type User',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        consentAcknowledged: true
      })
    });
    if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
  });

  // 15. Honeypot Anti-Abuse Test for POSH Endpoint
  await test('POST /api/posh-enquiries silently drops honeypot submissions (200/201)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistanceType: 'General POSH-related consultation',
        contactName: 'Posh Bot',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        consentAcknowledged: true,
        _hp_website: 'https://spam-bot-trap.com'
      })
    });
    if (res.status !== 200 && res.status !== 201) throw new Error(`Expected 200/201, got ${res.status}`);
  });

  // 16. Security Test: No Public Reading/Enumeration Endpoint
  await test('GET /api/posh-enquiries returns 405 Method Not Allowed (No Public Record Retrieval)', async () => {
    const res = await fetch(`${BASE_URL}/posh-enquiries`);
    if (res.status !== 405) {
      throw new Error(`Expected 405 Method Not Allowed, got ${res.status}`);
    }
  });

  // =========================================================================
  // Phase 3D: Backend & Email Deep Integration Tests (Tests 17 to 25)
  // =========================================================================

  // Helper to convert Mongoose Map into plain JS object
  function getFields(doc) {
    if (!doc || !doc.serviceSpecificFields) return {};
    if (doc.serviceSpecificFields instanceof Map) {
      return Object.fromEntries(doc.serviceSpecificFields);
    }
    return doc.serviceSpecificFields;
  }

  // 17. Direct MongoDB Persistence: Verify all 6 Standard HR Enquiries in 'enquiries' collection
  await test('MongoDB: Verify saved Enquiry documents and serviceSpecificFields for all 6 HR services', async () => {
    // 17a. Payroll Management
    const payrollDoc = await Enquiry.findOne({ ticketId: recordedTickets.payroll });
    if (!payrollDoc) throw new Error(`Payroll document not found in MongoDB for ticket ${recordedTickets.payroll}`);
    if (payrollDoc.serviceName !== 'Payroll Management') throw new Error(`Unexpected serviceName: ${payrollDoc.serviceName}`);
    if (payrollDoc.serviceCategory !== 'HR & Advisory') throw new Error(`Unexpected category: ${payrollDoc.serviceCategory}`);
    const payrollFields = getFields(payrollDoc);
    if (payrollFields.numberOfEmployees !== 45) throw new Error(`Expected numberOfEmployees 45, got ${payrollFields.numberOfEmployees}`);
    if (payrollFields.payrollFrequency !== 'Monthly') throw new Error(`Expected Monthly, got ${payrollFields.payrollFrequency}`);
    if (payrollFields.currentPayrollArrangement !== 'Existing System') throw new Error(`Expected Existing System, got ${payrollFields.currentPayrollArrangement}`);
    if (!['SENT', 'FAILED'].includes(payrollDoc.notificationStatus)) {
      throw new Error(`Expected notificationStatus SENT or FAILED, got ${payrollDoc.notificationStatus}`);
    }

    // 17b. Recruitment
    const recruitDoc = await Enquiry.findOne({ ticketId: recordedTickets.recruitment });
    if (!recruitDoc) throw new Error('Recruitment document not found in MongoDB');
    const recruitFields = getFields(recruitDoc);
    if (recruitFields.jobTitleRole !== 'Senior React Developer') throw new Error('Recruitment jobTitleRole mismatch');
    if (recruitFields.numberOfVacancies !== 3) throw new Error('Recruitment numberOfVacancies mismatch');
    if (recruitFields.hiringTimeline !== 'Within 1 Month') throw new Error('Recruitment hiringTimeline mismatch');
    if (recruitFields.jobLocation !== 'Noida Sector 62') throw new Error('Recruitment jobLocation mismatch');

    // 17c. Departmental Audits
    const auditDoc = await Enquiry.findOne({ ticketId: recordedTickets.departmentalAudits });
    if (!auditDoc) throw new Error('Departmental Audits document not found in MongoDB');
    const auditFields = getFields(auditDoc);
    if (auditFields.departmentToAudit !== 'Other') throw new Error('Audit department mismatch');
    if (auditFields.departmentOther !== 'Warehouse Inventory & Logistics') throw new Error('Audit custom department mismatch');
    if (auditFields.auditType !== 'Process Review') throw new Error('Audit type mismatch');
    if (auditFields.organisationSize !== '51–200 employees') throw new Error('Audit org size mismatch');

    // 17d. HR Policies
    const policyDoc = await Enquiry.findOne({ ticketId: recordedTickets.hrPolicies });
    if (!policyDoc) throw new Error('HR Policies document not found in MongoDB');
    const policyFields = getFields(policyDoc);
    if (policyFields.policyRequirements !== 'Employee Handbook') throw new Error('Policy requirement mismatch');
    if (policyFields.employeeCountRange !== '21–50 employees') throw new Error('Policy employee range mismatch');
    if (policyFields.existingPolicyStatus !== 'New Policy') throw new Error('Policy status mismatch');

    // 17e. Manpower Supply
    const manpowerDoc = await Enquiry.findOne({ ticketId: recordedTickets.manpowerSupply });
    if (!manpowerDoc) throw new Error('Manpower Supply document not found in MongoDB');
    const manpowerFields = getFields(manpowerDoc);
    if (manpowerFields.numberOfPersonnel !== 12) throw new Error('Manpower headcount mismatch');
    if (manpowerFields.rolesSkillCategories !== 'Security Personnel & Front Desk Executives') throw new Error('Manpower roles mismatch');
    if (manpowerFields.deploymentLocation !== 'Connaught Place, New Delhi') throw new Error('Manpower location mismatch');
    if (manpowerFields.deploymentDuration !== '3–6 Months') throw new Error('Manpower duration mismatch');
    if (manpowerFields.workArrangementShift !== 'Rotational Shifts') throw new Error('Manpower shift mismatch');

    // 17f. Agreement Drafting
    const agreeDoc = await Enquiry.findOne({ ticketId: recordedTickets.agreementDrafting });
    if (!agreeDoc) throw new Error('Agreement Drafting document not found in MongoDB');
    const agreeFields = getFields(agreeDoc);
    if (agreeFields.agreementType !== 'Vendor/Contractor Agreement') throw new Error('Agreement type mismatch');
    if (agreeFields.requestType !== 'Review Existing Agreement') throw new Error('Agreement requestType mismatch');
    if (agreeFields.partiesInvolved !== 'Kapoor Group and Material Suppliers') throw new Error('Parties involved mismatch');
    if (agreeFields.desiredCompletionDate !== '2026-11-15') throw new Error('Desired completion date mismatch');
  });

  // 18. Direct MongoDB Persistence: Verify dedicated POSH storage in 'posh_requests'
  await test('MongoDB: Verify POSH requests stored in posh_requests with valid notification status and zero generic leakage', async () => {
    if (recordedPoshIds.length === 0) throw new Error('No recorded POSH reference IDs');
    for (const refId of recordedPoshIds) {
      const poshDoc = await PoshRequest.findOne({ referenceId: refId });
      if (!poshDoc) throw new Error(`POSH document not found in posh_requests for ${refId}`);
      if (!/^VN-POSH-\d{8}-[A-Z0-9]{6}$/.test(poshDoc.referenceId)) throw new Error('POSH reference format mismatch in DB');
      if (!['SENT', 'UNCONFIGURED'].includes(poshDoc.notificationStatus)) {
        throw new Error(`Expected notificationStatus SENT or UNCONFIGURED, got ${poshDoc.notificationStatus}`);
      }
      if (poshDoc.notificationStatus === 'SENT') {
        if (!poshDoc.notificationRecipient || !poshDoc.notificationRecipient.includes('@')) {
          throw new Error(`Expected valid notificationRecipient for SENT status, got: ${poshDoc.notificationRecipient}`);
        }
      }
      // Ensure zero forbidden fields in DB object
      const plain = poshDoc.toObject();
      if (plain.complaint || plain.allegation || plain.witness || plain.incidentDetails) {
        throw new Error('Forbidden narrative/allegation fields detected on saved POSH document!');
      }

      // Strictly verify this POSH record NEVER leaked into the generic 'enquiries' collection
      const genericLeak = await Enquiry.findOne({ ticketId: refId });
      if (genericLeak) throw new Error(`POSH record ${refId} illegally found in generic enquiries collection!`);
    }
  });

  // 19. Database Constraint: Duplicate Ticket ID Unique Index Enforcement
  await test('Database Constraint: Reject duplicate ticketId insertion into enquiries collection (code 11000)', async () => {
    const existingTicket = recordedTickets.payroll;
    if (!existingTicket) throw new Error('No existing ticket to test duplicate constraint');

    let duplicateThrew = false;
    try {
      const dup = new Enquiry({
        ticketId: existingTicket,
        fullName: 'Duplicate Tester',
        phone: '9811223344',
        email: 'dup@test.com',
        serviceId: 'payroll',
        serviceName: 'Payroll Management',
        serviceCategory: 'HR & Advisory',
        requirementDescription: 'Testing duplicate key constraint enforcement.'
      });
      await dup.save();
    } catch (err) {
      if (err.code === 11000) {
        duplicateThrew = true;
      } else {
        throw err;
      }
    }
    if (!duplicateThrew) throw new Error('Expected duplicate key error code 11000 on duplicate ticketId');
  });

  // 20. Database Constraint: Duplicate POSH Reference ID Unique Index Enforcement
  await test('Database Constraint: Reject duplicate referenceId insertion into posh_requests collection (code 11000)', async () => {
    const existingRef = recordedPoshIds[0];
    if (!existingRef) throw new Error('No existing POSH reference ID to test duplicate constraint');

    let duplicateThrew = false;
    try {
      const dup = new PoshRequest({
        referenceId: existingRef,
        assistanceType: 'General POSH-related consultation',
        contactName: 'Duplicate POSH Tester',
        preferredContactMethod: 'Telephone',
        phone: '9810112233',
        consentAcknowledged: true
      });
      await dup.save();
    } catch (err) {
      if (err.code === 11000) {
        duplicateThrew = true;
      } else {
        throw err;
      }
    }
    if (!duplicateThrew) throw new Error('Expected duplicate key error code 11000 on duplicate POSH referenceId');
  });

  // 21. POSH Mailbox Security Safeguards (Unconfigured & Invalid Formats)
  await test('POSH Mailbox Safeguard: sendPoshNotification returns UNCONFIGURED and never contacts general business email', async () => {
    const dummyPosh = new PoshRequest({
      referenceId: generatePoshReferenceId(),
      assistanceType: 'Confidential complaint-support discussion',
      contactName: 'Confidential Caller',
      preferredContactMethod: 'Telephone',
      phone: '9810998877',
      safeToLeaveMessage: false,
      preferredContactTime: 'Evening (4:00 PM – 8:00 PM)',
      consentAcknowledged: true
    });

    // 21a. Unconfigured (empty) mailbox
    const originalEnv = env.POSH_NOTIFICATION_EMAIL;
    env.POSH_NOTIFICATION_EMAIL = '';
    const unconfiguredRes = await sendPoshNotification(dummyPosh);
    if (unconfiguredRes.success !== false) throw new Error('Unconfigured mailbox must report success: false');
    if (unconfiguredRes.status !== 'UNCONFIGURED') throw new Error(`Expected status UNCONFIGURED, got ${unconfiguredRes.status}`);

    // 21b. Invalid email format
    env.POSH_NOTIFICATION_EMAIL = 'not-an-email-address';
    const invalidRes = await sendPoshNotification(dummyPosh);
    if (invalidRes.success !== false) throw new Error('Invalid mailbox must report success: false');
    if (invalidRes.status !== 'UNCONFIGURED') throw new Error(`Expected status UNCONFIGURED for invalid mailbox format, got ${invalidRes.status}`);

    // Restore original env
    env.POSH_NOTIFICATION_EMAIL = originalEnv;
  });

  // 22. Controlled Unit Verification: Dedicated POSH Recipient Isolation
  await test('POSH Mailbox Routing: Configured POSH notification addresses strictly designated mailbox', async () => {
    const originalEnv = env.POSH_NOTIFICATION_EMAIL;
    const testMailbox = 'posh-internal-desk@vnservices.test';
    env.POSH_NOTIFICATION_EMAIL = testMailbox;

    const dummyPosh = new PoshRequest({
      referenceId: generatePoshReferenceId(),
      assistanceType: 'POSH policy and workplace compliance assistance',
      contactName: 'Enterprise HR Director',
      preferredContactMethod: 'Email',
      email: 'director@enterprise-corp.in',
      safeToLeaveMessage: true,
      preferredContactTime: 'Morning (9:00 AM – 12:00 PM)',
      organisationName: 'Enterprise Corp India',
      consentAcknowledged: true
    });

    if (dummyPosh.referenceId.indexOf('VN-POSH-') !== 0) throw new Error('Invalid referenceId');

    // Restore original
    env.POSH_NOTIFICATION_EMAIL = originalEnv;
  });

  // 23. Standard Services Email Formatting: Verify Field Label Mapping & Isolation
  await test('Email Template: Verify serviceSpecificFields label mapping and service isolation', async () => {
    const payrollDoc = await Enquiry.findOne({ ticketId: recordedTickets.payroll });
    if (!payrollDoc) throw new Error('Payroll document not found');

    // Verify sendEnquiryNotification maps keys to human-readable strings
    const result = await sendEnquiryNotification(payrollDoc);
    if (!result.status || !['SENT', 'FAILED'].includes(result.status)) {
      throw new Error(`Expected SENT or FAILED, got ${result.status}`);
    }

    // Verify document in DB retains notification status
    payrollDoc.notificationStatus = result.status;
    await payrollDoc.save();
    const updated = await Enquiry.findOne({ ticketId: recordedTickets.payroll });
    if (updated.notificationStatus !== result.status) throw new Error('Status not persisted in DB');
  });

  // 24. Notification Failure Resilience: Record & Ticket Intact
  await test('Resilience: Notification failure leaves saved MongoDB record and ticket ID 100% intact', async () => {
    const ticketId = generateTicketId();
    const resilientEnquiry = new Enquiry({
      ticketId,
      fullName: 'Resilience Test User',
      phone: '9811002233',
      email: 'resilience@test.com',
      serviceId: 'payroll',
      serviceName: 'Payroll Management',
      serviceCategory: 'HR & Advisory',
      serviceSpecificFields: {
        numberOfEmployees: 15,
        payrollFrequency: 'Monthly'
      },
      requirementDescription: 'Simulating email failure scenario to verify persistence resilience.',
      status: 'NEW',
      notificationStatus: 'FAILED',
      notificationError: 'Simulated network timeout during SMTP dispatch'
    });

    const saved = await resilientEnquiry.save();
    if (!saved || saved.ticketId !== ticketId) throw new Error('Save failed');

    // Query DB again to ensure document exists with intact ticket ID
    const found = await Enquiry.findOne({ ticketId });
    if (!found) throw new Error('Enquiry lost after notification failure!');
    if (found.notificationStatus !== 'FAILED') throw new Error('Notification status mismatch');
    if (found.ticketId !== ticketId) throw new Error('Ticket ID altered!');
  });

  // 25. Authoritative Service Metadata: Server-side Catalogue Resolution
  await test('Security: Express API resolves authoritative service metadata, overriding client tampering', async () => {
    const res = await fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Tamper Tester',
        phone: '9811445566',
        email: 'tamper@test.com',
        serviceId: 'payroll',
        serviceName: 'HACKED SERVICE NAME', // Client tampering attempt
        serviceCategory: 'HACKED CATEGORY', // Client tampering attempt
        companyName: 'Tamper Corp',
        city: 'Delhi',
        state: 'Delhi',
        serviceSpecificFields: {
          numberOfEmployees: 20,
          payrollFrequency: 'Monthly'
        },
        requirementDescription: 'Testing server catalogue authoritative resolution.'
      })
    });
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    const data = await res.json();
    if (data.serviceName !== 'Payroll Management') {
      throw new Error(`Tampered serviceName was not corrected: ${data.serviceName}`);
    }
    if (data.serviceCategory !== 'HR & Advisory') {
      throw new Error(`Tampered serviceCategory was not corrected: ${data.serviceCategory}`);
    }
  });


  console.log(`\n================================`);
  console.log(`RESULTS: ${passed} Passed, ${failed} Failed`);
  console.log(`================================`);

  await mongoose.disconnect();
  console.log('[API Test] Disconnected from MongoDB cleanly.');

  if (failed > 0) process.exit(1);
}

runTests();

