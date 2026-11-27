import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import './WhatsAppButton.css';

export function WhatsAppButton() {
  const [showFallback, setShowFallback] = useState(false);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  const isConfigured = siteConfig.whatsapp.isConfigured();
  const whatsappUrl = siteConfig.whatsapp.getWhatsAppUrl();

  const handleClick = (e) => {
    if (!isConfigured) {
      e.preventDefault();
      setShowFallback(true);
    }
  };

  // Close fallback on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showFallback) {
        setShowFallback(false);
      }
    };
    if (showFallback) {
      window.addEventListener('keydown', handleKeyDown);
      // Focus modal close button for accessibility
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFallback]);

  return (
    <>
      {isConfigured ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-btn"
          aria-label="Chat with V & N Business Services on WhatsApp"
          title="Chat with us on WhatsApp"
        >
          <WhatsAppIcon />
          <span className="whatsapp-label">WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="whatsapp-btn"
          aria-label="WhatsApp contact status"
          aria-haspopup="dialog"
          title="WhatsApp contact information"
        >
          <WhatsAppIcon />
          <span className="whatsapp-label">WhatsApp</span>
        </button>
      )}

      {/* Accessible Fallback Dialog for Unconfigured Number */}
      {showFallback && (
        <div 
          className="whatsapp-fallback-overlay" 
          onClick={() => setShowFallback(false)}
          role="presentation"
        >
          <div
            className="whatsapp-fallback-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="whatsapp-dialog-title"
            onClick={(e) => e.stopPropagation()}
            ref={modalRef}
          >
            <div className="whatsapp-dialog-header">
              <div className="whatsapp-dialog-badge">
                <WhatsAppIcon />
              </div>
              <h3 id="whatsapp-dialog-title" className="whatsapp-dialog-title">
                WhatsApp Channel Notice
              </h3>
              <button
                ref={closeButtonRef}
                type="button"
                className="whatsapp-dialog-close"
                onClick={() => setShowFallback(false)}
                aria-label="Close dialog"
              >
                &times;
              </button>
            </div>
            
            <div className="whatsapp-dialog-body">
              <p>
                Our official WhatsApp business contact number is currently being configured and will be connected shortly.
              </p>
              <div className="whatsapp-dialog-location">
                <strong>Office Address:</strong>
                <span>{siteConfig.address.full}</span>
              </div>
              <p className="whatsapp-dialog-hint">
                In the meantime, you can review our service catalog or reach out via our Contact section.
              </p>
            </div>

            <div className="whatsapp-dialog-actions">
              <Link
                to="/contact"
                className="btn btn-primary"
                onClick={() => setShowFallback(false)}
              >
                Go to Contact Details
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowFallback(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function WhatsAppIcon() {
  return (
    <svg 
      className="whatsapp-icon-svg" 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      width="20" 
      height="20" 
      aria-hidden="true"
    >
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.17 8.17 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.98-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.25-1.5-1.4-1.75-.15-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.71 4.3 3.8.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1 1.6-.1 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29z"/>
    </svg>
  );
}

export default WhatsAppButton;
