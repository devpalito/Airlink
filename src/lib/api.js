const TOKEN_KEY = 'airlink.admin.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (token) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${getToken()}`;
  const res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  track: (number) => request(`/track?number=${encodeURIComponent(number)}`),
  trackBatch: (numbers) => request('/track/batch', { method: 'POST', body: { numbers } }),
  notify: (payload) => request('/notify', { method: 'POST', body: payload }),
  contact: (payload) => request('/contact', { method: 'POST', body: payload }),

  login: (password) => request('/admin/login', { method: 'POST', body: { password } }),
  logout: () => request('/admin/logout', { method: 'POST', auth: true }),
  session: () => request('/admin/session', { auth: true }),
  changePassword: (payload) => request('/admin/password', { method: 'POST', body: payload, auth: true }),

  stats: () => request('/admin/stats', { auth: true }),
  packages: (q = '') => request(`/admin/packages${q ? `?q=${encodeURIComponent(q)}` : ''}`, { auth: true }),
  package: (id) => request(`/admin/packages/${id}`, { auth: true }),
  createPackage: (payload) => request('/admin/packages', { method: 'POST', body: payload, auth: true }),
  updatePackage: (id, payload) => request(`/admin/packages/${id}`, { method: 'PUT', body: payload, auth: true }),
  deletePackage: (id) => request(`/admin/packages/${id}`, { method: 'DELETE', auth: true }),
  addEvent: (id, payload) => request(`/admin/packages/${id}/events`, { method: 'POST', body: payload, auth: true }),
  deleteEvent: (id) => request(`/admin/events/${id}`, { method: 'DELETE', auth: true }),
  messages: () => request('/admin/messages', { auth: true }),
  readMessage: (id) => request(`/admin/messages/${id}/read`, { method: 'POST', auth: true }),
  deleteMessage: (id) => request(`/admin/messages/${id}`, { method: 'DELETE', auth: true }),
};
