import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AccountInfo } from '@azure/msal-browser';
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

      const userData = await response.json();

      localStorage.setItem('authToken', token);

      return {
        msalAccount: account,
        token: token
      };
    } catch (error) {
      localStorage.removeItem('authToken');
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

      const backendResponse = await fetch("http://localhost:8000/auth/whoami", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (!backendResponse.ok) {
        const errorText = await backendResponse.text();
        throw new Error('Token não aceito pelo backend');
      }

      const backendUser = await backendResponse.json();

      const userData: User = {
        name: backendUser.name || account.name || '',
        username: backendUser.email || account.username || '',
        email: backendUser.email || account.username || ''
      };

      setUser(userData);
      setIsAuthenticated(true);
      setAuthError(null);

      localStorage.setItem('authToken', token);

    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Erro desconhecido');
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const msal = await initializeMsal();
      await msal.logoutPopup();
    } catch (error) {
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('authToken');
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const msal = await initializeMsal();
        const accounts = msal.getAllAccounts();

        if (accounts.length > 0) {
          if (isAllowedDomain(accounts[0].username)) {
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
        }
      } catch (error) {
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