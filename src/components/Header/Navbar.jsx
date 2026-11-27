import React from 'react';
import { NavLink } from 'react-router-dom';
import { ServicesDropdown } from './ServicesDropdown';
import './Header.css';

export function Navbar() {
  return (
    <nav className="desktop-navbar" aria-label="Main Navigation">
      <ul className="nav-items-list">
        <li>
          <NavLink
            to="/"
            className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            end
          >
            Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
          >
            About Us
          </NavLink>
        </li>
        <li>
          <ServicesDropdown />
        </li>
        <li>
          <NavLink
            to="/contact"
            className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
          >
            Contact Us
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
