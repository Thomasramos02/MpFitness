"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiError } from "@/lib/api";
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  persistAuthSession,
} from "@/lib/auth-storage";
import {
  getAuthenticatedUser,
  loginWithEmailSenha,
  registerWithEmailSenha,
  type AuthUser,
} from "@/services/auth-service";

interface SignInInput {
  email: string;
  senha: string;
}

interface SignUpInput {
  nome: string;
  email: string;
  senha: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isBootstrapping: boolean;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const signOut = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setToken(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = getStoredToken();
    if (!currentToken) {
      signOut();
      return;
    }

    const profile = await getAuthenticatedUser(currentToken);
    setUser(profile);
    setToken(currentToken);
    persistAuthSession(currentToken, profile);
  }, [signOut]);

  const signIn = useCallback(async ({ email, senha }: SignInInput) => {
    const auth = await loginWithEmailSenha({ email, senha });
    const profile = await getAuthenticatedUser(auth.token);

    persistAuthSession(auth.token, profile);
    setToken(auth.token);
    setUser(profile);
  }, []);

  const signUp = useCallback(async ({ nome, email, senha }: SignUpInput) => {
    await registerWithEmailSenha({ nome, email, senha });
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = getStoredToken();
      const storedUser = getStoredUser();

      if (!storedToken) {
        setIsBootstrapping(false);
        return;
      }

      if (storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      }

      try {
        const profile = await getAuthenticatedUser(storedToken);
        setToken(storedToken);
        setUser(profile);
        persistAuthSession(storedToken, profile);
      } catch (error) {
        if (error instanceof ApiError && [401, 403].includes(error.status)) {
          signOut();
        } else {
          setToken(storedToken);
          if (!storedUser) {
            signOut();
          }
        }
      } finally {
        setIsBootstrapping(false);
      }
    };

    void bootstrap();
  }, [signOut]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: !!token,
      isAdmin: user?.role === "ADMIN",
      isBootstrapping,
      signIn,
      signUp,
      signOut,
      refreshUser,
    }),
    [isBootstrapping, refreshUser, signIn, signOut, signUp, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
