import React from 'react';

export default function EmptyState({
  icon: Icon,
  title = 'No items found',
  description,
  action,
  compact = false,
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: compact ? '2.25rem 1.25rem' : '3.75rem 1.5rem',
        border: '1px dashed var(--border-default)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface)',
      }}
    >
      {Icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}
        >
          <Icon size={20} aria-hidden="true" />
        </div>
      )}
      <h3 style={{ fontSize: '0.9875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
        {title}
      </h3>
      {description && (
        <p
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            maxWidth: 400,
            lineHeight: 1.6,
            marginBottom: action ? '1.25rem' : 0,
          }}
        >
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
