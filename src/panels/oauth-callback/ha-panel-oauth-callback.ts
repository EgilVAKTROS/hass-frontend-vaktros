import { css, html, LitElement } from "lit";
import { customElement, property, state } from "lit/decorators";
import type { HomeAssistant, Route } from "../../types";
import { stackClientApp } from "../../data/stack";
import {
  createOAuthUser,
  exchangeOAuthForHAAuth,
  type OAuthUserData,
} from "../../data/oauth-auth";
import { redirectWithAuthCode } from "../../data/auth";
import "../../components/ha-button";
import "../../components/ha-card";
import "../../components/ha-alert";

@customElement("ha-panel-oauth-callback")
class HaPanelOAuthCallback extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public route!: Route;

  @property({ type: Boolean }) public narrow = false;

  @state() private _loading = true;

  @state() private _error = "";

  @state() private _user: any = null;

  @state() private _callbackProcessed = false;

  protected async firstUpdated() {
    // Small delay to ensure URL parameters are properly set
    setTimeout(() => {
      this._handleOAuthCallback();
    }, 100);
  }

  private async _handleOAuthCallback() {
    this._loading = true;
    this._error = "";

    try {
      // Get URL parameters to check if this is a Stack OAuth callback
      const urlParams = new URLSearchParams(window.location.search);
      const provider = urlParams.get("provider");

      // Handle Stack OAuth callback
      if (provider === "stack") {
        await this._handleStackOAuthCallback();
        return;
      }

      // Handle traditional OAuth callback (existing logic)
      await this._handleTraditionalOAuthCallback(urlParams);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error("OAuth callback error:", error);
      this._error = error.message || "Failed to process OAuth callback";
    } finally {
      this._loading = false;
    }
  }

  private async _handleStackOAuthCallback() {
    try {
      // Process the Stack OAuth callback
      const success = await stackClientApp.callOAuthCallback();

      if (!success) {
        this._error =
          "Stack OAuth authentication failed. Please try signing in again.";
        return;
      }

      // Get the authenticated user from Stack
      const stackUser = await stackClientApp.getUser({ or: "return-null" });
      if (!stackUser) {
        this._error = "Failed to get user information from Stack.";
        return;
      }

      // Prepare OAuth user data for Home Assistant
      const oauthData: OAuthUserData = {
        provider: this._determineProvider(stackUser),
        id: stackUser.id,
        email: stackUser.primaryEmail || "",
        name: stackUser.displayName || stackUser.primaryEmail || "Unknown User",
        picture: stackUser.profileImageUrl || undefined,
      };

      // Get auth parameters from URL for Home Assistant integration
      const authParams = this._extractAuthParams();

      if (authParams.client_id && authParams.redirect_uri) {
        // Exchange Stack OAuth for Home Assistant authentication
        const haAuthResult = await exchangeOAuthForHAAuth(
          oauthData,
          authParams.client_id,
          authParams.redirect_uri
        );

        // Redirect with Home Assistant auth code
        redirectWithAuthCode(
          authParams.redirect_uri,
          haAuthResult.auth_code,
          authParams.state || undefined,
          false // store token
        );
      } else {
        // Create/login user in Home Assistant and redirect to main app
        const result = await createOAuthUser(oauthData);

        if (result.success) {
          this._user = stackUser;
          this._callbackProcessed = true;

          // Redirect to main Home Assistant interface
          setTimeout(() => {
            window.location.href = window.location.origin + "/";
          }, 1000);
        } else {
          this._error = result.error || "Failed to create user account";
        }
      }
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error("Stack OAuth callback error:", error);
      this._error = `Stack OAuth failed: ${error.message || error}`;
    }
  }

  private async _handleTraditionalOAuthCallback(urlParams: URLSearchParams) {
    const code = urlParams.get("code");

    if (!code) {
      this._error =
        "This page handles OAuth authentication callbacks. Please start the sign-in process from the authentication page.";
      return;
    }

    // Process the OAuth callback (existing logic)
    const success = await stackClientApp.callOAuthCallback();

    if (success) {
      const user = await stackClientApp.getUser({ or: "return-null" });
      this._user = user;
      this._callbackProcessed = true;

      setTimeout(() => {
        window.location.href = window.location.origin + "/#/authenticate";
      }, 2000);
    } else {
      this._error = "OAuth authentication failed. Please try signing in again.";
    }
  }

  private _determineProvider(stackUser: any): "github" | "google" {
    // Try to determine the OAuth provider from Stack user data
    // This might need adjustment based on Stack's actual user object structure
    if (stackUser.oauthProviders) {
      if (stackUser.oauthProviders.some((p: any) => p.id === "github")) {
        return "github";
      }
      if (stackUser.oauthProviders.some((p: any) => p.id === "google")) {
        return "google";
      }
    }

    // Fallback: try to guess from email domain or other hints
    if (stackUser.primaryEmail?.includes("gmail.com")) {
      return "google";
    }

    // Default to google if uncertain
    return "google";
  }

  private _extractAuthParams() {
    // Extract Home Assistant auth parameters from URL or localStorage
    // These might be stored when the OAuth flow started
    const urlParams = new URLSearchParams(window.location.search);

    // Check if auth params are in URL
    let client_id = urlParams.get("client_id");
    let redirect_uri = urlParams.get("redirect_uri");
    let stateParam = urlParams.get("state");

    // If not in URL, check localStorage (they might have been stored when OAuth started)
    if (!client_id) {
      const stored = localStorage.getItem("ha_oauth_params");
      if (stored) {
        try {
          const params = JSON.parse(stored);
          client_id = params.client_id;
          redirect_uri = params.redirect_uri;
          stateParam = params.state;
          // Clean up stored params
          localStorage.removeItem("ha_oauth_params");
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error("Failed to parse stored auth params:", e);
        }
      }
    }

    return { client_id, redirect_uri, state: stateParam };
  }

  private _redirectToAuth() {
    window.location.href = window.location.origin + "/#/authenticate";
  }

  protected render() {
    return html`
      <div class="container">
        <ha-card>
          <div class="card-content">
            ${this._loading
              ? this._renderLoading()
              : this._callbackProcessed
                ? this._renderSuccess()
                : this._renderError()}
          </div>
        </ha-card>
      </div>
    `;
  }

  private _renderLoading() {
    return html`
      <div class="loading-content">
        <div class="spinner"></div>
        <h2>Processing Authentication...</h2>
        <p>Please wait while we complete your sign-in.</p>
      </div>
    `;
  }

  private _renderSuccess() {
    return html`
      <div class="success-content">
        <div class="success-icon">✅</div>
        <h2>Authentication Successful!</h2>
        <p>Welcome back, ${this._user?.displayName || `User`}!</p>

        ${this._user
          ? html`
              <div class="user-preview">
                <div class="user-avatar">
                  ${this._user?.profileImageUrl
                    ? html`
                        <img src=${this._user.profileImageUrl} alt="Profile" />
                      `
                    : html`
                        <div class="avatar-placeholder">
                          ${this._user?.displayName?.charAt(0) || `U`}
                        </div>
                      `}
                </div>
                <div class="user-details">
                  <h3>${this._user?.displayName || `User`}</h3>
                  <p>${this._user?.primaryEmail || ``}</p>
                </div>
              </div>
            `
          : ""}

        <div class="redirect-info">
          <p>Redirecting you to the main authentication page...</p>
          <ha-button @click=${this._redirectToAuth}>
            Continue Manually
          </ha-button>
        </div>
      </div>
    `;
  }

  private _renderError() {
    return html`
      <div class="error-content">
        <div class="error-icon">❌</div>
        <h2>Authentication Failed</h2>

        ${this._error
          ? html` <ha-alert alert-type="error"> ${this._error} </ha-alert> `
          : ""}

        <p>
          There was an issue completing your authentication. Please try again.
        </p>

        <div class="actions">
          <ha-button @click=${this._redirectToAuth}>
            Back to Sign In
          </ha-button>
        </div>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      padding: 20px;
      min-height: 100vh;
      background: var(--primary-background-color);
    }

    .container {
      max-width: 500px;
      margin: 0 auto;
      padding-top: 60px;
    }

    ha-card {
      padding: 0;
    }

    .card-content {
      padding: 40px;
      text-align: center;
    }

    .loading-content,
    .success-content,
    .error-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--divider-color);
      border-top: 4px solid var(--primary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }

    .success-icon,
    .error-icon {
      font-size: 48px;
      margin-bottom: 8px;
    }

    h2 {
      margin: 0 0 8px 0;
      color: var(--primary-text-color);
      font-size: 24px;
      font-weight: 400;
    }

    p {
      margin: 0;
      color: var(--secondary-text-color);
      font-size: 16px;
      line-height: 1.5;
    }

    .user-preview {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: var(--secondary-background-color);
      border-radius: 12px;
      margin: 20px 0;
    }

    .user-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .user-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-placeholder {
      color: white;
      font-size: 24px;
      font-weight: 500;
    }

    .user-details {
      text-align: left;
      flex: 1;
    }

    .user-details h3 {
      margin: 0 0 4px 0;
      color: var(--primary-text-color);
      font-size: 18px;
      font-weight: 500;
    }

    .user-details p {
      margin: 0;
      color: var(--secondary-text-color);
      font-size: 14px;
    }

    .redirect-info {
      margin-top: 20px;
    }

    .redirect-info p {
      margin-bottom: 16px;
      font-size: 14px;
    }

    .actions {
      margin-top: 20px;
    }

    ha-alert {
      margin: 16px 0;
      text-align: left;
      width: 100%;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-panel-oauth-callback": HaPanelOAuthCallback;
  }
}
