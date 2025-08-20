import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AccountInfo } from '@azure/msal-browser';
import {
  getAuthToken,
  handleLoginRedirect,
  logoutLocal,
  logoutRedirect,
  loginToBackend,
  loginWithRedirect // Adicione esta importação
} from '../services/authService';

export interface User {
  name: string;
  username: string;
  email: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  authError: string | null;
  fetchUserData: () => Promise<{ msalAccount: AccountInfo; token: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const allowedDomains = ['fieb.org.br'];

  const isAllowedDomain = (email: string): boolean => {
    const domain = email.split('@')[1];
    return allowedDomains.includes(domain);
  };

  const fetchUserData = async (): Promise<{ msalAccount: AccountInfo; token: string }> => {
    try {
      const { account, token } = await getAuthToken();

      const response = await fetch("http://localhost:8000/auth/whoami", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Backend rejeitou o token: ${response.status} ${response.statusText}`);
      }

      localStorage.setItem('authToken', token);
      return { msalAccount: account, token };
    } catch (error) {
      if (error.message.includes("Redirecting")) {
        // Redirect está em andamento, não é um erro real
        throw error;
      }
      localStorage.removeItem('authToken');
      throw error;
    }
  };

  const login = async () => {
    try {
      setIsLoading(true);
      await loginWithRedirect(); // Usa a nova função
    } catch (error) {
      if (!error.message.includes("Redirecting")) {
        setAuthError(error instanceof Error ? error.message : 'Erro desconhecido');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (fullLogout: boolean = false) => {
    try {
      if (fullLogout) {
        await logoutRedirect();
      } else {
        logoutLocal();
      }
    } catch (error) {
      console.error('Erro no logout:', error);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  // Verificar autenticação ao carregar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Primeiro, verificar se estamos retornando de um redirect
        const redirectResult = await handleLoginRedirect();

        if (redirectResult) {
          const { account, token } = redirectResult;

          if (isAllowedDomain(account.username)) {
            const response = await fetch("http://localhost:8000/auth/whoami", {
              method: "GET",
              headers: { "Authorization": `Bearer ${token}` }
            });

            if (response.ok) {
              const userData = await response.json();
              const user: User = {
                name: userData.name || account.name || '',
                username: userData.email || account.username || '',
                email: userData.email || account.username || ''
              };

              setUser(user);
              setIsAuthenticated(true);
              localStorage.setItem('authToken', token);
            }
          }
        } else {
          // Verificar se já temos token salvo
          const token = localStorage.getItem('authToken');
          if (token) {
            const { account } = await getAuthToken();

            if (account && isAllowedDomain(account.username)) {
              const user: User = {
                name: account.name || '',
                username: account.username || '',
                email: account.username || ''
              };

              setUser(user);
              setIsAuthenticated(true);
            }
          }
        }
      } catch (error) {
        if (!error.message.includes("Redirecting")) {
          setAuthError(error instanceof Error ? error.message : 'Erro de autenticação');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      user,
      login,
      logout,
      isLoading,
      authError,
      fetchUserData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;