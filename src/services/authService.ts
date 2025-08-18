import { PublicClientApplication, AccountInfo } from "@azure/msal-browser";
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
    }
    return msalInstance;
};

export const getAuthToken = async (): Promise<{
    account: AccountInfo;
    token: string;
}> => {
    const msal = await initializeMsal();
    let account = msal.getActiveAccount() ?? msal.getAllAccounts()[0];

    if (!account) {
        const loginResponse = await msal.loginPopup(loginRequest);
        account = loginResponse.account;
        msal.setActiveAccount(account);
    }

    const tokenResponse = await msal
        .acquireTokenSilent({
            account,
            scopes: protectedResources.api.scopes,
        })
        .catch(async (e) => {
            return await msal.acquireTokenPopup({
                scopes: protectedResources.api.scopes,
            });
        });

    return {
        account,
        token: tokenResponse.accessToken, // Este é o token JWT do Azure AD
    };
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
