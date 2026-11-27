import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { Navbar } from './Navbar';
import { MobileMenu } from './MobileMenu';
import { WhatsAppButton } from '../WhatsAppButton/WhatsAppButton';
import './Header.css';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-container">
        {/* Brand Wordmark */}
        <Link to="/" className="brand-wordmark" aria-label="V & N Business Services Home">
          <div className="brand-monogram" aria-hidden="true">
            <span className="mono-v">V</span>
            <span className="mono-amp">&amp;</span>
            <span className="mono-n">N</span>
          </div>
          <div className="brand-text">
            <span className="brand-name">{siteConfig.companyName}</span>
            <span className="brand-sub">Consultancy &amp; Advisory Services</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="header-nav-desktop">
          <Navbar />
        </div>

        {/* Header Right Actions (Phone + WhatsApp + Mobile Menu Toggle) */}
        <div className="header-actions">
          <a
            href={siteConfig.contact.phoneLink}
            className="header-phone-link"
            aria-label={`Call office at ${siteConfig.contact.phoneDisplay}`}
            title="Call office"
          >
            <span className="phone-icon" aria-hidden="true">📞</span>
            <span className="phone-text">{siteConfig.contact.phoneDisplay}</span>
          </a>

          <div className="header-whatsapp-wrap">
            <WhatsAppButton />
          </div>

          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label="Open mobile navigation menu"
          >
            <span className="hamburger-box">
              <span className="hamburger-bar"></span>
              <span className="hamburger-bar"></span>
              <span className="hamburger-bar"></span>
            </span>
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer Navigation */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}

export default Header;
