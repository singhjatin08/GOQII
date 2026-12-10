import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { request, refreshSession, setAccessToken, setAuthFailureHandler } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we know whether a session exists

  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));
    refreshSession()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = useCallback(async (path, body) => {
    const data = await request(path, { method: 'POST', body, auth: false });
    setAccessToken(data.access_token);
    setUser(data.user);
    return data.user;
  }, []);

  const login    = useCallback((email, password)       => authenticate('/auth/login', { email, password }), [authenticate]);
  const register = useCallback((name, email, password) => authenticate('/auth/register', { name, email, password }), [authenticate]);

  const logout = useCallback(async () => {
    try { await request('/auth/logout', { method: 'POST', auth: false }); } catch { /* ignore */ }
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === 'admin', login, register, logout }),
    [user, loading, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
