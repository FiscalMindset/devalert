import SourceGrid from '../components/SourceGrid/SourceGrid'
import CustomSourceBuilder from '../components/CustomSourceBuilder/CustomSourceBuilder'
import { useState } from 'react'

export default function Sources() {
  const [showBuilder, setShowBuilder] = useState(false)

  return (
    <div className="sources-page animate-fade-in">
      <div className="page-header">
        <h1>Sources</h1>
        <button className="btn btn-primary" onClick={() => setShowBuilder(true)}>
          + Custom Source
        </button>
      </div>
      <SourceGrid />
      {showBuilder && (
        <div className="modal-overlay" onClick={() => setShowBuilder(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <CustomSourceBuilder />
            <button className="btn btn-ghost modal-close" onClick={() => setShowBuilder(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
