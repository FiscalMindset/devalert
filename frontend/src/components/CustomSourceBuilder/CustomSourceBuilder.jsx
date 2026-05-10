import { useState, useCallback } from 'react';
import { kestraApi } from '../../utils/kestraApi';
import SourcePreview from './SourcePreview';
import './CustomSourceBuilder.css';

const EXTRACTION_FIELDS = [
  { value: 'title', label: 'Title' },
  { value: 'link', label: 'Link' },
  { value: 'date', label: 'Date' },
  { value: 'description', label: 'Description' },
  { value: 'tags', label: 'Tags' },
];

function cronToHuman(cron) {
  if (!cron) return '';
  const parts = cron.split(/\s+/);
  if (parts.length < 5) return 'Invalid cron';
  const [, , , , day] = parts;
  if (day !== '*' || parts[4] !== '*') return 'Weekly';
  return `Every ${parts[0]} min`.replace('*/', '');
}

function validateSourceSpec(spec) {
  const errors = {};
  if (!spec.name?.trim()) errors.name = 'Name is required';
  if (!spec.endpoint?.trim()) errors.endpoint = 'Endpoint is required';
  else if (!/^https?:\/\/.+/.test(spec.endpoint)) errors.endpoint = 'Must be a valid URL';
  return errors;
}

export default function CustomSourceBuilder({ onClose }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    endpoint: '',
    method: 'HTTP GET',
    strategy: 'CSS Selector',
    fields: [],
    keywords: '',
    schedule: '*/30 * * * *',
  });
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const update = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleFieldToggle = (field) => {
    setForm((f) => ({
      ...f,
      fields: f.fields.includes(field)
        ? f.fields.filter((x) => x !== field)
        : [...f.fields, field],
    }));
  };

  const handlePreview = useCallback(async () => {
    const errs = validateSourceSpec(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setPreview({ loading: true });
      // Call custom_source_runner with spec as input
      const res = await kestraApi.createExecution('devalert.sources', 'custom_source_runner', {
        inputs: { spec: JSON.stringify(form) }
      });
      // In a real app we'd poll, here we mock the completion
      if (res.id) {
        setTimeout(async () => {
          const exec = await kestraApi.getExecution(res.id);
          setPreview({ success: true, data: exec });
        }, 1500);
      } else {
        setPreview({ error: 'Failed to start execution' });
      }
    } catch {
      setPreview({ error: 'Preview run failed' });
    }
  }, [form]);

  const handleSubmit = useCallback(async () => {
    const errs = validateSourceSpec(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      // Dynamically generate YAML flow
      const yamlContent = `
id: custom_${form.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}
namespace: devalert.sources
tasks:
  - id: fetch
    type: io.kestra.plugin.core.http.Request
    uri: ${form.endpoint}
`;
      await kestraApi.importFlows(yamlContent);
      onClose?.();
    } catch {
      setErrors({ submit: 'Failed to save source' });
    }
  }, [form, onClose]);

  const humanCron = cronToHuman(form.schedule);

  return (
    <aside className="csb-panel">
      <div className="csb-header">
        <h2 className="csb-title">Custom Source Builder</h2>
        <button className="csb-close" onClick={onClose}>×</button>
      </div>

      <div className="csb-body">
        <label className="csb-field">
          <span className="csb-label">Source Name</span>
          <input
            className={`csb-input ${errors.name ? 'error' : ''}`}
            value={form.name}
            onChange={update('name')}
            placeholder="My Custom Source"
          />
          {errors.name && <span className="csb-error">{errors.name}</span>}
        </label>

        <label className="csb-field">
          <span className="csb-label">Description</span>
          <textarea
            className="csb-textarea"
            value={form.description}
            onChange={update('description')}
            placeholder="What does this source track?"
            rows={3}
          />
        </label>

        <label className="csb-field">
          <span className="csb-label">URL / RSS Endpoint</span>
          <input
            className={`csb-input ${errors.endpoint ? 'error' : ''}`}
            value={form.endpoint}
            onChange={update('endpoint')}
            placeholder="https://example.com/feed.xml"
          />
          {errors.endpoint && <span className="csb-error">{errors.endpoint}</span>}
        </label>

        <div className="csb-row">
          <label className="csb-field">
            <span className="csb-label">Fetch Method</span>
            <select className="csb-select" value={form.method} onChange={update('method')}>
              <option>HTTP GET</option>
              <option>RSS</option>
              <option>GraphQL</option>
            </select>
          </label>

          <label className="csb-field">
            <span className="csb-label">Extraction Strategy</span>
            <select className="csb-select" value={form.strategy} onChange={update('strategy')}>
              <option>CSS Selector</option>
              <option>JSON Path</option>
            </select>
          </label>
        </div>

        <fieldset className="csb-fieldset">
          <legend className="csb-label">Fields to Extract</legend>
          <div className="csb-checkbox-group">
            {EXTRACTION_FIELDS.map((f) => (
              <label key={f.value} className="csb-checkbox">
                <input
                  type="checkbox"
                  checked={form.fields.includes(f.value)}
                  onChange={() => handleFieldToggle(f.value)}
                />
                <span>{f.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="csb-field">
          <span className="csb-label">Filter Keywords</span>
          <input
            className="csb-input"
            value={form.keywords}
            onChange={update('keywords')}
            placeholder="python, machine-learning, rust"
          />
        </label>

        <label className="csb-field">
          <span className="csb-label">Run Schedule</span>
          <div className="csb-cron-row">
            <input
              className="csb-input csb-cron-input"
              value={form.schedule}
              onChange={update('schedule')}
              placeholder="*/30 * * * *"
            />
            <span className="csb-cron-preview">{humanCron}</span>
          </div>
        </label>

        {errors.submit && <p className="csb-error">{errors.submit}</p>}

        <div className="csb-actions">
          <button className="csb-btn secondary" onClick={handlePreview}>
            Preview Run
          </button>
          <button className="csb-btn primary" onClick={handleSubmit}>
            Save Source
          </button>
        </div>
      </div>

      {preview && <SourcePreview data={preview} onClose={() => setPreview(null)} />}
    </aside>
  );
}
