import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, description, children, footer, onClose, maxWidth = 520 }) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="modal-card"
        style={{ maxWidth }}
      >
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h3 id={titleId} style={{ fontSize: '1.0625rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {title}
            </h3>
            {description && (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-icon-sm"
            aria-label="Close dialog"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
