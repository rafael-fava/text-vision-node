import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PublicClientApplication, AccountInfo, AuthenticationResult } from '@azure/msal-browser';
import { msalConfig, loginRequest, protectedResources } from './authConfig';
import { toast } from '@/hooks/use-toast';
import { getAuthToken } from '../services/authService'; // Importe a nova função

interface AuthContextType {
  isAuthenticated: boolean;
  user: AccountInfo | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  authError: string | null;
  fetchUserData: () => Promise<any>; // Novo método
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let msalInstance: PublicClientApplication;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AccountInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Domínios permitidos
  const allowedDomains = ['fieb.org.br'];

  // Inicializa MSAL
  const initializeMsal = async () => {
    if (!msalInstance) {
      msalInstance = new PublicClientApplication(msalConfig);
      await msalInstance.initialize();
    }
    return msalInstance;
  };

  // Verifica domínio do email
  const isAllowedDomain = (email: string): boolean => {
    const domain = email.split('@')[1];
    return allowedDomains.includes(domain);
  };

  // Novo: Busca dados do usuário no back-end
  // Modifique a função fetchUserData
  // Modifique a função fetchUserData
  const fetchUserData = async (): Promise<any> => {
    try {
      const { account, token } = await getAuthToken();

      console.log('Token MSAL adquirido:', token);

      // Retorna os dados básicos do MSAL + token
      return {
        msalAccount: account,
        token: token
      };
    } catch (error) {
      console.error('Erro ao obter token:', error);
      throw error;
    }
  };

  // Efeito de inicialização
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await initializeMsal();
        const accounts = msalInstance.getAllAccounts();

        if (accounts.length > 0) {
          if (isAllowedDomain(accounts[0].username)) {
            setIsAuthenticated(true);
            setUser(accounts[0]);

            // Opcional: Busca dados do back-end automaticamente
            try {
              const userData = await fetchUserData();
              console.log("Dados do usuário:", userData);
            } catch (error) {
              console.warn("Não foi possível carregar dados adicionais");
            }
          } else {
            await msalInstance.logout();
          }
        }
      } catch (error) {
        console.error('Erro na inicialização:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async () => {
    try {
      const msal = await initializeMsal();
      const authResult = await msal.loginPopup(loginRequest);

      if (isAllowedDomain(authResult.account.username)) {
        msal.setActiveAccount(authResult.account);
        setIsAuthenticated(true);
        setUser(authResult.account);
        setAuthError(null);

        // Busca dados do back-end após login
        const userData = await fetchUserData();
        console.log("Dados pós-login:", userData);
      } else {
        await msal.logout();
        setAuthError('Apenas contas @fieb.org.br são permitidas');
        toast({
          variant: "destructive",
          title: "Domínio não permitido",
          description: "Por favor, use um email @fieb.org.br",
        });
      }
    } catch (error) {
      console.error('Erro no login:', error);
      setAuthError('Falha no login');
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    }
  };

  const logout = async () => {
    try {
      const msal = await initializeMsal();
      await msal.logoutRedirect({
        postLogoutRedirectUri: msalConfig.auth.redirectUri,
      });
      setIsAuthenticated(false);
      setUser(null);
      setAuthError(null);
    } catch (error) {
      console.error('Erro no logout:', error);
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
      fetchUserData, // Disponibiliza o método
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