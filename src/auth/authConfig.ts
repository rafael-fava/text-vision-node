export const msalConfig = {
    auth: {
        clientId: "51ea3bb4-2c6a-4b50-b390-c6ab992f8690",
        authority: "https://login.microsoftonline.com/organizations",
        redirectUri: "http://localhost:8080",
        knownAuthorities: [],
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    },
};

export const loginRequest = {
    scopes: ["openid", "profile", "User.Read"],
};

export const protectedResources = {
    api: {
        endpoint: "http://localhost:8000", // Seu back-end
        scopes: ["api://ef23cdfa-58e4-49f9-a013-9169342ae313/access_as_user"],
    },
};
