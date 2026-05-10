import { useEffect, useMemo, useState } from 'react'
import KestraLink from '../components/KestraLink/KestraLink'
import KestraEmbed from '../components/KestraEmbed/KestraEmbed'
import { kestraApi } from '../utils/kestraApi'

function asList(payload) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  return payload.results || payload.items || payload.flows || payload.executions || payload.namespaces || []
}

function Stat({ label, value, hint }) {
  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.9)',
      border: '1px solid rgba(148, 163, 184, 0.18)',
      borderRadius: 18,
      padding: '1rem',
      minWidth: 180,
      boxShadow: '0 12px 40px rgba(15, 23, 42, 0.25)'
    }}>
      <div style={{ color: 'var(--text-muted, #94A3B8)', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }}>{value}</div>
      {hint && <div style={{ color: 'var(--text-muted, #94A3B8)', marginTop: 4, fontSize: 12 }}>{hint}</div>}
    </div>
  )
}

export default function KestraControl() {
  const [flows, setFlows] = useState([])
  const [executions, setExecutions] = useState([])
  const [namespaces, setNamespaces] = useState([])
  const [workers, setWorkers] = useState([])
  const [triggers, setTriggers] = useState([])
  const [selectedFlow, setSelectedFlow] = useState(null)
  const [flowGraph, setFlowGraph] = useState(null)
  const [flowDependencies, setFlowDependencies] = useState(null)
  const [flowMetrics, setFlowMetrics] = useState(null)
  const [metricNames, setMetricNames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const [flowsRes, executionsRes, namespacesRes, workersRes, triggersRes] = await Promise.all([
        kestraApi.getFlows({ size: 50 }),
        kestraApi.getExecutions({ size: 25 }),
        kestraApi.getNamespaces(),
        kestraApi.getWorkers(),
        kestraApi.getTriggers(),
      ])

      const flowsList = asList(flowsRes)
      const executionsList = asList(executionsRes)
      const namespacesList = asList(namespacesRes)
      const workersList = asList(workersRes)
      const triggersList = asList(triggersRes)

      setFlows(flowsList)
      setExecutions(executionsList)
      setNamespaces(namespacesList)
      setWorkers(workersList)
      setTriggers(triggersList)
      setSelectedFlow((current) => current || flowsList[0] || null)
    } catch (err) {
      setError(err?.message || 'Failed to load Kestra data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
    const id = setInterval(loadDashboard, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    let active = true

    async function loadFlowDetails() {
      if (!selectedFlow?.namespace || !selectedFlow?.id) {
        setFlowGraph(null)
        setFlowDependencies(null)
        setFlowMetrics(null)
        return
      }

      try {
        const [graphRes, depsRes, metricsRes] = await Promise.all([
          kestraApi.getFlowGraph(selectedFlow.namespace, selectedFlow.id),
          kestraApi.getFlowDependencies(selectedFlow.namespace, selectedFlow.id),
          kestraApi.getFlowMetricNames(selectedFlow.namespace, selectedFlow.id),
        ])

        if (!active) return
        setFlowGraph(graphRes)
        setFlowDependencies(depsRes)
        const names = Array.isArray(metricsRes) ? metricsRes : metricsRes?.names || metricsRes?.results || []
        setMetricNames(names)

        if (names.length > 0) {
          const firstMetric = typeof names[0] === 'string' ? names[0] : names[0]?.name
          if (firstMetric) {
            const aggregate = await kestraApi.getFlowMetrics(selectedFlow.namespace, selectedFlow.id, {
              metric: firstMetric,
              period: 'PT24H',
            })
            if (active) setFlowMetrics({ metric: firstMetric, aggregate })
          }
        } else if (active) {
          setFlowMetrics(null)
        }
      } catch {
        if (active) {
          setFlowGraph(null)
          setFlowDependencies(null)
          setFlowMetrics(null)
          setMetricNames([])
        }
      }
    }

    loadFlowDetails()
    return () => {
      active = false
    }
  }, [selectedFlow])

  const stats = useMemo(() => ([
    { label: 'Flows', value: flows.length, hint: 'Loaded from Kestra API' },
    { label: 'Executions', value: executions.length, hint: 'Most recent executions' },
    { label: 'Namespaces', value: namespaces.length, hint: 'Namespace hierarchy' },
    { label: 'Workers', value: workers.length, hint: 'Live worker pool' },
    { label: 'Triggers', value: triggers.length, hint: 'Schedule/webhook/flow triggers' },
  ]), [flows.length, executions.length, namespaces.length, workers.length, triggers.length])

  const runSelectedFlow = async () => {
    if (!selectedFlow?.namespace || !selectedFlow?.id) return
    try {
      await kestraApi.createExecution(selectedFlow.namespace, selectedFlow.id, {})
      await loadDashboard()
    } catch (err) {
      setError(err?.message || 'Unable to start execution')
    }
  }

  return (
    <div className="kestra-control-page" style={{ padding: '2rem', display: 'grid', gap: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem' }}>Kestra Control Center</h1>
          <p style={{ marginTop: 8, color: 'var(--text-muted, #A1A1AA)', maxWidth: 900 }}>
            This page reads directly from Kestra API so you can inspect flows, executions, topology, metrics, and workers without switching context.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="dash-action-btn primary" onClick={loadDashboard} disabled={loading}>Refresh</button>
          <button className="dash-action-btn" onClick={runSelectedFlow} disabled={!selectedFlow}>Run Selected Flow</button>
          <KestraLink />
        </div>
      </header>

      {error && (
        <div style={{ padding: '0.9rem 1rem', borderRadius: 14, background: 'rgba(239, 68, 68, 0.12)', color: '#FCA5A5' }}>
          {error}
        </div>
      )}

      <section style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {stats.map((stat) => <Stat key={stat.label} {...stat} />)}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.9fr', gap: '1rem' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Flow Inventory</h2>
          <div style={{ display: 'grid', gap: 10, maxHeight: 360, overflow: 'auto' }}>
            {flows.map((flow) => (
              <button
                key={`${flow.namespace}.${flow.id}`}
                onClick={() => setSelectedFlow(flow)}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  borderRadius: 14,
                  border: selectedFlow?.id === flow.id && selectedFlow?.namespace === flow.namespace
                    ? '1px solid rgba(59, 130, 246, 0.9)'
                    : '1px solid rgba(148, 163, 184, 0.14)',
                  background: 'rgba(2, 6, 23, 0.5)',
                  color: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 700 }}>{flow.namespace}.{flow.id}</div>
                <div style={{ color: 'var(--text-muted, #94A3B8)', fontSize: 13 }}>{flow.description || 'No description'}</div>
              </button>
            ))}
            {flows.length === 0 && !loading && <div style={{ color: 'var(--text-muted, #94A3B8)' }}>No flows returned yet.</div>}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
            <h2 style={{ marginTop: 0 }}>Selected Flow</h2>
            {selectedFlow ? (
              <div style={{ display: 'grid', gap: 8 }}>
                <div><strong>ID:</strong> {selectedFlow.id}</div>
                <div><strong>Namespace:</strong> {selectedFlow.namespace}</div>
                <div><strong>Revision:</strong> {selectedFlow.revision ?? 'n/a'}</div>
                <div><strong>Labels:</strong> {selectedFlow.labels ? JSON.stringify(selectedFlow.labels) : 'None'}</div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted, #94A3B8)' }}>Select a flow to inspect graph, dependencies, and metrics.</div>
            )}
          </div>

          <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
            <h2 style={{ marginTop: 0 }}>Live Topology</h2>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, maxHeight: 210, overflow: 'auto' }}>
              {flowDependencies ? JSON.stringify(flowDependencies, null, 2) : 'No dependency data loaded yet.'}
            </pre>
          </div>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Execution Overview</h2>
          <div style={{ display: 'grid', gap: 8, maxHeight: 320, overflow: 'auto' }}>
            {executions.map((execution) => (
              <div key={execution.id} style={{ padding: '0.75rem 0.9rem', borderRadius: 12, background: 'rgba(2, 6, 23, 0.45)' }}>
                <div style={{ fontWeight: 700 }}>{execution.namespace}.{execution.flowId}</div>
                <div style={{ color: 'var(--text-muted, #94A3B8)', fontSize: 13 }}>
                  {execution.id} · {execution.state || 'UNKNOWN'}
                </div>
              </div>
            ))}
            {executions.length === 0 && !loading && <div style={{ color: 'var(--text-muted, #94A3B8)' }}>No executions returned yet.</div>}
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Metrics Snapshot</h2>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, maxHeight: 320, overflow: 'auto' }}>
            {flowMetrics ? JSON.stringify({ metricNames, ...flowMetrics }, null, 2) : 'No metrics loaded yet.'}
          </pre>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Namespaces</h2>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, maxHeight: 260, overflow: 'auto' }}>
            {JSON.stringify(namespaces, null, 2)}
          </pre>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Workers & Triggers</h2>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, maxHeight: 260, overflow: 'auto' }}>
            {JSON.stringify({ workers, triggers }, null, 2)}
          </pre>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Flow Graph</h2>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, maxHeight: 260, overflow: 'auto' }}>
            {flowGraph ? JSON.stringify(flowGraph, null, 2) : 'No graph loaded yet.'}
          </pre>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.72)', borderRadius: 18, padding: '1rem', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
          <h2 style={{ marginTop: 0 }}>Kestra Native UI</h2>
          <div style={{ height: 320, overflow: 'hidden', borderRadius: 14, border: '1px solid rgba(148, 163, 184, 0.14)' }}>
            <KestraEmbed />
          </div>
        </div>
      </section>
    </div>
  )
}
