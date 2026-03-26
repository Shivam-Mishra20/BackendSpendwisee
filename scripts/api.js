// src/services/api.js  (add to Expo project)
// Central API client — all requests go through here
import * as SecureStore from 'expo-secure-store';

// ── Config ────────────────────────────────────────────────────────────────────
// Change this to your deployed backend URL for production
// For local dev: your machine's LAN IP (not localhost — Expo runs on phone)
const BASE_URL = __DEV__
  ? 'http://192.168.X.X:5000/api'   // ← Replace X.X with your local IP
  : 'https://your-app.onrender.com/api'; // ← Replace with deployed URL

const TOKEN_KEY = 'spendwise_jwt_token';

// ── Token helpers ─────────────────────────────────────────────────────────────
export const saveToken  = (token) => SecureStore.setItemAsync(TOKEN_KEY, token);
export const getToken   = ()      => SecureStore.getItemAsync(TOKEN_KEY);
export const deleteToken = ()     => SecureStore.deleteItemAsync(TOKEN_KEY);

// ── Core request helper ───────────────────────────────────────────────────────
async function request(method, path, body = null, requiresAuth = true) {
  const headers = { 'Content-Type': 'application/json' };

  if (requiresAuth) {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated. Please log in.');
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, config);
  } catch (err) {
    throw new Error('Cannot connect to server. Check your network or server URL.');
  }

  const data = await response.json();

  if (!response.ok) {
    // Surface validation errors if present
    if (data.errors?.length) {
      throw new Error(data.errors.map((e) => e.message).join('\n'));
    }
    throw new Error(data.message || `Server error (${response.status})`);
  }

  return data;
}

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (name, email, password) =>
    request('POST', '/auth/register', { name, email, password }, false),

  login: (email, password) =>
    request('POST', '/auth/login', { email, password }, false),

  me: () => request('GET', '/auth/me'),
};

// ── Expense API ───────────────────────────────────────────────────────────────
export const expenseAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
    ).toString();
    return request('GET', `/expenses${query ? `?${query}` : ''}`);
  },

  getById: (id) => request('GET', `/expenses/${id}`),

  create: (data) => request('POST', '/expenses', data),

  update: (id, data) => request('PUT', `/expenses/${id}`, data),

  delete: (id) => request('DELETE', `/expenses/${id}`),

  summary: (year) => request('GET', `/expenses/summary${year ? `?year=${year}` : ''}`),
};
