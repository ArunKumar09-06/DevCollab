import React, { useState, useEffect, useRef } from 'react';

export default function DropdownMenu({ trigger, align = 'right', children, label = 'Open menu' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="dropdown" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
          borderRadius: 'var(--radius-md)',
        }}
      >
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className={`dropdown-panel ${align === 'left' ? 'dropdown-panel-left' : ''}`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}
