import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PublicClientApplication, AccountInfo } from '@azure/msal-browser';
import { msalConfig, loginRequest } from './authConfig';
import { toast } from '@/hooks/use-toast';
import { getAuthToken, loginToBackend, initializeMsal } from '../services/authService';

interface AuthContextType {
  isAuthenticated: boolean;
  user: AccountInfo | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  authError: string | null;
  fetchUserData: () => Promise<{ msalAccount: AccountInfo; token: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AccountInfo | null>(null);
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
      const backendToken = await loginToBackend(account.username);

      localStorage.setItem('authToken', backendToken);
      sessionStorage.setItem('authToken', backendToken);

      console.log('Backend token acquired:', backendToken);

      return {
        msalAccount: account,
        token: backendToken
      };
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const msal = await initializeMsal();
        const accounts = msal.getAllAccounts();

        if (accounts.length > 0 && isAllowedDomain(accounts[0].username)) {
          const userData = await fetchUserData();
          setIsAuthenticated(true);
          setUser(userData.msalAccount);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async () => {
    try {
      setIsLoading(true);
      const { account } = await getAuthToken();

      if (!isAllowedDomain(account.username)) {
        throw new Error('Domain not allowed');
      }

      const userData = await fetchUserData();
      setIsAuthenticated(true);
      setUser(userData.msalAccount);
      setAuthError(null);
    } catch (error) {
      console.error('Login error:', error);
      setAuthError(error instanceof Error ? error.message : 'Login failed');
      toast({
        variant: "destructive",
        title: "Login Error",
        description: error instanceof Error ? error.message : 'Login failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      const msal = await initializeMsal();
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');

      await msal.logoutRedirect({
        postLogoutRedirectUri: msalConfig.auth.redirectUri,
      });

      setIsAuthenticated(false);
      setUser(null);
      setAuthError(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      user,
      login,
      logout,
      isLoading,
      authError,
      fetchUserData,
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