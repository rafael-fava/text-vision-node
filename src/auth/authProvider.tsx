import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PublicClientApplication, AccountInfo, AuthenticationResult } from '@azure/msal-browser';

export const msalConfig = {
  auth: {
    clientId: "51ea3bb4-2c6a-4b50-b390-c6ab992f8690",
    authority: "https://login.microsoftonline.com/organizations", // ← Multi-tenant!
    redirectUri: "http://localhost:8080",
  },
  cache: {
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false,
  },
};

export const loginRequest = {
  scopes: ["openid", "profile", "User.Read"],
};

export const graphConfig = {
  graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
};

interface AuthContextType {
  isAuthenticated: boolean;
  user: AccountInfo | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  authError: string | null;
}


const AuthContext = createContext<AuthContextType | undefined>(undefined);

let msalInstance: PublicClientApplication;

const initializeMsal = async () => {
  msalInstance = new PublicClientApplication(msalConfig);
  await msalInstance.initialize();
  return msalInstance;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AccountInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Domínios permitidos
  const allowedDomains = ['fieb.org.br'];

  // Função para verificar o domínio do email
  const isAllowedDomain = (email: string): boolean => {
    const domain = email.split('@')[1];
    return allowedDomains.includes(domain);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await initializeMsal();
        const accounts = msalInstance.getAllAccounts();

        if (accounts.length > 0) {
          if (isAllowedDomain(accounts[0].username)) {
            setIsAuthenticated(true);
            setUser(accounts[0]);
          } else {
            await msalInstance.logout();
          }
        }
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async () => {
    try {
      if (!msalInstance) {
        await initializeMsal();
      }

      const authResult = await msalInstance.loginPopup(loginRequest);

      // Verifica o domínio do email
      if (isAllowedDomain(authResult.account.username)) {
        setIsAuthenticated(true);
        setUser(authResult.account);
        setAuthError(null);
      } else {
        await msalInstance.logout();
        setAuthError('Apenas contas @fieb.org.br  são permitidas');
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Login error:', error);
      setAuthError('Erro durante o login');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await msalInstance.logoutRedirect({
        onRedirectNavigate: () => false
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
      authError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};