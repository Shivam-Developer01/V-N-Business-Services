# V & N Business Services

A modern, responsive corporate advisory and consulting web platform for **V & N Business Services**, operating across Delhi-NCR. The website serves as an informational catalogue and structured client enquiry portal across four core service divisions.

The application operates on an **email-only backend architecture** powered by the **Brevo Transactional Email REST API**. It does not use or require a database (no MongoDB or external database dependency) for enquiry processing.

---

## 1. Project Overview

V & N Business Services provides multi-disciplinary technical, licensing, and management consulting to commercial enterprises, industrial facilities, and residential properties.

### Core Service Divisions

1. **A. Construction & Technical Consultancy**: Civil works advisory, building refurbishment, interior/exterior fit-outs, architectural space planning, and structural stability liaison.
2. **B. Licensing & Statutory Compliance**: Municipal trade licences (MCD, MCG, MCF), Pollution Control Board consents (DPCC, HSPCB), Factory Act compliance, Labour Licences, and Shops & Establishments registrations.
3. **C. HR, Business Advisory & Manpower**: Payroll processing, executive recruitment, departmental audits, HR policies, manpower staffing, commercial agreement drafting, and **Confidential POSH Policy & Complaint Support**.
4. **D. POSH Compliance**: Dedicated corporate compliance covering organizational POSH policy formulation, **Annual Return Filing**, compliance maintenance, departmental notice responses, statutory posters, employee training, and **SHE BOX Registration**.

The platform is designed to educate prospective clients, present detailed service offerings, and capture validated business enquiries through dedicated, isolated processing channels.

---

## 2. Technology Stack

### Frontend
- **Framework**: React 19 (`react` 19.3.1, `react-dom` 19.3.1)
- **Build Tool & Bundler**: Vite 8 (`vite` 8.3.4, `@vitejs/plugin-react` 6.1.2)
- **Routing**: React Router v7 (`react-router-dom` 7.18.4) with `Suspense` and lazy-loaded routes
- **Styling**: Pure CSS3 utilizing design tokens (CSS custom properties) for typography, colors, elevations, and responsive breakpoints
- **Linter**: Oxlint (`oxlint` 1.88.0)

### Backend
- **Runtime**: Node.js (ES Modules, `"type": "module"`)
- **Web Framework**: Express 5 (`express` 5.3.0)
- **Security & Headers**: Helmet (`helmet` 8.3.0) and CORS (`cors` 2.8.6)
- **Traffic Control**: Express Rate Limit (`express-rate-limit` 8.7.1)
- **Configuration**: Dotenv (`dotenv` 18.0.9)

### Email & Cryptography
- **Transactional Email**: Brevo REST API v3 (`https://api.brevo.com/v3/smtp/email` via native `fetch`)
- **Identifier Generation**: Node.js built-in `crypto.randomBytes` for collision-resistant tracking tickets

### Infrastructure & Deployment
- **Platform**: Vercel (Static frontend distribution + serverless Node.js API function via `api/index.js`)

---

## 3. Project Architecture

The application adopts an **email-only architecture**. Client enquiries are validated, tagged with cryptographically unique tracking IDs, and dispatched directly to designated business mailboxes via Brevo's transactional API.

```mermaid
flowchart TD
    subgraph Client["Frontend (React 19 + Vite)"]
        A["General Enquiry Form\n(/services/*, /contact)"]
        B["POSH Compliance Form\n(/services/posh-compliance/enquiry)"]
        C["Discreet POSH Form\n(/posh-support/enquiry)"]
    end

    subgraph Backend["Backend API (Express 5 / Vercel Serverless)"]
        D["POST /api/enquiries"]
        E["POST /api/posh-compliance-enquiries"]
        F["POST /api/posh-enquiries"]
        G["Validation, Sanitization & Honeypot"]
        H["Crypto Ticket Generator (ticketService)"]
    end

    subgraph Dispatch["Brevo Transactional API v3"]
        I["sendEnquiryNotification()"]
        J["sendPoshComplianceNotification()"]
        K["sendPoshNotification()"]
    end

    subgraph Inboxes["Delivery Endpoints"]
        L[("BUSINESS_EMAIL\nCorporate Desk")]
        M[("Customer Acknowledgment\n(Best Effort)")]
        N[("POSH_NOTIFICATION_EMAIL\nRestricted Access Desk")]
    end

    A --> D
    B --> E
    C --> F

    D --> G --> H --> I
    E --> G --> H --> J
    F --> G --> H --> K

    I -->|Ticket: VN-*| L
    I -.->|Confirmation| M
    J -->|Ticket: VN-POSH-BIZ-*| L
    J -.->|Confirmation| M
    K -->|Reference: VN-POSH-*| N
```

