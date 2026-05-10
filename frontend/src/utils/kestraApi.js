const BASE = '/api/v1';

function buildQueryString(params) {
  if (!params) return '';
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    }
  }
  return parts.length ? `?${parts.join('&')}` : '';
}

async function request(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    if (!res.ok) {
      const text = await res.text();
      return { error: `HTTP ${res.status}: ${text}` };
    }
    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await res.json();
    }
    return await res.text();
  } catch (err) {
    return { error: err.message };
  }
}

export const kestraApi = {
  buildQueryString,
  request,

  getFlows(params) {
    return request(`${BASE}/flows/search${buildQueryString(params)}`);
  },

  getFlow(namespace, id) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}`);
  },

  updateFlow(namespace, id, body) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  importFlows(body) {
    return request(`${BASE}/flows/import`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  deleteFlow(namespace, id) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getFlowGraph(namespace, id) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}/graph`);
  },

  getFlowRevisions(namespace, id) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}/revisions`);
  },

  getFlowDependencies(namespace, id) {
    return request(`${BASE}/flows/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}/dependencies`);
  },

  getFlowMetrics(namespace, id, params) {
    const metric = params?.metric || 'duration';
    const query = buildQueryString(params && Object.fromEntries(Object.entries(params).filter(([key]) => key !== 'metric')));
    return request(`${BASE}/metrics/aggregates/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}/${encodeURIComponent(metric)}${query}`);
  },

  getFlowMetricNames(namespace, id) {
    return request(`${BASE}/metrics/names/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}`);
  },

  getExecutions(params) {
    return request(`${BASE}/executions${buildQueryString(params)}`);
  },

  getExecution(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}`);
  },

  createExecution(namespace, id, body) {
    return request(`${BASE}/executions/${encodeURIComponent(namespace)}/${encodeURIComponent(id)}`, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  killExecution(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/kill`, {
      method: 'DELETE',
    });
  },

  restartExecution(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/restart`, {
      method: 'POST',
    });
  },

  resumeExecution(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/resume`, {
      method: 'POST',
    });
  },

  getExecutionGraph(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/graph`);
  },

  getExecutionGantt(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/gantt`);
  },

  getExecutionDependencies(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/dependencies`);
  },

  getExecutionMetrics(id) {
    return request(`${BASE}/executions/${encodeURIComponent(id)}/metrics`);
  },

  getLogs(executionId, params) {
    return request(`${BASE}/logs/${encodeURIComponent(executionId)}${buildQueryString(params)}`);
  },

  getAllLogs(params) {
    return request(`${BASE}/logs${buildQueryString(params)}`);
  },

  getNamespaces() {
    return request(`${BASE}/namespaces`);
  },

  getNamespaceFiles(namespace, params) {
    return request(`${BASE}/namespaces/${encodeURIComponent(namespace)}/files${buildQueryString(params)}`);
  },

  getNamespaceKV(namespace) {
    return request(`${BASE}/namespaces/${encodeURIComponent(namespace)}/kv`);
  },

  getNamespaceKVKey(namespace, key) {
    return request(`${BASE}/namespaces/${encodeURIComponent(namespace)}/kv/${encodeURIComponent(key)}`);
  },

  setNamespaceKV(namespace, body) {
    return request(`${BASE}/namespaces/${encodeURIComponent(namespace)}/kv`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  deleteNamespaceKV(namespace, key) {
    return request(`${BASE}/namespaces/${encodeURIComponent(namespace)}/kv/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    });
  },

  getBlueprints(params) {
    return request(`${BASE}/blueprints${buildQueryString(params)}`);
  },

  getBlueprint(id) {
    return request(`${BASE}/blueprints/${encodeURIComponent(id)}`);
  },

  getPlugins() {
    return request(`${BASE}/plugins`);
  },

  getPluginGroup(group) {
    return request(`${BASE}/plugins/${encodeURIComponent(group)}`);
  },

  getTriggers() {
    return request(`${BASE}/triggers`);
  },

  getWorkers() {
    return request(`${BASE}/workers`);
  },
};
