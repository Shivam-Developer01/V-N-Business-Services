import React from 'react';
import { Link } from 'react-router-dom';
import { PoshEnquiryForm } from '../../components/PoshEnquiryForm/PoshEnquiryForm';
import { siteConfig } from '../../config/siteConfig';

export function PoshEnquiryPage() {
  return (
    <div className="posh-enquiry-page">
      {/* Hero Header with Breadcrumbs */}
      <section className="service-detail-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb navigation">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services">Services</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services#hr-advisory">HR &amp; Advisory</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services/posh-support">POSH Support</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">Discreet Follow-up</span>
          </nav>

          <div className="service-hero-main">
            <div className="service-hero-badges">
              <span className="division-badge">Division C: HR &amp; Advisory</span>
              <span className="badge-coming-soon" style={{ backgroundColor: '#1e3a8a', color: '#ffffff' }}>
                Confidential Channel
              </span>
            </div>
            <h1 className="service-detail-title">
              POSH Policy &amp; Complaint Support
            </h1>
            <p className="service-hero-division-name">
              Dedicated Follow-up Request Channel &bull; <strong>V &amp; N Business Services</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Main Form Section */}
      <section className="section" style={{ backgroundColor: '#f8fafc', padding: '2.5rem 0 4rem 0' }}>
        <div className="container container-narrow">
          <PoshEnquiryForm />

          {/* Discreet Advisory Disclaimer */}
          <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8125rem', color: '#64748b', lineHeight: 1.6 }}>
            <strong>Operational Advisory Safeguard:</strong> This channel is managed directly by authorized senior advisors at V &amp; N Business Services ({siteConfig.address.full}). We provide procedural guidance on POSH compliance, Internal Committee constitution, and workplace policy frameworks.
            {siteConfig.contact.isConfigured() && (
              <>
                {' '}For immediate telephone assistance, you may reach our office desk directly at <a href={siteConfig.contact.phoneLink} style={{ color: '#0c2340', fontWeight: 600 }}>{siteConfig.contact.phoneDisplay}</a>.
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default PoshEnquiryPage;
