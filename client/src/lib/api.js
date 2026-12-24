import axios from 'axios';

let accessToken = null;
export const setAccessToken = token => { accessToken = token; };
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1', withCredentials: true });
api.interceptors.request.use(config => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});
let refreshPromise;
api.interceptors.response.use(response => response, async error => {
  const original = error.config;
  if (error.response?.status === 401 && accessToken && !original?._retry && !original?.url?.startsWith('/auth/')) {
    original._retry = true;
    try {
      refreshPromise ||= api.post('/auth/refresh').finally(() => { refreshPromise = null; });
      const result = await refreshPromise;
      setAccessToken(result.data.data.accessToken);
      original.headers.Authorization = `Bearer ${accessToken}`;
      return api(original);
    } catch { setAccessToken(null); window.dispatchEvent(new Event('careerpilot:session-expired')); }
  }
  return Promise.reject(error);
});
export const messageOf = error => error?.response?.data?.error?.message || 'Something went wrong. Please try again.';
