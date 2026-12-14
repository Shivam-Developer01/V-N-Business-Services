import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import './PoshComplianceEnquiryForm.css';

const POSH_SERVICES_OPTIONS = [
  { id: 'policy', label: 'POSH Policy Making' },
  { id: 'annual-return', label: 'Annual Return Filing' },
  { id: 'compliance', label: 'POSH Compliances' },
  { id: 'notices', label: 'Reply to Notices and Communication with the Department' },
  { id: 'posters', label: 'POSH Posters' },
  { id: 'training', label: 'POSH Training and Guidance to Organisations' },
  { id: 'she-box', label: 'SHE BOX Registration' },
  { id: 'other', label: 'Other POSH-related Organisational Assistance' }
];

export function PoshComplianceEnquiryForm({ initialSelectedService = '' }) {
  // Determine initial selected services based on prop
  const getInitialServices = () => {
    if (!initialSelectedService) return ['POSH Policy Making', 'POSH Compliances'];
    const matched = POSH_SERVICES_OPTIONS.find(
      opt => opt.label.toLowerCase().includes(initialSelectedService.toLowerCase()) ||
             initialSelectedService.toLowerCase().includes(opt.label.toLowerCase())
    );
    return matched ? [matched.label] : ['POSH Compliances'];
  };

  const [organisationName, setOrganisationName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [designation, setDesignation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Delhi');
  const [selectedServices, setSelectedServices] = useState(getInitialServices);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);

  const toggleService = (label) => {
    setSelectedServices(prev => {
      if (prev.includes(label)) {
        // Prevent deselecting all
        if (prev.length === 1) return prev;
        return prev.filter(item => item !== label);
      } else {
        return [...prev, label];
      }
    });
  };

  const validate = () => {
    const errs = {};

    if (!organisationName.trim() || organisationName.trim().length < 2) {
      errs.organisationName = 'Please enter your organisation or company name (at least 2 characters).';
    }

    if (!contactPerson.trim() || contactPerson.trim().length < 2) {
      errs.contactPerson = 'Please enter the contact person name (at least 2 characters).';
    }

    if (!email.trim()) {
      errs.email = 'Official email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid official email address.';
    }

    const digitsOnly = phone.replace(/[^0-9]/g, '');
    if (!phone.trim()) {
      errs.phone = 'Contact number is required.';
    } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      errs.phone = 'Please enter a valid 10-digit mobile or telephone number.';
    }

    if (!city.trim() || city.trim().length < 2) {
      errs.city = 'Please specify your city or location.';
    }

    if (!selectedServices || selectedServices.length === 0) {
      errs.services = 'Please select at least one POSH compliance service.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    const payload = {
      organisationName: organisationName.trim(),
      contactPerson: contactPerson.trim(),
      designation: designation.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      services: selectedServices,
      message: message.trim(),
      website_trap: honeypot
    };

    try {
      const response = await fetch('/api/posh-compliance-enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Failed to record your POSH Compliance enquiry. Please verify your details or call our office directly.'
        );
      }

      setSubmissionResult(data);
    } catch (err) {
      setServerError(err.message || 'Network error occurred while connecting to our advisory desk.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setOrganisationName('');
    setContactPerson('');
    setDesignation('');
    setEmail('');
    setPhone('');
    setCity('Delhi');
    setSelectedServices(['POSH Policy Making', 'POSH Compliances']);
    setMessage('');
    setErrors({});
    setServerError(null);
  };

  if (submissionResult) {
    return (
      <div className="posh-biz-success-card" role="alert" aria-live="polite">
        <div className="posh-biz-success-header">
          <div className="posh-biz-success-icon" aria-hidden="true">✔</div>
          <h2 className="posh-biz-success-title">POSH Compliance Enquiry Submitted</h2>
          <p className="posh-biz-success-subtitle">
            Your organizational compliance inquiry has been delivered directly to the V &amp; N Business Services advisory team.
          </p>
        </div>

        <div className="posh-biz-ticket-box">
          <span className="ticket-box-label">Enquiry Reference Ticket</span>
          <div className="ticket-box-number">{submissionResult.ticketId}</div>
          <p className="ticket-box-hint">
            Please quote this reference ticket when corresponding with our advisory desk.
          </p>
        </div>

        <div className="posh-biz-summary-table">
          <div className="summary-row">
            <span className="summary-label">Organisation:</span>
            <span className="summary-value"><strong>{submissionResult.organisationName}</strong></span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Contact Person:</span>
            <span className="summary-value">{submissionResult.contactPerson}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Services Requested:</span>
            <span className="summary-value">
              {Array.isArray(submissionResult.services)
                ? submissionResult.services.join(', ')
                : submissionResult.services}
            </span>
          </div>
        </div>

        <div className="posh-biz-next-steps">
          <h3 className="next-steps-title">What Happens Next</h3>
          <ol className="next-steps-list">
            <li>Our compliance advisors review your selected service requirements and workforce scope.</li>
            <li>We connect with your designated contact via official email or telephone within 1 business day.</li>
            <li>You receive tailored advisory on policy drafting, Internal Committee orientation, and statutory filing timelines.</li>
          </ol>
        </div>

        <div className="posh-biz-success-actions">
          <button type="button" onClick={handleReset} className="btn btn-outline">
            Submit Another Enquiry
          </button>
          <Link to="/services#posh-compliance" className="btn btn-primary">
            Back to POSH Compliance Scope &rarr;
          </Link>
        </div>

        <div className="posh-biz-discreet-note">
          <strong>Notice Regarding Individual Complaints:</strong> This form is designed strictly for organizational governance, policy preparation, and compliance filings. If you require confidential, discreet handling for an individual workplace sexual harassment complaint, please access our <Link to="/posh-support/enquiry" style={{ color: 'var(--color-primary-navy)', fontWeight: 600, textDecoration: 'underline' }}>Dedicated Confidential Follow-up Channel</Link>.
        </div>
      </div>
    );
  }

  return (
    <form className="posh-biz-form" onSubmit={handleSubmit} noValidate>
      {/* Honeypot anti-spam field */}
      <div style={{ display: 'none' }} aria-hidden="true">
        <label htmlFor="website_trap">Do not fill this field</label>
        <input
          type="text"
          id="website_trap"
          name="website_trap"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex="-1"
          autoComplete="off"
        />
      </div>

      <div className="posh-biz-form-header">
        <span className="posh-biz-form-eyebrow">Division D &bull; Service Request</span>
        <h2 className="posh-biz-form-title">POSH Compliance Enquiry Form</h2>
        <p className="posh-biz-form-desc">
          Complete this form to request assistance with workplace POSH policy drafting, Internal Committee (IC) constitution, annual return filing, departmental notices, posters, staff training, or SHe-Box registration for your organisation.
        </p>
      </div>

      {serverError && (
        <div className="posh-biz-error-banner" role="alert">
          <span className="error-icon" aria-hidden="true">⚠️</span>
          <span>{serverError}</span>
        </div>
      )}

      {/* Section 1: Organisation Details */}
      <fieldset className="posh-biz-fieldset">
        <legend className="posh-biz-legend">1. Organisation &amp; Contact Details</legend>
        
        <div className="posh-biz-grid-2">
          <div className="form-group">
            <label htmlFor="posh-org-name" className="form-label">
              Organisation / Company Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              id="posh-org-name"
              className={`form-input ${errors.organisationName ? 'input-error' : ''}`}
              placeholder="e.g. Acme Technologies Pvt Ltd"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              disabled={isSubmitting}
              required
            />
            {errors.organisationName && <span className="field-error-msg">{errors.organisationName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="posh-contact-person" className="form-label">
              Contact Person Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              id="posh-contact-person"
              className={`form-input ${errors.contactPerson ? 'input-error' : ''}`}
              placeholder="Full name"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              disabled={isSubmitting}
              required
            />
            {errors.contactPerson && <span className="field-error-msg">{errors.contactPerson}</span>}
          </div>
        </div>

        <div className="posh-biz-grid-3">
          <div className="form-group">
            <label htmlFor="posh-designation" className="form-label">
              Designation / Role <span className="optional-tag">(Optional)</span>
            </label>
            <input
              type="text"
              id="posh-designation"
              className="form-input"
              placeholder="e.g. HR Head, Director, Manager"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="posh-email" className="form-label">
              Official Email Address <span className="required-star">*</span>
            </label>
            <input
              type="email"
              id="posh-email"
              className={`form-input ${errors.email ? 'input-error' : ''}`}
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              required
            />
            {errors.email && <span className="field-error-msg">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="posh-phone" className="form-label">
              Contact Number <span className="required-star">*</span>
            </label>
            <input
              type="tel"
              id="posh-phone"
              className={`form-input ${errors.phone ? 'input-error' : ''}`}
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isSubmitting}
              required
            />
            {errors.phone && <span className="field-error-msg">{errors.phone}</span>}
          </div>
        </div>

        <div className="form-group" style={{ maxWidth: '340px' }}>
          <label htmlFor="posh-city" className="form-label">
            City / Location <span className="required-star">*</span>
          </label>
          <input
            type="text"
            id="posh-city"
            className={`form-input ${errors.city ? 'input-error' : ''}`}
            placeholder="e.g. Delhi, Gurugram, Noida, Faridabad"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={isSubmitting}
            required
          />
          {errors.city && <span className="field-error-msg">{errors.city}</span>}
        </div>
      </fieldset>

      {/* Section 2: Services Required */}
      <fieldset className="posh-biz-fieldset">
        <legend className="posh-biz-legend">
          2. Services Required <span className="required-star">*</span>
        </legend>
        <p className="fieldset-helper-text">
          Select one or multiple services you wish to consult our team on:
        </p>

        <div className="posh-checkbox-grid">
          {POSH_SERVICES_OPTIONS.map((opt) => {
            const isChecked = selectedServices.includes(opt.label);
            return (
              <label
                key={opt.id}
                className={`posh-checkbox-card ${isChecked ? 'is-checked' : ''}`}
              >
                <input
                  type="checkbox"
                  className="posh-checkbox-input"
                  checked={isChecked}
                  onChange={() => toggleService(opt.label)}
                  disabled={isSubmitting}
                />
                <span className="posh-checkbox-text">{opt.label}</span>
              </label>
            );
          })}
        </div>
        {errors.services && <span className="field-error-msg">{errors.services}</span>}
      </fieldset>

      {/* Section 3: Additional Information */}
      <fieldset className="posh-biz-fieldset">
        <legend className="posh-biz-legend">
          3. Additional Information <span className="optional-tag">(Optional)</span>
        </legend>

        <div className="form-group">
          <label htmlFor="posh-message" className="form-label">
            Specific Requirements / Notes
          </label>
          <textarea
            id="posh-message"
            className="form-textarea"
            rows="4"
            placeholder="Provide any context regarding your workforce size, branch locations, upcoming filing deadlines, or specific training preferences..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isSubmitting}
          />
          <span className="textarea-hint">
            Note: Do not submit confidential complaint narratives, incident allegations, or party identities through this form.
          </span>
        </div>
      </fieldset>

      {/* Submit Button & Direct Office Contact */}
      <div className="posh-biz-submit-row">
        <button
          type="submit"
          className="btn btn-secondary btn-lg posh-submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting Enquiry...' : 'Submit POSH Compliance Enquiry →'}
        </button>

        {siteConfig.contact.isConfigured() && (
          <div className="posh-biz-direct-contact">
            <span>Or consult our office desk directly:</span>
            <a href={siteConfig.contact.phoneLink} className="direct-phone-link">
              📞 {siteConfig.contact.phoneDisplay}
            </a>
          </div>
        )}
      </div>
    </form>
  );
}

export default PoshComplianceEnquiryForm;