### Architectural Principles
- **No Database Dependency**: No MongoDB Atlas or local database instance is connected. Enquiries exist strictly as in-flight transactional payloads.
- **Synchronous Delivery Guarantee**: The backend returns a success response (`201 Created`) only after the Brevo API accepts the transactional email message (`HTTP 200/201`).
- **Fail-Safe Client Messaging**: If Brevo rejects the message or credentials are missing, the endpoint returns `503 Service Unavailable` with instructions to call the office directly. Submissions never fail silently.
- **Separation of Concerns**: General corporate enquiries, B2B POSH compliance enquiries, and confidential POSH support requests are segregated across separate forms, middleware validators, ticket formats, and recipient mailboxes.

---

## 4. Important Enquiry Workflows

The platform strictly maintains **three separate enquiry workflows**. They must never be merged.

| Parameter | 1. General Business Enquiries | 2. Corporate POSH Compliance | 3. Confidential POSH Support |
|---|---|---|---|
| **Service Scope** | Divisions A, B & C (Construction, Licensing, HR) | Division D (B2B Corporate POSH Compliance) | HR Sub-service (Workplace harassment assistance) |
| **Frontend Form** | `EnquiryForm.jsx` (`/services/:id`, `/contact`) | `PoshComplianceEnquiryForm.jsx` (`/services/posh-compliance/enquiry`) | `PoshEnquiryForm.jsx` (`/posh-support/enquiry`) |
| **API Endpoint** | `POST /api/enquiries` | `POST /api/posh-compliance-enquiries` | `POST /api/posh-enquiries` |
| **Middleware** | `validateEnquiry` | `validatePoshComplianceEnquiry` | `validatePoshRequest` |
| **Ticket Format** | `VN-YYYYMMDD-XXXXXX` | `VN-POSH-BIZ-YYYYMMDD-XXXXXX` | `VN-POSH-YYYYMMDD-XXXXXX` |
| **Primary Recipient** | `BUSINESS_EMAIL` | `BUSINESS_EMAIL` | `POSH_NOTIFICATION_EMAIL` (Strict) |
| **Fallback Recipient** | None | None | **STRICTLY PROHIBITED** (Never falls back to business email) |
| **Customer Email Ack** | Yes (Dispatched if email is provided) | Yes (Dispatched if email is provided) | **NO** (Suppressed to preserve requester safety) |
| **Narrative Handling** | Requirement details accepted (max 2000 chars) | Notes accepted (max 2000 chars) | **STRICTLY PROHIBITED** (Allegations/narratives rejected with 400) |

### Critical Workflow Rules
1. **Confidential POSH Isolation**: The confidential workflow (`POST /api/posh-enquiries`) handles sensitive workplace harassment advisory requests. To safeguard individuals:
   - Notifications are routed **strictly** to `POSH_NOTIFICATION_EMAIL`. If unconfigured, the endpoint returns `503` and deliberately withholds contact data from the general inbox.
   - No automated confirmation email is sent to the customer to prevent exposing the interaction on shared or monitored devices.
   - Detailed incident descriptions, allegations, evidence, and accused party names are blocked by `validatePoshRequest.js` (HTTP 400).
   - `GET /api/posh-enquiries` is explicitly blocked with `405 Method Not Allowed` to prevent record enumeration.
2. **Annual Return Filing & SHE BOX Registration Assignment**:
   - **Annual Return Filing** and **SHE BOX Registration** belong to **D) POSH Compliance**.
   - Both use the dedicated `PoshComplianceEnquiryForm` and are processed via `POST /api/posh-compliance-enquiries` (not the general `EnquiryForm` used by Licensing).
3. **Service D vs. Confidential Support**:
   - Service D (`POST /api/posh-compliance-enquiries`) serves corporate clients requiring B2B compliance contracts (policy drafting, annual return filing, posters, training, reply to notices, SHe-Box registration). It routes to the business desk.
   - Confidential POSH Support (`POST /api/posh-enquiries`) serves individuals or managers requesting discreet assistance.

