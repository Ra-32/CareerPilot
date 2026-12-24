import { createContext, useContext, useEffect, useState } from 'react';
import { api, setAccessToken } from '../lib/api';

const Context = createContext(null);
let bootstrapPromise;
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    bootstrapPromise ||= api.post('/auth/refresh').finally(() => { bootstrapPromise = null; });
    bootstrapPromise.then(({ data }) => { if (active) { setAccessToken(data.data.accessToken); setUser(data.data.user); } }).catch(() => {}).finally(() => { if (active) setReady(true); });
    const expired = () => { setUser(null); setAccessToken(null); };
    window.addEventListener('careerpilot:session-expired', expired);
    return () => { active = false; window.removeEventListener('careerpilot:session-expired', expired); };
  }, []);
  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    setAccessToken(data.data.accessToken); setUser(data.data.user);
  };
  const logout = async () => {
    try { await api.post('/auth/logout'); } finally { setAccessToken(null); setUser(null); }
  };
  return <Context.Provider value={{ user, ready, login: payload => authenticate('/auth/login', payload), register: payload => authenticate('/auth/register', payload), logout, setUser }}>{children}</Context.Provider>;
}
