import React, { useState, useEffect } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';

import { serviceCategories, findServiceById } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import './EnquiryForm.css';

export function EnquiryForm({ initialServiceId = '', onSubmitted }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Read service from URL param or location state or prop
  const urlService = searchParams.get('service') || location.state?.selectedService || initialServiceId || '';
  const [selectedServiceId, setSelectedServiceId] = useState(urlService);

  // Common Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState('Delhi');
  const [state, setState] = useState('Delhi');
  const [locationDetails, setLocationDetails] = useState('');
  const [requirementDescription, setRequirementDescription] = useState('');

  // Service-Specific Fields
  // Construction & Technical
  const [propertyType, setPropertyType] = useState('Commercial');
  const [projectType, setProjectType] = useState('');
  const [approximateArea, setApproximateArea] = useState('');
  const [projectLocation, setProjectLocation] = useState('');

  // Licensing & Compliance
  const [stateJurisdiction, setStateJurisdiction] = useState('Delhi (NCT)');
  const [authority, setAuthority] = useState('');
  const [licenceType, setLicenceType] = useState('');

  // HR & Advisory service-specific state
  // 1. Payroll Management
  const [payrollEmployees, setPayrollEmployees] = useState('');
  const [payrollFrequency, setPayrollFrequency] = useState('Monthly');
  const [payrollArrangement, setPayrollArrangement] = useState('');

  // 2. Recruitment
  const [recruitmentRole, setRecruitmentRole] = useState('');
  const [recruitmentVacancies, setRecruitmentVacancies] = useState('');
  const [recruitmentTimeline, setRecruitmentTimeline] = useState('Within 1 Month');
  const [recruitmentLocation, setRecruitmentLocation] = useState('');

  // 3. Departmental Audits
  const [auditDepartment, setAuditDepartment] = useState('HR & People Operations');
  const [auditDepartmentOther, setAuditDepartmentOther] = useState('');
  const [auditType, setAuditType] = useState('Process & Workflow Review');
  const [auditTypeOther, setAuditTypeOther] = useState('');
  const [auditOrgSize, setAuditOrgSize] = useState('');

  // 4. HR Policies
  const [policyType, setPolicyType] = useState('Comprehensive Employee Handbook');
  const [policyTypeOther, setPolicyTypeOther] = useState('');
  const [policyStatus, setPolicyStatus] = useState('New Policy Formulation');
  const [policyOrgSize, setPolicyOrgSize] = useState('');

  // 5. Manpower Supply
  const [manpowerCount, setManpowerCount] = useState('');
  const [manpowerRoles, setManpowerRoles] = useState('');
  const [manpowerLocation, setManpowerLocation] = useState('');
  const [manpowerDuration, setManpowerDuration] = useState('1–3 Months');
  const [manpowerShift, setManpowerShift] = useState('');

  // 6. Agreement Drafting
  const [agreementType, setAgreementType] = useState('Employment Agreement');
  const [agreementTypeOther, setAgreementTypeOther] = useState('');
  const [agreementRequestType, setAgreementRequestType] = useState('New Agreement Draft');
  const [agreementParties, setAgreementParties] = useState('');
  const [agreementTimeline, setAgreementTimeline] = useState('');

  // Honeypot field for bot deterrence
  const [honeypot, setHoneypot] = useState('');

  // UI state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);

  // Sync state if URL search param changes
  useEffect(() => {
    const currentParam = searchParams.get('service') || '';
    if (currentParam !== selectedServiceId) {
      setSelectedServiceId(currentParam);
    }
  }, [searchParams]);

  // Find info of current service
  const currentServiceInfo = findServiceById(selectedServiceId);
  const categoryId = currentServiceInfo?.category?.id || '';
  const isDedicatedRouteRequired = Boolean(currentServiceInfo?.item?.requiresDedicatedRoute);

  // Auto-configure authority/jurisdiction defaults based on specific service ID
  useEffect(() => {
    if (selectedServiceId === 'mcd' || selectedServiceId === 'dpcc') {
      setStateJurisdiction('Delhi (NCT)');
      setAuthority(selectedServiceId === 'mcd' ? 'MCD (Municipal Corporation of Delhi)' : 'DPCC (Delhi Pollution Control Committee)');
    } else if (selectedServiceId === 'mcg' || selectedServiceId === 'hspcb') {
      setStateJurisdiction('Haryana (Gurugram)');
      setAuthority(selectedServiceId === 'mcg' ? 'MCG (Municipal Corporation of Gurugram)' : 'HSPCB (Haryana State Pollution Control Board)');
    } else if (selectedServiceId === 'mcf') {
      setStateJurisdiction('Haryana (Faridabad)');
      setAuthority('MCF (Municipal Corporation of Faridabad)');
    } else if (selectedServiceId === 'factory-licence') {
      setLicenceType('Factory Licence (Factories Act)');
    } else if (selectedServiceId === 'labour-licence') {
      setLicenceType('Contract Labour Registration / Licence');
    } else if (selectedServiceId === 'shops-establishments') {
      setLicenceType('Shops and Establishments Certificate');
    } else if (selectedServiceId === 'trade-licence') {
      setLicenceType('Municipal Trade Licence');
    } else if (selectedServiceId === 'annual-return-filing') {
      setLicenceType('Annual Statutory Return Filing');
    }
  }, [selectedServiceId]);

  // Handle service selector change
  const handleServiceChange = (e) => {
    const newService = e.target.value;
    setSelectedServiceId(newService);
    setServerError(null);

    // Update query parameter
    if (newService) {
      setSearchParams({ service: newService });
    } else {
      setSearchParams({});
    }
  };

  // Client-side preliminary validation
  const validateForm = () => {
    const errs = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!phone.trim() || cleanPhone.length < 10) {
      errs.phone = 'Please enter a valid 10-digit contact telephone number.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!city.trim()) {
      errs.city = 'City is required.';
    }

    if (!state.trim()) {
      errs.state = 'State is required.';
    }

    if (!requirementDescription.trim() || requirementDescription.trim().length < 10) {
      errs.requirementDescription = 'Please describe your requirement (at least 10 characters).';
    }

    // HR Service-specific client validation
    if (selectedServiceId === 'payroll') {
      const empNum = Number(payrollEmployees);
      if (!payrollEmployees.trim() || !Number.isInteger(empNum) || empNum < 1 || empNum > 50000) {
        errs.payrollEmployees = 'Number of employees is required and must be a positive integer up to 50,000.';
      }
      if (!payrollFrequency.trim()) {
        errs.payrollFrequency = 'Please select a payroll frequency.';
      }
    } else if (selectedServiceId === 'recruitment') {
      if (!recruitmentRole.trim() || recruitmentRole.trim().length < 2) {
        errs.recruitmentRole = 'Job title or role is required (at least 2 characters).';
      }
      const vacNum = Number(recruitmentVacancies);
      if (!recruitmentVacancies.trim() || !Number.isInteger(vacNum) || vacNum < 1 || vacNum > 500) {
        errs.recruitmentVacancies = 'Number of vacancies is required and must be between 1 and 500.';
      }
      if (!recruitmentTimeline.trim()) {
        errs.recruitmentTimeline = 'Please select a hiring timeline.';
      }
      if (!recruitmentLocation.trim() || recruitmentLocation.trim().length < 2) {
        errs.recruitmentLocation = 'Job location is required (at least 2 characters).';
      }
    } else if (selectedServiceId === 'departmental-audits') {
      if (!auditDepartment.trim()) {
        errs.auditDepartment = 'Please select the department to be audited.';
      } else if (auditDepartment === 'Other' && (!auditDepartmentOther.trim() || auditDepartmentOther.trim().length < 2)) {
        errs.auditDepartmentOther = 'Please specify the custom department name (at least 2 characters).';
      }
      if (!auditType.trim()) {
        errs.auditType = 'Please select the audit type.';
      } else if (auditType === 'Other' && (!auditTypeOther.trim() || auditTypeOther.trim().length < 2)) {
        errs.auditTypeOther = 'Please specify the custom audit type (at least 2 characters).';
      }
    } else if (selectedServiceId === 'hr-policies') {
      if (!policyType.trim()) {
        errs.policyType = 'Please select your primary policy requirement.';
      } else if (policyType === 'Other' && (!policyTypeOther.trim() || policyTypeOther.trim().length < 2)) {
        errs.policyTypeOther = 'Please specify the custom policy requirement (at least 2 characters).';
      }
      if (!policyStatus.trim()) {
        errs.policyStatus = 'Please select the existing policy status.';
      }
    } else if (selectedServiceId === 'manpower-supply') {
      const countNum = Number(manpowerCount);
      if (!manpowerCount.trim() || !Number.isInteger(countNum) || countNum < 1 || countNum > 2000) {
        errs.manpowerCount = 'Number of personnel required must be a positive integer up to 2,000.';
      }
      if (!manpowerRoles.trim() || manpowerRoles.trim().length < 2) {
        errs.manpowerRoles = 'Please specify the required roles or skill categories.';
      }
      if (!manpowerLocation.trim() || manpowerLocation.trim().length < 2) {
        errs.manpowerLocation = 'Please specify the deployment location.';
      }
      if (!manpowerDuration.trim()) {
        errs.manpowerDuration = 'Please select an expected deployment duration.';
      }
    } else if (selectedServiceId === 'agreement-drafting') {
      if (!agreementType.trim()) {
        errs.agreementType = 'Please select the agreement type.';
      } else if (agreementType === 'Other' && (!agreementTypeOther.trim() || agreementTypeOther.trim().length < 2)) {
        errs.agreementTypeOther = 'Please specify the custom agreement type (at least 2 characters).';
      }
      if (!agreementRequestType.trim()) {
        errs.agreementRequestType = 'Please select the request type (New Draft, Review, or Revision).';
      }
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    const clientErrors = validateForm();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }
    setErrors({});

    // Safeguard: Dedicated route services (such as POSH) must not be submitted generically
    if (isDedicatedRouteRequired) {
      setServerError(
        'POSH Policy & Complaint Support requires confidential dedicated routing and cannot be submitted via the generic enquiry form.'
      );
      return;
    }

    // Build service-specific fields payload based on selected service
    const serviceSpecificFields = {};
    if (categoryId === 'construction-technical') {
      if (propertyType) serviceSpecificFields.propertyType = propertyType;
      if (projectType) serviceSpecificFields.projectType = projectType;
      if (approximateArea) serviceSpecificFields.approximateArea = approximateArea;
      if (projectLocation) serviceSpecificFields.projectLocation = projectLocation;
    } else if (categoryId === 'licensing-compliance') {
      if (stateJurisdiction) serviceSpecificFields.stateJurisdiction = stateJurisdiction;
      if (authority) serviceSpecificFields.authority = authority;
      if (licenceType) serviceSpecificFields.licenceType = licenceType;
    } else if (selectedServiceId === 'payroll') {
      serviceSpecificFields.numberOfEmployees = parseInt(payrollEmployees, 10);
      serviceSpecificFields.payrollFrequency = payrollFrequency;
      if (payrollArrangement) serviceSpecificFields.currentPayrollArrangement = payrollArrangement;
    } else if (selectedServiceId === 'recruitment') {
      serviceSpecificFields.jobTitleRole = recruitmentRole.trim();
      serviceSpecificFields.numberOfVacancies = parseInt(recruitmentVacancies, 10);
      serviceSpecificFields.hiringTimeline = recruitmentTimeline;
      serviceSpecificFields.jobLocation = recruitmentLocation.trim();
    } else if (selectedServiceId === 'departmental-audits') {
      serviceSpecificFields.departmentToAudit = auditDepartment;
      if (auditDepartment === 'Other') serviceSpecificFields.departmentOther = auditDepartmentOther.trim();
      serviceSpecificFields.auditType = auditType;
      if (auditType === 'Other') serviceSpecificFields.auditTypeOther = auditTypeOther.trim();
      if (auditOrgSize) serviceSpecificFields.organisationSize = auditOrgSize;
    } else if (selectedServiceId === 'hr-policies') {
      serviceSpecificFields.policyRequirements = policyType;
      if (policyType === 'Other') serviceSpecificFields.policyOther = policyTypeOther.trim();
      serviceSpecificFields.existingPolicyStatus = policyStatus;
      if (policyOrgSize) serviceSpecificFields.employeeCountRange = policyOrgSize;
    } else if (selectedServiceId === 'manpower-supply') {
      serviceSpecificFields.numberOfPersonnel = parseInt(manpowerCount, 10);
      serviceSpecificFields.rolesSkillCategories = manpowerRoles.trim();
      serviceSpecificFields.deploymentLocation = manpowerLocation.trim();
      serviceSpecificFields.deploymentDuration = manpowerDuration;
      if (manpowerShift) serviceSpecificFields.workArrangementShift = manpowerShift;
    } else if (selectedServiceId === 'agreement-drafting') {
      serviceSpecificFields.agreementType = agreementType;
      if (agreementType === 'Other') serviceSpecificFields.agreementTypeOther = agreementTypeOther.trim();
      serviceSpecificFields.requestType = agreementRequestType;
      if (agreementParties.trim()) serviceSpecificFields.partiesInvolved = agreementParties.trim();
      if (agreementTimeline) serviceSpecificFields.desiredCompletionDate = agreementTimeline;
    }

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      serviceId: selectedServiceId || 'general',
      companyName: companyName.trim(),
      city: city.trim(),
      state: state.trim(),
      locationDetails: locationDetails.trim() || projectLocation.trim() || recruitmentLocation.trim() || manpowerLocation.trim(),
      serviceSpecificFields,
      requirementDescription: requirementDescription.trim(),
      _hp_website: honeypot, // Honeypot field
    };

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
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
            ? 'Our service desk is currently encountering a momentary connection issue. Please try again or reach out to our office directly.'
            : response.status === 404
            ? 'The requested enquiry service is temporarily unavailable. Please verify your connection or try again later.'
            : 'Unable to process your enquiry at this time. Please check your submission and try again.'
        );
        throw new Error(errorMsg);
      }

      if (!data || !data.success) {
        throw new Error(data?.message || 'Unable to register your enquiry at this time. Please try again.');
      }

      // Successful backend save
      setSubmissionResult(data);
      if (onSubmitted) onSubmitted(data);
    } catch (err) {
      console.error('[EnquiryForm] Submission error:', err);
      const isConnectionIssue = err.name === 'TypeError' || err.message?.toLowerCase().includes('fetch') || err.message?.toLowerCase().includes('failed to fetch') || err.message?.toLowerCase().includes('network');
      setServerError(
        isConnectionIssue
          ? 'Unable to connect to the advisory server. Please check your internet connection or contact our Delhi office directly.'
          : err.message || 'An unexpected error occurred while submitting your enquiry. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setServerError(null);
    setErrors({});
    setFullName('');
    setPhone('');
    setEmail('');
    setCompanyName('');
    setLocationDetails('');
    setRequirementDescription('');
    setApproximateArea('');
    setProjectLocation('');
    setPayrollEmployees('');
    setPayrollArrangement('');
    setRecruitmentRole('');
    setRecruitmentVacancies('');
    setRecruitmentLocation('');
    setAuditDepartmentOther('');
    setAuditTypeOther('');
    setAuditOrgSize('');
    setPolicyTypeOther('');
    setPolicyOrgSize('');
    setManpowerCount('');
    setManpowerRoles('');
    setManpowerLocation('');
    setManpowerShift('');
    setAgreementTypeOther('');
    setAgreementParties('');
    setAgreementTimeline('');
  };

  // If successfully submitted to backend, display authoritative confirmation panel
  if (submissionResult) {
    const whatsappTicketUrl = siteConfig.whatsapp.getWhatsAppUrl(
      `Hi, I have submitted an enquiry regarding ticket ${submissionResult.ticketId} for ${submissionResult.serviceName}.`
    );

    return (
      <div className="enquiry-confirmation-panel" role="alert" aria-live="polite">
        <div className="confirmation-header">
          <div className="confirmation-badge">
            <span className="check-icon" aria-hidden="true">✔</span>
            <span>Enquiry Successfully Registered</span>
          </div>
          <h2 className="confirmation-title">Your enquiry has been received.</h2>
          <p className="confirmation-lead">
            Thank you, <strong>{fullName}</strong>. Your consultation request has been stored and assigned an official tracking ticket.
          </p>
        </div>

        {/* Official Ticket Card */}
        <div className="ticket-display-card">
          <span className="ticket-label">Your Reference Ticket ID</span>
          <div className="ticket-id-value" id="ticket-id-display">
            {submissionResult.ticketId}
          </div>
          <div className="ticket-meta-row">
            <span><strong>Service:</strong> {submissionResult.serviceName}</span>
            <span><strong>Division:</strong> {submissionResult.serviceCategory}</span>
          </div>
        </div>

        {/* Truthful Notification Status Indicator */}
        {submissionResult.notificationStatus === 'SENT' ? (
          <div className="notification-status-badge is-sent" id="notification-status-badge" role="status">
            <span className="status-icon" aria-hidden="true">✉️</span>
            <span>Email notification has been successfully dispatched to our business advisory desk ({siteConfig.contact.email}).</span>
          </div>
        ) : (
          <div className="notification-status-badge is-notice" id="notification-status-badge" role="status">
            <span className="status-icon" aria-hidden="true">ℹ️</span>
            <span>
              Enquiry safely registered under Ticket <strong>{submissionResult.ticketId}</strong>. Automated email dispatch is temporarily offline; you may follow up immediately on WhatsApp for priority assistance.
            </span>
          </div>
        )}

        <div className="confirmation-explanation">
          <h3 className="explanation-title">What Happens Next</h3>
          <p>
            Our advisory team at <strong>{siteConfig.address.full}</strong> will review your submission details. Since we operate with a direct, personalized consultancy model, an advisor will reach out to you via telephone at <strong>{phone}</strong> or email at <strong>{email}</strong>.
          </p>
        </div>

        <div className="confirmation-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleReset}
          >
            Submit Another Enquiry
          </button>
          <a
            href={whatsappTicketUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            Follow Up on WhatsApp &rarr;
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="reusable-enquiry-form-card">
      <div className="form-intro">
        <span className="section-eyebrow">Direct Consultation Desk</span>
        <h2 className="form-main-heading">Submit a Project or Licensing Enquiry</h2>
        <p className="form-subtext">
          Fill out the details below. Fields marked with <span className="req-star">*</span> are required.
        </p>
      </div>

      {/* Selected Service Context Strip */}
      {currentServiceInfo ? (
        <div className="selected-service-strip">
          <div className="strip-info">
            <span className="strip-category">{currentServiceInfo.category.title}</span>
            <h3 className="strip-title">Enquiring for: {currentServiceInfo.item.title}</h3>
            {currentServiceInfo.item.fullName && (
              <span className="strip-fullname">({currentServiceInfo.item.fullName})</span>
            )}
          </div>
          <button
            type="button"
            className="strip-reset-btn"
            onClick={() => {
              setSelectedServiceId('');
              setSearchParams({});
            }}
            title="Reset to general enquiry"
          >
            Change / Clear &times;
          </button>
        </div>
      ) : (
        <div className="general-service-strip">
          <span>Consultation Category: <strong>General Business &amp; Statutory Advisory</strong></span>
        </div>
      )}

      {/* Dedicated Route Safeguard Alert */}
      {isDedicatedRouteRequired && (
        <div className="form-alert-error" role="alert" style={{ borderLeftColor: '#1d4ed8', backgroundColor: '#eff6ff', color: '#1e3a8a' }}>
          <span className="alert-icon" aria-hidden="true">ℹ️</span>
          <div className="alert-content">
            <strong style={{ color: '#1e3a8a' }}>Confidential Advisory Route Required:</strong>
            <p style={{ color: '#1e40af', margin: '4px 0 8px 0' }}>
              POSH Policy &amp; Complaint Support involves confidential statutory considerations and cannot be submitted through this generic enquiry form.
              Please use our dedicated, discreet follow-up route to request confidential assistance.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
              <Link
                to="/posh-support/enquiry"
                className="btn btn-primary btn-xs"
                id="posh-alert-dedicated-link"
              >
                Go to Dedicated POSH Route &rarr;
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => {
                  setSelectedServiceId('');
                  setSearchParams({});
                }}
              >
                Reset to General Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Server Error Alert */}
      {serverError && (
        <div className="form-alert-error" role="alert">
          <span className="alert-icon" aria-hidden="true">⚠️</span>
          <div className="alert-content">
            <strong>Submission Notice:</strong>
            <p>{serverError}</p>
          </div>
        </div>
      )}

      <form className="reusable-form" onSubmit={handleSubmit} noValidate>
        {/* Honeypot field (hidden from real users, traps spam bots) */}
        <div style={{ display: 'none' }} aria-hidden="true">
          <label htmlFor="form_hp_website">Leave this field blank</label>
          <input
            type="text"
            id="form_hp_website"
            name="_hp_website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex="-1"
            autoComplete="off"
          />
        </div>

        {/* 1. Service Selection Field */}
        <div className="form-field-group">
          <label htmlFor="enquiry-service-select" className="field-label">
            Selected Service <span className="req-star">*</span>
          </label>
          <select
            id="enquiry-service-select"
            className="field-select"
            value={selectedServiceId}
            onChange={handleServiceChange}
          >
            <option value="">General Consultation / Not Listed</option>
            
            <optgroup label="Division A: Construction & Technical Consultancy">
              {serviceCategories[0].items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </optgroup>

            <optgroup label="Division B: Licensing & Statutory Compliance">
              {serviceCategories[1].items.map((item) => {
                if (item.children && item.children.length > 0) {
                  return item.children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {item.title}: {child.title}{child.fullName ? ` (${child.fullName})` : ''}
                    </option>
                  ));
                }
                return (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                );
              })}
            </optgroup>

            <optgroup label="Division C: HR & Advisory">
              {serviceCategories[2]?.items
                ?.filter((item) => !item.requiresDedicatedRoute && !item.isComingSoon)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
            </optgroup>
          </select>
          <span className="field-hint">
            Select a specific practice area to tailor your consultation, or choose General Consultation.
          </span>
        </div>

        {/* 2. Common Required Fields */}
        <div className="form-grid-2">
          {/* Full Name */}
          <div className="form-field-group">
            <label htmlFor="enquiry-fullName" className="field-label">
              Full Name <span className="req-star">*</span>
            </label>
            <input
              type="text"
              id="enquiry-fullName"
              className={`field-input ${errors.fullName ? 'has-error' : ''}`}
              placeholder="e.g. Ramesh Kumar"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: null }));
              }}
              required
            />
            {errors.fullName && <span className="inline-error-msg">{errors.fullName}</span>}
          </div>

          {/* Contact Phone */}
          <div className="form-field-group">
            <label htmlFor="enquiry-phone" className="field-label">
              Contact Telephone Number <span className="req-star">*</span>
            </label>
            <input
              type="tel"
              id="enquiry-phone"
              className={`field-input ${errors.phone ? 'has-error' : ''}`}
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: null }));
              }}
              required
            />
            {errors.phone && <span className="inline-error-msg">{errors.phone}</span>}
          </div>
        </div>

        <div className="form-grid-2">
          {/* Email Address */}
          <div className="form-field-group">
            <label htmlFor="enquiry-email" className="field-label">
              Email Address <span className="req-star">*</span>
            </label>
            <input
              type="email"
              id="enquiry-email"
              className={`field-input ${errors.email ? 'has-error' : ''}`}
              placeholder="e.g. contact@business.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
              }}
              required
            />
            {errors.email && <span className="inline-error-msg">{errors.email}</span>}
          </div>

          {/* Company / Property Name (Optional) */}
          <div className="form-field-group">
            <label htmlFor="enquiry-company" className="field-label">
              Company or Property Name <span className="optional-label">(Optional)</span>
            </label>
            <input
              type="text"
              id="enquiry-company"
              className="field-input"
              placeholder="e.g. ABC Enterprises / Plot 42"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
        </div>

        {/* City and State */}
        <div className="form-grid-2">
          <div className="form-field-group">
            <label htmlFor="enquiry-city" className="field-label">
              City <span className="req-star">*</span>
            </label>
            <input
              type="text"
              id="enquiry-city"
              className={`field-input ${errors.city ? 'has-error' : ''}`}
              placeholder="e.g. Delhi, Gurugram, Faridabad"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (errors.city) setErrors((prev) => ({ ...prev, city: null }));
              }}
              required
            />
            {errors.city && <span className="inline-error-msg">{errors.city}</span>}
          </div>

          <div className="form-field-group">
            <label htmlFor="enquiry-state" className="field-label">
              State / Region <span className="req-star">*</span>
            </label>
            <input
              type="text"
              id="enquiry-state"
              className={`field-input ${errors.state ? 'has-error' : ''}`}
              placeholder="e.g. Delhi, Haryana, Uttar Pradesh"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                if (errors.state) setErrors((prev) => ({ ...prev, state: null }));
              }}
              required
            />
            {errors.state && <span className="inline-error-msg">{errors.state}</span>}
          </div>
        </div>

        {/* 3. DYNAMIC SERVICE-SPECIFIC FIELDS */}

        {/* A. If Construction & Technical Consultancy is selected */}
        {categoryId === 'construction-technical' && (
          <div className="service-specific-container">
            <div className="specific-header">
              <span className="specific-tag">Technical Construction Parameters</span>
              <span className="specific-desc">Provide details regarding your structure or site.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-prop-type" className="field-label">
                  Property Type
                </label>
                <select
                  id="enquiry-prop-type"
                  className="field-select"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  <option value="Commercial">Commercial / Retail Office</option>
                  <option value="Industrial">Industrial Facility / Warehouse</option>
                  <option value="Residential">Residential Building</option>
                  <option value="Institutional">Institutional / Educational</option>
                  <option value="Mixed Use">Mixed-Use Development</option>
                </select>
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-project-type" className="field-label">
                  Project Nature / Scope
                </label>
                <select
                  id="enquiry-project-type"
                  className="field-select"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                >
                  <option value="">Select Scope</option>
                  <option value="New Construction">New Construction</option>
                  <option value="Renovation & Refurbishment">Renovation / Structural Remodeling</option>
                  <option value="Interior Fit-Out">Interior Fit-Out Works</option>
                  <option value="Exterior & Façade Works">Exterior &amp; Façade Works</option>
                  <option value="Structural Stability Audit">Structural Stability Audit &amp; Certification</option>
                  <option value="Architectural Drawing Review">Architectural Drawing Review</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-approx-area" className="field-label">
                  Approximate Built-up / Plot Area <span className="optional-label">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="enquiry-approx-area"
                  className="field-input"
                  placeholder="e.g. 2,500 sq. ft. / 300 sq. yards"
                  value={approximateArea}
                  onChange={(e) => setApproximateArea(e.target.value)}
                />
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-proj-location" className="field-label">
                  Project Site Location in Delhi-NCR
                </label>
                <input
                  type="text"
                  id="enquiry-proj-location"
                  className="field-input"
                  placeholder="e.g. Okhla Industrial Area Phase 2, South Ganesh Nagar"
                  value={projectLocation}
                  onChange={(e) => setProjectLocation(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* B. If Licensing & Statutory Compliance is selected */}
        {categoryId === 'licensing-compliance' && (
          <div className="service-specific-container">
            <div className="specific-header">
              <span className="specific-tag">Licensing &amp; Regulatory Parameters</span>
              <span className="specific-desc">Specify jurisdiction and authority details.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-state-jurisdiction" className="field-label">
                  State / Territory Jurisdiction
                </label>
                <select
                  id="enquiry-state-jurisdiction"
                  className="field-select"
                  value={stateJurisdiction}
                  onChange={(e) => setStateJurisdiction(e.target.value)}
                >
                  <option value="Delhi (NCT)">National Capital Territory of Delhi</option>
                  <option value="Haryana (Gurugram)">Haryana — Gurugram Region</option>
                  <option value="Haryana (Faridabad)">Haryana — Faridabad Region</option>
                  <option value="Other NCR">Other NCR Location</option>
                </select>
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-authority" className="field-label">
                  Regulatory Body / Authority
                </label>
                <input
                  type="text"
                  id="enquiry-authority"
                  className="field-input"
                  placeholder="e.g. MCD, DPCC, MCG, MCF, HSPCB"
                  value={authority}
                  onChange={(e) => setAuthority(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field-group">
              <label htmlFor="enquiry-licence-type" className="field-label">
                Licence / Registration Type
              </label>
              <input
                type="text"
                id="enquiry-licence-type"
                className="field-input"
                placeholder="e.g. General Trade Licence, CTE/CTO Consent, Factory Act Registration"
                value={licenceType}
                onChange={(e) => setLicenceType(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 1. Payroll Management */}
        {selectedServiceId === 'payroll' && (
          <div className="service-specific-container" id="payroll-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Payroll Processing Parameters</span>
              <span className="specific-desc">Provide your organisation's workforce size and payroll schedule.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-payroll-employees" className="field-label">
                  Number of Employees <span className="req-star">*</span>
                </label>
                <input
                  type="number"
                  id="enquiry-payroll-employees"
                  className={`field-input ${errors.payrollEmployees ? 'has-error' : ''}`}
                  placeholder="e.g. 45"
                  min="1"
                  max="50000"
                  step="1"
                  value={payrollEmployees}
                  onChange={(e) => {
                    setPayrollEmployees(e.target.value);
                    if (errors.payrollEmployees) setErrors((prev) => ({ ...prev, payrollEmployees: null }));
                  }}
                  required
                />
                {errors.payrollEmployees && (
                  <span className="inline-error-msg">{errors.payrollEmployees}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-payroll-frequency" className="field-label">
                  Payroll Frequency <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-payroll-frequency"
                  className={`field-select ${errors.payrollFrequency ? 'has-error' : ''}`}
                  value={payrollFrequency}
                  onChange={(e) => {
                    setPayrollFrequency(e.target.value);
                    if (errors.payrollFrequency) setErrors((prev) => ({ ...prev, payrollFrequency: null }));
                  }}
                  required
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Bi-weekly">Bi-weekly (Fortnightly)</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Other">Other / Custom Cycle</option>
                </select>
                {errors.payrollFrequency && (
                  <span className="inline-error-msg">{errors.payrollFrequency}</span>
                )}
              </div>
            </div>

            <div className="form-field-group">
              <label htmlFor="enquiry-payroll-arrangement" className="field-label">
                Current Payroll Arrangement <span className="optional-label">(Optional)</span>
              </label>
              <select
                id="enquiry-payroll-arrangement"
                className="field-select"
                value={payrollArrangement}
                onChange={(e) => setPayrollArrangement(e.target.value)}
              >
                <option value="">Select current arrangement (optional)</option>
                <option value="Existing Software / ERP">Existing Software / ERP System</option>
                <option value="Manual / Spreadsheets">Manual Spreadsheets / Excel Registers</option>
                <option value="Starting New / No Prior System">Starting New / No Established Payroll Yet</option>
                <option value="Outsourced Provider">Transitioning from Existing External Provider</option>
                <option value="Other">Other Arrangement</option>
              </select>
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 2. Recruitment */}
        {selectedServiceId === 'recruitment' && (
          <div className="service-specific-container" id="recruitment-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Recruitment &amp; Sourcing Specifications</span>
              <span className="specific-desc">Specify hiring positions, target vacancy counts, and timelines.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-recruitment-role" className="field-label">
                  Target Role or Job Title <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-recruitment-role"
                  className={`field-input ${errors.recruitmentRole ? 'has-error' : ''}`}
                  placeholder="e.g. Senior Accountant / Logistics Supervisor"
                  value={recruitmentRole}
                  onChange={(e) => {
                    setRecruitmentRole(e.target.value);
                    if (errors.recruitmentRole) setErrors((prev) => ({ ...prev, recruitmentRole: null }));
                  }}
                  required
                />
                {errors.recruitmentRole && (
                  <span className="inline-error-msg">{errors.recruitmentRole}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-recruitment-vacancies" className="field-label">
                  Number of Vacancies <span className="req-star">*</span>
                </label>
                <input
                  type="number"
                  id="enquiry-recruitment-vacancies"
                  className={`field-input ${errors.recruitmentVacancies ? 'has-error' : ''}`}
                  placeholder="e.g. 3"
                  min="1"
                  max="500"
                  step="1"
                  value={recruitmentVacancies}
                  onChange={(e) => {
                    setRecruitmentVacancies(e.target.value);
                    if (errors.recruitmentVacancies) setErrors((prev) => ({ ...prev, recruitmentVacancies: null }));
                  }}
                  required
                />
                {errors.recruitmentVacancies && (
                  <span className="inline-error-msg">{errors.recruitmentVacancies}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-recruitment-timeline" className="field-label">
                  Hiring Timeline <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-recruitment-timeline"
                  className={`field-select ${errors.recruitmentTimeline ? 'has-error' : ''}`}
                  value={recruitmentTimeline}
                  onChange={(e) => {
                    setRecruitmentTimeline(e.target.value);
                    if (errors.recruitmentTimeline) setErrors((prev) => ({ ...prev, recruitmentTimeline: null }));
                  }}
                  required
                >
                  <option value="Immediate (0–15 Days)">Immediate (0–15 Days)</option>
                  <option value="Within 1 Month">Within 1 Month</option>
                  <option value="Within 3 Months">Within 3 Months</option>
                  <option value="Flexible">Flexible / Ongoing</option>
                </select>
                {errors.recruitmentTimeline && (
                  <span className="inline-error-msg">{errors.recruitmentTimeline}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-recruitment-location" className="field-label">
                  Job Location <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-recruitment-location"
                  className={`field-input ${errors.recruitmentLocation ? 'has-error' : ''}`}
                  placeholder="e.g. Okhla / South Ganesh Nagar, Delhi / Gurugram"
                  value={recruitmentLocation}
                  onChange={(e) => {
                    setRecruitmentLocation(e.target.value);
                    if (errors.recruitmentLocation) setErrors((prev) => ({ ...prev, recruitmentLocation: null }));
                  }}
                  required
                />
                {errors.recruitmentLocation && (
                  <span className="inline-error-msg">{errors.recruitmentLocation}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 3. Departmental Audits */}
        {selectedServiceId === 'departmental-audits' && (
          <div className="service-specific-container" id="audit-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Departmental Audit Scope</span>
              <span className="specific-desc">Select the operational branch and review focus required.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-audit-department" className="field-label">
                  Department to be Audited <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-audit-department"
                  className={`field-select ${errors.auditDepartment ? 'has-error' : ''}`}
                  value={auditDepartment}
                  onChange={(e) => {
                    setAuditDepartment(e.target.value);
                    if (errors.auditDepartment) setErrors((prev) => ({ ...prev, auditDepartment: null }));
                  }}
                  required
                >
                  <option value="HR & People Operations">HR &amp; People Operations</option>
                  <option value="Payroll & Compensation">Payroll &amp; Compensation</option>
                  <option value="Operations & Administration">Operations &amp; Administration</option>
                  <option value="Finance & Accounts">Finance &amp; Accounts</option>
                  <option value="Statutory Compliance">Statutory Compliance</option>
                  <option value="Other">Other (Specify below)</option>
                </select>
                {errors.auditDepartment && (
                  <span className="inline-error-msg">{errors.auditDepartment}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-audit-type" className="field-label">
                  Audit Nature / Focus <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-audit-type"
                  className={`field-select ${errors.auditType ? 'has-error' : ''}`}
                  value={auditType}
                  onChange={(e) => {
                    setAuditType(e.target.value);
                    if (errors.auditType) setErrors((prev) => ({ ...prev, auditType: null }));
                  }}
                  required
                >
                  <option value="Process & Workflow Review">Process &amp; Workflow Review</option>
                  <option value="Statutory Records & Registers Review">Statutory Records &amp; Registers Review</option>
                  <option value="Compliance & Documentation Audit">Compliance &amp; Documentation Audit</option>
                  <option value="Other">Other (Specify below)</option>
                </select>
                {errors.auditType && (
                  <span className="inline-error-msg">{errors.auditType}</span>
                )}
              </div>
            </div>

            {/* Custom inputs if Other selected */}
            {(auditDepartment === 'Other' || auditType === 'Other') && (
              <div className="form-grid-2">
                {auditDepartment === 'Other' && (
                  <div className="form-field-group">
                    <label htmlFor="enquiry-audit-dept-other" className="field-label">
                      Custom Department Name <span className="req-star">*</span>
                    </label>
                    <input
                      type="text"
                      id="enquiry-audit-dept-other"
                      className={`field-input ${errors.auditDepartmentOther ? 'has-error' : ''}`}
                      placeholder="e.g. Procurement & Inventory"
                      value={auditDepartmentOther}
                      onChange={(e) => {
                        setAuditDepartmentOther(e.target.value);
                        if (errors.auditDepartmentOther) setErrors((prev) => ({ ...prev, auditDepartmentOther: null }));
                      }}
                      required
                    />
                    {errors.auditDepartmentOther && (
                      <span className="inline-error-msg">{errors.auditDepartmentOther}</span>
                    )}
                  </div>
                )}

                {auditType === 'Other' && (
                  <div className="form-field-group">
                    <label htmlFor="enquiry-audit-type-other" className="field-label">
                      Custom Audit Focus <span className="req-star">*</span>
                    </label>
                    <input
                      type="text"
                      id="enquiry-audit-type-other"
                      className={`field-input ${errors.auditTypeOther ? 'has-error' : ''}`}
                      placeholder="e.g. Vendor Documentation Verification"
                      value={auditTypeOther}
                      onChange={(e) => {
                        setAuditTypeOther(e.target.value);
                        if (errors.auditTypeOther) setErrors((prev) => ({ ...prev, auditTypeOther: null }));
                      }}
                      required
                    />
                    {errors.auditTypeOther && (
                      <span className="inline-error-msg">{errors.auditTypeOther}</span>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="form-field-group">
              <label htmlFor="enquiry-audit-org-size" className="field-label">
                Approximate Organisation Size <span className="optional-label">(Optional)</span>
              </label>
              <select
                id="enquiry-audit-org-size"
                className="field-select"
                value={auditOrgSize}
                onChange={(e) => setAuditOrgSize(e.target.value)}
              >
                <option value="">Select organisation size (optional)</option>
                <option value="1–25 Employees">1–25 Employees</option>
                <option value="26–100 Employees">26–100 Employees</option>
                <option value="101–500 Employees">101–500 Employees</option>
                <option value="500+ Employees">500+ Employees</option>
              </select>
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 4. HR Policies */}
        {selectedServiceId === 'hr-policies' && (
          <div className="service-specific-container" id="policies-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Policy Formulation &amp; Review Parameters</span>
              <span className="specific-desc">Indicate policy subject matter and drafting scope.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-policy-type" className="field-label">
                  Primary Policy Requirement <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-policy-type"
                  className={`field-select ${errors.policyType ? 'has-error' : ''}`}
                  value={policyType}
                  onChange={(e) => {
                    setPolicyType(e.target.value);
                    if (errors.policyType) setErrors((prev) => ({ ...prev, policyType: null }));
                  }}
                  required
                >
                  <option value="Comprehensive Employee Handbook">Comprehensive Employee Handbook</option>
                  <option value="Leave & Attendance Policy">Leave &amp; Attendance Policy</option>
                  <option value="Code of Conduct & Ethics">Code of Conduct &amp; Ethics</option>
                  <option value="Grievance Redressal Procedure">Grievance Redressal Procedure</option>
                  <option value="Disciplinary & Termination Policy">Disciplinary &amp; Termination Policy</option>
                  <option value="Performance & Appraisal Guidelines">Performance &amp; Appraisal Guidelines</option>
                  <option value="Other">Other Specific Policy</option>
                </select>
                {errors.policyType && (
                  <span className="inline-error-msg">{errors.policyType}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-policy-status" className="field-label">
                  Existing Policy Status <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-policy-status"
                  className={`field-select ${errors.policyStatus ? 'has-error' : ''}`}
                  value={policyStatus}
                  onChange={(e) => {
                    setPolicyStatus(e.target.value);
                    if (errors.policyStatus) setErrors((prev) => ({ ...prev, policyStatus: null }));
                  }}
                  required
                >
                  <option value="New Policy Formulation">New Policy Formulation (From Scratch)</option>
                  <option value="Review Existing Policy">Review Existing Policy Documentation</option>
                  <option value="Update / Modernize Existing Policy">Update / Modernize Existing Guidelines</option>
                </select>
                {errors.policyStatus && (
                  <span className="inline-error-msg">{errors.policyStatus}</span>
                )}
              </div>
            </div>

            {policyType === 'Other' && (
              <div className="form-field-group">
                <label htmlFor="enquiry-policy-other" className="field-label">
                  Custom Policy Title / Focus <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-policy-other"
                  className={`field-input ${errors.policyTypeOther ? 'has-error' : ''}`}
                  placeholder="e.g. Remote Work & BYOD Policy"
                  value={policyTypeOther}
                  onChange={(e) => {
                    setPolicyTypeOther(e.target.value);
                    if (errors.policyTypeOther) setErrors((prev) => ({ ...prev, policyTypeOther: null }));
                  }}
                  required
                />
                {errors.policyTypeOther && (
                  <span className="inline-error-msg">{errors.policyTypeOther}</span>
                )}
              </div>
            )}

            <div className="form-field-group">
              <label htmlFor="enquiry-policy-org-size" className="field-label">
                Approximate Workforce Size <span className="optional-label">(Optional)</span>
              </label>
              <select
                id="enquiry-policy-org-size"
                className="field-select"
                value={policyOrgSize}
                onChange={(e) => setPolicyOrgSize(e.target.value)}
              >
                <option value="">Select workforce size (optional)</option>
                <option value="1–20 Employees">1–20 Employees</option>
                <option value="21–50 Employees">21–50 Employees</option>
                <option value="51–200 Employees">51–200 Employees</option>
                <option value="200+ Employees">200+ Employees</option>
              </select>
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 5. Manpower Supply */}
        {selectedServiceId === 'manpower-supply' && (
          <div className="service-specific-container" id="manpower-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Manpower Deployment Specifications</span>
              <span className="specific-desc">Provide headcounts, skill requirements, duration, and site details.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-manpower-count" className="field-label">
                  Number of Personnel Required <span className="req-star">*</span>
                </label>
                <input
                  type="number"
                  id="enquiry-manpower-count"
                  className={`field-input ${errors.manpowerCount ? 'has-error' : ''}`}
                  placeholder="e.g. 15"
                  min="1"
                  max="2000"
                  step="1"
                  value={manpowerCount}
                  onChange={(e) => {
                    setManpowerCount(e.target.value);
                    if (errors.manpowerCount) setErrors((prev) => ({ ...prev, manpowerCount: null }));
                  }}
                  required
                />
                {errors.manpowerCount && (
                  <span className="inline-error-msg">{errors.manpowerCount}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-manpower-duration" className="field-label">
                  Expected Deployment Duration <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-manpower-duration"
                  className={`field-select ${errors.manpowerDuration ? 'has-error' : ''}`}
                  value={manpowerDuration}
                  onChange={(e) => {
                    setManpowerDuration(e.target.value);
                    if (errors.manpowerDuration) setErrors((prev) => ({ ...prev, manpowerDuration: null }));
                  }}
                  required
                >
                  <option value="Less Than 1 Month">Less Than 1 Month</option>
                  <option value="1–3 Months">1–3 Months</option>
                  <option value="3–6 Months">3–6 Months</option>
                  <option value="More Than 6 Months">More Than 6 Months</option>
                  <option value="Ongoing / Permanent">Ongoing / Permanent Deployment</option>
                </select>
                {errors.manpowerDuration && (
                  <span className="inline-error-msg">{errors.manpowerDuration}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-manpower-roles" className="field-label">
                  Required Roles or Skill Categories <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-manpower-roles"
                  className={`field-input ${errors.manpowerRoles ? 'has-error' : ''}`}
                  placeholder="e.g. Warehouse Loaders, Machine Operators, Data Entry"
                  value={manpowerRoles}
                  onChange={(e) => {
                    setManpowerRoles(e.target.value);
                    if (errors.manpowerRoles) setErrors((prev) => ({ ...prev, manpowerRoles: null }));
                  }}
                  required
                />
                {errors.manpowerRoles && (
                  <span className="inline-error-msg">{errors.manpowerRoles}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-manpower-location" className="field-label">
                  Deployment Location <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-manpower-location"
                  className={`field-input ${errors.manpowerLocation ? 'has-error' : ''}`}
                  placeholder="e.g. Patparganj Industrial Area / Gurugram"
                  value={manpowerLocation}
                  onChange={(e) => {
                    setManpowerLocation(e.target.value);
                    if (errors.manpowerLocation) setErrors((prev) => ({ ...prev, manpowerLocation: null }));
                  }}
                  required
                />
                {errors.manpowerLocation && (
                  <span className="inline-error-msg">{errors.manpowerLocation}</span>
                )}
              </div>
            </div>

            <div className="form-field-group">
              <label htmlFor="enquiry-manpower-shift" className="field-label">
                Work Arrangement / Shift Schedule <span className="optional-label">(Optional)</span>
              </label>
              <select
                id="enquiry-manpower-shift"
                className="field-select"
                value={manpowerShift}
                onChange={(e) => setManpowerShift(e.target.value)}
              >
                <option value="">Select shift arrangement (optional)</option>
                <option value="General Day Shift">General Day Shift (9:00 AM – 6:00 PM)</option>
                <option value="Rotational Shifts">Rotational Shifts (2 or 3 Shifts)</option>
                <option value="Night Shift">Night Shift</option>
                <option value="Flexible / On-Demand">Flexible / Project-Based Roster</option>
              </select>
            </div>
          </div>
        )}

        {/* C. HR & Advisory — 6. Agreement Drafting */}
        {selectedServiceId === 'agreement-drafting' && (
          <div className="service-specific-container" id="agreement-specific-fields">
            <div className="specific-header">
              <span className="specific-tag">Commercial Agreement Parameters</span>
              <span className="specific-desc">Select contract classification, request type, and target timeline.</span>
            </div>

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-agreement-type" className="field-label">
                  Agreement Type <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-agreement-type"
                  className={`field-select ${errors.agreementType ? 'has-error' : ''}`}
                  value={agreementType}
                  onChange={(e) => {
                    setAgreementType(e.target.value);
                    if (errors.agreementType) setErrors((prev) => ({ ...prev, agreementType: null }));
                  }}
                  required
                >
                  <option value="Employment Agreement">Employment Agreement / Letter</option>
                  <option value="Non-Disclosure Agreement (NDA)">Non-Disclosure Agreement (NDA)</option>
                  <option value="Vendor / Contractor Agreement">Vendor / Contractor Agreement</option>
                  <option value="Service Level Agreement (SLA)">Service Level Agreement (SLA)</option>
                  <option value="Consultancy Agreement">Consultancy / Retainership Agreement</option>
                  <option value="Other">Other Agreement Category</option>
                </select>
                {errors.agreementType && (
                  <span className="inline-error-msg">{errors.agreementType}</span>
                )}
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-agreement-request-type" className="field-label">
                  Request Nature <span className="req-star">*</span>
                </label>
                <select
                  id="enquiry-agreement-request-type"
                  className={`field-select ${errors.agreementRequestType ? 'has-error' : ''}`}
                  value={agreementRequestType}
                  onChange={(e) => {
                    setAgreementRequestType(e.target.value);
                    if (errors.agreementRequestType) setErrors((prev) => ({ ...prev, agreementRequestType: null }));
                  }}
                  required
                >
                  <option value="New Agreement Draft">New Agreement Draft (Standard Preparation)</option>
                  <option value="Review Existing Draft">Review Existing Agreement Draft</option>
                  <option value="Revision & Amendment">Revision &amp; Clause Amendment</option>
                </select>
                {errors.agreementRequestType && (
                  <span className="inline-error-msg">{errors.agreementRequestType}</span>
                )}
              </div>
            </div>

            {agreementType === 'Other' && (
              <div className="form-field-group">
                <label htmlFor="enquiry-agreement-other" className="field-label">
                  Custom Agreement Purpose <span className="req-star">*</span>
                </label>
                <input
                  type="text"
                  id="enquiry-agreement-other"
                  className={`field-input ${errors.agreementTypeOther ? 'has-error' : ''}`}
                  placeholder="e.g. Equipment Lease Agreement"
                  value={agreementTypeOther}
                  onChange={(e) => {
                    setAgreementTypeOther(e.target.value);
                    if (errors.agreementTypeOther) setErrors((prev) => ({ ...prev, agreementTypeOther: null }));
                  }}
                  required
                />
                {errors.agreementTypeOther && (
                  <span className="inline-error-msg">{errors.agreementTypeOther}</span>
                )}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-field-group">
                <label htmlFor="enquiry-agreement-parties" className="field-label">
                  Parties Involved <span className="optional-label">(Optional)</span>
                </label>
                <input
                  type="text"
                  id="enquiry-agreement-parties"
                  className="field-input"
                  placeholder="e.g. ABC Pvt Ltd & XYZ Logistics"
                  value={agreementParties}
                  onChange={(e) => setAgreementParties(e.target.value)}
                />
              </div>

              <div className="form-field-group">
                <label htmlFor="enquiry-agreement-timeline" className="field-label">
                  Desired Completion Timeline <span className="optional-label">(Optional)</span>
                </label>
                <select
                  id="enquiry-agreement-timeline"
                  className="field-select"
                  value={agreementTimeline}
                  onChange={(e) => setAgreementTimeline(e.target.value)}
                >
                  <option value="">Select target timeline (optional)</option>
                  <option value="Within 3–5 Business Days">Within 3–5 Business Days</option>
                  <option value="Within 1–2 Weeks">Within 1–2 Weeks</option>
                  <option value="Standard (2–3 Weeks)">Standard (2–3 Weeks)</option>
                  <option value="Flexible / Non-Urgent">Flexible / Non-Urgent</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 4. Description of the Requirement */}
        <div className="form-field-group">
          <label htmlFor="enquiry-description" className="field-label">
            Requirement Details / Scope Description <span className="req-star">*</span>
          </label>
          <textarea
            id="enquiry-description"
            className={`field-textarea ${errors.requirementDescription ? 'has-error' : ''}`}
            rows="4"
            placeholder="Please share specific requirements, current compliance status, property details, or licensing questions..."
            value={requirementDescription}
            onChange={(e) => {
              setRequirementDescription(e.target.value);
              if (errors.requirementDescription) {
                setErrors((prev) => ({ ...prev, requirementDescription: null }));
              }
            }}
            required
          ></textarea>
          {errors.requirementDescription && (
            <span className="inline-error-msg">{errors.requirementDescription}</span>
          )}
        </div>

        {/* 5. Submit Controls */}
        <div className="form-control-row">
          <button
            type="submit"
            className="btn btn-primary btn-submit-enquiry"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner" aria-hidden="true"></span>
                <span>Registering Enquiry...</span>
              </>
            ) : (
              <span>Submit Enquiry for Review</span>
            )}
          </button>
          
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Clear Fields
          </button>
        </div>

        <p className="form-security-note">
          🔒 Your details are securely transmitted directly to V &amp; N Business Services. We do not require customer logins, accounts, or online payments.
        </p>
      </form>
    </div>
  );
}

export default EnquiryForm;
