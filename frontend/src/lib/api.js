import axios from 'axios';

const isLocalDev =
  typeof window !== 'undefined' &&
  (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost');

const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.API_URL ||
  (isLocalDev ? 'http://127.0.0.1:8001' : '');

const normalizedBase = rawBaseUrl.replace(/\/+$/, '');
export const API_BASE_URL = !normalizedBase
  ? '/api'
  : normalizedBase.endsWith('/api')
  ? normalizedBase
  : `${normalizedBase}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tps3r_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('tps3r_token');
      localStorage.removeItem('tps3r_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export async function downloadAuthenticatedFile(path, filename) {
  const response = await api.get(path, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export default api;

