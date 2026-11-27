import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import './PoshEnquiryForm.css';

export function PoshEnquiryForm() {
  const [assistanceType, setAssistanceType] = useState('POSH policy and workplace compliance assistance');
  const [contactName, setContactName] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState('Telephone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [safeToLeaveMessage, setSafeToLeaveMessage] = useState(false);
  const [preferredContactTime, setPreferredContactTime] = useState('Anytime during business hours');
  const [organisationName, setOrganisationName] = useState('');
  const [consentAcknowledged, setConsentAcknowledged] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);

  const validate = () => {
    const newErrors = {};

    if (!contactName.trim() || contactName.trim().length < 2) {
      newErrors.contactName = 'Please enter your name or a preferred contact name (at least 2 characters).';
    }

    if (preferredContactMethod === 'Telephone' || preferredContactMethod === 'WhatsApp') {
      if (!phone.trim()) {
        newErrors.phone = `A contact telephone number is required when ${preferredContactMethod} is selected.`;
      } else if (!/^[0-9+\-\s()]{10,20}$/.test(phone.trim())) {
        newErrors.phone = 'Please enter a valid telephone number (10 to 20 digits).';
      }
    }

    if (preferredContactMethod === 'Email') {
      if (!email.trim()) {
        newErrors.email = 'A valid email address is required when Email is selected as your preferred method.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        newErrors.email = 'Please enter a valid email address.';
      }
    }

    if (phone.trim() && !/^[0-9+\-\s()]{10,20}$/.test(phone.trim())) {
      newErrors.phone = 'Please enter a valid telephone number (10 to 20 digits).';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!consentAcknowledged) {
      newErrors.consent = 'You must confirm the privacy acknowledgement before submitting.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    const payload = {
      assistanceType,
      contactName: contactName.trim(),
      preferredContactMethod,
      phone: phone.trim(),
      email: email.trim(),
      safeToLeaveMessage,
      preferredContactTime,
      organisationName: organisationName.trim(),
      consentAcknowledged: true,
      _hp_website: honeypot,
    };

    try {
      const response = await fetch('/api/posh-enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type') || '';
      let data = null;

      if (contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        const errorMsg = data?.message || (data?.errors && data.errors[0]) || (
          response.status >= 500
            ? 'The confidential follow-up service is temporarily unavailable. Please try again later or reach out through our dedicated phone line.'
            : response.status === 404
            ? 'The requested confidential endpoint is unavailable. Please try again later.'
            : 'Unable to record your follow-up request at this time. Please verify your details and try again.'
        );
        throw new Error(errorMsg);
      }

      if (!data || !data.success) {
        throw new Error(data?.message || 'Unable to record your follow-up request. Please try again.');
      }

      setSubmissionResult(data);
    } catch (err) {
      const isConnectionIssue = err.name === 'TypeError' || err.message?.toLowerCase().includes('fetch') || err.message?.toLowerCase().includes('failed to fetch') || err.message?.toLowerCase().includes('network');
      setServerError(
        isConnectionIssue
          ? 'Unable to connect to the advisory desk. Please verify your connection or try again shortly.'
          : err.message || 'An error occurred while submitting your request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setAssistanceType('POSH policy and workplace compliance assistance');
    setContactName('');
    setPreferredContactMethod('Telephone');
    setPhone('');
    setEmail('');
    setSafeToLeaveMessage(false);
    setPreferredContactTime('Anytime during business hours');
    setOrganisationName('');
    setConsentAcknowledged(false);
    setErrors({});
    setServerError(null);
    setSubmissionResult(null);
  };

  // Discreet Confirmation Panel
  if (submissionResult) {
    return (
      <div className="posh-confirmation-panel" role="alert" aria-live="polite">
        <div className="posh-confirmation-header">
          <div className="posh-confirm-badge">
            <span aria-hidden="true">✔</span>
            <span>Follow-up Request Recorded</span>
          </div>
          <h2 className="posh-confirm-title">Your request has been securely received.</h2>
          <p className="posh-confirm-lead">
            Thank you. Your request for follow-up has been registered under a dedicated reference identifier.
          </p>
        </div>

        {/* Discreet Reference ID Display */}
        <div className="posh-ref-card">
          <span className="posh-ref-label">Your Tracking Reference ID</span>
          <div className="posh-ref-value" id="posh-reference-display">
            {submissionResult.referenceId}
          </div>
          <div className="posh-ref-meta">
            <span><strong>Request Category:</strong> {submissionResult.assistanceType}</span>
            <span><strong>Requested Contact Channel:</strong> {submissionResult.preferredContactMethod}</span>
          </div>
        </div>

        {/* Notification Status Indicator */}
        {submissionResult.notificationStatus === 'SENT' ? (
          <div className="posh-notification-badge is-sent" id="posh-notif-badge">
            <span aria-hidden="true">✉️</span> Notification successfully dispatched to our dedicated POSH advisory mailbox.
          </div>
        ) : (
          <div className="posh-notification-badge is-unconfigured" id="posh-notif-badge">
            <span aria-hidden="true">ℹ️</span> Request recorded securely in database under Reference <strong>{submissionResult.referenceId}</strong>. Dedicated notification channel is awaiting internal routing activation.
          </div>
        )}

        <div className="posh-next-steps">
          <h3 className="posh-next-title">What Happens Next</h3>
          <p>
            An authorized POSH advisor from V &amp; N Business Services will reach out strictly through your requested contact method and safe contact preferences.
          </p>
          <p>
            To protect your privacy, no personal contact details or parameters are displayed on this screen. You may safely close this window or return to the main services directory.
          </p>
        </div>

        <div className="posh-confirmation-actions">
          <Link to="/" className="btn btn-primary">
            Return to Home
          </Link>
          <Link to="/services" className="btn btn-outline">
            View All Services
          </Link>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleReset}
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="posh-form-card">
      <div className="posh-form-intro">
        <div className="posh-privacy-badge">
          <span aria-hidden="true">🔒</span>
          <span>Dedicated Confidential Channel</span>
        </div>
        <h2 className="posh-form-heading">Request Discreet POSH Follow-up</h2>
        <p className="posh-form-subtext">
          Use this form to request confidential procedural advisory regarding workplace POSH policies, Internal Committee (IC) structuring, or complaint-support guidance.
        </p>
      </div>

      {/* Strict Privacy Boundary Notice */}
      <div className="posh-boundary-notice" role="note">
        <div className="posh-boundary-title">
          <span aria-hidden="true">ℹ️</span>
          <span>Important Privacy &amp; Procedure Guidance</span>
        </div>
        <p className="posh-boundary-text">
          This form is strictly for scheduling discreet follow-up. <strong>Please do NOT enter incident descriptions, allegations, party names, witness identities, or upload evidence in this form.</strong> This is not a formal complaint submission platform. Our advisory team will discuss safe, appropriate next steps directly.
        </p>
      </div>

      {/* Server Error Alert */}
      {serverError && (
        <div className="posh-server-alert" role="alert">
          <span aria-hidden="true">⚠️</span>
          <div>
            <strong>Notice:</strong> {serverError}
          </div>
        </div>
      )}

      <form className="posh-form" onSubmit={handleSubmit} noValidate>
        {/* Anti-spam Honeypot */}
        <div style={{ display: 'none' }} aria-hidden="true">
          <label htmlFor="posh_hp_website">Leave this field blank</label>
          <input
            type="text"
            id="posh_hp_website"
            name="_hp_website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex="-1"
            autoComplete="off"
          />
        </div>

        {/* 1. Type of Assistance */}
        <div className="posh-field-group">
          <label htmlFor="posh-assistance-type" className="posh-field-label">
            Type of Assistance Requested <span className="posh-req-star">*</span>
          </label>
          <select
            id="posh-assistance-type"
            className="posh-select"
            value={assistanceType}
            onChange={(e) => setAssistanceType(e.target.value)}
            required
          >
            <option value="POSH policy and workplace compliance assistance">
              POSH policy and workplace compliance assistance
            </option>
            <option value="Confidential complaint-support discussion">
              Confidential complaint-support discussion
            </option>
            <option value="General POSH-related consultation">
              General POSH-related consultation
            </option>
          </select>
          <span className="posh-input-hint">Select the general category of advisory required.</span>
        </div>

        {/* 2. Contact Name & Organisation */}
        <div className="posh-grid-2">
          <div className="posh-field-group">
            <label htmlFor="posh-contact-name" className="posh-field-label">
              Your Name / Preferred Name <span className="posh-req-star">*</span>
            </label>
            <input
              type="text"
              id="posh-contact-name"
              className={`posh-input ${errors.contactName ? 'has-error' : ''}`}
              placeholder="e.g. Priyanshu Sharma"
              value={contactName}
              onChange={(e) => {
                setContactName(e.target.value);
                if (errors.contactName) setErrors((prev) => ({ ...prev, contactName: null }));
              }}
              required
              autoComplete="name"
            />
            {errors.contactName && (
              <span className="posh-inline-error">{errors.contactName}</span>
            )}
            <span className="posh-input-hint">Only minimum name needed to address you safely.</span>
          </div>

          <div className="posh-field-group">
            <label htmlFor="posh-organisation" className="posh-field-label">
              Organisation / Employer Name <span className="posh-optional-tag">(Optional)</span>
            </label>
            <input
              type="text"
              id="posh-organisation"
              className="posh-input"
              placeholder="e.g. Acme Enterprises (Optional)"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              autoComplete="organization"
            />
            <span className="posh-input-hint">Leave blank if requesting independent support.</span>
          </div>
        </div>

        {/* 3. Preferred Safe Contact Method */}
        <div className="posh-field-group">
          <label className="posh-field-label">
            Preferred Safe Contact Method <span className="posh-req-star">*</span>
          </label>
          <div className="posh-radio-group">
            {['Telephone', 'Email', 'WhatsApp'].map((method) => (
              <label
                key={method}
                className={`posh-radio-card ${preferredContactMethod === method ? 'is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="preferredContactMethod"
                  value={method}
                  checked={preferredContactMethod === method}
                  onChange={(e) => {
                    setPreferredContactMethod(e.target.value);
                    if (errors.phone || errors.email) {
                      setErrors((prev) => ({ ...prev, phone: null, email: null }));
                    }
                  }}
                  className="posh-radio-input"
                />
                <span>
                  {method === 'Telephone' && '📞 Telephone Call'}
                  {method === 'Email' && '✉️ Email Message'}
                  {method === 'WhatsApp' && '💬 WhatsApp'}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 4. Contact Phone & Email */}
        <div className="posh-grid-2">
          <div className="posh-field-group">
            <label htmlFor="posh-phone" className="posh-field-label">
              Telephone / Mobile Number
              {(preferredContactMethod === 'Telephone' || preferredContactMethod === 'WhatsApp') ? (
                <span className="posh-req-star">*</span>
              ) : (
                <span className="posh-optional-tag">(Optional)</span>
              )}
            </label>
            <input
              type="tel"
              id="posh-phone"
              className={`posh-input ${errors.phone ? 'has-error' : ''}`}
              placeholder="e.g. 9811223344"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: null }));
              }}
              autoComplete="tel"
            />
            {errors.phone && (
              <span className="posh-inline-error">{errors.phone}</span>
            )}
            <span className="posh-input-hint">Required for Telephone or WhatsApp contact.</span>
          </div>

          <div className="posh-field-group">
            <label htmlFor="posh-email" className="posh-field-label">
              Email Address
              {preferredContactMethod === 'Email' ? (
                <span className="posh-req-star">*</span>
              ) : (
                <span className="posh-optional-tag">(Optional)</span>
              )}
            </label>
            <input
              type="email"
              id="posh-email"
              className={`posh-input ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g. contact@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
              }}
              autoComplete="email"
            />
            {errors.email && (
              <span className="posh-inline-error">{errors.email}</span>
            )}
            <span className="posh-input-hint">Required for Email contact.</span>
          </div>
        </div>

        {/* 5. Safe Contact Preference: Voicemail & Contact Window */}
        <div className="posh-grid-2">
          <div className="posh-field-group">
            <label className="posh-field-label">
              Message / Voicemail Permission
            </label>
            <label className="posh-message-pref-card">
              <input
                type="checkbox"
                id="posh-safe-message"
                checked={safeToLeaveMessage}
                onChange={(e) => setSafeToLeaveMessage(e.target.checked)}
                className="posh-checkbox-input"
              />
              <span className="posh-checkbox-label">
                <strong>Safe to leave voicemail or text message</strong>
                <br />
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  If unchecked, we will only speak directly with you during a live call.
                </span>
              </span>
            </label>
          </div>

          <div className="posh-field-group">
            <label htmlFor="posh-contact-time" className="posh-field-label">
              Preferred Contact Time Window
            </label>
            <select
              id="posh-contact-time"
              className="posh-select"
              value={preferredContactTime}
              onChange={(e) => setPreferredContactTime(e.target.value)}
            >
              <option value="Anytime during business hours">Anytime during business hours (9 AM – 6 PM)</option>
              <option value="Morning (9:00 AM – 12:00 PM)">Morning (9:00 AM – 12:00 PM)</option>
              <option value="Afternoon (12:00 PM – 4:00 PM)">Afternoon (12:00 PM – 4:00 PM)</option>
              <option value="Evening (4:00 PM – 7:00 PM)">Evening (4:00 PM – 7:00 PM)</option>
            </select>
            <span className="posh-input-hint">Our advisory desk operates on Indian Standard Time (IST).</span>
          </div>
        </div>

        {/* 6. Consent & Privacy Notice Acknowledgement */}
        <div className="posh-consent-box">
          <div className="posh-consent-notice-text">
            <strong>Discreet Advisory Notice:</strong> This form allows you to request discreet follow-up from V &amp; N Business Services about POSH policy assistance or a workplace complaint-support matter. Please do not include allegations, names of other parties, incident details, evidence, or other sensitive information in this form. Your request is not a formal POSH complaint submission. We will use the contact details you provide to respond to your request.
          </div>

          <label className="posh-consent-checkbox-wrap">
            <input
              type="checkbox"
              id="posh-consent-check"
              checked={consentAcknowledged}
              onChange={(e) => {
                setConsentAcknowledged(e.target.checked);
                if (errors.consent) setErrors((prev) => ({ ...prev, consent: null }));
              }}
              className="posh-checkbox-input"
              required
            />
            <span className="posh-checkbox-label">
              I understand that this form is a request for discreet follow-up and not a formal complaint submission, and I consent to being contacted using the preferred safe contact details provided above. <span className="posh-req-star">*</span>
            </span>
          </label>
          {errors.consent && (
            <span className="posh-inline-error">{errors.consent}</span>
          )}
        </div>

        {/* Submit Actions */}
        <div className="posh-submit-actions">
          <button
            type="submit"
            className="posh-submit-btn"
            disabled={isSubmitting}
            id="posh-submit-btn"
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner" aria-hidden="true">⏳</span>
                <span>Recording Request...</span>
              </>
            ) : (
              <>
                <span aria-hidden="true">🔒</span>
                <span>Submit Follow-up Request</span>
              </>
            )}
          </button>

          <Link to="/" className="posh-safe-exit-link">
            &larr; Return to Homepage safely
          </Link>
        </div>
      </form>
    </div>
  );
}

export default PoshEnquiryForm;
