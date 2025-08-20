import {
    PublicClientApplication,
    AccountInfo,
    RedirectRequest,
    AuthenticationResult,
} from "@azure/msal-browser";
import {
    protectedResources,
    loginRequest,
    msalConfig,
} from "../auth/authConfig";

let msalInstance: PublicClientApplication;

export const initializeMsal = async (): Promise<PublicClientApplication> => {
    if (!msalInstance) {
        msalInstance = new PublicClientApplication(msalConfig);
        await msalInstance.initialize();

        // Adicionar handler para redirect
        await msalInstance.handleRedirectPromise();
    }
    return msalInstance;
};

// services/authService.ts
export const getAuthToken = async (): Promise<{
    account: AccountInfo;
    token: string;
}> => {
    const msal = await initializeMsal();
    let account = msal.getActiveAccount() ?? msal.getAllAccounts()[0];

    if (!account) {
        // Mudar para redirect em vez de popup
        await msal.loginRedirect(loginRequest);
        throw new Error("Redirecting to login");
    }

    try {
        const tokenResponse = await msal.acquireTokenSilent({
            account,
            scopes: protectedResources.api.scopes,
        });

        return {
            account,
            token: tokenResponse.accessToken,
        };
    } catch (error) {
        // Em caso de erro, usar redirect para adquirir token
        await msal.acquireTokenRedirect({
            scopes: protectedResources.api.scopes,
            account,
        });
        throw new Error("Redirecting for token acquisition");
    }
};

// Nova função para lidar com redirect após login
export const handleLoginRedirect = async (): Promise<{
    account: AccountInfo;
    token: string;
} | null> => {
    const msal = await initializeMsal();

    // Verificar se estamos retornando de um redirect
    const response = await msal.handleRedirectPromise();

    if (response) {
        const account = response.account;
        msal.setActiveAccount(account);

        try {
            const tokenResponse = await msal.acquireTokenSilent({
                account,
                scopes: protectedResources.api.scopes,
            });

            return {
                account,
                token: tokenResponse.accessToken,
            };
        } catch (error) {
            console.error("Error acquiring token after redirect:", error);
            return null;
        }
    }

    return null;
};

// Função simplificada apenas para login redirect
export const loginWithRedirect = async (): Promise<void> => {
    const msal = await initializeMsal();
    await msal.loginRedirect(loginRequest);
};

// Função para logout com redirect
export const logoutRedirect = async (): Promise<void> => {
    const msal = await initializeMsal();
    await msal.logoutRedirect();
};

// Função para logout local (apenas limpa sessão)
export const logoutLocal = (): void => {
    localStorage.removeItem("authToken");
    // Não faz logout da Microsoft, apenas limpa local
};

export const loginToBackend = async (email: string): Promise<string> => {
    const response = await fetch("http://localhost:8000/auth/whoami", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.toLowerCase() }),
    });

    if (!response.ok) {
        throw new Error("Failed to login to backend");
    }

    const data = await response.json();
    return data.token;
};
