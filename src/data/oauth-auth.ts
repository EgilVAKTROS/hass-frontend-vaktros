// OAuth authentication utilities for Stack integration

export interface OAuthUserData {
  provider: "github" | "google";
  id: string;
  email: string;
  name: string;
  picture?: string;
  accessToken?: string;
}

export interface OAuthLoginResponse {
  success: boolean;
  user_id?: string;
  auth_code?: string;
  error?: string;
}

/**
 * Create or login a user using OAuth data from Stack
 */
export const createOAuthUser = async (
  oauthData: OAuthUserData
): Promise<OAuthLoginResponse> => {
  const response = await fetch("/api/auth/oauth/create_user", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(oauthData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create OAuth user");
  }

  return response.json();
};

/**
 * Exchange OAuth authentication for Home Assistant authentication
 */
export const exchangeOAuthForHAAuth = async (
  oauthData: OAuthUserData,
  clientId: string,
  redirectUri: string
): Promise<{ auth_code: string; user_id: string }> => {
  const response = await fetch("/api/auth/oauth/exchange", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify({
      ...oauthData,
      client_id: clientId,
      redirect_uri: redirectUri,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to exchange OAuth authentication");
  }

  return response.json();
};
