import React from 'react';

export default function ProgressBar({
  value = 0,
  label,
  showPercentage = true,
  height = 6,
  color = 'var(--primary)',
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={className} style={{ width: '100%' }}>
      {(label || showPercentage) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            marginBottom: '0.35rem',
            gap: '0.5rem',
          }}
        >
          {label ? (
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
          ) : (
            <span />
          )}
          {showPercentage && (
            <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        style={{
          width: '100%',
          height,
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--bg-surface-subtle)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            borderRadius: 'var(--radius-full)',
            backgroundColor: clamped === 100 ? 'var(--success)' : color,
            transition: 'width 250ms cubic-bezier(0.2, 0, 0, 1)',
          }}
        />
      </div>
    </div>
  );
}
