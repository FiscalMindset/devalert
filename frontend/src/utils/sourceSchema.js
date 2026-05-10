export const coralSchema = {
  name: { type: 'string', required: true, maxLength: 100 },
  description: { type: 'string', required: true, maxLength: 500 },
  url: { type: 'string', required: true, pattern: /^https?:\/\/.+/ },
  fetchMethod: { type: 'string', required: true, enum: ['HTTP GET', 'RSS', 'GraphQL'] },
  extractionStrategy: { type: 'string', required: true, enum: ['CSS Selector', 'JSON Path'] },
  fields: {
    type: 'array', required: true,
    items: { type: 'string', enum: ['title', 'link', 'date', 'description', 'tags'] },
  },
  filterKeywords: { type: 'array', required: false },
  schedule: {
    type: 'string', required: true,
    pattern: /^(\*|[\d,\/-]+) (\*|[\d,\/-]+) (\*|[\d,\/-]+) (\*|[\d,\/-]+) (\*|[\d,\/-]+)$/,
  },
};

const FIELD_LABELS = {
  title: 'Title',
  link: 'Link',
  date: 'Date',
  description: 'Description',
  tags: 'Tags',
};

export function validateSourceSpec(spec) {
  const errors = [];

  if (!spec || typeof spec !== 'object') {
    return { valid: false, errors: ['Spec must be an object'] };
  }

  for (const [key, schema] of Object.entries(coralSchema)) {
    const value = spec[key];

    if (schema.required && (value === undefined || value === null || value === '')) {
      errors.push(`"${key}" is required`);
      continue;
    }

    if (value === undefined || value === null) continue;

    if (schema.type === 'string') {
      if (typeof value !== 'string') {
        errors.push(`"${key}" must be a string`);
        continue;
      }
      if (schema.maxLength && value.length > schema.maxLength) {
        errors.push(`"${key}" must be at most ${schema.maxLength} characters`);
      }
      if (schema.enum && !schema.enum.includes(value)) {
        errors.push(`"${key}" must be one of: ${schema.enum.join(', ')}`);
      }
      if (schema.pattern && !schema.pattern.test(value)) {
        errors.push(`"${key}" has an invalid format`);
      }
    }

    if (schema.type === 'array') {
      if (!Array.isArray(value)) {
        errors.push(`"${key}" must be an array`);
        continue;
      }
      if (schema.items && schema.items.enum) {
        for (const item of value) {
          if (!schema.items.enum.includes(item)) {
            errors.push(`"${key}" contains invalid value "${item}"`);
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function cronToHuman(cron) {
  if (!cron || typeof cron !== 'string') return 'Unknown schedule';

  const parts = cron.trim().split(/\s+/);
  if (parts.length !== 5) return 'Invalid cron';

  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;

  if (minute === '0' && hour !== '*' && dayOfMonth === '*' && month === '*' && dayOfWeek === '*') {
    const h = parseInt(hour, 10);
    if (h === 0) return 'Midnight daily';
    if (h === 12) return 'Noon daily';
    if (h < 12) return `Every day at ${h}:00 AM`;
    return `Every day at ${h - 12}:00 PM`;
  }

  if (minute === '0' && dayOfMonth === '*' && month === '*' && dayOfWeek === '*' && hour.includes('/')) {
    const interval = parseInt(hour.split('/')[1], 10);
    if (interval === 1) return 'Every hour';
    return `Every ${interval} hours`;
  }

  if (hour === '*' && dayOfMonth === '*' && month === '*' && dayOfWeek === '*' && minute.includes('/')) {
    const interval = parseInt(minute.split('/')[1], 10);
    if (interval < 60) return `Every ${interval} minutes`;
  }

  if (minute === '0' && hour === '0' && dayOfMonth === '*' && month === '*' && dayOfWeek === '*') {
    return 'Daily at midnight';
  }

  if (minute === '0' && hour === '0' && dayOfMonth === '1' && month === '*' && dayOfWeek === '*') {
    return 'First day of every month';
  }

  return `Cron: ${cron}`;
}

export function generateFlowYaml(spec) {
  if (!spec) return '';

  const id = `source_${spec.name?.toLowerCase?.()?.replace(/[^a-z0-9]/g, '_') || 'untitled'}`;
  const fields = Array.isArray(spec.fields) ? spec.fields : [];
  const keywords = Array.isArray(spec.filterKeywords) ? spec.filterKeywords : [];

  let yaml = `id: ${id}
namespace: coral.sources
description: ${spec.description || ''}

tasks:
  - id: fetch_content
    type: io.kestra.plugin.core.http.Request
    uri: ${spec.url || ''}
    method: ${spec.fetchMethod === 'HTTP GET' ? 'GET' : 'POST'}
    contentType: application/json

  - id: extract_data
    type: io.kestra.plugin.serdes.json.JsonToIon
    from: "{{ outputs.fetch_content.body }}"\n`;

  if (fields.length > 0) {
    yaml += `
  - id: transform_fields
    type: io.kestra.plugin.core.transform.FieldExtractor
    fields:
`;
    for (const field of fields) {
      yaml += `      - ${field}\n`;
    }
  }

  if (keywords.length > 0) {
    yaml += `
  - id: filter_by_keywords
    type: io.kestra.plugin.core.filter.Filter
    condition: "${keywords.map(k => `{{#contains (lower output.value) '${k.toLowerCase()}'}}`).join(' AND ')}"\n`;
  }

  yaml += `
  - id: store_results
    type: io.kestra.plugin.core.storage.Persist
    persist:
      - "{{ outputs.extract_data.uri }}"

triggers:
  - id: schedule
    type: io.kestra.plugin.core.trigger.Schedule
    cron: "${spec.schedule || '0 */6 * * *'}"\n`;

  return yaml;
}
