import { useNotificationStore } from '../../stores/notificationStore';
import './Navbar.css';

export default function Navbar({ breadcrumb = 'Dashboard', onNotificationClick }) {
  const { unreadCount } = useNotificationStore();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <span className="navbar-logo-icon" />
        <span className="navbar-logo">DevAlert</span>
      </div>

      <div className="navbar-center">
        <span className="navbar-breadcrumb">{breadcrumb}</span>
      </div>

      <div className="navbar-right">
        <div className="navbar-notification" onClick={onNotificationClick}>
          <span className="navbar-bell" />
          {unreadCount > 0 && (
            <span className="navbar-badge">{unreadCount}</span>
          )}
        </div>
        <span className="navbar-model">Gemini</span>
        <div className="navbar-avatar" />
      </div>
    </nav>
  );
}
