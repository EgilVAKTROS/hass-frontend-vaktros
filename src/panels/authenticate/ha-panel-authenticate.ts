import { css, html, LitElement } from "lit";
import { customElement, property, state } from "lit/decorators";
import type { HomeAssistant, Route } from "../../types";
import { stackClientApp } from "../../data/stack";
import "../../components/ha-button";
import "../../components/ha-card";
import "../../components/ha-alert";

@customElement("ha-panel-authenticate")
class HaPanelAuthenticate extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public route!: Route;

  @property({ type: Boolean }) public narrow = false;

  @state() private _loading = false;

  @state() private _error = "";

  @state() private _user: any = null;

  protected firstUpdated() {
    this._checkAuthStatus();
    this._checkUrlParams();
  }

  private _checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("signed_in") === "true") {
      // Clear the URL parameter
      window.history.replaceState(
        {},
        "",
        window.location.pathname + window.location.hash
      );
    }
  }

  private async _checkAuthStatus() {
    try {
      const user = await stackClientApp.getUser({ or: "return-null" });
      this._user = user;
    } catch (error) {
      console.error("Error checking auth status:", error);
    }
  }

  private async _signInWithGoogle() {
    this._loading = true;
    this._error = "";

    try {
      await stackClientApp.signInWithOAuth("google");
      this._user = await stackClientApp.getUser({ or: "return-null" });
    } catch (error: any) {
      this._error = error.message || "Failed to sign in with Google";
      console.error("Google sign-in error:", error);
    } finally {
      this._loading = false;
    }
  }

  private async _signInWithGitHub() {
    this._loading = true;
    this._error = "";

    try {
      await stackClientApp.signInWithOAuth("github");
      this._user = await stackClientApp.getUser({ or: "return-null" });
    } catch (error: any) {
      this._error = error.message || "Failed to sign in with GitHub";
      console.error("GitHub sign-in error:", error);
    } finally {
      this._loading = false;
    }
  }

  private async _signOut() {
    try {
      await stackClientApp.redirectToSignOut();
      this._user = null;
    } catch (error: any) {
      this._error = error.message || "Failed to sign out";
      console.error("Sign out error:", error);
    }
  }

  protected render() {
    if (this._user) {
      return this._renderAuthenticatedView();
    }

    return this._renderSignInView();
  }

  private _renderSignInView() {
    return html`
      <div class="container">
        <ha-card>
          <div class="card-content">
            <div class="header">
              <h1>Welcome to Home Assistant</h1>
              <p>Sign in with your preferred provider to continue</p>
            </div>

            ${this._error
              ? html` <ha-alert alert-type="error"> ${this._error} </ha-alert> `
              : ""}

            <div class="auth-buttons">
              <ha-button
                class="google-btn"
                @click=${this._signInWithGoogle}
                .disabled=${this._loading}
              >
                <div class="btn-content">
                  <svg class="provider-icon" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </div>
              </ha-button>

              <ha-button
                class="github-btn"
                @click=${this._signInWithGitHub}
                .disabled=${this._loading}
              >
                <div class="btn-content">
                  <svg class="provider-icon" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12 0C5.374 0 0 5.373 0 12 0 17.302 3.438 21.8 8.207 23.387c.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"
                    />
                  </svg>
                  Continue with GitHub
                </div>
              </ha-button>
            </div>

            ${this._loading
              ? html`
                  <div class="loading">
                    <ha-alert alert-type="info"> Signing you in... </ha-alert>
                  </div>
                `
              : ""}
          </div>
        </ha-card>
      </div>
    `;
  }

  private _renderAuthenticatedView() {
    return html`
      <div class="container">
        <ha-card>
          <div class="card-content">
            <div class="header">
              <h1>Welcome back!</h1>
              <p>You are successfully authenticated</p>
            </div>

            <div class="user-info">
              <div class="avatar">
                ${this._user?.profileImageUrl
                  ? html`
                      <img src="${this._user.profileImageUrl}" alt="Profile" />
                    `
                  : html`
                      <div class="avatar-placeholder">
                        ${this._user?.displayName?.charAt(0) || "U"}
                      </div>
                    `}
              </div>
              <div class="user-details">
                <h3>${this._user?.displayName || "User"}</h3>
                <p>${this._user?.primaryEmail || ""}</p>
              </div>
            </div>

            <div class="actions">
              <ha-button @click=${this._signOut}> Sign Out </ha-button>
            </div>
          </div>
        </ha-card>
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
      max-width: 400px;
      margin: 0 auto;
      padding-top: 60px;
    }

    ha-card {
      padding: 0;
    }

    .card-content {
      padding: 32px;
      text-align: center;
    }

    .header h1 {
      margin: 0 0 8px 0;
      color: var(--primary-text-color);
      font-size: 24px;
      font-weight: 400;
    }

    .header p {
      margin: 0 0 32px 0;
      color: var(--secondary-text-color);
      font-size: 14px;
    }

    .auth-buttons {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 24px;
    }

    .google-btn,
    .github-btn {
      --mdc-theme-primary: transparent;
      --mdc-theme-on-primary: var(--primary-text-color);
      width: 100%;
      height: 48px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      background: var(--card-background-color);
    }

    .google-btn:hover,
    .github-btn:hover {
      background: var(--secondary-background-color);
    }

    .btn-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      font-weight: 500;
    }

    .provider-icon {
      width: 20px;
      height: 20px;
    }

    .loading {
      margin-top: 16px;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      margin-bottom: 32px;
    }

    .avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-placeholder {
      color: white;
      font-size: 32px;
      font-weight: 500;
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

    .actions {
      display: flex;
      justify-content: center;
    }

    ha-alert {
      margin-bottom: 16px;
      text-align: left;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-panel-authenticate": HaPanelAuthenticate;
  }
}