---

## 5. Folder Structure

```text
├── api/
│   └── index.js              # Vercel serverless function entry (delegates to server/app.js)
├── public/                   # Static browser assets (favicon, site icons)
├── scripts/
│   ├── e2e_browser_test.cjs  # End-to-end browser test script
│   └── test_brevo_integration.mjs # Integration test suite (19 test assertions)
├── server/
│   ├── app.js                # Express app setup, CORS, Helmet, routes & error handlers
│   ├── index.js              # Local Node.js server entry point (port listener)
│   ├── config/
│   │   ├── env.js            # Environment variable validation & helper methods
│   │   └── servicesCatalog.js# Authoritative service catalog & validation directory
│   ├── middleware/
│   │   ├── rateLimiter.js    # Endpoint-specific rate limiting (general & POSH)
│   │   ├── validateEnquiry.js# Validation, sanitization & honeypot for general enquiries
│   │   ├── validatePoshComplianceEnquiry.js # Validation for Service D enquiries
│   │   └── validatePoshRequest.js # Privacy checks & anti-narrative rules for POSH
│   ├── routes/
│   │   ├── enquiryRoutes.js  # /api/health and /api/enquiries
│   │   ├── poshComplianceRoutes.js # /api/posh-compliance-enquiries
│   │   └── poshRoutes.js     # /api/posh-enquiries (POST only, GET returns 405)
│   └── services/
│       ├── emailService.js   # Brevo REST API v3 client, HTML & text email templates
│       └── ticketService.js  # Cryptographic ticket & reference ID generators
├── src/
│   ├── assets/               # Brand logo and homepage service images
│   │   ├── logo.jpeg
│   │   └── homepage/         # Service visuals (construction, licensing, hr, posh)
│   ├── components/
│   │   ├── EnquiryForm/      # Reusable general enquiry form component
│   │   ├── Footer/           # Site footer with service links and contact details
│   │   ├── Header/           # Navigation bar with mobile hamburger menu
│   │   ├── Layout/           # Main page layout wrapper with header and footer
│   │   ├── PoshComplianceEnquiryForm/ # Dedicated Service D corporate form
│   │   ├── PoshEnquiryForm/  # Dedicated confidential POSH intake form
│   │   └── WhatsAppButton/   # Floating direct WhatsApp messaging CTA
│   ├── config/
│   │   ├── servicesData.js   # Frontend service categories, items, and copy
│   │   └── siteConfig.js     # Centralized contact numbers, addresses, and metadata
│   ├── pages/
│   │   ├── About/            # Company overview and leadership principles
│   │   ├── Contact/          # Contact details, location, and general enquiry desk
│   │   ├── Home/             # Homepage with 2x2 service grid and practice areas
│   │   ├── NotFound/         # 404 error page
│   │   ├── Posh/             # Dedicated POSH and POSH Compliance standalone pages
│   │   └── Services/         # Services catalogue overview and dynamic detail view
│   ├── styles/               # Global reset, typography, and CSS design tokens
│   ├── App.jsx               # React Router route registry and lazy-loading boundaries
│   └── main.jsx              # React DOM client entry point
├── .env.example              # Environment configuration template
├── package.json              # Project scripts and production dependencies
├── vercel.json               # Vercel SPA routing and /api serverless rewrites
└── vite.config.js            # Vite build configuration with local /api reverse proxy
```

---

## 6. Environment Configuration

Configuration values are loaded using `dotenv`. Create a local `.env` file from the provided template:

```bash
# On Linux / macOS:
cp .env.example .env

# On Windows PowerShell:
Copy-Item .env.example .env
```

