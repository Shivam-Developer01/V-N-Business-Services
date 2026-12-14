import React from 'react';
import { siteConfig } from '../../config/siteConfig';
import { WhatsAppButton } from '../../components/WhatsAppButton/WhatsAppButton';
import { EnquiryForm } from '../../components/EnquiryForm/EnquiryForm';
import './Contact.css';

export function Contact() {
  return (
    <div className="contact-page">
      {/* Banner */}
      <section className="contact-hero">
        <div className="container">
          <span className="section-eyebrow">Client Communications &amp; Enquiries</span>
          <h1 className="contact-title">Contact &amp; Service Enquiry Desk</h1>
          <p className="contact-lead">
            Connect with V &amp; N Business Services for construction and technical consultancy, licensing and statutory compliance, HR and business advisory, and specialised POSH compliance support.
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="section">
        <div className="container">
          <div className="contact-page-layout">
            {/* Left Column: Reusable Functional Enquiry Form */}
            <div className="enquiry-form-column">
              <EnquiryForm />
            </div>

            {/* Right Column: Office & Direct Contact Channels */}
            <div className="contact-details-column">
              {/* Office Address Card */}
              <div className="contact-channel-card">
                <div className="channel-icon" aria-hidden="true">📍</div>
                <h3 className="channel-title">{siteConfig.address.label}</h3>
                <p className="channel-desc">
                  Consultations, document verifications, and technical assessments are coordinated through our office:
                </p>
                <address className="channel-address-box">
                  <strong>{siteConfig.companyName}</strong>
                  <span>{siteConfig.address.full}</span>
                </address>
                <div className="channel-meta-tag">
                  Jurisdiction: Delhi &amp; National Capital Region (NCR)
                </div>
              </div>

              {/* Direct Telephone Channel */}
              <div className="contact-channel-card">
                <div className="channel-icon" aria-hidden="true">📞</div>
                <h3 className="channel-title">Direct Telephone Desk</h3>
                <p className="channel-desc">
                  Speak directly with our consultancy team for immediate questions:
                </p>
                <div className="channel-action-row">
                  {siteConfig.contact.isConfigured() ? (
                    <a href={siteConfig.contact.phoneLink} className="channel-phone-btn">
                      📞 {siteConfig.contact.phoneDisplay}
                    </a>
                  ) : (
                    <span className="channel-hint">Telephone contact is currently being updated.</span>
                  )}
                </div>
                <span className="channel-hint">Available for commercial &amp; licensing enquiries</span>
              </div>

              {/* Direct Email Channel */}
              <div className="contact-channel-card">
                <div className="channel-icon" aria-hidden="true">✉️</div>
                <h3 className="channel-title">Business Email</h3>
                <p className="channel-desc">
                  Send your project requirements or document checklists directly:
                </p>
                <div className="channel-action-row">
                  <a href={siteConfig.contact.emailLink} className="channel-email-btn">
                    {siteConfig.contact.email}
                  </a>
                </div>
                <span className="channel-hint">Monitored for corporate client enquiries</span>
              </div>

              {/* WhatsApp Instant Channel */}
              <div className="contact-channel-card">
                <div className="channel-icon" aria-hidden="true">💬</div>
                <h3 className="channel-title">WhatsApp Support Channel</h3>
                <p className="channel-desc">
                  Initiate a quick conversation with our advisory desk via WhatsApp:
                </p>
                <div className="channel-action-row">
                  <WhatsAppButton />
                </div>
                <span className="channel-hint">
                  {siteConfig.whatsapp.isConfigured()
                    ? `Opens WhatsApp with prefilled message '${siteConfig.whatsapp.defaultMessage}' to ${siteConfig.whatsapp.displayNumber}`
                    : 'WhatsApp contact channel is currently being configured'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;
