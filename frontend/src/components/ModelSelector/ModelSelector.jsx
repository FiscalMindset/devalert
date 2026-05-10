import { useState } from 'react';
import './ModelSelector.css';

const MODELS = [
  {
    id: 'gemini',
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    speed: '⚡⚡⚡',
    privacy: '🔒 Cloud',
    apiKeyStatus: 'missing',
    description:
      "Google's fastest model. Best relevance scoring. Free tier available. Requires GEMINI_API_KEY.",
  },
  {
    id: 'groq',
    name: 'Groq Llama 3.1 70B',
    provider: 'Groq',
    speed: '⚡⚡⚡⚡⚡',
    privacy: '🔒 Cloud',
    apiKeyStatus: 'missing',
    description:
      'Open source on Groq cloud. Fastest inference. Free. Requires GROQ_API_KEY.',
  },
  {
    id: 'local',
    name: 'RunAnywhere Llama 3.2 3B',
    provider: 'Local',
    speed: '⚡⚡',
    privacy: '🤖 Local',
    apiKeyStatus: 'configured',
    description:
      'On-device inference. No data leaves your machine. No API key needed. Installed via pip.',
  },
];

export default function ModelSelector({ selected, onChange }) {
  const [keys, setKeys] = useState({});
  const activeModel = MODELS.find((m) => m.id === selected);

  return (
    <div className="msel">
      <div className="msel-grid">
        {MODELS.map((m) => {
          const isSelected = selected === m.id;
          return (
            <label
              key={m.id}
              className={`msel-card ${isSelected ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="model"
                value={m.id}
                checked={isSelected}
                onChange={() => onChange?.(m.id)}
                className="msel-radio"
              />
              <div className="msel-card-header">
                <span className="msel-name">{m.name}</span>
                <span className="msel-provider">{m.provider}</span>
              </div>
              <div className="msel-card-meta">
                <span className="msel-speed" title="Speed">{m.speed}</span>
                <span className="msel-privacy">{m.privacy}</span>
                <span
                  className={`msel-key-status ${
                    m.apiKeyStatus === 'configured' ? 'ok' : 'missing'
                  }`}
                >
                  {m.apiKeyStatus === 'configured' ? '✓ Configured' : '○ Missing'}
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {activeModel && activeModel.apiKeyStatus === 'missing' && (
        <div className="msel-key-section">
          <p className="msel-desc">{activeModel.description}</p>
          <label className="msel-key-field">
            <span className="msel-key-label">
              {activeModel.id.toUpperCase()}_API_KEY
            </span>
            <div className="msel-key-row">
              <input
                className="msel-key-input"
                type="password"
                placeholder="Enter your API key"
                value={keys[activeModel.id] ?? ''}
                onChange={(e) =>
                  setKeys((k) => ({ ...k, [activeModel.id]: e.target.value }))
                }
              />
              <button className="msel-key-save">Save</button>
            </div>
          </label>
        </div>
      )}

      {activeModel && activeModel.apiKeyStatus === 'configured' && (
        <p className="msel-desc">{activeModel.description}</p>
      )}
    </div>
  );
}
