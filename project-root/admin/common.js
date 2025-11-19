const ADMIN_STORAGE_KEY = 'baudaks-admin-token';
const API_BASE = `${location.origin}/api`;

const AdminAuth = {
  getToken() {
    return localStorage.getItem(ADMIN_STORAGE_KEY);
  },
  setToken(token) {
    if (token) {
      localStorage.setItem(ADMIN_STORAGE_KEY, token);
    }
  },
  clearToken() {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  },
  async ensureAuth() {
    const token = this.getToken();
    if (!token) {
      location.href = './';
      throw new Error('Auth required');
    }
    try {
      const res = await fetch(`${API_BASE}/session`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('session error');
      const data = await res.json();
      window.currentAdmin = data;
      return data;
    } catch (err) {
      this.clearToken();
      location.href = './';
      throw err;
    }
  },
  async authFetch(url, options = {}) {
    const token = this.getToken();
    const headers = Object.assign({}, options.headers || {});
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = Object.assign({}, options, { headers });
    const res = await fetch(url, opts);
    if (res.status === 401) {
      this.clearToken();
      location.href = './';
      throw new Error('Oturum kapandı');
    }
    return res;
  },
  async logout() {
    const token = this.getToken();
    try {
      await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ token })
      });
    } catch (err) {
      console.warn('logout', err);
    }
    this.clearToken();
    location.href = './';
  }
};

window.AdminAuth = AdminAuth;
window.API_BASE = API_BASE;
