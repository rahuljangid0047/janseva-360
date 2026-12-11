const TOKEN_KEY = 'janseva360_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(path, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : { error: await response.text() };

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  health: () => request('/api/health'),

  // Auth
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  me: () => request('/api/auth/me'),

  // Public & Citizen Complaints
  getStats: () => request('/api/complaints/stats'),
  getPublicComplaints: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(`/api/complaints/public${qs ? `?${qs}` : ''}`);
  },
  getMyComplaints: () => request('/api/complaints/mine'),
  trackComplaint: (trackingId) =>
    request(`/api/complaints/track/${encodeURIComponent(trackingId.trim())}`),
  submitComplaint: (formData) =>
    request('/api/complaints', {
      method: 'POST',
      body: formData
    }),

  // Smart AI Engine
  analyzeComplaint: (payload) =>
    request('/api/ai/analyze', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Admin Portal
  getAdminComplaints: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.category && params.category !== 'All') query.set('category', params.category);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.date) query.set('date', params.date);
    const qs = query.toString();
    return request(`/api/admin/complaints${qs ? `?${qs}` : ''}`);
  },
  updateAdminComplaint: (id, payload) =>
    request(`/api/admin/complaints/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),
  getAdminAnalytics: () => request('/api/admin/analytics')
};
