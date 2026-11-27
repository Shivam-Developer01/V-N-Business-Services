import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { serviceCategories } from '../../config/servicesData';
import './ServicesDropdown.css';

export function ServicesDropdown({ onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSubmenu, setExpandedSubmenu] = useState(null); // id of expanded sub-item
  const containerRef = useRef(null);
  const triggerButtonRef = useRef(null);
  const location = useLocation();

  // Close when path changes
  useEffect(() => {
    setIsOpen(false);
    setExpandedSubmenu(null);
  }, [location.pathname]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setExpandedSubmenu(null);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation & Escape key listener
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        setExpandedSubmenu(null);
        triggerButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const toggleSubmenu = (itemId, e) => {
    e.stopPropagation();
    setExpandedSubmenu((prev) => (prev === itemId ? null : itemId));
  };

  const handleLinkClick = () => {
    setIsOpen(false);
    setExpandedSubmenu(null);
    if (onNavigate) onNavigate();
  };

  const isServicesActive = location.pathname.startsWith('/services');

  return (
    <div className="services-dropdown-wrapper" ref={containerRef}>
      <button
        ref={triggerButtonRef}
        type="button"
        className={`nav-link dropdown-toggle ${isOpen ? 'is-open' : ''} ${isServicesActive ? 'is-active' : ''}`}
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="services-menu-panel"
        id="services-menu-trigger"
      >
        <span>Services</span>
        <svg
          className="chevron-icon"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8l4 4 4-4" />
        </svg>
      </button>

      {isOpen && (
        <div
          id="services-menu-panel"
          className="services-panel"
          role="region"
          aria-label="Services Directory"
        >
          <div className="services-panel-header">
            <div className="services-panel-title-area">
              <span className="services-panel-eyebrow">Comprehensive Advisory Directory</span>
              <h3 className="services-panel-heading">Our Service Divisions</h3>
            </div>
            <Link
              to="/services"
              className="services-overview-link"
              onClick={handleLinkClick}
            >
              View Full Overview &rarr;
            </Link>
          </div>

          <div className="services-columns-grid">
            {serviceCategories.map((cat) => (
              <div
                key={cat.id}
                className={`service-category-col ${cat.isComingSoon ? 'is-coming-soon-col' : ''}`}
              >
                {/* Category Header */}
                <div className="category-header">
                  <div className="category-header-top">
                    <span className="category-letter-badge">{cat.letter}</span>
                    {cat.isComingSoon && (
                      <span className="badge-coming-soon">Coming Soon</span>
                    )}
                  </div>
                  <h4 className="category-title">{cat.title}</h4>
                  <p className="category-desc">{cat.description}</p>
                </div>

                {/* Service Items List */}
                <ul className="category-items-list" role="menu">
                  {cat.items.map((item) => {
                    const hasChildren = Boolean(item.children && item.children.length > 0);
                    const isSubExpanded = expandedSubmenu === item.id;

                    if (cat.isComingSoon) {
                      return (
                        <li key={item.id} className="category-item coming-soon-item" role="none">
                          <span className="item-text-muted">
                            <span className="bullet-dot" aria-hidden="true">•</span>
                            {item.title}
                          </span>
                          <span className="mini-badge-soon">Soon</span>
                        </li>
                      );
                    }

                    if (hasChildren) {
                      return (
                        <li key={item.id} className="category-item has-submenu-item" role="none">
                          <button
                            type="button"
                            className={`submenu-toggle-btn ${isSubExpanded ? 'is-expanded' : ''}`}
                            onClick={(e) => toggleSubmenu(item.id, e)}
                            aria-expanded={isSubExpanded}
                            aria-controls={`submenu-${item.id}`}
                          >
                            <span className="submenu-title">
                              <span className="bullet-dot" aria-hidden="true">•</span>
                              {item.title}
                            </span>
                            <span className="submenu-indicator" aria-hidden="true">
                              {isSubExpanded ? '–' : '+'}
                            </span>
                          </button>

                          {/* Nested Submenu */}
                          {isSubExpanded && (
                            <ul
                              id={`submenu-${item.id}`}
                              className="nested-submenu-list"
                              role="menu"
                            >
                              {item.children.map((child) => (
                                <li key={child.id} role="none">
                                  <Link
                                    to={child.path}
                                    className="nested-sub-link"
                                    onClick={handleLinkClick}
                                    role="menuitem"
                                  >
                                    <span className="child-acronym">{child.title}</span>
                                    {child.fullName && (
                                      <span className="child-desc">({child.fullName})</span>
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
                      <li key={item.id} className="category-item" role="none">
                        <Link
                          to={item.path}
                          className="item-link"
                          onClick={handleLinkClick}
                          role="menuitem"
                        >
                          <span className="bullet-dot" aria-hidden="true">•</span>
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="services-panel-footer">
            <span className="services-panel-footer-note">
              <strong>Need statutory guidance?</strong> Contact our Delhi office for compliance, licensing and engineering consultations.
            </span>
            <Link
              to="/contact"
              className="btn btn-primary btn-sm"
              onClick={handleLinkClick}
            >
              Contact Advisory Team
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServicesDropdown;
