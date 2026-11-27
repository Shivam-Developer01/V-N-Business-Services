import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../Header/Header';
import { Footer } from '../Footer/Footer';
import './Layout.css';

export function Layout() {
  const { pathname, hash } = useLocation();

  // Scroll to top or hash anchor on route changes
  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="app-shell">
      <Header />
      <main id="main-content" className="app-main" tabIndex="-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
