import axios, { type InternalAxiosRequestConfig } from 'axios'

// Centralized Axios instance with sensible defaults
// - Reads base URL from Vite env
// - Sends credentials (cookies) when available
// - Adds Authorization header from localStorage if a token exists

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 30000, // Increased timeout to 30 seconds
})

// Helpers to manage auth token
export const getAuthToken = () => localStorage.getItem('access_token')
export const setAuthToken = (token: string) => localStorage.setItem('access_token', token)
export const clearAuthToken = () => localStorage.removeItem('access_token')

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAuthToken()
  if (token) {
    const headers = config.headers as any
    // If AxiosHeaders instance, prefer set()
    if (headers?.set) {
      headers.set('Authorization', `Bearer ${token}`)
    } else {
      config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` } as any
    }
  }
  return config
})

// Rewrite legacy message endpoints on the client to avoid 404s while server/client are migrating
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  try {
    if (config && config.url && typeof config.url === 'string') {
      // match /chat/conversations/:id/messages and rewrite to /chat/messages/:id
      const m = config.url.match(/\/chat\/conversations\/(.+?)\/messages/);
      if (m && m[1]) {
        config.url = `/chat/messages/${m[1]}`;
      }
    }
  } catch (e) {
    // ignore rewrite errors
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response && error.response.status === 401) {
      clearAuthToken();
      // Redirect to login page. Using window.location.href for full page reload.
      // In a React app, you might use navigate from react-router-dom if available globally.
      window.location.href = '/auth/login'; 
    }
    // Bubble up API error in a normalized way
    const message = error?.response?.data?.message || error.message || 'Request failed';
    return Promise.reject(new Error(Array.isArray(message) ? message.join(', ') : message));
  },
);

export default api


