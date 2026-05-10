import { useEffect } from 'react';
import { useSourceStore } from '../../stores/sourceStore';
import SourceCard from './SourceCard';
import './SourceGrid.css';

const VISUAL_SOURCES = {
  'source_gsoc': { icon: '🏛️', description: 'Google Summer of Code organizations and projects', lastRun: '2m ago', itemsFound: 14 },
  'source_wemakedevs': { icon: '👥', description: 'WeMakeDevs opportunities and programs', lastRun: '5m ago', itemsFound: 8 },
  'source_github_issues': { icon: '🐙', description: 'Curated GitHub issues with good-first-issue labels', lastRun: '1m ago', itemsFound: 23 },
  'source_hackathons': { icon: '⚡', description: 'Upcoming hackathons from major platforms', lastRun: '10m ago', itemsFound: 5 },
  'source_coral_bounties': { icon: '💰', description: 'Paid bounties from Coral and partners', lastRun: '1h ago', itemsFound: 3, bounty: true },
  'source_hn_jobs': { icon: '🔶', description: 'Who is hiring? threads from Hacker News', lastRun: '30m ago', itemsFound: 11 },
};

export default function SourceGrid({ customSources = [] }) {
  const { sources, fetchSourceStates, toggleSource } = useSourceStore();

  useEffect(() => {
    fetchSourceStates();
  }, [fetchSourceStates]);

  const allSources = [
    ...sources.map(src => ({
      ...src,
      name: src.title,
      ...(VISUAL_SOURCES[src.id] || {})
    })),
    ...customSources.map(src => ({
      ...src,
      name: src.title || src.id,
      icon: '🔧',
      description: 'Custom source',
      custom: true
    }))
  ];

  return (
    <section className="source-grid-section">
      <div className="source-grid-header">
        <h2 className="source-grid-title">Sources</h2>
        <button className="source-grid-add">+ Add Custom Source</button>
      </div>
      <div className="source-grid">
        {allSources.map((src) => (
          <SourceCard key={src.id} source={src} onToggle={toggleSource} />
        ))}
      </div>
    </section>
  );
}