### Environment Variables Reference

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `PORT` | No | `8080` | Local HTTP port for Express server. |
| `NODE_ENV` | No | `development` | Runtime environment (`development` or `production`). |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed origin for CORS validation. |
| `BUSINESS_EMAIL` | Yes | `vnbusinessservices@gmail.com` | Primary inbox receiving General and POSH Compliance enquiries. |
| `EMAIL_FROM_NAME` | Yes | `V & N Business Services` | Sender display name registered in Brevo. |
| `EMAIL_FROM_ADDRESS` | Yes | `verified-sender@yourdomain.com` | Sender email address verified in Brevo. |
| `BREVO_API_KEY` | Yes | `xkeysib-...` | Brevo REST API v3 key (`SMTP & API > API Keys`). |
| `POSH_NOTIFICATION_EMAIL` | Yes | `posh-desk@yourdomain.com` | Dedicated, access-restricted inbox for confidential POSH support. |
| `RATE_LIMIT_MAX` | No | `60` | Max requests per 15-minute window for general endpoints. |
| `POSH_RATE_LIMIT_MAX` | No | `30` | Max requests per 15-minute window for POSH endpoint. |
| `VITE_CONTACT_NUMBER` | No | `919716132723` | Public contact telephone number (prefixed with country code, e.g. `919716132723` or `10`-digit local number) used by both frontend UI and backend messages/emails. Falls back to `VITE_WHATSAPP_NUMBER` if omitted (optional backend-only override: `CONTACT_NUMBER`). |
| `VITE_WHATSAPP_NUMBER` | No | `919716132723` | Frontend public WhatsApp number (prefixed with country code). Falls back to `VITE_CONTACT_NUMBER` if omitted. |

### Safe Example Template (`.env`)

```ini
# Server & Client Configuration
PORT=8080
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

# Business Communications
BUSINESS_EMAIL=vnbusinessservices@gmail.com

# Brevo Verified Sender Identity
EMAIL_FROM_NAME=V & N Business Services
EMAIL_FROM_ADDRESS=verified-sender@yourdomain.com

# Brevo Transactional Email API Key
BREVO_API_KEY=xkeysib-your-brevo-api-key-here

# Dedicated POSH Notification Mailbox (Must NOT fall back to BUSINESS_EMAIL)
POSH_NOTIFICATION_EMAIL=confidential-posh@yourdomain.com

# Optional Overrides & Public Contact Configuration
RATE_LIMIT_MAX=60
POSH_RATE_LIMIT_MAX=30
VITE_CONTACT_NUMBER=919716132723
VITE_WHATSAPP_NUMBER=919716132723
```

> [!WARNING]
> Never commit `.env` or any file containing real API keys or passwords to version control. The `.gitignore` file already excludes `.env`.

---

## 7. Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher

### Installation & Execution

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   Copy-Item .env.example .env
   # Open .env and insert your Brevo API key and sender identity
   ```

3. **Start development servers**:
   Local development requires running both the backend API and frontend dev server:

   ```bash
   # Terminal 1: Start Express backend API (Port 8080)
   npm run server

   # Terminal 2: Start Vite frontend server (Port 5173 with proxy to 8080)
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Preview production build**:
   ```bash
   npm run preview
   ```

6. **Run automated integration tests**:
   ```bash
   npm test
   # or: npm run test:api
   ```

