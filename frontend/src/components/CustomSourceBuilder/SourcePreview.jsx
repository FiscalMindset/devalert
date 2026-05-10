import { useState } from 'react';

export default function SourcePreview({ data, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="csb-preview-overlay">
      <div className="csb-preview">
        <div className="csb-preview-header">
          <h3 className="csb-preview-title">Preview Output</h3>
          <div className="csb-preview-actions">
            <button className="csb-preview-copy" onClick={handleCopy}>
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button className="csb-preview-close" onClick={onClose}>×</button>
          </div>
        </div>
        <pre className="csb-preview-code">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
