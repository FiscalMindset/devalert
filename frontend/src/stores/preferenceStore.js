import { create } from 'zustand';
import { kestraApi } from '../utils/kestraApi';

export const usePreferenceStore = create((set, get) => ({
  preferences: {
    user_github_username: '',
    user_tech_stack: '',
    user_skill_level: '',
    user_llm_model: 'gemini',
    notification_threshold: '50',
    schedule_interval: '6',
    notify_telegram: false,
    notify_gmail: false
  },
  loading: false,

  fetchPreferences: async () => {
    set({ loading: true });
    const res = await kestraApi.getNamespaceKV('devalert');
    if (!res.error) {
      let items = res.results || res || [];
      const newPrefs = { ...get().preferences };
      for (const item of items) {
        if (item.key in newPrefs) {
          let val = item.value;
          if (val === 'true') val = true;
          if (val === 'false') val = false;
          newPrefs[item.key] = val;
        }
      }
      set({ preferences: newPrefs, loading: false });
    } else {
      set({ loading: false });
    }
  },

  updatePreference: (key, value) => set(state => ({
    preferences: { ...state.preferences, [key]: value }
  })),

  savePreferences: async () => {
    set({ loading: true });
    const prefs = get().preferences;
    for (const [key, value] of Object.entries(prefs)) {
      await kestraApi.setNamespaceKV('devalert', {
        key: key,
        value: typeof value === 'boolean' ? value.toString() : value,
        type: 'STRING'
      });
    }
    set({ loading: false });
  }
}));
