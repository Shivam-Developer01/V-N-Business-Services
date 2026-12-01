import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PoshComplianceEnquiryForm } from '../../components/PoshComplianceEnquiryForm/PoshComplianceEnquiryForm';
import { siteConfig } from '../../config/siteConfig';
import '../Services/Services.css';

export function PoshComplianceEnquiryPage() {
  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get('service') || '';

  return (
    <div className="posh-compliance-enquiry-page">
      {/* Hero Header with Breadcrumbs */}
      <section className="service-detail-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb navigation">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services">Services</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services#posh-compliance">POSH Compliance</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">Business Enquiry</span>
          </nav>

          <div className="service-hero-main">
            <div className="service-hero-badges">
              <span className="division-badge">Division D: POSH Compliance</span>
              <span className="division-status-active">Organizational Scope</span>
            </div>
            <h1 className="service-detail-title">
              POSH Compliance Service Enquiry
            </h1>
            <p className="service-hero-division-name">
              Statutory Governance &amp; Policy Support &bull; <strong>{siteConfig.companyName}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Main Form Section */}
      <section className="section" style={{ backgroundColor: '#f8fafc', padding: '2.5rem 0 4rem 0' }}>
        <div className="container container-narrow">
          <PoshComplianceEnquiryForm initialSelectedService={requestedService} />

          {/* Separation Notice */}
          <div style={{ marginTop: '2rem', padding: '1rem 1.25rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8125rem', color: '#64748b', lineHeight: 1.6 }}>
            <strong>Confidential Advisory Clarification:</strong> This enquiry route is exclusively for organizations seeking assistance with policies, committee constitution, annual return filings, notices, posters, workforce training, and SHe-Box registration. For discreet individual or complaint-specific support, please access our separate <Link to="/posh-support/enquiry" style={{ color: '#0c2340', fontWeight: 600, textDecoration: 'underline' }}>Confidential POSH Policy &amp; Complaint Support Channel</Link> under HR &amp; Advisory.
          </div>
        </div>
      </section>
    </div>
  );
}

export default PoshComplianceEnquiryPage;
