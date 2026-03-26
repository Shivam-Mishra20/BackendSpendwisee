// ─────────────────────────────────────────────────────────────────────────────
// COPY TO: src/services/api.js  in your Expo project
// ─────────────────────────────────────────────────────────────────────────────
import * as SecureStore from 'expo-secure-store';

// ── Config ────────────────────────────────────────────────────────────────────
// For local dev: run `ipconfig` (Windows) or `ifconfig` (Mac) → get your LAN IP
// Use that IP below — NOT localhost (Expo runs on phone, not your PC)
const BASE_URL = __DEV__
  ? 'http://192.168.YOUR.IP:5000/api'         // ← Replace with your LAN IP
  : 'https://YOUR-APP.onrender.com/api';       // ← Replace with deployed URL

const TOKEN_KEY = 'spendwise_jwt';

// ── SecureStore helpers ───────────────────────────────────────────────────────
export const saveToken   = (t) => SecureStore.setItemAsync(TOKEN_KEY, t);
export const getToken    = ()  => SecureStore.getItemAsync(TOKEN_KEY);
export const deleteToken = ()  => SecureStore.deleteItemAsync(TOKEN_KEY);

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(method, path, body = null, requiresAuth = true) {
  const headers = { 'Content-Type': 'application/json' };

  if (requiresAuth) {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated. Please log in.');
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your network or server URL.');
  }

  const data = await response.json();

  if (!response.ok) {
    // Surface field-level validation errors if present
    if (data.errors?.length) {
      throw new Error(data.errors.map((e) => e.message).join('\n'));
    }
    throw new Error(data.message || `Server error (${response.status})`);
  }

  return data;
}

// ── Auth endpoints ────────────────────────────────────────────────────────────
export const authAPI = {
  register: (name, email, password) =>
    request('POST', '/auth/register', { name, email, password }, false),

  login: (email, password) =>
    request('POST', '/auth/login', { email, password }, false),

  me: () => request('GET', '/auth/me'),
};

// ── Expense endpoints ─────────────────────────────────────────────────────────
export const expenseAPI = {
  /** Get expenses with optional filters */
  getAll: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/expenses${qs ? `?${qs}` : ''}`);
  },

  getById:  (id)       => request('GET',    `/expenses/${id}`),
  create:   (data)     => request('POST',   '/expenses', data),
  update:   (id, data) => request('PUT',    `/expenses/${id}`, data),
  delete:   (id)       => request('DELETE', `/expenses/${id}`),
  summary:  (year)     => request('GET',    `/expenses/summary${year ? `?year=${year}` : ''}`),
};
