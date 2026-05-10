import { useState, useCallback, useEffect } from 'react';
import { kestraApi } from '../utils/kestraApi';

const STORAGE_KEY_PREFERENCES = 'coral_notification_preferences';
const STORAGE_KEY_BOOKMARKS = 'coral_bookmarks';
const STORAGE_KEY_NOTIFICATIONS = 'coral_notifications';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable
  }
}

export function useNotifications() {
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEY_NOTIFICATIONS, [])
  );
  const [preferences, setPreferences] = useState(() =>
    loadFromStorage(STORAGE_KEY_PREFERENCES, {
      model: 'gemini',
      threshold: 40,
      interval: 6,
    })
  );
  const [bookmarks, setBookmarks] = useState(() =>
    loadFromStorage(STORAGE_KEY_BOOKMARKS, { flows: [], executions: [] })
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEY_NOTIFICATIONS, notifications);
  }, [notifications]);

  useEffect(() => {
    saveToStorage(STORAGE_KEY_PREFERENCES, preferences);
  }, [preferences]);

  useEffect(() => {
    saveToStorage(STORAGE_KEY_BOOKMARKS, bookmarks);
  }, [bookmarks]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const updatePreference = useCallback((key, value) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const toggleBookmark = useCallback((type, id, data) => {
    setBookmarks((prev) => {
      const list = prev[type] || [];
      const exists = list.some((b) => b.id === id);
      if (exists) {
        return {
          ...prev,
          [type]: list.filter((b) => b.id !== id),
        };
      }
      return {
        ...prev,
        [type]: [...list, { id, data, bookmarkedAt: new Date().toISOString() }],
      };
    });
  }, []);

  const isBookmarked = useCallback(
    (type, id) => {
      const list = bookmarks[type] || [];
      return list.some((b) => b.id === id);
    },
    [bookmarks]
  );

  return {
    notifications,
    unreadCount,
    preferences,
    bookmarks,
    updatePreference,
    markRead,
    markAllRead,
    toggleBookmark,
    isBookmarked,
  };
}

// Fetch Kestra KV on mount and merge remote notifications
export function useRemoteNotifications() {
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function fetchKV() {
      try {
        const res = await kestraApi.getNamespaceKV('devalert');
        if (!mounted || !res) return;

        const kvList = Array.isArray(res) ? res : res.results || [];
        const entry = kvList.find((e) => e.key === 'devalert:filtered_items' || e.key === 'filtered_items');
        if (!entry) return;

        let items = entry.value ?? entry;
        if (typeof items === 'string') {
          try {
            items = JSON.parse(items);
          } catch {}
        }

        if (!Array.isArray(items)) return;

        // Convert items to notification objects and merge into local storage
        const raw = loadFromStorage(STORAGE_KEY_NOTIFICATIONS, []);
        const existingIds = new Set(raw.map((n) => n.id));
        const converted = items.map((it, idx) => {
          const id = it.id || it.link || `kestra-${Date.now()}-${idx}`;
          return {
            id,
            type: 'Alerts',
            title: it.title || it.name || it.summary || 'Kestra Item',
            body: it.link || JSON.stringify(it),
            data: it,
            read: false,
            createdAt: new Date().toISOString(),
          };
        }).filter((n) => !existingIds.has(n.id));

        if (converted.length) {
          const merged = [...converted, ...raw];
          saveToStorage(STORAGE_KEY_NOTIFICATIONS, merged);
          // trigger window event so components can pick up change
          window.dispatchEvent(new CustomEvent('kestra:notifications:updated', { detail: merged }));
        }
      } catch (err) {
        // ignore fetch errors
      } finally {
        if (mounted) setRemoteLoaded(true);
      }
    }

    fetchKV();
    const id = setInterval(fetchKV, 60000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return { remoteLoaded };
}
