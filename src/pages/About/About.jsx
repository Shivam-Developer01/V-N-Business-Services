import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import './About.css';

export function About() {
  return (
    <div className="about-page">
      {/* Header Banner */}
      <section className="about-hero">
        <div className="container">
          <span className="section-eyebrow">Corporate Profile</span>
          <h1 className="about-title">About V &amp; N Business Services</h1>
          <p className="about-lead">
            A Delhi-based consultancy firm specializing in technical construction advisory, statutory municipal permissions, and regulatory compliance.
          </p>
        </div>
      </section>

      {/* Main Narrative */}
      <section className="section">
        <div className="container container-narrow">
          <div className="about-block">
            <h2 className="about-heading">Firm Overview</h2>
            <p>
              <strong>V &amp; N Business Services</strong> is established to provide integrated advisory services that bridge technical engineering requirements and statutory governmental regulations. Located at <strong>{siteConfig.address.full}</strong>, the firm serves developers, corporate entities, commercial establishments, and industrial units across Delhi and the wider National Capital Region.
            </p>
            <p>
              Navigating municipal regulations, environmental mandates, and structural safety norms demands localized statutory knowledge alongside rigorous technical competence. V &amp; N Business Services offers structured guidance throughout every stage of project development and statutory filings.
            </p>
          </div>

          <div className="about-pillars-grid">
            <div className="pillar-card">
              <div className="pillar-letter">A</div>
              <h3 className="pillar-title">Technical &amp; Engineering Consultancy</h3>
              <p className="pillar-text">
                Providing architectural guidance, structural engineering assessments, renovation advisory, and authorized structural stability certifications for built environments.
              </p>
            </div>

            <div className="pillar-card">
              <div className="pillar-letter">B</div>
              <h3 className="pillar-title">Statutory &amp; Municipal Licensing</h3>
              <p className="pillar-text">
                Assisting enterprises with municipal corporation permissions (MCD, MCG, MCF), pollution control consents (DPCC, HSPCB), factory licenses, and labor registrations.
              </p>
            </div>

            <div className="pillar-card">
              <div className="pillar-letter">C</div>
              <h3 className="pillar-title">HR &amp; Advisory</h3>
              <p className="pillar-text">
                Assisting organisations with payroll processing, candidate sourcing, departmental audits, workplace policies, manpower supply, and commercial agreement drafting.
              </p>
            </div>

            <div className="pillar-card">
              <div className="pillar-letter">D</div>
              <h3 className="pillar-title">POSH Compliance</h3>
              <p className="pillar-text">
                Providing comprehensive organizational assistance with POSH policy development, annual return filing, compliance advisory, departmental notices and communication, statutory POSH posters, and organizational training and guidance.
              </p>
            </div>
          </div>

          <div className="about-block about-location-block">
            <h2 className="about-heading">Official Office &amp; Operations</h2>
            <p>
              All operational advisory, document verifications, and client consultations are coordinated through our Delhi office:
            </p>
            <div className="about-address-box">
              <div className="address-marker">📍</div>
              <div>
                <strong>{siteConfig.companyName}</strong>
                <p>Office Address: {siteConfig.address.full}</p>
                <p style={{ marginTop: '4px', fontSize: '0.8125rem' }}>
                  {siteConfig.contact.isConfigured() && (
                    <>
                      Telephone: <a href={siteConfig.contact.phoneLink} style={{ color: 'var(--color-primary-navy)', fontWeight: 600 }}>{siteConfig.contact.phoneDisplay}</a> &bull;{' '}
                    </>
                  )}
                  Email: <a href={siteConfig.contact.emailLink} style={{ color: 'var(--color-primary-navy)', fontWeight: 600 }}>{siteConfig.contact.email}</a>
                </p>
              </div>
            </div>
            <div className="about-cta-row">
              <Link to="/services" className="btn btn-primary">
                View Service Divisions
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact Office
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
