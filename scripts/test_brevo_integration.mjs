import http from 'node:http';
import { app } from '../server/app.js';
import { env } from '../server/config/env.js';
import {
  generateTicketId,
  generatePoshReferenceId,
  generatePoshComplianceTicketId,
} from '../server/services/ticketService.js';
import {
  sendEnquiryNotification,
  sendPoshNotification,
  sendPoshComplianceNotification,
  verifyTransport,
} from '../server/services/emailService.js';

let passed = 0;
let failed = 0;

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

async function runAllTests() {
  console.log('====================================================');
  console.log(' V & N Business Services — Brevo & Regression Tests');
  console.log('====================================================\n');

  // 1. Ticket Format Assertions
  console.log('--- 1. TICKET & REFERENCE ID FORMAT TESTS ---');
  await test('General ticket ID matches VN-YYYYMMDD-XXXXXX', async () => {
    const id = generateTicketId();
    const regex = /^VN-\d{8}-[A-F0-9]{6}$/;
    if (!regex.test(id)) throw new Error(`Generated ID '${id}' did not match pattern ${regex}`);
  });

  await test('Confidential POSH reference ID matches VN-POSH-YYYYMMDD-XXXXXX', async () => {
    const id = generatePoshReferenceId();
    const regex = /^VN-POSH-\d{8}-[A-F0-9]{6}$/;
    if (!regex.test(id)) throw new Error(`Generated ID '${id}' did not match pattern ${regex}`);
  });

  await test('Service D POSH Compliance ticket ID matches VN-POSH-BIZ-YYYYMMDD-XXXXXX', async () => {
    const id = generatePoshComplianceTicketId();
    const regex = /^VN-POSH-BIZ-\d{8}-[A-F0-9]{6}$/;
    if (!regex.test(id)) throw new Error(`Generated ID '${id}' did not match pattern ${regex}`);
  });

  // 2. Email Service Unconfigured Graceful Failures
  console.log('\n--- 2. BREVO UNCONFIGURED SAFE FAILURE TESTS ---');
  const userKey = env.BREVO_API_KEY;
  const userFrom = env.EMAIL_FROM_ADDRESS;
  const userPosh = env.POSH_NOTIFICATION_EMAIL;

  env.BREVO_API_KEY = '';
  env.EMAIL_FROM_ADDRESS = '';
  env.POSH_NOTIFICATION_EMAIL = '';

  await test('verifyTransport() returns configured: false when credentials are empty', async () => {
    const res = await verifyTransport();
    if (res.configured !== false) throw new Error(`Expected configured: false, got ${res.configured}`);
  });

  await test('sendEnquiryNotification() fails gracefully when unconfigured without crashing', async () => {
    const res = await sendEnquiryNotification({
      ticketId: 'VN-20261201-TEST01',
      fullName: 'Test User',
      email: 'test@example.com',
      phone: '9876543210',
      serviceId: 'construction',
      serviceName: 'Construction',
      serviceCategory: 'Construction & Technical Consultancy',
      requirementDescription: 'Feasibility check',
    });
    if (res.success !== false) throw new Error('Expected success: false when unconfigured');
    if (res.status !== 'FAILED') throw new Error(`Expected status 'FAILED', got '${res.status}'`);
  });

  await test('sendPoshNotification() fails safely with UNCONFIGURED when POSH mailbox missing', async () => {
    const res = await sendPoshNotification({
      referenceId: 'VN-POSH-20261201-TEST02',
      assistanceType: 'POSH policy and workplace compliance assistance',
      contactName: 'Confidential Client',
      preferredContactMethod: 'Telephone',
      phone: '9876543210',
      preferredContactTime: '10:00 AM - 12:00 PM',
      safeToLeaveMessage: false,
    });
    if (res.success !== false) throw new Error('Expected success: false');
    if (res.status !== 'UNCONFIGURED' && res.status !== 'FAILED') {
      throw new Error(`Expected status UNCONFIGURED or FAILED, got '${res.status}'`);
    }
  });

  await test('sendPoshComplianceNotification() fails gracefully when unconfigured', async () => {
    const res = await sendPoshComplianceNotification({
      ticketId: 'VN-POSH-BIZ-20261201-TEST03',
      organisationName: 'Acme Enterprises Ltd',
      contactPerson: 'Jane Doe',
      designation: 'Head HR',
      email: 'jane@acme.com',
      phone: '9876543210',
      city: 'Delhi',
      services: ['POSH Policy Making', 'POSH Compliances'],
    });
    if (res.success !== false) throw new Error('Expected success: false');
    if (res.status !== 'FAILED') throw new Error(`Expected status 'FAILED', got '${res.status}'`);
  });

  env.BREVO_API_KEY = userKey;
  env.EMAIL_FROM_ADDRESS = userFrom;
  env.POSH_NOTIFICATION_EMAIL = userPosh;

  // 3. API Endpoints via HTTP Server
  console.log('\n--- 3. EXPRESS API INTEGRATION TESTS ---');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    await test('GET /api/health reports UP with Brevo provider', async () => {
      const res = await fetch(`${baseUrl}/health`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      const data = await res.json();
      if (data.status !== 'UP') throw new Error(`Expected status UP, got ${data.status}`);
      if (data.architecture !== 'Email-Only') throw new Error(`Expected Email-Only architecture, got ${data.architecture}`);
      if (data.emailService.provider !== 'Brevo') throw new Error(`Expected Brevo provider, got ${data.emailService.provider}`);
    });

    await test('POST /api/enquiries rejects empty payload with 400 Bad Request', async () => {
      const res = await fetch(`${baseUrl}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
      const data = await res.json();
      if (!data.errors || data.errors.length === 0) throw new Error('Expected validation errors');
    });

    await test('POST /api/enquiries safely rejects POSH generic submissions', async () => {
      const res = await fetch(`${baseUrl}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Corporate Lead',
          phone: '9876543210',
          email: 'lead@corp.in',
          serviceId: 'posh-support',
          city: 'Delhi',
          state: 'Delhi',
          requirementDescription: 'Seeking procedural advice on Internal Committee constitution.',
        }),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
      const data = await res.json();
      if (!data.message.includes('confidential dedicated routing') && !data.message.includes('cannot be submitted via the generic enquiry form')) {
        throw new Error(`Expected confidential routing rejection message, got: ${data.message}`);
      }
    });

    await test('POST /api/enquiries returns 503 Service Unavailable when Brevo is not configured', async () => {
      const res = await fetch(`${baseUrl}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Rajesh Kumar',
          phone: '9876543210',
          email: 'rajesh@example.com',
          serviceId: 'construction',
          city: 'Delhi',
          state: 'Delhi',
          requirementDescription: 'Need commercial building plan and architectural review.',
        }),
      });
      // Without BREVO_API_KEY, must return 503 Service Unavailable with friendly message
      if (res.status !== 503) throw new Error(`Expected 503, got ${res.status}`);
      const data = await res.json();
      if (data.success !== false) throw new Error('Expected success: false');
      if (!data.message.includes('Unable to deliver your enquiry notification')) {
        throw new Error(`Expected friendly error message, got: ${data.message}`);
      }
    });

    await test('POST /api/enquiries rejects annual-return-filing since it moved to POSH Compliance', async () => {
      const res = await fetch(`${baseUrl}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Ramesh Verma',
          phone: '9876543210',
          email: 'ramesh@example.com',
          serviceId: 'annual-return-filing',
          requirementDescription: 'Need annual return filing support.',
        }),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    });

    await test('POST /api/posh-compliance-enquiries rejects empty payload with 400 Bad Request', async () => {
      const res = await fetch(`${baseUrl}/posh-compliance-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    });

    await test('POST /api/posh-compliance-enquiries returns 503 when Brevo unconfigured (with Annual Return Filing & SHE BOX Registration)', async () => {
      const res = await fetch(`${baseUrl}/posh-compliance-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisationName: 'National Technologies Pvt Ltd',
          contactPerson: 'Suresh Raina',
          designation: 'Director Operations',
          email: 'suresh@nationaltech.in',
          phone: '9876543210',
          city: 'Delhi',
          services: ['POSH Policy Making', 'Annual Return Filing', 'SHE BOX Registration'],
          message: 'Looking for annual POSH return filing and SHe-Box onboarding.',
        }),
      });
      if (res.status !== 503) throw new Error(`Expected 503, got ${res.status}`);
      const data = await res.json();
      if (data.success !== false) throw new Error('Expected success: false');
      if (!data.message.includes('Unable to deliver your POSH Compliance enquiry notification')) {
        throw new Error(`Expected friendly error message, got: ${data.message}`);
      }
    });

    await test('POST /api/posh-enquiries rejects narrative/allegation text with 400', async () => {
      const res = await fetch(`${baseUrl}/posh-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assistanceType: 'Confidential complaint-support discussion',
          contactName: 'A. Sharma',
          preferredContactMethod: 'Telephone',
          phone: '9876543210',
          preferredContactTime: 'After 6 PM',
          complaintDetails: 'My manager harassed me last week at work.',
        }),
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
      const data = await res.json();
      if (!data.message.includes('discreet follow-up') && !data.message.includes('do not include allegation details')) {
        throw new Error(`Expected narrative prohibition message, got: ${data.message}`);
      }
    });

    await test('POST /api/posh-enquiries returns 503 when POSH mailbox unconfigured', async () => {
      const res = await fetch(`${baseUrl}/posh-enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assistanceType: 'POSH policy and workplace compliance assistance',
          contactName: 'V. Verma',
          preferredContactMethod: 'Telephone',
          phone: '9876543210',
          preferredContactTime: '10:00 AM - 12:00 PM',
          safeToLeaveMessage: false,
          consentAcknowledged: true,
        }),
      });
      if (res.status !== 503) throw new Error(`Expected 503, got ${res.status}`);
      const data = await res.json();
      if (data.success !== false) throw new Error('Expected success: false');
    });

    await test('GET /api/posh-enquiries is blocked with 405 Method Not Allowed', async () => {
      const res = await fetch(`${baseUrl}/posh-enquiries`);
      if (res.status !== 405) throw new Error(`Expected 405, got ${res.status}`);
    });
  } finally {
    server.close();
  }

  // 4. Mocked Brevo API Dispatch Tests
  console.log('\n--- 4. SIMULATED BREVO API DISPATCH TESTS ---');
  await test('sendEnquiryNotification dispatches payload to Brevo and handles success', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (url, options) => {
        if (url.includes('api.brevo.com/v3/smtp/email')) {
          const body = JSON.parse(options.body);
          if (body.subject.includes('VN-TEST-999') && body.sender.email === 'test-sender@vn.in') {
            return {
              ok: true,
              status: 201,
              json: async () => ({ messageId: '<20261201.brevo-test-msg-id@smtp-relay.brevo.com>' }),
            };
          }
        }
        return { ok: false, status: 400, json: async () => ({ message: 'Bad Request' }) };
      };

      // Temporarily set env credentials
      const origKey = env.BREVO_API_KEY;
      const origSender = env.EMAIL_FROM_ADDRESS;
      env.BREVO_API_KEY = 'xkeysib-mocked-key';
      env.EMAIL_FROM_ADDRESS = 'test-sender@vn.in';

      const result = await sendEnquiryNotification({
        ticketId: 'VN-TEST-999',
        fullName: 'Client Name',
        email: 'client@example.com',
        phone: '9876543210',
        serviceId: 'construction',
        serviceName: 'Construction Consultancy',
        serviceCategory: 'Construction & Technical',
        requirementDescription: 'Detailed scope review.',
      });

      env.BREVO_API_KEY = origKey;
      env.EMAIL_FROM_ADDRESS = origSender;

      if (!result.success) throw new Error(`Expected success: true, got error: ${result.error}`);
      if (result.status !== 'SENT') throw new Error(`Expected status 'SENT', got '${result.status}'`);
      if (result.messageId !== '<20261201.brevo-test-msg-id@smtp-relay.brevo.com>') {
        throw new Error(`Unexpected messageId: ${result.messageId}`);
      }
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await test('sendPoshNotification dispatches strictly to POSH_NOTIFICATION_EMAIL without fallback', async () => {
    const originalFetch = globalThis.fetch;
    let interceptedRecipients = [];
    try {
      globalThis.fetch = async (url, options) => {
        if (url.includes('api.brevo.com/v3/smtp/email')) {
          const body = JSON.parse(options.body);
          interceptedRecipients = body.to.map((t) => t.email);
          return {
            ok: true,
            status: 201,
            json: async () => ({ messageId: '<brevo-posh-msg-999>' }),
          };
        }
        return { ok: false, status: 500, json: async () => ({}) };
      };

      const origKey = env.BREVO_API_KEY;
      const origSender = env.EMAIL_FROM_ADDRESS;
      const origPosh = env.POSH_NOTIFICATION_EMAIL;

      env.BREVO_API_KEY = 'xkeysib-mocked-key';
      env.EMAIL_FROM_ADDRESS = 'test-sender@vn.in';
      env.POSH_NOTIFICATION_EMAIL = 'confidential-posh-desk@vn.in';

      const result = await sendPoshNotification({
        referenceId: 'VN-POSH-TEST-999',
        assistanceType: 'Policy Guidance',
        contactName: 'Confidential Client',
        preferredContactMethod: 'Telephone',
        phone: '9876543210',
        preferredContactTime: 'Evening',
        safeToLeaveMessage: false,
      });

      env.BREVO_API_KEY = origKey;
      env.EMAIL_FROM_ADDRESS = origSender;
      env.POSH_NOTIFICATION_EMAIL = origPosh;

      if (!result.success) throw new Error(`Expected success, got error: ${result.error}`);
      if (interceptedRecipients.length !== 1 || interceptedRecipients[0] !== 'confidential-posh-desk@vn.in') {
        throw new Error(`POSH recipient violated! Received: ${JSON.stringify(interceptedRecipients)}`);
      }
      if (interceptedRecipients.includes('vnbusinessservices@gmail.com')) {
        throw new Error('CRITICAL SECURITY VIOLATION: General business email included in POSH notification!');
      }
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await test('sendPoshComplianceNotification includes Annual Return Filing & SHE BOX Registration and dispatches customer ack', async () => {
    const originalFetch = globalThis.fetch;
    const dispatchedCalls = [];
    try {
      globalThis.fetch = async (url, options) => {
        if (url.includes('api.brevo.com/v3/smtp/email')) {
          const body = JSON.parse(options.body);
          dispatchedCalls.push(body);
          return {
            ok: true,
            status: 201,
            json: async () => ({ messageId: `<brevo-posh-biz-${dispatchedCalls.length}>` }),
          };
        }
        return { ok: false, status: 500, json: async () => ({}) };
      };

      const origKey = env.BREVO_API_KEY;
      const origSender = env.EMAIL_FROM_ADDRESS;
      env.BREVO_API_KEY = 'xkeysib-mocked-key';
      env.EMAIL_FROM_ADDRESS = 'test-sender@vn.in';

      const result = await sendPoshComplianceNotification({
        ticketId: 'VN-POSH-BIZ-TEST-999',
        organisationName: 'Acme Corp India',
        contactPerson: 'Priya Nair',
        designation: 'HR Head',
        email: 'priya@acmecorp.in',
        phone: '9876543210',
        city: 'Delhi',
        services: ['Annual Return Filing', 'SHE BOX Registration'],
        message: 'Require annual return filing and SHe-Box registration.',
        status: 'NEW',
      });

      // Allow fire-and-forget customer acknowledgement promise to settle
      await new Promise((resolve) => setTimeout(resolve, 20));

      env.BREVO_API_KEY = origKey;
      env.EMAIL_FROM_ADDRESS = origSender;

      if (!result.success) throw new Error(`Expected success, got error: ${result.error}`);
      if (dispatchedCalls.length < 2) {
        throw new Error(`Expected business notification + customer ack (2 calls), got ${dispatchedCalls.length}`);
      }
      const businessEmail = dispatchedCalls[0];
      if (!businessEmail.htmlContent.includes('Annual Return Filing') || !businessEmail.htmlContent.includes('SHE BOX Registration')) {
        throw new Error('Business notification email missing Annual Return Filing or SHE BOX Registration');
      }
      const customerAck = dispatchedCalls[1];
      if (!customerAck.to.some((t) => t.email === 'priya@acmecorp.in')) {
        throw new Error('Customer acknowledgement was not sent to priya@acmecorp.in');
      }
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await test('Brevo API rejection (e.g. 401/403) returns controlled failure and does NOT issue success', async () => {
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = async () => ({
        ok: false,
        status: 401,
        json: async () => ({ code: 'unauthorized', message: 'Key not found' }),
      });

      const origKey = env.BREVO_API_KEY;
      const origSender = env.EMAIL_FROM_ADDRESS;
      env.BREVO_API_KEY = 'xkeysib-invalid-key';
      env.EMAIL_FROM_ADDRESS = 'test-sender@vn.in';

      const result = await sendEnquiryNotification({
        ticketId: 'VN-TEST-REJECT',
        fullName: 'Client',
        email: 'client@example.com',
        phone: '9876543210',
        serviceId: 'construction',
        serviceName: 'Construction',
        serviceCategory: 'Construction',
        requirementDescription: 'Testing failure handling',
      });

      env.BREVO_API_KEY = origKey;
      env.EMAIL_FROM_ADDRESS = origSender;

      if (result.success !== false) throw new Error('Expected success: false upon Brevo 401');
      if (result.status !== 'FAILED') throw new Error(`Expected status 'FAILED', got '${result.status}'`);
      if (!result.error.includes('Key not found')) throw new Error(`Expected error message, got: ${result.error}`);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  console.log('\n====================================================');
  console.log(` Summary: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests().catch((err) => {
  console.error('Unexpected test runner error:', err);
  process.exit(1);
});
