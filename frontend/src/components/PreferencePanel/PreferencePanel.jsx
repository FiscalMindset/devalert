import { useState, useCallback, useEffect } from 'react';
import { usePreferenceStore } from '../../stores/preferenceStore';
import './PreferencePanel.css';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const DIGEST_INTERVALS = [
  { value: '2h', label: '2 hours' },
  { value: '6h', label: '6 hours' },
  { value: '12h', label: '12 hours' },
  { value: '24h', label: '24 hours' },
];

export default function PreferencePanel() {
  const { preferences, updatePreference, savePreferences } = usePreferenceStore();
  const [tagInput, setTagInput] = useState('');
  const [saved, setSaved] = useState(false);

  const techStack = (preferences.user_tech_stack || '').split(',').filter(Boolean);

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim();
      if (!techStack.includes(tag)) {
        updatePreference('user_tech_stack', [...techStack, tag].join(','));
      }
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    updatePreference('user_tech_stack', techStack.filter((t) => t !== tag).join(','));
  };

  const handleSave = useCallback(async () => {
    await savePreferences();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [savePreferences]);
  return (
    <div className="pref">
      <h2 className="pref-title">Preferences</h2>

      <label className="pref-field">
        <span className="pref-label">Tech Stack</span>
        <div className="pref-tags-wrap">
          <div className="pref-tags">
            {techStack.map((t) => (
              <span key={t} className="pref-tag">
                {t}
                <button className="pref-tag-remove" onClick={() => removeTag(t)}>
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            className="pref-tag-input"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
            placeholder="Type and press Enter..."
          />
        </div>
      </label>

      <label className="pref-field">
        <span className="pref-label">Skill Level</span>
        <div className="pref-tabs">
          {SKILL_LEVELS.map((level) => (
            <button
              key={level}
              className={`pref-tab ${preferences.user_skill_level === level ? 'active' : ''}`}
              onClick={() => updatePreference('user_skill_level', level)}
            >
              {level}
            </button>
          ))}
        </div>
      </label>

      <label className="pref-field">
        <span className="pref-label">GitHub Username</span>
        <input
          className="pref-input"
          value={preferences.user_github_username}
          onChange={(e) => updatePreference('user_github_username', e.target.value)}
          placeholder="your-username"
        />
      </label>

      <label className="pref-field">
        <span className="pref-label">
          Notification Threshold
          <span className="pref-value">{preferences.notification_threshold}</span>
        </span>
        <div className="pref-slider-wrap">
          <span className="pref-slider-min">0</span>
          <input
            type="range"
            className="pref-slider"
            min="0"
            max="100"
            value={preferences.notification_threshold}
            onChange={(e) => updatePreference('notification_threshold', e.target.value)}
          />
          <span className="pref-slider-max">100</span>
        </div>
      </label>

      <label className="pref-field">
        <span className="pref-label">Digest Interval</span>
        <select
          className="pref-select"
          value={preferences.schedule_interval}
          onChange={(e) => updatePreference('schedule_interval', e.target.value)}
        >
          {DIGEST_INTERVALS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="pref-fieldset">
        <legend className="pref-label">Notification Channels</legend>
        <div className="pref-toggles">
          <label className="pref-toggle-row">
            <span>Telegram</span>
            <label className="pref-toggle">
              <input
                type="checkbox"
                checked={preferences.notify_telegram}
                onChange={(e) => updatePreference('notify_telegram', e.target.checked)}
              />
              <span className="pref-toggle-track" />
            </label>
          </label>
          <label className="pref-toggle-row">
            <span>Gmail</span>
            <label className="pref-toggle">
              <input
                type="checkbox"
                checked={preferences.notify_gmail}
                onChange={(e) => updatePreference('notify_gmail', e.target.checked)}
              />
              <span className="pref-toggle-track" />
            </label>
          </label>
        </div>
      </fieldset>

      <button className="pref-save" onClick={handleSave}>
        {saved ? 'Saved ✓' : 'Save Preferences'}
      </button>
    </div>
  );
}
