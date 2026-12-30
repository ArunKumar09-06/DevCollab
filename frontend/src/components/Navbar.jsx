import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: scrolled || mobileOpen ? 'rgba(255, 255, 255, 0.94)' : 'rgba(248, 250, 252, 0.72)',
        backdropFilter: 'blur(10px)',
        borderBottom: scrolled || mobileOpen ? '1px solid var(--border-subtle)' : '1px solid transparent',
        transition: 'background-color 200ms ease, border-color 200ms ease',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0.875rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <Link to="/" aria-label="DevCollab Home">
          <BrandLogo size={30} showWordmark />
        </Link>

        <nav className="landing-desktop-nav" aria-label="Landing navigation" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          {[
            { id: 'features', label: 'Features' },
            { id: 'workflow', label: 'Workflow' },
            { id: 'security', label: 'Architecture' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '0.875rem',
                fontWeight: 500,
                padding: '0.25rem 0',
                transition: 'color 150ms ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="landing-desktop-cta" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Link to="/login" className="btn btn-ghost btn-sm">
            Sign in
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm">
            Get started
          </Link>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-icon-sm landing-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          style={{ display: 'none' }}
        >
          {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderTop: '1px solid var(--border-subtle)',
            padding: '1rem 1.5rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          {[
            { id: 'features', label: 'Features' },
            { id: 'workflow', label: 'Workflow' },
            { id: 'security', label: 'Architecture' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              style={{
                background: 'none',
                border: 'none',
                textAlign: 'left',
                color: 'var(--text-secondary)',
                fontSize: '0.9375rem',
                fontWeight: 500,
                padding: '0.6rem 0',
              }}
            >
              {item.label}
            </button>
          ))}
          <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0.5rem 0' }} />
          <Link to="/login" className="btn btn-secondary" onClick={() => setMobileOpen(false)}>
            Sign in
          </Link>
          <Link to="/register" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
            Get started
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .landing-desktop-nav,
          .landing-desktop-cta {
            display: none !important;
          }
          .landing-mobile-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
}
