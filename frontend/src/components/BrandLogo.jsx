import React from 'react';

export default function BrandLogo({
  size = 32,
  showWordmark = true,
  showTagline = false,
  tone = 'dark',
  className = '',
}) {
  const textColor = tone === 'light' ? '#FFFFFF' : 'var(--text-primary)';
  const taglineColor = tone === 'light' ? '#94A3B8' : 'var(--text-muted)';

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size >= 36 ? '0.75rem' : '0.6rem',
        minWidth: 0,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect width="32" height="32" rx="8" fill="#4F46E5" />
        <rect x="6.5" y="7.5" width="11" height="11" rx="3" fill="#FFFFFF" fillOpacity="0.96" />
        <rect x="14.5" y="13.5" width="11" height="11" rx="3" fill="#A5B4FC" fillOpacity="0.95" />
        <rect x="14.5" y="13.5" width="3" height="5" rx="1.2" fill="#4F46E5" />
      </svg>

      {showWordmark && (
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.15 }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: size >= 36 ? '1.1875rem' : '1rem',
              letterSpacing: '-0.025em',
              color: textColor,
              whiteSpace: 'nowrap',
            }}
          >
            DevCollab
          </span>
          {showTagline && (
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 500,
                color: taglineColor,
                whiteSpace: 'nowrap',
                marginTop: '0.15rem',
              }}
            >
              Collaborate better. Deliver together.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
