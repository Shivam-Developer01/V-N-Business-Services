import React from 'react';
import { Link } from 'react-router-dom';
import { serviceCategories } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import { WhatsAppButton } from '../../components/WhatsAppButton/WhatsAppButton';
import { PoshComplianceEnquiryForm } from '../../components/PoshComplianceEnquiryForm/PoshComplianceEnquiryForm';
import poshHeroImg from '../../assets/homepage/posh-compliance.jpeg';
import './PoshCompliancePage.css';

export function PoshCompliancePage() {
  const poshCategory = serviceCategories.find((cat) => cat.id === 'posh-compliance');
  const offerings = poshCategory ? poshCategory.items : [];

  return (
    <div className="posh-service-page">
      {/* 1. Breadcrumbs & Hero Header */}
      <section className="service-detail-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb navigation">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/services">Services</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">POSH Compliance</span>
          </nav>

          <div className="service-hero-main">
            <div className="service-hero-badges">
              <span className="division-badge">Division D</span>
              <span className="division-status-active">Active Service Division</span>
              <span className="badge-confidential">Corporate Compliance</span>
            </div>
            <h1 className="service-detail-title">
              Prevention of Sexual Harassment (POSH) Compliance Services
            </h1>
            <p className="service-hero-division-name">
              Statutory Advisory &amp; Workplace Governance &bull; <strong>{siteConfig.companyName}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Professional Introduction with POSH Visual */}
      <section className="section posh-intro-section">
        <div className="container">
          <div className="posh-intro-grid">
            <div className="posh-intro-content">
              <span className="section-eyebrow">Workplace Safety &amp; Statutory Governance</span>
              <h2 className="posh-intro-title">
                Structured POSH Support for Commercial Establishments
              </h2>
              <p className="posh-intro-lead">
                Every commercial establishment, corporate office, industrial plant, and service enterprise employing personnel is legally required to implement a robust framework under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.
              </p>
              <p className="posh-intro-text">
                <strong>V &amp; N Business Services</strong> assists organisations throughout Delhi and the National Capital Region in establishing clear workplace policies, constituting Internal Committees (IC), conducting employee sensitisation, preparing annual return filings, and communicating with statutory district departments.
              </p>
              <div className="posh-intro-callout">
                <span className="callout-icon" aria-hidden="true">📋</span>
                <div>
                  <strong>Organizational Compliance Support:</strong> We assist employers with corporate policy framing, IC external member advisory, employee workshops, and official annual filings.
                </div>
              </div>
            </div>

            <div className="posh-intro-visual">
              <div className="posh-visual-card">
                <img
                  src={poshHeroImg}
                  alt="POSH Compliance, policy formulation, and workplace safeguarding"
                  className="posh-visual-img"
                  loading="eager"
                />
                <div className="posh-visual-caption">
                  <span className="caption-badge">Division D Scope</span>
                  <span className="caption-text">End-to-End POSH Framework Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Six Core Service Offerings */}
      <section className="section section-subtle" id="offerings">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Scope of Assistance</span>
            <h2 className="section-title">POSH Compliance Offerings</h2>
            <p className="section-description mx-auto">
              Our structured advisory covers all essential statutory obligations required to maintain compliant and safeguarded workplaces.
            </p>
          </div>

          <div className="posh-offerings-grid">
            {offerings.map((item, index) => (
              <div key={item.id} className="posh-offering-card">
                <div className="offering-header">
                  <div className="offering-num-badge">0{index + 1}</div>
                  <span className="offering-scope-badge">Statutory Scope</span>
                </div>
                <h3 className="offering-title">{item.title}</h3>
                <p className="offering-summary">{item.summary}</p>
                <p className="offering-desc">{item.description}</p>
                
                {item.covers && (
                  <div className="offering-covers-wrap">
                    <span className="offering-covers-label">Key Aspects Covered:</span>
                    <ul className="offering-covers-list">
                      {item.covers.map((cov, cIdx) => (
                        <li key={cIdx} className="offering-cover-item">
                          <span className="cover-dot" aria-hidden="true">✔</span>
                          <span>{cov}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="offering-card-footer">
                  <Link
                    to={`/services/posh-compliance/enquiry?service=${encodeURIComponent(item.title)}`}
                    className="btn btn-primary btn-xs"
                    title="Enquire regarding this POSH offering"
                  >
                    Enquire for {item.shortTitle} &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How Organisations Can Get Support */}
      <section className="section" id="how-we-support">
        <div className="container container-narrow">
          <div className="section-header text-center">
            <span className="section-eyebrow">Engagement Process</span>
            <h2 className="section-title">How Organisations Can Get Support</h2>
            <p className="section-description mx-auto">
              A transparent, structured procedure designed to help leadership and HR teams achieve complete statutory readiness without operational disruption.
            </p>
          </div>

          <div className="support-steps-list">
            <div className="support-step-item">
              <div className="step-marker">1</div>
              <div className="step-body">
                <h3 className="step-title">Initial Compliance Consultation</h3>
                <p className="step-desc">
                  Submit an enquiry detailing your enterprise size, workforce composition, existing policies, and multi-location structure for tailored compliance evaluation.
                </p>
              </div>
            </div>

            <div className="support-step-item">
              <div className="step-marker">2</div>
              <div className="step-body">
                <h3 className="step-title">Compliance Gap Assessment &amp; Planning</h3>
                <p className="step-desc">
                  We identify required statutory requirements—from Internal Committee (IC) constitution and mandatory posters to policy drafting and annual filing deadlines with local district authorities.
                </p>
              </div>
            </div>

            <div className="support-step-item">
              <div className="step-marker">3</div>
              <div className="step-body">
                <h3 className="step-title">Implementation &amp; Sensitisation</h3>
                <p className="step-desc">
                  Our team coordinates policy finalisation, Internal Committee orientation, employee training sessions, and the deployment of compliant bilingual statutory display posters.
                </p>
              </div>
            </div>

            <div className="support-step-item">
              <div className="step-marker">4</div>
              <div className="step-body">
                <h3 className="step-title">Annual Reporting &amp; Ongoing Advisory</h3>
                <p className="step-desc">
                  We assist your management in compiling the annual POSH summary report, submitting returns to designated district officers, and responding to statutory department communications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Embedded Dedicated POSH Compliance Enquiry Form */}
      <section className="section section-subtle" id="enquiry-form">
        <div className="container container-narrow">
          <PoshComplianceEnquiryForm />
        </div>
      </section>

      {/* 6. Contact & WhatsApp Strip */}
      <section className="section posh-cta-section">
        <div className="container">
          <div className="posh-cta-banner">
            <div className="posh-cta-content">
              <span className="dedicated-badge-pill">Direct Advisory Desk</span>
              <h2 className="posh-cta-title">Connect with Our POSH Compliance Advisors</h2>
              <p className="posh-cta-desc">
                Need urgent assistance with an annual filing deadline, department notice review, or committee training? Contact our consultancy team directly.
              </p>
              
              <div className="posh-office-details">
                <div className="posh-detail-line">
                  <strong>Consultancy Office:</strong> {siteConfig.address.full}
                </div>
                <div className="posh-detail-line">
                  <strong>Direct Telephone:</strong>{' '}
                  <a href={siteConfig.contact.phoneLink} className="posh-link">
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
                <div className="posh-detail-line">
                  <strong>Official Email:</strong>{' '}
                  <a href={siteConfig.contact.emailLink} className="posh-link">
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="posh-cta-actions">
              <Link
                to="/services/posh-compliance/enquiry"
                className="btn btn-secondary btn-lg"
                id="posh-page-main-cta"
              >
                Open Full Enquiry Form &rarr;
              </Link>
              <div className="posh-whatsapp-wrap">
                <WhatsAppButton label="WhatsApp Advisory" />
              </div>
              <span className="posh-cta-note">
                Notice: For confidential complaint-related matters, use our <Link to="/posh-support/enquiry" style={{ color: 'var(--color-primary-navy)', fontWeight: 600, textDecoration: 'underline' }}>Discreet Follow-up Channel</Link>.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PoshCompliancePage;
