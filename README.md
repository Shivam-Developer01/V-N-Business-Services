# V & N Business Services

### A. Project Overview
V & N Business Services is a corporate advisory and consulting firm operating across Delhi-NCR. This website is a modern, responsive, service-based informational and enquiry-generation platform covering Construction & Technical Advisory, Licensing & Statutory Compliance, and HR & Business Advisory.

**Architecture Note**: The backend enquiry processing architecture is strictly **email-only** using the **Brevo Transactional Email API**. There is **no database** (no MongoDB Atlas, no local MongoDB, and no external store). All submissions are verified, assigned an official tracking ticket, and dispatched immediately to the business team's inbox via Brevo.

### B. Technology Stack
- **Frontend**: React 19, React Router v7, Vite 8, pure CSS design tokens.
- **Backend**: Node.js, Express 5, Brevo Transactional Email API, Helmet, CORS, Express-Rate-Limit.
- **Deployment Platform**: Vercel (static frontend hosting + serverless function API).

### C. Project Architecture
- **Frontend**: Built with React and Vite. Client-side navigation is handled by React Router with route-level lazy loading (`Suspense`). API interactions use relative paths (`/api/*`).
- **Backend**: Express application providing route-level rate limiting, strict request sanitization, metadata resolution, and cryptographic ticket generation.
- **Email Processing**: Submissions trigger synchronous transactional email dispatch via Brevo REST API v3. A success response (`201 Created`) is returned only after the Brevo API accepts the message.
- **Vercel Serverless Entry**: `api/index.js` routes all `/api/*` requests directly to the Express application without persistent daemon overhead.

### D. Important File Structure
```text
├── api/
│   └── index.js              # Vercel serverless function entry point
├── public/                   # Public assets (favicon.svg, icons)
├── server/
│   ├── app.js                # Express app setup, security headers, CORS & routes
│   ├── index.js              # Local HTTP development server entry (app.listen)
│   ├── config/
│   │   ├── env.js            # Environment variable validation & helper methods
│   │   └── servicesCatalog.js# Authoritative service definitions & validation rules
│   ├── middleware/
│   │   ├── rateLimiter.js    # Rate limiting for general and POSH endpoints
│   │   ├── validateEnquiry.js# Validation & sanitization for standard enquiries
│   │   ├── validatePoshComplianceEnquiry.js # Service D POSH compliance validation
│   │   └── validatePoshRequest.js # Privacy checks & validation for POSH requests
│   ├── routes/
│   │   ├── enquiryRoutes.js  # /api/health and /api/enquiries endpoints
│   │   ├── poshComplianceRoutes.js # Service D /api/posh-compliance-enquiries endpoint
│   │   └── poshRoutes.js     # Dedicated /api/posh-enquiries endpoint
│   └── services/
│       ├── emailService.js   # Brevo Transactional Email client & HTML email templates
│       └── ticketService.js  # Cryptographic ticket (VN-*) & POSH reference generator
├── src/
│   ├── components/           # Reusable UI (Header, Footer, EnquiryForm, PoshForms)
│   ├── config/               # Frontend servicesData and siteConfig
│   ├── pages/                # Routable pages (Home, About, Services, Contact, POSH)
│   ├── styles/               # CSS reset and tokens
│   ├── App.jsx               # React Router route registry
│   └── main.jsx              # Frontend client mount
├── .env.example              # Template for environment configuration
├── package.json              # Project dependencies and run scripts
├── vercel.json               # Vercel route rewrites (API routing & SPA fallback)
└── vite.config.js            # Vite build configuration and dev proxy
```

### E. How to Run Locally
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Add your SMTP credentials and configuration in .env
   ```
3. **Start development servers**:
   ```bash
   # Terminal 1: Start Express backend API (port 8080)
   npm run server

   # Terminal 2: Start Vite frontend dev server (port 5173 with proxy to 8080)
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

### F. Environment Variables
Source of truth: `.env.example`. Required environment variables:
- `NODE_ENV`: `development` or `production`.
- `PORT`: Port for Express local server (default: `8080`).
- `CLIENT_ORIGIN`: Allowed origin for CORS (e.g., `http://localhost:5173` or Vercel URL).
- `BUSINESS_EMAIL`: Primary inbox for general & POSH compliance enquiry notifications.
- `EMAIL_FROM_NAME`: Verified sender name in Brevo (e.g., `"V & N Business Services"`).
- `EMAIL_FROM_ADDRESS`: Verified sender email in Brevo (e.g., `contact@yourdomain.com`).
- `BREVO_API_KEY`: API key from Brevo dashboard (`xkeysib-...`).
- `POSH_NOTIFICATION_EMAIL`: Dedicated confidential recipient for POSH complaint follow-ups.
- `VITE_WHATSAPP_NUMBER`: Public client WhatsApp contact number (optional).

*Security Note*: Real credentials must be stored strictly in `.env` locally or in Vercel project settings. Never commit `.env` to Git.

### G. Enquiry Workflow
1. **Standard Enquiries**: Customer submits form → backend validation & sanitization (`validateEnquiry`) → cryptographic ticket generated (`VN-YYYYMMDD-XXXXXX`) → email dispatched to `BUSINESS_EMAIL` → `201 Created` returned with ticket ID.
2. **Dedicated POSH Workflow**: Confidential request submitted via `/posh-support/enquiry` → strict privacy validation (allegation/narrative prohibited) → reference ID generated (`VN-POSH-YYYYMMDD-XXXXXX`) → notification dispatched **strictly** to `POSH_NOTIFICATION_EMAIL`. **POSH notifications never fall back to `BUSINESS_EMAIL`**.

### H. Deployment Note
The project is configured for one-click deployment on **Vercel**. Build command: `npm run build`, output directory: `dist`. Add all environment variables from `.env.example` in **Vercel Dashboard → Project Settings → Environment Variables**.
