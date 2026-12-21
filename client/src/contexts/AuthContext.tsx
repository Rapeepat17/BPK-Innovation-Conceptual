import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AUTH_UNAUTHORIZED_EVENT,
  ApiError,
  TOKEN_KEY,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../services/api";
import {
  fetchCurrentUser,
  login as loginApi,
  logout as logoutApi,
  register as registerApi,
} from "../services/authService";
import type { AuthUser, LoginPayload, RegisterPayload } from "../types/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  updateUser: (updatedUser: AuthUser) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()));
  const authEpochRef = useRef(0);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    const requestEpoch = authEpochRef.current;
    let cancelled = false;
    fetchCurrentUser()
      .then((currentUser) => {
        if (!cancelled && authEpochRef.current === requestEpoch) {
          setUser(currentUser);
        }
      })
      .catch((err) => {
        if (!cancelled && authEpochRef.current === requestEpoch) {
          if (err instanceof ApiError && err.status === 401) {
            clearStoredToken();
            setUser(null);
          }
        }
      })
      .finally(() => {
        if (!cancelled && authEpochRef.current === requestEpoch) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      authEpochRef.current += 1;
      clearStoredToken();
      setUser(null);
      setIsLoading(false);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== TOKEN_KEY) return;
      if (!event.newValue) {
        authEpochRef.current += 1;
        setUser(null);
        setIsLoading(false);
      } else if (event.newValue !== event.oldValue) {
        const syncEpoch = ++authEpochRef.current;
        fetchCurrentUser()
          .then((currentUser) => {
            if (authEpochRef.current === syncEpoch) {
              setUser(currentUser);
            }
          })
          .catch(() => {
            if (authEpochRef.current === syncEpoch) {
              setUser(null);
            }
          });
      }
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const data = await loginApi(payload);
    authEpochRef.current += 1;
    setStoredToken(data.token);
    setUser(data.user);
    setIsLoading(false);
    return data.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const data = await registerApi(payload);
      return data.user;
    },
    []
  );

  const logout = useCallback(() => {
    authEpochRef.current += 1;
    if (getStoredToken()) {
      void logoutApi().catch(() => {});
    }
    clearStoredToken();
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      updateUser,
      logout,
    }),
    [user, isLoading, login, register, updateUser, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
