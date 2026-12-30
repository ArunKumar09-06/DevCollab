import React from 'react';
import BrandLogo from './BrandLogo';

export default function LoadingSpinner({ text = 'Loading...', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1rem',
        gap: '1rem',
        minHeight: fullScreen ? '100vh' : undefined,
        background: fullScreen ? 'var(--bg-app)' : undefined,
      }}
    >
      {fullScreen && <BrandLogo size={36} showWordmark showTagline={false} />}
      <div
        style={{
          width: 28,
          height: 28,
          border: '2.5px solid var(--border-subtle)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'debSpin 0.7s linear infinite',
        }}
      />
      {text && (
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          {text}
        </span>
      )}
      <style>{`
        @keyframes debSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
