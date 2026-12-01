import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Home } from './pages/Home/Home';
import './pages/Services/Services.css';
import './components/PoshComplianceEnquiryForm/PoshComplianceEnquiryForm.css';

// Route-level lazy loading for subpages
const About = lazy(() => import('./pages/About/About'));
const ServicesOverview = lazy(() => import('./pages/Services/ServicesOverview'));
const ServiceDetail = lazy(() => import('./pages/Services/ServiceDetail'));
const Contact = lazy(() => import('./pages/Contact/Contact'));
const PoshComplianceEnquiryPage = lazy(() => import('./pages/Posh/PoshComplianceEnquiryPage'));
const PoshEnquiryPage = lazy(() => import('./pages/Posh/PoshEnquiryPage'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

// Lightweight loading placeholder matching corporate theme
function PageFallback() {
  return (
    <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '36px', height: '36px', border: '3px solid #cbd5e1', borderTopColor: '#0c2340', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<Suspense fallback={<PageFallback />}><About /></Suspense>} />
          <Route path="services" element={<Suspense fallback={<PageFallback />}><ServicesOverview /></Suspense>} />
          <Route path="services/posh-compliance" element={<Navigate to="/services#posh-compliance" replace />} />
          <Route path="services/posh-compliance/enquiry" element={<Suspense fallback={<PageFallback />}><PoshComplianceEnquiryPage /></Suspense>} />
          <Route path="posh-compliance/enquiry" element={<Suspense fallback={<PageFallback />}><PoshComplianceEnquiryPage /></Suspense>} />
          <Route path="services/posh-compliance/:subId" element={<Suspense fallback={<PageFallback />}><ServiceDetail /></Suspense>} />
          <Route path="services/:serviceId" element={<Suspense fallback={<PageFallback />}><ServiceDetail /></Suspense>} />
          <Route path="services/municipal-licences/:subId" element={<Suspense fallback={<PageFallback />}><ServiceDetail /></Suspense>} />
          <Route path="services/pollution-control/:subId" element={<Suspense fallback={<PageFallback />}><ServiceDetail /></Suspense>} />
          <Route path="posh-support/enquiry" element={<Suspense fallback={<PageFallback />}><PoshEnquiryPage /></Suspense>} />
          <Route path="services/posh-support/enquiry" element={<Suspense fallback={<PageFallback />}><PoshEnquiryPage /></Suspense>} />
          <Route path="posh/enquiry" element={<Suspense fallback={<PageFallback />}><PoshEnquiryPage /></Suspense>} />
          <Route path="contact" element={<Suspense fallback={<PageFallback />}><Contact /></Suspense>} />
          <Route path="enquiry" element={<Suspense fallback={<PageFallback />}><Contact /></Suspense>} />
          <Route path="*" element={<Suspense fallback={<PageFallback />}><NotFound /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
