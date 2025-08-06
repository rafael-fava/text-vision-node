export const msalConfig = {
    auth: {
        clientId: "51ea3bb4-2c6a-4b50-b390-c6ab992f8690",
        authority:
            "https://login.microsoftonline.com/d7825ede-f604-456b-97d0-eb20fe9bfb6c",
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
