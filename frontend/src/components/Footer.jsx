import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
        padding: '3.5rem 1.5rem 2rem',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '2.5rem',
          marginBottom: '2.75rem',
        }}
      >
        <div>
          <BrandLogo size={28} showWordmark showTagline />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.65, marginTop: '0.875rem', maxWidth: 280 }}>
            Structured project management for organizations that value clarity, ownership, and dependable delivery.
          </p>
        </div>

        <div>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
            Product
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <li>
              <button type="button" onClick={() => scrollTo('features')} style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', padding: 0 }}>
                Features
              </button>
            </li>
            <li>
              <button type="button" onClick={() => scrollTo('workflow')} style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', padding: 0 }}>
                Workflow
              </button>
            </li>
            <li>
              <button type="button" onClick={() => scrollTo('security')} style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', padding: 0 }}>
                Architecture
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
            Account
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <li><Link to="/login">Sign in</Link></li>
            <li><Link to="/register">Create account</Link></li>
            <li><Link to="/dashboard">Workspace dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>
            Security
          </h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.65 }}>
            Protected with HTTP-only JWT cookie sessions, bcrypt password hashing, and organization-scoped role authorization.
          </p>
        </div>
      </div>

      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
        }}
      >
        <div>© {new Date().getFullYear()} DevCollab. All rights reserved.</div>
        <div>Collaborate better. Deliver together.</div>
      </div>
    </footer>
  );
}
