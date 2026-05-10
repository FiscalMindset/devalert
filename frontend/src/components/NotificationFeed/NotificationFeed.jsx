import { useState } from 'react';
import NotificationCard from './NotificationCard';
import './NotificationFeed.css';

const TABS = ['All', 'Alerts', 'Digests', 'Weekly'];

export default function NotificationFeed({
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('All');

  const filtered =
    activeTab === 'All'
      ? notifications
      : notifications.filter((n) => n.type.toLowerCase() === activeTab.toLowerCase());

  return (
    <aside className="noti-feed">
      <div className="noti-feed-header">
        <div>
          <h2 className="noti-feed-title">Notifications</h2>
          <span className="noti-feed-count">{notifications.length} total</span>
        </div>
        <div className="noti-feed-actions">
          <button className="noti-mark-all" onClick={onMarkAllRead}>
            Mark all read
          </button>
          <button className="noti-close" onClick={onClose}>&times;</button>
        </div>
      </div>

      <div className="noti-tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`noti-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="noti-list">
        {filtered.length === 0 ? (
          <div className="noti-empty">
            <div className="noti-empty-icon" />
            <p>No notifications yet</p>
          </div>
        ) : (
          filtered.map((n) => (
            <NotificationCard key={n.id} item={n} onMarkRead={onMarkRead} />
          ))
        )}
      </div>
    </aside>
  );
}
