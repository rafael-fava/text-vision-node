// src/auth/AuthProvider.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PublicClientApplication, AccountInfo } from '@azure/msal-browser';
import { msalConfig, loginRequest } from './authConfig';
import { toast } from '@/hooks/use-toast';
import { getAuthToken, initializeMsal } from '../services/authService';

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

      // Armazena o token MSAL diretamente (não precisa mais do loginToBackend)
      localStorage.setItem('authToken', token);
      sessionStorage.setItem('authToken', token);

      console.log('Token acquired:', token);

      return {
        msalAccount: account,
        token: token
      };
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  };

  const login = async () => {
    try {
      setIsLoading(true);
      const { account, token } = await getAuthToken();

      if (!isAllowedDomain(account.username)) {
        throw new Error('Domínio de email não permitido');
      }

      // Armazena informações do usuário
      const userData: User = {
        name: account.name || '',
        username: account.username || '',
        email: account.username || ''
      };

      setUser(userData);
      setIsAuthenticated(true);
      setAuthError(null);

      // Armazena o token
      localStorage.setItem('authToken', token);
      sessionStorage.setItem('authToken', token);
    } catch (error) {
      console.error("Login failed:", error);
      setAuthError(error instanceof Error ? error.message : 'Erro desconhecido');
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const msal = await initializeMsal();
      await msal.logoutPopup();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');
    }
  };

  // Verifica autenticação ao carregar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const msal = await initializeMsal();
        const accounts = msal.getAllAccounts();

        if (accounts.length > 0 && isAllowedDomain(accounts[0].username)) {
          msal.setActiveAccount(accounts[0]);
          const userData = await fetchUserData();

          const user: User = {
            name: userData.msalAccount.name || '',
            username: userData.msalAccount.username || '',
            email: userData.msalAccount.username || ''
          };

          setUser(user);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setAuthError(error instanceof Error ? error.message : 'Erro de autenticação');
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