### Local Access Endpoints
- **Frontend Application**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8080](http://localhost:8080)
- **API Health Check**: [http://localhost:8080/api/health](http://localhost:8080/api/health)

A healthy API response displays:
```json
{
  "status": "UP",
  "service": "V & N Business Services API",
  "architecture": "Email-Only",
  "emailService": {
    "provider": "Brevo",
    "isConfigured": true,
    "isPoshConfigured": true
  },
  "timestamp": "2026-12-01T02:00:00.000Z"
}
```

---

## 8. Email Integration & Troubleshooting

### How Brevo Integration Works
All email notifications are dispatched via HTTPS POST requests to `https://api.brevo.com/v3/smtp/email`. Authentication uses the `api-key` HTTP header. The service uses native Node.js `fetch` with a 15-second abort timeout.

### Diagnostics & Common Issues

1. **`HTTP 503: Service Unavailable` on form submission**:
   - **Cause**: Either `BREVO_API_KEY` is missing/empty, `EMAIL_FROM_ADDRESS` is missing or improperly formatted, or `POSH_NOTIFICATION_EMAIL` is missing on confidential POSH submissions.
   - **Resolution**: Verify `.env` configuration. Check `http://localhost:8080/api/health` to confirm `isConfigured: true`.

2. **`Brevo API rejected email dispatch (HTTP 400 / 401)` in server console**:
   - **HTTP 401**: The `BREVO_API_KEY` is invalid or inactive. Verify your key in the Brevo Dashboard (`SMTP & API > API Keys`).
   - **HTTP 400 (Invalid Sender)**: The `EMAIL_FROM_ADDRESS` does not match an authorized, verified sender identity in your Brevo account (`Senders & IP > Senders`).

3. **Brevo Authorized IP Restrictions**:
   - If your Brevo account has **Authorized IP Restrictions** enabled, API calls originating from dynamic hosting platforms (such as Vercel serverless functions with dynamic outbound IP pools) will be rejected with `HTTP 401/403: Unauthorized IP address`.
   - **Resolution**: In your Brevo account settings, ensure that transactional API calls from your hosting environment are permitted, or configure your Brevo API key permissions accordingly.

4. **Inspecting Server Logs**:
   The backend logs every submission lifecycle using structured stage markers:
   - `[Enquiry Stage]`: Standard enquiry lifecycle (`REQUEST_RECEIVED`, `TICKET_GENERATED`, `DISPATCHING_EMAIL`, `EMAIL_DISPATCH_SUCCEEDED`).
   - `[POSH Compliance Stage]`: Service D corporate enquiry lifecycle.
   - `[POSH Stage]`: Confidential POSH lifecycle (strictly scrubbed; never logs contact info or request bodies).
   - `[EmailService]`: Brevo API HTTP status and `messageId` tracking.

---

## 9. Deployment

The application is architected for deployment on **Vercel**.

### Deployment Architecture
- **Frontend**: Vite builds static assets into the `dist/` directory. Vercel serves these via its global Edge Network.
- **Backend API**: The serverless handler at `api/index.js` imports `server/app.js`. `vercel.json` rewrites all `/api/(.*)` requests directly to this function.

```json
{
  "version": 2,
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Production Setup Steps
1. Push code to the connected Git repository.
2. In the **Vercel Dashboard**, navigate to **Project Settings > Environment Variables** and configure:
   - `NODE_ENV`: `production`
   - `CLIENT_ORIGIN`: Your production domain (e.g., `https://your-domain.vercel.app`)
   - `BUSINESS_EMAIL`: Primary business notification inbox
   - `EMAIL_FROM_NAME`: Verified sender name
   - `EMAIL_FROM_ADDRESS`: Verified sender email in Brevo
   - `BREVO_API_KEY`: Production Brevo API key
   - `POSH_NOTIFICATION_EMAIL`: Designated confidential POSH recipient inbox
   - `VITE_CONTACT_NUMBER`: Public contact telephone number (used by frontend and backend; optional `CONTACT_NUMBER` overrides backend only)
   - `VITE_WHATSAPP_NUMBER`: Public contact WhatsApp number
3. Trigger a production build.
4. Verify deployment health at `https://<your-app>.vercel.app/api/health`.

---

## 10. Development Guidelines

Future developers contributing to this repository must observe the following constraints:

1. **Preserve Service Categorization**:
   - **Division A**: Construction & Technical Consultancy
   - **Division B**: Licensing & Statutory Compliance
   - **Division C**: HR, Business Advisory & Manpower
   - **Division D**: POSH Compliance (includes **Annual Return Filing** and **SHE BOX Registration**)
2. **Keep the Three Workflows Separated**: Never merge the confidential POSH support workflow with the corporate POSH compliance workflow.
3. **Strict Confidentiality for POSH**:
   - `POSH_NOTIFICATION_EMAIL` must never fall back to `BUSINESS_EMAIL`.
   - Never collect complaint narratives, allegations, or evidence through public forms.
   - Never send automated customer acknowledgement emails from the confidential POSH endpoint.
4. **No Unsanctioned Persistence**: Do not reintroduce MongoDB, Mongoose, or SQLite without an explicit architectural decision. The application is intentionally stateless and email-driven.
5. **Protect API Credentials**: Never expose `BREVO_API_KEY` to the frontend (`src/`). Vite only exposes variables prefixed with `VITE_` to client bundles; backend secrets must remain strictly in backend environment variables.
6. **Preserve Security Middleware**: All public endpoints must maintain rate limiting (`enquiryRateLimiter`, `poshRateLimiter`), input sanitization, honeypot traps, and length bounds.
7. **Adhere to CSS Token System**: Do not introduce utility CSS frameworks (Tailwind, Bootstrap) or inline styling overrides. Maintain the design tokens defined in `src/styles/`.
