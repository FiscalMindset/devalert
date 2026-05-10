import { create } from 'zustand';
import { kestraApi } from '../utils/kestraApi';

export const useSourceStore = create((set, get) => ({
  sources: [
    { id: 'source_gsoc', title: 'Google Summer of Code', enabled: false },
    { id: 'source_wemakedevs', title: 'WeMakeDevs', enabled: false },
    { id: 'source_github_issues', title: 'GitHub Issues', enabled: false },
    { id: 'source_hackathons', title: 'Hackathons', enabled: false },
    { id: 'source_coral_bounties', title: 'Coral Bounties', enabled: false },
    { id: 'source_hn_jobs', title: 'HN Who is Hiring', enabled: false },
  ],
  customSources: [],
  loading: false,

  fetchSourceStates: async () => {
    const res = await kestraApi.getNamespaceKV('devalert');
    if (!res.error) {
      let items = res.results || res || [];
      const newSources = get().sources.map(src => {
        const kvItem = items.find(item => item.key === `devalert_${src.id}_enabled`);
        return { ...src, enabled: kvItem ? kvItem.value === 'true' : false };
      });
      set({ sources: newSources });
    }
  },

  toggleSource: async (id) => {
    const src = get().sources.find(s => s.id === id);
    if (!src) return;
    const newEnabled = !src.enabled;
    
    set(state => ({
      sources: state.sources.map(s => s.id === id ? { ...s, enabled: newEnabled } : s)
    }));
    
    await kestraApi.setNamespaceKV('devalert', {
      key: `devalert_${id}_enabled`,
      value: String(newEnabled)
    });
  }
}));
