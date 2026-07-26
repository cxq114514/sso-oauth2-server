// Shared frontend helpers for the SSO OAuth 2.0 web UI.
const App = {
  getAccessToken() {
    return localStorage.getItem('accessToken');
  },

  getRefreshToken() {
    return localStorage.getItem('refreshToken');
  },

  saveTokens(data) {
    if (data.accessToken) localStorage.setItem('accessToken', data.accessToken);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
    if (data.user) localStorage.setItem('user', JSON.stringify(data.user));
  },

  clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  setReturnTo(path) {
    sessionStorage.setItem('returnTo', path);
  },

  consumeReturnTo() {
    const path = sessionStorage.getItem('returnTo');
    sessionStorage.removeItem('returnTo');
    return path;
  },

  async api(path, { method = 'GET', body, retry = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    let payload = {};
    try {
      payload = await res.json();
    } catch {
      /* non-JSON response */
    }

    if (res.status === 401 && retry && this.getRefreshToken() && path !== '/api/auth/refresh-token') {
      const refreshed = await this.tryRefresh();
      if (refreshed) return this.api(path, { method, body, retry: false });
      this.clearTokens();
    }

    if (!res.ok) {
      throw new Error(payload.message || `Request failed (${res.status})`);
    }
    return payload;
  },

  async tryRefresh() {
    try {
      const res = await fetch('/api/auth/refresh-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.getRefreshToken() })
      });
      const payload = await res.json();
      if (res.ok && payload.data && payload.data.accessToken) {
        localStorage.setItem('accessToken', payload.data.accessToken);
        return true;
      }
    } catch {
      /* network error */
    }
    return false;
  },

  async logout() {
    try {
      await this.api('/api/auth/logout', { method: 'POST', retry: false });
    } catch {
      /* already logged out server-side */
    }
    this.clearTokens();
    window.location.href = '/login';
  },

  showAlert(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.style.display = 'block';
  },

  hideAlert(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  },

  updateNav() {
    const nav = document.getElementById('nav-links');
    if (!nav || !this.getAccessToken()) return;
    nav.innerHTML = '';
    const dash = document.createElement('a');
    dash.href = '/dashboard';
    dash.textContent = 'Dashboard';
    const out = document.createElement('a');
    out.href = '#';
    out.textContent = 'Logout';
    out.onclick = (e) => {
      e.preventDefault();
      App.logout();
    };
    nav.appendChild(dash);
    nav.appendChild(out);
  }
};
