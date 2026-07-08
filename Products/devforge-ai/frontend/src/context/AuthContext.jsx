import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authService } from "../features/auth/services/authService";
import { setAuthToken } from "../lib/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "devforge-auth";

const loadStoredSession = () => {
  try {
    return (
      JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        user: null,
        token: null,
      }
    );
  } catch {
    return { user: null, token: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(loadStoredSession);
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    setAuthToken(session.token);
    if (session.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [session]);

  useEffect(() => {
    const refresh = async () => {
      if (!session.token) {
        setBootstrapping(false);
        return;
      }

      try {
        const user = await authService.getMe();
        setSession((current) => ({ ...current, user }));
      } catch {
        setSession({ user: null, token: null });
      } finally {
        setBootstrapping(false);
      }
    };

    refresh();
  }, []);

  const completeAuth = useCallback(({ user, token }) => {
    setSession({ user, token });
  }, []);

  const logout = useCallback(() => {
    setSession({ user: null, token: null });
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      bootstrapping,
      completeAuth,
      logout,
    }),
    [session, bootstrapping, completeAuth, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
};
