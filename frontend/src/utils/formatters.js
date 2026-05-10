export function formatTimestamp(isoString, timezone) {
  if (!isoString) return '-';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '-';
    const opts = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: timezone || undefined,
    };
    return date.toLocaleDateString('en-US', opts);
  } catch {
    return '-';
  }
}

export function formatDuration(ms) {
  if (ms === undefined || ms === null || isNaN(ms)) return '-';
  if (ms < 0) return '-';
  if (ms < 1000) return `${(ms / 1000).toFixed(1)}s`;
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(' ');
}

export function formatBytes(bytes) {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return '-';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0);
  return `${size} ${units[i]}`;
}

export function timeAgo(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '-';
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 0) return 'just now';
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec} seconds ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return diffMin === 1 ? '1 minute ago' : `${diffMin} minutes ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return diffHour === 1 ? '1 hour ago' : `${diffHour} hours ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return diffDay === 1 ? '1 day ago' : `${diffDay} days ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return diffMonth === 1 ? '1 month ago' : `${diffMonth} months ago`;
  const diffYear = Math.floor(diffDay / 365);
  return diffYear === 1 ? '1 year ago' : `${diffYear} years ago`;
}

export function countdown(isoString) {
  if (!isoString) return '-';
  const target = new Date(isoString);
  if (isNaN(target.getTime())) return '-';
  const now = new Date();
  const diffMs = target - now;
  if (diffMs <= 0) return 'Expired';
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay > 0) return `${diffDay} day${diffDay > 1 ? 's' : ''} left`;
  if (diffHour > 0) return `${diffHour} hour${diffHour > 1 ? 's' : ''} left`;
  if (diffMin > 0) return `${diffMin} minute${diffMin > 1 ? 's' : ''} left`;
  return 'Less than a minute left';
}

export function truncate(str, maxLen) {
  if (!str) return '';
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1) + '\u2026';
}

const STATUS_COLORS = {
  SUCCESS: 'var(--green)',
  FAILED: 'var(--red)',
  WARNING: 'var(--yellow)',
  RUNNING: 'var(--blue)',
  PAUSED: 'var(--orange)',
  RESTARTED: 'var(--purple)',
  KILLED: 'var(--gray)',
  CANCELLED: 'var(--gray)',
  QUEUED: 'var(--cyan)',
};

const STATUS_ICONS = {
  SUCCESS: '\u2705',
  FAILED: '\u274C',
  WARNING: '\u26A0\uFE0F',
  RUNNING: '\u25B6\uFE0F',
  PAUSED: '\u23F8\uFE0F',
  RESTARTED: '\uD83D\uDD04',
  KILLED: '\uD83D\uDDD1\uFE0F',
  CANCELLED: '\uD83D\uDEAB',
  QUEUED: '\uD83D\uDD52',
};

export function statusColor(status) {
  return STATUS_COLORS[status] || 'var(--text-secondary)';
}

export function statusIcon(status) {
  return STATUS_ICONS[status] || '\u2753';
}

export function formatRelevance(score) {
  if (score === undefined || score === null) return '\u26AA';
  if (score >= 80) return '\uD83D\uDFE2';
  if (score >= 40) return '\uD83D\uDFE1';
  return '\uD83D\uDD34';
}

const LOG_LEVEL_COLORS = {
  TRACE: '#888',
  DEBUG: '#66f',
  INFO: '#0a0',
  WARN: '#fa0',
  ERROR: '#f33',
  FATAL: '#f0f',
};

export function formatLogLevel(level) {
  const color = LOG_LEVEL_COLORS[level] || '#888';
  return `<span style="color:${color};font-weight:bold">${level}</span>`;
}
