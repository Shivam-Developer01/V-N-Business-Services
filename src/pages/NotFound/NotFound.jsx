import React from 'react';
import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="section">
      <div className="container container-narrow" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <span className="section-eyebrow">404 Error</span>
        <h1 className="section-title" style={{ marginTop: '0.5rem' }}>Page Not Found</h1>
        <p className="section-description" style={{ margin: '0 auto 2rem', maxWidth: '480px' }}>
          The requested page or service document could not be located in our directory.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            Return to Homepage
          </Link>
          <Link to="/services" className="btn btn-outline">
            View Services Directory
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
