import React from 'react';
import { useKestraStore } from '../../stores/kestraStore';
import './KestraLink.css';

export default function KestraLink() {
  const { isConnected } = useKestraStore();

  return (
    <a 
      href="http://localhost:8080" 
      target="_blank" 
      rel="noopener noreferrer" 
      className="kestra-link-button"
    >
      <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
      Open Kestra UI &rarr;
    </a>
  );
}
