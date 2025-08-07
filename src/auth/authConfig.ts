export const msalConfig = {
    auth: {
        clientId: "51ea3bb4-2c6a-4b50-b390-c6ab992f8690",
        authority: "https://login.microsoftonline.com/organizations",
        redirectUri: "http://localhost:8080",
        knownAuthorities: [], // Permite tanto contas Microsoft pessoais quanto corporativas
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    },
};

// Escopos para login (acesso básico do usuário)
export const loginRequest = {
    scopes: ["openid", "profile", "User.Read"],
};

// Endpoint do Microsoft Graph (para acessar dados do usuário)
export const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
};
