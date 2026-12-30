export function getApiBaseUrl() {
  const configuredBase = import.meta.env.VITE_API_URL;
  let base;
  if (import.meta.env.PROD) {
    const configuredHostname = configuredBase
      ? new URL(configuredBase, window.location.origin).hostname
      : '';
    const isLocalhost = ['localhost', '127.0.0.1', '::1'].includes(configuredHostname);
    base = configuredBase && !isLocalhost ? configuredBase : window.location.origin;
  } else {
    base = configuredBase || 'http://localhost:5000';
  }
  return base.replace(/\/+$/, '').replace(/\/api$/i, '');
}

export function resolveMediaUrl(src) {
  if (!src) return null;
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('blob:') || src.startsWith('data:')) {
    return src;
  }
  const normalizedPath = src.startsWith('/') ? src : `/${src}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === 'Completed') return false;
  const due = new Date(task.dueDate);
  const now = new Date();
  // Compare end of due date in local timezone so tasks due today aren't flagged overdue early
  due.setHours(23, 59, 59, 999);
  return due < now;
}

export function isTaskDueSoon(task, days = 7) {
  if (!task?.dueDate || task.status === 'Completed') return false;
  const due = new Date(task.dueDate);
  const now = new Date();
  const limit = new Date();
  limit.setDate(now.getDate() + days);
  limit.setHours(23, 59, 59, 999);
  due.setHours(23, 59, 59, 999);
  return due <= limit;
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function formatFullDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatShortDate(dateValue);
}

export const PRIORITY_RANK = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const STATUS_RANK = {
  'In-progress': 2,
  Todo: 1,
  Completed: 0,
};
