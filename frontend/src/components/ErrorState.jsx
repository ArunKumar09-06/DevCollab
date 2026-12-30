import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while communicating with the server. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '3rem 1.5rem',
        background: 'var(--bg-surface)',
        border: '1px solid var(--danger-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-lg)',
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem',
        }}
      >
        <AlertCircle size={22} aria-hidden="true" />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.375rem' }}>
        {title}
      </h3>
      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: '0.875rem',
          maxWidth: 400,
          lineHeight: 1.6,
          marginBottom: onRetry ? '1.25rem' : 0,
        }}
      >
        {message}
      </p>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" /> Try Again
        </button>
      )}
    </div>
  );
}
