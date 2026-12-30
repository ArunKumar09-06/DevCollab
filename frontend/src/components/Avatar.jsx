import React from 'react';
import { resolveMediaUrl } from '../utils/helpers';

const AVATAR_PALETTE = [
  { bg: '#EEF2FF', text: '#4338CA' },
  { bg: '#EFF6FF', text: '#1D4ED8' },
  { bg: '#F0FDF4', text: '#15803D' },
  { bg: '#FFFBEB', text: '#B45309' },
  { bg: '#FDF2F8', text: '#BE185D' },
  { bg: '#F5F3FF', text: '#6D28D9' },
  { bg: '#ECFEFF', text: '#0E7490' },
  { bg: '#F8FAFC', text: '#334155' },
];

function getPaletteForName(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

export default function Avatar({ name, src, size = 36, className = '', title }) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  const initials = getInitials(name);
  const palette = getPaletteForName(name);
  const resolvedSrc = resolveMediaUrl(src);
  const isDefaultImage = !src || src.includes('default-profile');

  if (resolvedSrc && !isDefaultImage && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt={name ? `${name}'s avatar` : 'User avatar'}
        title={title || name}
        onError={() => setImgError(true)}
        className={className}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          border: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-surface-subtle)',
        }}
      />
    );
  }

  return (
    <div
      className={className}
      title={title || name}
      aria-label={name ? `${name}'s avatar` : 'User avatar'}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: palette.bg,
        color: palette.text,
        border: '1px solid rgba(15, 23, 42, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 600,
        fontSize: Math.max(Math.round(size * 0.36), 10),
        flexShrink: 0,
        letterSpacing: '0.02em',
        userSelect: 'none',
      }}
    >
      {initials}
    </div>
  );
}
