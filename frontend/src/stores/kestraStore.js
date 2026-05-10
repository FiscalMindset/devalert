import { create } from 'zustand';
import { kestraApi } from '../utils/kestraApi';

export const useKestraStore = create((set, get) => ({
  isConnected: false,
  runningExecutions: 0,
  lastExecutionStatus: {},

  checkConnection: async () => {
    const res = await kestraApi.getFlows({ size: 1 });
    const isConnected = !res.error;
    set({ isConnected });
    return isConnected;
  },

  fetchExecutionsCount: async () => {
    const res = await kestraApi.getExecutions({ state: 'RUNNING', size: 100 });
    if (!res.error && res.total !== undefined) {
      set({ runningExecutions: res.total });
    } else if (!res.error && res.results) {
      set({ runningExecutions: res.results.length });
    }
  },

  startPolling: () => {
    get().checkConnection();
    get().fetchExecutionsCount();
    setInterval(() => {
      get().checkConnection();
      get().fetchExecutionsCount();
    }, 30000);
  }
}));
