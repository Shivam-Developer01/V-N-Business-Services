import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { findServiceByPath, serviceCategories } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import './Services.css';

export function ServiceDetail() {
  const location = useLocation();
  const serviceInfo = findServiceByPath(location.pathname);

  // Match details or fall back
  let item = null;
  let title = 'Service Information';
  let category = null;
  let isComingSoon = false;
  let fullName = '';
  let parentItem = null;
  let description = '';
  let covers = [];
  let disclaimer = '';
  let serviceId = '';

  if (serviceInfo) {
    item = serviceInfo.item;
    title = item.title;
    category = serviceInfo.category;
    isComingSoon = item.isComingSoon || category.isComingSoon;
    fullName = item.fullName || '';
    parentItem = serviceInfo.parentItem;
    description = item.description || item.summary || '';
    covers = item.covers || [];
    disclaimer = item.disclaimer || '';
    serviceId = item.id;
  } else {
    // Fallback extraction
    const segments = location.pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1] || 'Service';
    title = lastSegment
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    serviceId = lastSegment;
  }

  return (
    <div className="service-detail-page">
      {/* Breadcrumb Header */}
      <section className="service-detail-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb navigation">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services">Services</Link>
            {category && (
              <>
                <span className="crumb-sep">/</span>
                <Link to={category.path} className="crumb-category">
                  {category.shortTitle}
                </Link>
              </>
            )}
            {parentItem && (
              <>
                <span className="crumb-sep">/</span>
                <Link to={parentItem.path} className="crumb-parent">
                  {parentItem.title}
                </Link>
              </>
            )}
            <span className="crumb-sep">/</span>
            <span className="crumb-current">{title}</span>
          </nav>

          <div className="service-hero-main">
            <div className="service-hero-badges">
              {category && (
                <span className="division-badge">Division {category.letter}</span>
              )}
              {isComingSoon && (
                <span className="badge-coming-soon">Coming Soon</span>
              )}
            </div>
            <h1 className="service-detail-title">
              {title}
              {fullName && <span className="service-detail-fullname"> ({fullName})</span>}
            </h1>
            {category && (
              <p className="service-hero-division-name">
                Division {category.letter}: <strong>{category.title}</strong>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Main Service Content */}
      <section className="section">
        <div className="container container-narrow">
          {isComingSoon ? (
            <div className="placeholder-card coming-soon-notice-card">
              <div className="notice-icon" aria-hidden="true">⏳</div>
              <h2 className="notice-title">Service Under Preparation</h2>
              <p className="notice-text">
                This advisory service is part of Division C (HR &amp; Advisory) and is scheduled for rollout in subsequent phases. It is not currently available for live enquiry or onboarding.
              </p>
              <div className="notice-actions">
                <Link to="/services" className="btn btn-outline">
                  &larr; Back to Services Directory
                </Link>
              </div>
            </div>
          ) : (
            <div className="service-detail-card-main">
              {/* Service Description */}
              <div className="detail-section-block">
                <h2 className="detail-section-title">Service Overview</h2>
                <p className="detail-body-text">{description}</p>
              </div>

              {/* What the Service Covers */}
              {covers && covers.length > 0 && (
                <div className="detail-section-block">
                  <h3 className="detail-section-subtitle">What This Service Generally Covers</h3>
                  <ul className="detail-covers-list">
                    {covers.map((point, idx) => (
                      <li key={idx} className="detail-cover-item">
                        <span className="cover-check" aria-hidden="true">✔</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer for Structural Stability or specialized audits */}
              {disclaimer && (
                <div className="service-disclaimer-box" role="note">
                  <span className="disclaimer-badge">Important Assessment Note</span>
                  <p>{disclaimer}</p>
                </div>
              )}

              {/* Sub-authorities if this is a parent service (like Municipal Licences or Pollution Control) */}
              {item && item.children && item.children.length > 0 && (
                <div className="detail-section-block">
                  <h3 className="detail-section-subtitle">Jurisdictional Authorities</h3>
                  <div className="detail-sub-grid">
                    {item.children.map((child) => (
                      <div key={child.id} className="sub-authority-card">
                        <div className="sub-card-header">
                          <h4 className="sub-card-title">{child.title}</h4>
                          {child.fullName && (
                            <span className="sub-card-full">({child.fullName})</span>
                          )}
                        </div>
                        <p className="sub-card-desc">{child.summary}</p>
                        <div className="sub-card-actions">
                          <Link to={child.path} className="btn btn-outline btn-sm">
                            View {child.title} Details
                          </Link>
                          <Link
                            to={`/contact?service=${child.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Enquire for {child.title}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Service Meta Details */}
              <div className="detail-meta-box">
                <h3 className="meta-box-title">Practice Information</h3>
                <ul className="meta-list">
                  <li>
                    <strong>Jurisdiction &amp; Territory:</strong> Delhi &amp; National Capital Region (NCR)
                  </li>
                  <li>
                    <strong>Consultancy Office:</strong> {siteConfig.address.full}
                  </li>
                  {siteConfig.contact.isConfigured() && (
                    <li>
                      <strong>Telephone:</strong>{' '}
                      <a href={siteConfig.contact.phoneLink} className="meta-link">
                        {siteConfig.contact.phoneDisplay}
                      </a>
                    </li>
                  )}
                  <li>
                    <strong>Direct Email:</strong>{' '}
                    <a href={siteConfig.contact.emailLink} className="meta-link">
                      {siteConfig.contact.email}
                    </a>
                  </li>
                </ul>
              </div>

              {/* Action Banner */}
              {item && item.requiresDedicatedRoute ? (
                <div
                  className="service-enquiry-banner dedicated-route-banner"
                  role="region"
                  aria-label="Confidential Enquiry Route"
                >
                  <div className="enquiry-banner-text dedicated-banner-left">
                    <span className="dedicated-badge-pill">Dedicated Advisory Workflow</span>
                    <h2 className="dedicated-section-title">POSH Policy &amp; Complaint Support</h2>
                    <h3 className="enquiry-banner-heading dedicated-subheading">
                      <span className="status-indicator-dot" aria-hidden="true"></span>
                      Discreet POSH Follow-up Available
                    </h3>
                    <p className="enquiry-banner-desc dedicated-desc">
                      Matters involving workplace sexual harassment policies and complaint support require confidential handling and are strictly separated from our generic enquiry system.
                    </p>
                    <div className="dedicated-confidentiality-notice">
                      <span className="notice-shield-icon" aria-hidden="true">🔒</span>
                      <p className="dedicated-route-note">
                        Please use our dedicated, discreet follow-up route to schedule a confidential discussion with an authorized senior advisor, without submitting sensitive allegation narratives or evidence on public forms.
                      </p>
                    </div>
                  </div>
                  <div className="enquiry-banner-actions dedicated-banner-actions">
                    <Link
                      to="/posh-support/enquiry"
                      className="btn btn-secondary btn-dedicated-action"
                      id="posh-dedicated-cta"
                    >
                      Request Discreet POSH Follow-up &rarr;
                    </Link>
                    {siteConfig.contact.isConfigured() && (
                      <a
                        href={siteConfig.contact.phoneLink}
                        className="btn btn-outline btn-dedicated-action"
                      >
                        <span className="btn-phone-icon" aria-hidden="true">📞</span>
                        Direct Phone ({siteConfig.contact.phoneDisplay})
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="service-enquiry-banner">
                  <div className="enquiry-banner-text">
                    <h3 className="enquiry-banner-heading">Need Assistance with {title}?</h3>
                    <p className="enquiry-banner-desc">
                      Submit an enquiry to share your requirements, or connect with our advisory desk directly.
                    </p>
                  </div>
                  <div className="enquiry-banner-actions">
                    <Link
                      to={item?.enquiryPath || `/contact?service=${serviceId}`}
                      className="btn btn-secondary"
                    >
                      Make an Enquiry
                    </Link>
                    <Link
                      to={category ? category.path : '/services'}
                      className="btn btn-outline"
                    >
                      &larr; Back to {category ? category.shortTitle : 'Catalogue'}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ServiceDetail;
