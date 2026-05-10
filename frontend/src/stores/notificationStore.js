import { create } from 'zustand';
import { kestraApi } from '../utils/kestraApi';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    const res = await kestraApi.getNamespaceKVKey('devalert', 'devalert:filtered_items');
    if (res.error || !res.value) return;

    try {
      const parsed = typeof res.value === 'string' ? JSON.parse(res.value) : res.value;
      const items = Array.isArray(parsed) ? parsed : parsed.items || parsed.results || [];

      const existing = get().notifications;
      const existingReadMap = existing.reduce((acc, n) => {
        acc[n.id] = n.read;
        return acc;
      }, {});

      const merged = items.map((item) => ({
        ...item,
        read: existingReadMap[item.id] || false,
      }));

      set({
        notifications: merged,
        unreadCount: merged.filter((n) => !n.read).length,
      });
    } catch (e) {
      console.error('Failed to parse notifications', e);
    }
  },

  setItems: (items) => {
    const notifications = items.map((n) => ({ ...n, read: false }));
    set({ notifications, unreadCount: notifications.length });
  },

  markRead: (id) =>
    set((state) => {
      const newNotifications = state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter((n) => !n.read).length,
      };
    }),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  startPolling: () => {
    get().fetchNotifications();
    setInterval(() => {
      get().fetchNotifications();
    }, 60 * 1000);
  },
}));
