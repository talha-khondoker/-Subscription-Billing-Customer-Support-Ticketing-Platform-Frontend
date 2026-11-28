import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "../api";
import { demoStore, tokenStore } from "../api/client";
import { DEMO_USERS } from "../data/mockStore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initialDemoRole = demoStore.getRole();
  const [user, setUser] = useState(() => (initialDemoRole ? DEMO_USERS[initialDemoRole] || DEMO_USERS.org_admin : null));
  const [loading, setLoading] = useState(!initialDemoRole && !!tokenStore.get());
  const [isDemoMode, setIsDemoMode] = useState(!!initialDemoRole);

  useEffect(() => {
    if (demoStore.isDemo()) {
      const role = demoStore.getRole();
      setUser(DEMO_USERS[role] || DEMO_USERS.org_admin);
      setIsDemoMode(true);
      setLoading(false);
      return;
    }
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    demoStore.clear();
    setIsDemoMode(false);
    const res = await authApi.login(email, password);
    tokenStore.set(res.access_token);
    setUser(res.user);
    return res.user;
  }, []);

  const enterDemoMode = useCallback((role = "org_admin") => {
    tokenStore.clear();
    demoStore.setRole(role);
    const demoUser = DEMO_USERS[role] || DEMO_USERS.org_admin;
    setIsDemoMode(true);
    setUser(demoUser);
    return demoUser;
  }, []);

  const switchDemoRole = useCallback((role) => {
    demoStore.setRole(role);
    const demoUser = DEMO_USERS[role] || DEMO_USERS.org_admin;
    setIsDemoMode(true);
    setUser(demoUser);
    return demoUser;
  }, []);

  const refreshUser = useCallback(async () => {
    if (demoStore.isDemo()) {
      const role = demoStore.getRole();
      const u = DEMO_USERS[role] || DEMO_USERS.org_admin;
      setUser(u);
      return u;
    }
    const me = await authApi.me();
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    demoStore.clear();
    setIsDemoMode(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, isDemoMode, login, enterDemoMode, switchDemoRole, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
