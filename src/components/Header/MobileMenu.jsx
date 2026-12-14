import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { serviceCategories } from '../../config/servicesData';
import { siteConfig } from '../../config/siteConfig';
import { WhatsAppButton } from '../WhatsAppButton/WhatsAppButton';
import logoImg from '../../assets/logo.jpeg';
import './MobileMenu.css';

export function MobileMenu({ isOpen, onClose }) {
  const [expandedCategory, setExpandedCategory] = useState('construction-technical');
  const [expandedSubmenu, setExpandedSubmenu] = useState(null);

  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const toggleCategory = (catId) => {
    setExpandedCategory((prev) => (prev === catId ? null : catId));
  };

  const toggleSubmenu = (itemId) => {
    setExpandedSubmenu((prev) => (prev === itemId ? null : itemId));
  };

  if (!isOpen) return null;

  return (
    <div
      className="mobile-drawer-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation Menu"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="mobile-drawer-header">
          <div className="mobile-brand">
            <img src={logoImg} alt={siteConfig.companyName} className="mobile-brand-logo" />
            <div className="mobile-brand-text">
              <span className="mobile-brand-title">{siteConfig.companyName}</span>
              <span className="mobile-brand-tagline">Consultancy & Advisory</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Drawer Scrollable Navigation */}
        <div className="mobile-drawer-body">
          <nav className="mobile-nav" aria-label="Mobile Primary Navigation">
            <NavLink
              to="/"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
              end
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              About Us
            </NavLink>

            {/* Services Hierarchical Accordion */}
            <div className="mobile-services-section">
              <div className="mobile-section-heading">
                <span>Services Directory</span>
                <Link
                  to="/services"
                  className="mobile-view-all-link"
                  onClick={onClose}
                >
                  View All &rarr;
                </Link>
              </div>

              {serviceCategories.map((cat) => {
                const isCatOpen = expandedCategory === cat.id;

                return (
                  <div key={cat.id} className="mobile-category-block">
                    <button
                      type="button"
                      className={`mobile-cat-header-btn ${isCatOpen ? 'is-expanded' : ''} ${cat.isComingSoon ? 'is-coming-soon' : ''}`}
                      onClick={() => toggleCategory(cat.id)}
                      aria-expanded={isCatOpen}
                    >
                      <div className="mobile-cat-title-wrap">
                        <span className="mobile-cat-letter">{cat.letter}</span>
                        <span className="mobile-cat-name">{cat.title}</span>
                      </div>
                      <div className="mobile-cat-status-wrap">
                        {cat.isComingSoon && (
                          <span className="badge-coming-soon">Coming Soon</span>
                        )}
                        <span className="mobile-cat-arrow" aria-hidden="true">
                          {isCatOpen ? '▾' : '▸'}
                        </span>
                      </div>
                    </button>

                    {/* Category Items */}
                    {isCatOpen && (
                      <ul className="mobile-cat-items-list">
                        {cat.items.map((item) => {
                          const hasChildren = Boolean(item.children && item.children.length > 0);
                          const isSubOpen = expandedSubmenu === item.id;

                          if (cat.isComingSoon) {
                            return (
                              <li key={item.id} className="mobile-item-soon">
                                <span className="mobile-item-title">{item.title}</span>
                                <span className="mini-badge-soon">Coming Soon</span>
                              </li>
                            );
                          }

                          if (hasChildren) {
                            return (
                              <li key={item.id} className="mobile-submenu-container">
                                <button
                                  type="button"
                                  className={`mobile-sub-toggle-btn ${isSubOpen ? 'open' : ''}`}
                                  onClick={() => toggleSubmenu(item.id)}
                                  aria-expanded={isSubOpen}
                                >
                                  <span>{item.title}</span>
                                  <span className="sub-toggle-symbol">
                                    {isSubOpen ? '–' : '+'}
                                  </span>
                                </button>

                                {isSubOpen && (
                                  <ul className="mobile-sub-children-list">
                                    {item.children.map((child) => (
                                      <li key={child.id}>
                                        <Link
                                          to={child.path}
                                          className="mobile-child-link"
                                          onClick={onClose}
                                        >
                                          <strong className="child-code">{child.title}</strong>
                                          {child.fullName && (
                                            <span className="child-org">({child.fullName})</span>
                                          )}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          }

                          return (
                            <li key={item.id}>
                              <Link
                                to={item.path}
                                className="mobile-item-link"
                                onClick={onClose}
                              >
                                {item.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <NavLink
              to="/contact"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              Contact Us
            </NavLink>
          </nav>
        </div>

        {/* Drawer Footer */}
        <div className="mobile-drawer-footer">
          <div className="mobile-footer-whatsapp">
            <WhatsAppButton />
          </div>
          <div className="mobile-footer-address">
            <strong>Office Address:</strong>
            <p>{siteConfig.address.full}</p>
            <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem' }}>
              {siteConfig.contact.isConfigured() && (
                <a href={siteConfig.contact.phoneLink} style={{ color: 'var(--color-primary-navy)', fontWeight: 600, textDecoration: 'underline' }}>
                  📞 {siteConfig.contact.phoneDisplay}
                </a>
              )}
              <a href={siteConfig.contact.emailLink} style={{ color: 'var(--color-primary-navy)', textDecoration: 'underline' }}>
                ✉️ {siteConfig.contact.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MobileMenu;
