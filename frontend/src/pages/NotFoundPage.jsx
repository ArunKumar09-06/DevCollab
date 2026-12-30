import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        gap: '1.75rem',
      }}
    >
      <Link to="/">
        <BrandLogo size={32} showWordmark />
      </Link>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <EmptyState
          icon={FileQuestion}
          title="Page not found"
          description="The page you’re looking for doesn’t exist or may have been moved."
          action={
            <Link to="/" className="btn btn-primary btn-sm">
              <ArrowLeft size={15} aria-hidden="true" /> Back to home
            </Link>
          }
        />
      </div>
    </div>
  );
}
