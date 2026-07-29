const BASE_URL = '/api';

const getToken = () => {
  try {
    const sessionStr = sessionStorage.getItem('axcentra_session') || localStorage.getItem('axcentra_session') || '{}';
    const session = JSON.parse(sessionStr);
    return session.token || null;
  } catch {
    return null;
  }
};

const authHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  let data;
  try {
    data = await res.json();
  } catch {
    if (!res.ok) {
      throw new Error('Backend server is offline or not responding. Please check server on port 5000.');
    }
    throw new Error('Invalid JSON response from server.');
  }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

export const api = {
  get: async (path) => {
    try {
      const res = await fetch(`${BASE_URL}${path}`, { headers: authHeaders() });
      return await handleResponse(res);
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please verify backend is running on port 5000.');
      }
      throw err;
    }
  },
  post: async (path, body) => {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      return await handleResponse(res);
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please verify backend is running on port 5000.');
      }
      throw err;
    }
  },
  put: async (path, body) => {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      return await handleResponse(res);
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please verify backend is running on port 5000.');
      }
      throw err;
    }
  },
  patch: async (path, body) => {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: body ? JSON.stringify(body) : undefined,
      });
      return await handleResponse(res);
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please verify backend is running on port 5000.');
      }
      throw err;
    }
  },
  delete: async (path) => {
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      return await handleResponse(res);
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please verify backend is running on port 5000.');
      }
      throw err;
    }
  },
};

// Auth helpers (Per-tab session isolation using sessionStorage)
export const getSession = () => {
  try {
    const sessionStr = sessionStorage.getItem('axcentra_session') || localStorage.getItem('axcentra_session');
    return JSON.parse(sessionStr || 'null');
  } catch {
    return null;
  }
};

export const saveSession = (data) => {
  try {
    sessionStorage.setItem('axcentra_session', JSON.stringify(data));
    if (data?.role) {
      localStorage.setItem(`axcentra_session_${data.role}`, JSON.stringify(data));
    }
  } catch (err) {
    console.error('Save session error:', err);
  }
};

export const setSession = (data) => {
  const current = getSession() || {};
  saveSession({ ...current, ...data });
};

export const clearSession = () => {
  try {
    const current = getSession();
    sessionStorage.removeItem('axcentra_session');
    localStorage.removeItem('axcentra_session');
    if (current?.role) {
      localStorage.removeItem(`axcentra_session_${current.role}`);
    }
  } catch (err) {
    console.error('Clear session error:', err);
  }
};

export const getRole = () => getSession()?.role || null;
export const getOfficeCode = () => getSession()?.officeCode || null;
