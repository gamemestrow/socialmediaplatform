import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getMeApi, loginApi, signupApi } from '../api/auth.api';
import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../api/client';
import { useToast } from '../hooks/useToast';

export const AuthContext = createContext(null);

/**
 * Manages JWT persistence, current user hydration on page load, login/signup,
 * and automatic logout on 401 responses from expired tokens.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const { showToast } = useToast();

  const logout = useCallback((silent = false) => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    if (!silent) {
      showToast('You have been logged out.', 'info');
    }
  }, [showToast]);

  // Register global 401 auto-logout handler on the Axios instance.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout(true);
      showToast('Your session expired. Please log in again.', 'warning');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, showToast]);

  // Hydrate the user profile on startup when a token is already stored.
  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!storedToken) {
      setIsInitializing(false);
      return undefined;
    }

    getMeApi()
      .then((data) => {
        if (active) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginApi(credentials);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const signup = useCallback(
    async (payload) => {
      const data = await signupApi(payload);
      persistSession(data.token, data.user);
      return data.user;
    },
    [persistSession]
  );

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isInitializing,
      login,
      signup,
      logout,
      updateUser,
    }),
    [user, token, isInitializing, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
