const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

class ApiError extends Error {
  constructor(message, status, field) {
    super(message);
    this.status = status;
    this.field = field;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error || 'Something went wrong. Please try again.', res.status, data.field);
  }

  return data;
}

// Public
export const getPublicConfig = () => request('/api/config');
export const submitEstimate = (payload) => request('/api/estimate', { method: 'POST', body: payload });
export const ownerLogin = (username, password) =>
  request('/api/auth/login', { method: 'POST', body: { username, password } });

// Owner (protected)
export const getAdminConfig = (token) => request('/api/admin/config', { token });
export const updateAdminConfig = (token, config) =>
  request('/api/admin/config', { method: 'PUT', body: config, token });
export const getLeads = (token) => request('/api/admin/leads', { token });

export { ApiError };
