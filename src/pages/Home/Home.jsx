import React from 'react';
import { Link } from 'react-router-dom';
import { serviceCategories } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import { WhatsAppButton } from '../../components/WhatsAppButton/WhatsAppButton';
import constructionMainImg from '../../assets/homepage/construction-main.jpeg';
import constructionSuppImg from '../../assets/homepage/construction-supporting.jpg';
import licensingMainImg from '../../assets/homepage/licensing-main.jpg';
import hrMainImg from '../../assets/homepage/hr-main.jpg';
import hrSuppImg from '../../assets/homepage/hr-supporting.jpg';
import poshMainImg from '../../assets/homepage/posh-compliance.jpeg';
import './Home.css';

export function Home() {
  const [catA, catB, catC, catD] = serviceCategories;

  return (
    <div className="home-page">
      {/* A. Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <span className="hero-eyebrow">Consultancy &amp; Statutory Guidance</span>
            <h1 className="hero-title">
              Business, Construction &amp; Licensing Consultancy Services
            </h1>
            <p className="hero-subtitle">
              V &amp; N Business Services provides practical guidance and technical consultancy for commercial establishments, industrial properties, and business developments in Delhi and the National Capital Region.
            </p>
            <div className="hero-actions">
              <Link to="/services" className="btn btn-primary">
                Explore Our Services
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact Us
              </Link>
            </div>
            
            <div className="hero-contact-strip">
              <div className="hero-contact-item">
                <span className="contact-strip-icon" aria-hidden="true">📍</span>
                <span>Office Address: <strong>{siteConfig.address.full}</strong></span>
              </div>
              <div className="hero-contact-item">
                <span className="contact-strip-icon" aria-hidden="true">📞</span>
                <a href={siteConfig.contact.phoneLink} className="hero-phone-link">
                  {siteConfig.contact.phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-wrapper">
              <img
                src={constructionMainImg}
                alt="Building construction site with active cranes and scaffolding"
                className="hero-image"
                loading="eager"
              />
              <div className="hero-visual-badge">
                <span className="hero-badge-icon" aria-hidden="true">🏗️</span>
                <span className="hero-badge-text">Technical &amp; Site Consultancy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Services Overview */}
      <section className="section section-subtle" id="services-overview">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Service Offerings</span>
            <h2 className="section-title">Consultancy &amp; Practice Areas</h2>
            <p className="section-description">
              Our core consultancy covers technical construction guidance, statutory municipal compliances, corporate HR advisory, and dedicated POSH compliance support.
            </p>
          </div>

          <div className="home-divisions-grid">
            {/* Category A Card */}
            <div className="home-division-card" id="construction-technical">
              <div className="division-card-media">
                <img
                  src={constructionMainImg}
                  alt="Construction and structural engineering consultancy"
                  className="division-card-img"
                  loading="lazy"
                />
              </div>
              <div className="division-card-body">
                <div className="division-card-header">
                  <div className="division-letter-badge">{catA.letter}</div>
                  <span className="division-active-badge">Active Service</span>
                </div>
                <h3 className="division-card-title">{catA.title}</h3>
                <p className="division-card-desc">{catA.description}</p>
                
                <div className="division-items-preview">
                  <span className="preview-label">Included Services:</span>
                  <ul className="preview-list">
                    {catA.items.map((item) => (
                      <li key={item.id} className="preview-item">
                        <span className="bullet-dot" aria-hidden="true">•</span>
                        <Link to={item.path} className="preview-item-link">
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="division-card-footer">
                  <Link to="/services#construction-technical" className="btn btn-primary btn-sm">
                    Browse Technical Catalogue &rarr;
                  </Link>
                </div>
              </div>
            </div>

            {/* Category B Card */}
            <div className="home-division-card" id="licensing-compliance">
              <div className="division-card-media">
                <img
                  src={licensingMainImg}
                  alt="Statutory and municipal licensing documentation"
                  className="division-card-img"
                  loading="lazy"
                />
              </div>
              <div className="division-card-body">
                <div className="division-card-header">
                  <div className="division-letter-badge">{catB.letter}</div>
                  <span className="division-active-badge">Active Service</span>
                </div>
                <h3 className="division-card-title">{catB.title}</h3>
                <p className="division-card-desc">{catB.description}</p>
                
                <div className="division-items-preview">
                  <span className="preview-label">Included Licences &amp; Permissions:</span>
                  <ul className="preview-list">
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/municipal-licences" className="preview-item-link">
                        Municipal Licences (MCD, MCG, MCF)
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/pollution-control" className="preview-item-link">
                        Pollution-Control Permissions (DPCC, HSPCB)
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/factory-licence" className="preview-item-link">
                        Factory Licence
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/labour-licence" className="preview-item-link">
                        Labour / Contract Labour Licence
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/shops-establishments" className="preview-item-link">
                        Shops and Establishments Registration
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/trade-licence" className="preview-item-link">
                        Trade Licence
                      </Link>
                    </li>
                    <li className="preview-item">
                      <span className="bullet-dot" aria-hidden="true">•</span>
                      <Link to="/services/annual-return-filing" className="preview-item-link">
                        Annual Return Filing
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="division-card-footer">
                  <Link to="/services#licensing-compliance" className="btn btn-primary btn-sm">
                    Browse Licensing Catalogue &rarr;
                  </Link>
                </div>
              </div>
            </div>

            {/* Category C Card */}
            <div className="home-division-card" id="hr-advisory">
              <div className="division-card-media">
                <img
                  src={hrMainImg}
                  alt="Human Resources and corporate workforce interface"
                  className="division-card-img"
                  loading="lazy"
                />
              </div>
              <div className="division-card-body">
                <div className="division-card-header">
                  <div className="division-letter-badge">{catC.letter}</div>
                  <span className="division-active-badge">Active Service</span>
                </div>
                <h3 className="division-card-title">{catC.title}</h3>
                <p className="division-card-desc">{catC.description}</p>
                
                <div className="division-items-preview">
                  <span className="preview-label">Workforce &amp; Corporate Advisory:</span>
                  <ul className="preview-list">
                    {catC.items.map((item) => (
                      <li key={item.id} className="preview-item">
                        <span className="bullet-dot" aria-hidden="true">•</span>
                        <Link to={item.path} className="preview-item-link">
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="division-card-footer">
                  <Link to="/services#hr-advisory" className="btn btn-primary btn-sm">
                    Browse HR &amp; Advisory Catalogue &rarr;
                  </Link>
                </div>
              </div>
            </div>

            {/* Category D Card: POSH Compliance */}
            {catD && (
              <div className="home-division-card" id="posh-card">
                <div className="division-card-media division-card-media-posh">
                  <img
                    src={poshMainImg}
                    alt="POSH Compliance, policy formulation, and workplace safeguarding"
                    className="division-card-img division-card-img-posh"
                    loading="lazy"
                  />
                </div>
                <div className="division-card-body">
                  <div className="division-card-header">
                    <div className="division-letter-badge">{catD.letter}</div>
                    <span className="division-active-badge">Active Service</span>
                  </div>
                  <h3 className="division-card-title">{catD.title}</h3>
                  <p className="division-card-desc">{catD.description}</p>
                  
                  <div className="division-items-preview">
                    <span className="preview-label">Core Compliance Areas:</span>
                    <ul className="preview-list">
                      {catD.items.map((item) => (
                        <li key={item.id} className="preview-item">
                          <span className="bullet-dot" aria-hidden="true">•</span>
                          <Link to={item.path} className="preview-item-link">
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="division-card-footer">
                    <Link to="/services#posh-compliance" className="btn btn-primary btn-sm">
                      Browse POSH Compliance Catalogue &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* C. Supporting Practice Highlights (Construction & HR) */}
      <section className="section home-highlights-section" id="practice-highlights">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Practical Execution</span>
            <h2 className="section-title">Specialised Focus &amp; Industry Alignment</h2>
            <p className="section-description mx-auto">
              Bridging technical on-site project oversight with streamlined statutory compliance and workforce planning.
            </p>
          </div>

          <div className="home-highlights-grid">
            {/* Supporting Construction Block */}
            <div className="highlight-card">
              <div className="highlight-media">
                <img
                  src={constructionSuppImg}
                  alt="Heavy crane lifting structural panel on industrial construction site"
                  className="highlight-img"
                  loading="lazy"
                />
              </div>
              <div className="highlight-content">
                <span className="highlight-tag">Construction &amp; Technical Scope</span>
                <h3 className="highlight-title">Structural Oversight &amp; Site Assessment</h3>
                <p className="highlight-desc">
                  Providing advisory on civil engineering milestones, structural safety checks, and technical documentation required before commencing commercial renovations or industrial expansions.
                </p>
                <Link to="/services#construction-technical" className="highlight-link">
                  Learn more about Construction Consultancy &rarr;
                </Link>
              </div>
            </div>

            {/* Supporting HR Block */}
            <div className="highlight-card">
              <div className="highlight-media">
                <img
                  src={hrSuppImg}
                  alt="Human resources recruitment hiring and workforce management infographic"
                  className="highlight-img"
                  loading="lazy"
                />
              </div>
              <div className="highlight-content">
                <span className="highlight-tag">HR &amp; Business Advisory Scope</span>
                <h3 className="highlight-title">Workforce Structuring &amp; Policy Guidance</h3>
                <p className="highlight-desc">
                  Supporting commercial teams with human resource frameworks, recruitment workflows, and statutory workplace compliance standards tailored to growing enterprises.
                </p>
                <Link to="/services#hr-advisory" className="highlight-link">
                  Learn more about Advisory Services &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Dedicated POSH Compliance Section */}
      <section className="section home-posh-section" id="posh-compliance">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">D) POSH COMPLIANCE</span>
            <h2 className="section-title">POSH Compliance &amp; Workplace Advisory</h2>
            <p className="section-description mx-auto">
              Supporting organisations with workplace POSH policies, statutory compliance, departmental communication, awareness materials and employee sensitisation.
            </p>
          </div>

          <div className="posh-showcase-wrapper">
            <div className="posh-showcase-card">
              <div className="posh-showcase-media">
                <img
                  src={poshMainImg}
                  alt="POSH Compliance, policy formulation, and workplace safeguarding"
                  className="posh-showcase-img"
                  loading="lazy"
                />
              </div>
              <div className="posh-showcase-content">
                <span className="posh-showcase-tag">D) POSH COMPLIANCE</span>
                <h3 className="posh-showcase-title">Workplace POSH Compliance &amp; Organisational Support</h3>
                <p className="posh-showcase-desc">
                  Helping organisations strengthen their POSH compliance framework through policy development, compliance guidance, departmental communication, workplace posters and training programmes.
                </p>

                {/* The 5 POSH Offerings List */}
                <div className="posh-showcase-services">
                  <span className="posh-services-label">Included Compliance Offerings:</span>
                  <ul className="posh-services-list">
                    {catD?.items?.map((item) => (
                      <li key={item.id} className="posh-service-item-row">
                        <span className="bullet-dot" aria-hidden="true">•</span>
                        <Link
                          to={`/services/posh-compliance/enquiry?service=${encodeURIComponent(item.title)}`}
                          className="posh-service-item-link"
                        >
                          <strong>{item.title}</strong>
                          {item.summary && <span className="posh-service-item-desc"> — {item.summary}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="posh-showcase-actions">
                  <Link to="/services/posh-compliance/enquiry" className="btn btn-secondary">
                    Enquire for POSH Compliance &rarr;
                  </Link>
                  <Link to="/services#posh-compliance" className="btn btn-outline">
                    View Comprehensive Scope
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. About the Company */}
      <section className="section" id="about-overview">
        <div className="container">
          <div className="home-about-grid">
            <div className="home-about-text">
              <span className="section-eyebrow">About Our Consultancy</span>
              <h2 className="section-title">Assisting Businesses with Technical &amp; Compliance Needs</h2>
              <p className="about-text-lead">
                <strong>V &amp; N Business Services</strong> is a consultancy firm operating from <strong>{siteConfig.address.full}</strong>. We provide advisory and procedural support to commercial enterprises, developers, and establishments navigating construction planning and governmental permissions.
              </p>
              <p className="about-text-body">
                Our consultancy focuses on simplifying multi-agency procedures. Whether preparing documentation for municipal corporation trade permissions, coordinating environmental consent filings, or reviewing structural requirements for refurbishment, we offer grounded, requirement-specific advisory.
              </p>
              <div className="home-about-actions">
                <Link to="/about" className="btn btn-outline">
                  Read More About Us &rarr;
                </Link>
              </div>
            </div>

            <div className="home-about-facts">
              <div className="about-fact-card">
                <div className="fact-header">Office Location</div>
                <div className="fact-content">{siteConfig.address.full}</div>
                <div className="fact-sub">Conveniently situated in East Delhi to serve regional commercial requirements.</div>
              </div>

              <div className="about-fact-card">
                <div className="fact-header">Primary Jurisdictions</div>
                <div className="fact-content">Delhi &amp; National Capital Region (NCR)</div>
                <div className="fact-sub">Covering Delhi (MCD/DPCC) and Haryana municipal areas (Gurugram MCG, Faridabad MCF, HSPCB).</div>
              </div>

              <div className="about-fact-card">
                <div className="fact-header">Advisory Scope</div>
                <div className="fact-content">Civil, Structural &amp; Statutory Licences</div>
                <div className="fact-sub">Structured documentation guidance across municipal, environmental, and factory compliance.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Why Choose V & N */}
      <section className="section section-subtle" id="why-choose-us">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-eyebrow">Our Approach</span>
            <h2 className="section-title">Why Consult V &amp; N Business Services</h2>
            <p className="section-description mx-auto">
              We focus on honest, service-oriented assistance tailored to your specific project or licensing requirements.
            </p>
          </div>

          <div className="why-choose-grid">
            <div className="why-card">
              <div className="why-icon" aria-hidden="true">🏢</div>
              <h3 className="why-title">Multi-Category Assistance</h3>
              <p className="why-desc">
                Assistance across multiple business service categories—including technical construction advisory and statutory compliance—reducing the need to coordinate with multiple separate agencies.
              </p>
            </div>

            <div className="why-card">
              <div className="why-icon" aria-hidden="true">📋</div>
              <h3 className="why-title">Personalised Consultation</h3>
              <p className="why-desc">
                Every business property and licensing requirement is unique. We examine your specific site and regulatory status to provide targeted, appropriate advisory.
              </p>
            </div>

            <div className="why-card">
              <div className="why-icon" aria-hidden="true">🤝</div>
              <h3 className="why-title">Direct Point of Contact</h3>
              <p className="why-desc">
                You work directly with our consultancy team via telephone, WhatsApp, or in-person visits to our Delhi office for updates, questions, and ongoing procedural support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* E. Contact CTA Banner */}
      <section className="section contact-cta-section">
        <div className="container">
          <div className="home-contact-banner">
            <div className="contact-banner-content">
              <span className="section-eyebrow">Connect With Our Team</span>
              <h2 className="contact-banner-title">Ready to Discuss Your Project or Licence?</h2>
              <p className="contact-banner-desc">
                Contact our advisory team directly by telephone, WhatsApp, or email, or submit an enquiry specifying your service of interest.
              </p>

              <div className="contact-banner-details">
                <div className="contact-banner-item">
                  <span className="contact-item-label">Office Address:</span>
                  <span className="contact-item-value">{siteConfig.address.full}</span>
                </div>
                <div className="contact-banner-item">
                  <span className="contact-item-label">Telephone:</span>
                  <a href={siteConfig.contact.phoneLink} className="contact-item-link">
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
                <div className="contact-banner-item">
                  <span className="contact-item-label">Email:</span>
                  <a href={siteConfig.contact.emailLink} className="contact-item-link">
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-banner-actions">
              <Link to="/contact" className="btn btn-secondary">
                Submit an Enquiry Form
              </Link>
              <div className="banner-whatsapp-wrap">
                <WhatsAppButton />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
