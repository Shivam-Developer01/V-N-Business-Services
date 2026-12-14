import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { serviceCategories } from '../../config/servicesData';
import logoImg from '../../assets/logo.jpeg';
import './Footer.css';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-container">
        <div className="footer-top-grid">
          {/* Brand & Address Column */}
          <div className="footer-brand-col">
            <div className="footer-brand-header">
              <img src={logoImg} alt={siteConfig.companyName} className="footer-brand-logo" />
              <div className="footer-brand-title">{siteConfig.companyName}</div>
            </div>
            <p className="footer-brand-tagline">
              Providing professional construction and technical consultancy, municipal licensing, statutory compliance, and HR &amp; advisory services across Delhi &amp; NCR.
            </p>
            <div className="footer-address-card">
              <span className="address-label">{siteConfig.address.label}</span>
              <address className="address-content">
                {siteConfig.address.full}
              </address>
              <div className="footer-contact-details">
                {siteConfig.contact.isConfigured() && (
                  <div className="footer-contact-row">
                    <span className="f-icon" aria-hidden="true">📞</span>
                    <span>Phone: </span>
                    <a href={siteConfig.contact.phoneLink} className="footer-contact-link">
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </div>
                )}
                <div className="footer-contact-row">
                  <span className="f-icon" aria-hidden="true">✉️</span>
                  <span>Email: </span>
                  <a href={siteConfig.contact.emailLink} className="footer-contact-link">
                    {siteConfig.contact.email}
                  </a>
                </div>
                {siteConfig.whatsapp.isConfigured() && (
                  <div className="footer-contact-row">
                    <span className="f-icon" aria-hidden="true">💬</span>
                    <span>WhatsApp: </span>
                    <a
                      href={siteConfig.whatsapp.getWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-contact-link"
                    >
                      {siteConfig.whatsapp.displayNumber}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/services">Services Overview</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us / Enquiry</Link>
              </li>
            </ul>
          </div>

          {/* Service Divisions Column */}
          <div className="footer-services-col">
            <h4 className="footer-col-title">Service Divisions</h4>
            <ul className="footer-services-list">
              <li className="footer-service-item">
                <Link to="/services#construction-technical" className="footer-cat-link">
                  A. Construction &amp; Technical
                </Link>
              </li>
              <li className="footer-service-item">
                <Link to="/services#licensing-compliance" className="footer-cat-link">
                  B. Licensing &amp; Statutory Compliance
                </Link>
              </li>
              <li className="footer-service-item">
                <Link to="/services#hr-advisory" className="footer-cat-link">
                  C. HR, Business Advisory &amp; Manpower
                </Link>
              </li>
              <li className="footer-service-item">
                <Link to="/services#posh-compliance" className="footer-cat-link">
                  D. POSH Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom-bar">
          <p className="footer-copyright">
            &copy; {currentYear} {siteConfig.companyName}. All rights reserved.
          </p>
          <p className="footer-phase-note">
            Business, Construction &amp; Licensing Consultancy &bull; Based in Delhi
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
