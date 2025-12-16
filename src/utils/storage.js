const STORAGE_API_URL = import.meta.env.VITE_STORAGE_API_URL || 'https://api.anthropic.com/v1/storage';
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

class StorageService {
  constructor() {
    this.cache = new Map();
    this.useLocalStorage = !API_KEY;

    if (this.useLocalStorage) {
      console.warn('Using localStorage fallback. Set VITE_ANTHROPIC_API_KEY for production.');
    }
  }

  async get(key) {
    if (this.useLocalStorage) {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    }

    try {
      const response = await fetch(`${STORAGE_API_URL}/${key}`, {
        headers: {
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01'
        }
      });

      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Storage fetch failed');

      const data = await response.json();
      this.cache.set(key, data);
      return data;
    } catch (error) {
      console.error('Storage get error:', error);
      return this.cache.get(key) || null;
    }
  }

  async set(key, value) {
    if (this.useLocalStorage) {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    }

    try {
      const response = await fetch(`${STORAGE_API_URL}/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify(value)
      });

      if (!response.ok) throw new Error('Storage save failed');

      this.cache.set(key, value);
      return true;
    } catch (error) {
      console.error('Storage set error:', error);
      localStorage.setItem(key, JSON.stringify(value));
      return false;
    }
  }

  async delete(key) {
    if (this.useLocalStorage) {
      localStorage.removeItem(key);
      return true;
    }

    try {
      await fetch(`${STORAGE_API_URL}/${key}`, {
        method: 'DELETE',
        headers: {
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01'
        }
      });

      this.cache.delete(key);
      return true;
    } catch (error) {
      console.error('Storage delete error:', error);
      localStorage.removeItem(key);
      return false;
    }
  }
}

export const storage = new StorageService();
