import React from 'react';

export function SkeletonBlock({ width = '100%', height = 16, radius = 'var(--radius-sm)', style = {} }) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid-cards-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SkeletonBlock width="60%" height={18} />
            <SkeletonBlock width={64} height={22} radius="var(--radius-full)" />
          </div>
          <SkeletonBlock width="100%" height={14} />
          <SkeletonBlock width="82%" height={14} />
          <SkeletonBlock width="100%" height={6} radius="var(--radius-full)" style={{ marginTop: '0.25rem' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
            <SkeletonBlock width="35%" height={12} />
            <SkeletonBlock width="20%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="page-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <SkeletonBlock width={180} height={28} />
          <SkeletonBlock width={260} height={14} />
        </div>
      </div>

      <div className="grid-metrics-4" style={{ marginBottom: '1.25rem' }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <SkeletonBlock width="50%" height={14} />
              <SkeletonBlock width={32} height={32} radius="var(--radius-md)" />
            </div>
            <SkeletonBlock width="35%" height={30} />
            <SkeletonBlock width="65%" height={12} />
          </div>
        ))}
      </div>

      <div className="grid-dashboard-main">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SkeletonBlock width={160} height={18} />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} width="100%" height={52} radius="var(--radius-md)" />
          ))}
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SkeletonBlock width={160} height={18} />
          <SkeletonBlock width={160} height={160} radius="50%" style={{ margin: '0.5rem auto' }} />
          <SkeletonBlock width="100%" height={14} />
          <SkeletonBlock width="100%" height={14} />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="table-container" aria-busy="true" aria-label="Loading table">
      <table className="table">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, c) => (
              <th key={c}>
                <SkeletonBlock width={80} height={12} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: columns }).map((_, c) => (
                <td key={c}>
                  <SkeletonBlock width={c === 0 ? '70%' : '55%'} height={14} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
