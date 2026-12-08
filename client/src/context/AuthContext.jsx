import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchMe, loginRequest, registerRequest } from "../api/auth.js";
import { setUnauthorizedHandler, tokenStorage } from "../api/client.js";
import { AuthContext } from "./auth-context.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if there is a stored token that still has to be checked.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Any 401 from a protected call (expired or invalid token) logs the user out.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Restore the session on page load.
  useEffect(() => {
    if (!tokenStorage.get()) return undefined;

    let cancelled = false;
    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        // 401 already triggered logout. On a network error the user lands on /login.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, user: me } = await loginRequest(credentials);
    tokenStorage.set(token);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (details) => {
    const { token, user: me } = await registerRequest(details);
    tokenStorage.set(token);
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
