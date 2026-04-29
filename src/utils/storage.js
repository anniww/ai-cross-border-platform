// Unified localStorage cache management

const PREFIX = 'aip_';

export const storage = {
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify({ data: value, ts: Date.now() }));
      return true;
    } catch (e) {
      console.warn('Storage set failed:', e);
      return false;
    }
  },

  get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (!raw) return defaultValue;
      const parsed = JSON.parse(raw);
      return parsed.data ?? defaultValue;
    } catch {
      return defaultValue;
    }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  },

  // History management
  addToHistory(category, item) {
    const history = this.get(`history_${category}`, []);
    history.unshift({ ...item, id: Date.now().toString(36), savedAt: Date.now() });
    if (history.length > 100) history.pop();
    this.set(`history_${category}`, history);
    return history;
  },

  getHistory(category) {
    return this.get(`history_${category}`, []);
  },

  removeFromHistory(category, id) {
    const history = this.get(`history_${category}`, []);
    const filtered = history.filter(h => h.id !== id);
    this.set(`history_${category}`, filtered);
    return filtered;
  },

  clearHistory(category) {
    this.set(`history_${category}`, []);
  },

  // Draft management
  saveDraft(module, data) {
    const drafts = this.get(`drafts_${module}`, []);
    const draft = { ...data, id: Date.now().toString(36), savedAt: Date.now() };
    drafts.unshift(draft);
    if (drafts.length > 50) drafts.pop();
    this.set(`drafts_${module}`, drafts);
    return draft;
  },

  getDrafts(module) {
    return this.get(`drafts_${module}`, []);
  },

  deleteDraft(module, id) {
    const drafts = this.get(`drafts_${module}`, []);
    this.set(`drafts_${module}`, drafts.filter(d => d.id !== id));
  },
};

export default storage;
