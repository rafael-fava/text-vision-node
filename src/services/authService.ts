import { PublicClientApplication, AccountInfo } from "@azure/msal-browser";
import {
    protectedResources,
    loginRequest,
    msalConfig,
} from "../auth/authConfig";

let msalInstance: PublicClientApplication;

export const initializeMsal = async () => {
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

    // Obter token para o back-end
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
        token: tokenResponse.accessToken,
    };
};
