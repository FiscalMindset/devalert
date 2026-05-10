import React from 'react';
import './KestraEmbed.css';

export default function KestraEmbed() {
  return (
    <div className="kestra-embed-container">
      <iframe 
        src="http://localhost:8080" 
        title="Kestra Native UI" 
        className="kestra-iframe"
      />
    </div>
  );
}
