import './SourceGrid.css';

const STATUS_DOT = { active: 'var(--accent)', paused: '#F59E0B', error: 'var(--alert)' };

export default function SourceCard({ source, onToggle }) {
  const { name, icon, description, enabled, lastRun, itemsFound, custom, bounty } = source;
  const status = enabled ? 'active' : 'paused';

  return (
    <div className="source-card">
      <div className="source-card-top">
        <span className="source-card-icon">{icon}</span>
        <div className="source-card-info">
          <div className="source-card-name-row">
            <span className="source-card-name">{name}</span>
            {custom && <span className="source-badge custom">Custom</span>}
            {bounty && <span className="source-badge bounty">💰 Bounty</span>}
          </div>
          <p className="source-card-desc">{description}</p>
        </div>
      </div>

      <div className="source-card-meta">
        <span className="source-card-status">
          <span className="source-status-dot" style={{ background: STATUS_DOT[status] }} />
          {status}
        </span>
        <span className="source-card-last">Last: {lastRun}</span>
        <span className="source-card-items">{itemsFound} items</span>
      </div>

      <div className="source-card-actions">
        <label className="source-toggle">
          <input type="checkbox" checked={enabled || false} onChange={() => onToggle?.(source.id)} />
          <span className="source-toggle-track" />
        </label>
        <button className="source-btn">Configure</button>
      </div>
    </div>
  );
}
