import { useNavigate } from 'react-router-dom'
import { useKestraStore } from '../../stores/kestraStore';
import { useNotificationStore } from '../../stores/notificationStore';
import './Dashboard.css';

function StatCard({ number, label, color, sparkline }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-card-number">{number}</div>
      <div className="stat-card-label">{label}</div>
      {sparkline && (
        <div className="stat-card-sparkline">
          {sparkline.join('')}
        </div>
      )}
    </div>
  );
}

function NotificationMini({ item }) {
  return (
    <div className="dash-noti-item">
      <span
        className="dash-noti-dot"
        style={{ background: item.type === 'alert' ? 'var(--alert)' : 'var(--accent)' }}
      />
      <span className="dash-noti-text">{item.title}</span>
      <span className="dash-noti-time">{item.timeAgo}</span>
    </div>
  );
}

export default function Dashboard({ onViewFeed }) {
  const navigate = useNavigate();
  const { runningExecutions } = useKestraStore();
  const { notifications } = useNotificationStore();

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  });

  const stats = [
    { number: 7, label: 'Active Sources', color: 'var(--accent)' },
    { number: 12, label: "Today's Alerts", color: 'var(--alert)' },
    { number: runningExecutions, label: 'Running Executions', color: '#3B82F6' },
    { number: 'Online', label: 'Model Status', color: '#22C55E' },
  ];

  const recent = (notifications ?? []).slice(0, 5);

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div>
          <h1 className="dash-title">DevAlert Control Center</h1>
          <p className="dash-time">{timeStr}</p>
        </div>
      </header>

      <section className="dash-stats">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      <section className="dash-actions">
        <button className="dash-action-btn primary" onClick={() => navigate('/sources')}>Run Sources</button>
        <button className="dash-action-btn" onClick={onViewFeed}>View Feed</button>
        <button className="dash-action-btn" onClick={() => navigate('/kestra')}>Open Kestra</button>
      </section>

      <section className="dash-mini-feed">
        <h2 className="dash-section-title">Recent Notifications</h2>
        <div className="dash-noti-list">
          {recent.length === 0 ? (
            <p className="dash-empty">No recent notifications</p>
          ) : (
            recent.map((n) => <NotificationMini key={n.id} item={n} />)
          )}
        </div>
      </section>
    </div>
  );
}
