import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { serviceCategories } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import { WhatsAppButton } from '../../components/WhatsAppButton/WhatsAppButton';
import './Services.css';

export function ServicesOverview() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [hash]);

  return (
    <div className="services-page">
      {/* Banner */}
      <section className="services-banner">
        <div className="container">
          <span className="section-eyebrow">Service Catalog</span>
          <h1 className="services-main-title">Business, Construction, Licensing &amp; POSH Catalogue</h1>
          <p className="services-main-desc">
            Explore our multidisciplinary practices across construction, architectural planning, structural stability, statutory permissions, corporate HR advisory, and dedicated POSH compliance across Delhi and the National Capital Region.
          </p>
        </div>
      </section>

      {/* Categories Sections */}
      <section className="section">
        <div className="container">
          <div className="services-divisions-wrapper">
            {serviceCategories.map((cat) => (
              <div
                key={cat.id}
                id={cat.id}
                className={`division-section-block ${cat.isComingSoon ? 'division-block-soon' : ''}`}
              >
                {/* Division Header */}
                <div className="division-block-header">
                  <div className="division-header-top">
                    <span className="division-badge">Division {cat.letter}</span>
                    {cat.isComingSoon ? (
                      <span className="badge-coming-soon">Coming Soon</span>
                    ) : (
                      <span className="division-status-active">Active Service Division</span>
                    )}
                  </div>
                  <h2 className="division-block-title">{cat.title}</h2>
                  <p className="division-block-summary">{cat.description}</p>
                </div>

                {/* Notice for HR */}
                {cat.isComingSoon && (
                  <div className="coming-soon-banner">
                    <span className="soon-icon" aria-hidden="true">ℹ️</span>
                    <p>
                      <strong>Upcoming Division Notice:</strong> HR &amp; Advisory services are currently in structural planning and will be released in subsequent project phases. They are not currently available for live enquiries through the website.
                    </p>
                  </div>
                )}

                {/* Items Grid */}
                <div className="division-items-grid">
                  {cat.items.map((item) => {
                    const hasSubmenu = Boolean(item.children && item.children.length > 0);

                    return (
                      <div
                        key={item.id}
                        className={`service-detail-card ${cat.isComingSoon ? 'card-soon' : ''}`}
                      >
                        <div className="service-card-top">
                          <h3 className="service-card-title">{item.title}</h3>
                          {cat.isComingSoon && (
                            <span className="mini-badge-soon">Coming Soon</span>
                          )}
                        </div>

                        <p className="service-card-desc">
                          {item.summary || (cat.isComingSoon
                            ? 'Corporate advisory service scheduled for activation in upcoming phases.'
                            : 'Professional consultancy and documentation advisory available through our Delhi office.')}
                        </p>

                        {hasSubmenu && (
                          <div className="submenu-children-block">
                            <span className="sub-authority-label">Covered Authorities:</span>
                            <ul className="sub-children-pills">
                              {item.children.map((child) => (
                                <li key={child.id} className="sub-pill">
                                  <Link to={child.path} className="sub-pill-link">
                                    <strong>{child.title}</strong>
                                    {child.fullName && (
                                      <span className="pill-name"> — {child.fullName}</span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="service-card-actions">
                          {cat.isComingSoon ? (
                            <span className="soon-text-placeholder">Planned Service Item</span>
                          ) : (
                            <div className="service-card-btn-group">
                              <Link to={item.path} className="btn btn-outline btn-xs">
                                View Scope
                              </Link>
                              {item.requiresDedicatedRoute ? (
                                <Link
                                  to={item.path}
                                  className="btn btn-secondary btn-xs"
                                  title="Confidential dedicated advisory channel"
                                >
                                  Confidential Scope
                                </Link>
                              ) : (
                                <Link
                                  to={item.enquiryPath || `/contact?service=${item.id}`}
                                  className="btn btn-primary btn-xs"
                                >
                                  Make an Enquiry
                                </Link>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Consultation Note */}
          <div className="services-footer-banner">
            <div>
              <h3 className="footer-banner-heading">Need Assistance with Construction, Licences, HR or POSH Compliance?</h3>
              <p className="footer-banner-sub">
                Our office at {siteConfig.address.full} provides personalized advisory for engineering consultancy, statutory permissions (MCD, MCG, DPCC, HSPCB), corporate HR workflows, and dedicated POSH compliance.
              </p>
              <div className="services-footer-contact-links">
                {siteConfig.contact.isConfigured() && (
                  <span>Phone: <a href={siteConfig.contact.phoneLink}>{siteConfig.contact.phoneDisplay}</a></span>
                )}
                <span>Email: <a href={siteConfig.contact.emailLink}>{siteConfig.contact.email}</a></span>
              </div>
            </div>
            <div className="services-footer-banner-actions">
              <Link to="/contact" className="btn btn-secondary">
                Submit an Enquiry
              </Link>
              <WhatsAppButton />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ServicesOverview;
