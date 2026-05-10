import './NotificationFeed.css';

const TYPE_COLORS = {
  alert: 'var(--alert, #FF4D6D)',
  digest: 'var(--accent, #00FFB2)',
  weekly: '#3B82F6',
};

const RELEVANCE_ICONS = { high: '🔴', medium: '🟡', low: '🟢' };

function timeAgo(date) {
  const sec = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const d = Math.floor(hr / 24);
  return `${d}d ago`;
}

export default function NotificationCard({ item, onMarkRead }) {
  const borderColor = TYPE_COLORS[item.type] ?? TYPE_COLORS.digest;

  return (
    <div className="noti-card" style={{ borderLeftColor: borderColor }}>
      <div className="noti-card-icon">{item.icon ?? '📋'}</div>
      <div className="noti-card-body">
        <a className="noti-card-title" href={item.link ?? '#'}>
          {item.title}
        </a>
        <p className="noti-card-desc">{item.description}</p>
        <div className="noti-card-meta">
          <span className="noti-card-time">{timeAgo(item.createdAt)}</span>
          {item.type === 'alert' && item.relevance && (
            <span className="noti-card-relevance" title={`${item.relevance} relevance`}>
              {RELEVANCE_ICONS[item.relevance]}
            </span>
          )}
        </div>
      </div>
      <button className="noti-card-view" onClick={() => onMarkRead?.(item.id)}>
        View
      </button>
    </div>
  );
}
