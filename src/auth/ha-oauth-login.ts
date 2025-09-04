import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators";
import type { LocalizeFunc } from "../common/translations/localize";
import { stackClientApp } from "../data/stack";

declare global {
  interface HTMLElementTagNameMap {
    "ha-oauth-login": HaOauthLogin;
  }
  interface HASSDomEvents {
    "oauth-login": { provider: "github" | "google"; redirectUri: string };
    "oauth-error": { provider: "github" | "google"; error: any };
  }
}

@customElement("ha-oauth-login")
export class HaOauthLogin extends LitElement {
  @property({ attribute: false }) public localize!: LocalizeFunc;

  @property({ attribute: false }) public redirectUri?: string;

  protected render() {
    return html`
      <div class="oauth-buttons">
        <button class="oauth-button github" @click=${this._handleGitHubLogin}>
          <svg class="oauth-icon" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="currentColor"
              d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
            />
          </svg>
          ${this.localize("ui.panel.page-authorize.oauth.github")}
        </button>
        <button class="oauth-button google" @click=${this._handleGoogleLogin}>
          <svg class="oauth-icon" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          ${this.localize("ui.panel.page-authorize.oauth.google")}
        </button>
      </div>
    `;
  }

  private _handleGitHubLogin = async () => {
    await this._handleOAuthLogin("github");
  };

  private _handleGoogleLogin = async () => {
    await this._handleOAuthLogin("google");
  };

  private async _handleOAuthLogin(provider: "github" | "google") {
    try {
      // Start OAuth flow with Stack
      await stackClientApp.signInWithOAuth(provider);

      // Check if user is signed in after OAuth
      const user = await stackClientApp.getUser();
      if (user) {
        // User successfully authenticated with OAuth
        // The Stack client should handle the redirect automatically based on configuration
        // If redirectUri is provided, it will be used for the final redirect

        // If Stack doesn't handle the redirect automatically, we can do it here
        if (this.redirectUri) {
          // Add any necessary auth parameters to the redirect URI
          const url = new URL(this.redirectUri);
          // You might need to add auth tokens or codes here depending on your backend setup
          window.location.href = url.toString();
        }
      }
    } catch (error: any) {
      // Fire event to parent component to handle error
      this.dispatchEvent(
        new CustomEvent("oauth-error", {
          detail: { provider, error },
        })
      );
    }
  }

  static styles = css`
    .oauth-buttons {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin: 24px 0;
    }

    .oauth-button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 12px 24px;
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 8px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color, #212121);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
      width: 100%;
      box-sizing: border-box;
    }

    .oauth-button:hover {
      background: var(--secondary-background-color, #f5f5f5);
      border-color: var(--primary-color, #03a9f4);
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .oauth-button:active {
      transform: translateY(0);
    }

    .oauth-button.github:hover {
      border-color: #333;
      background: #f6f8fa;
    }

    .oauth-button.google:hover {
      border-color: #4285f4;
      background: #f8f9fa;
    }

    .oauth-icon {
      flex-shrink: 0;
    }

    .oauth-button.github .oauth-icon {
      color: #333;
    }

    .oauth-button.google .oauth-icon {
      color: #4285f4;
    }

    @media (prefers-color-scheme: dark) {
      .oauth-button {
        background: var(--card-background-color, #1e1e1e);
        border-color: var(--divider-color, #3e3e3e);
        color: var(--primary-text-color, #e1e1e1);
      }

      .oauth-button:hover {
        background: var(--secondary-background-color, #2a2a2a);
      }

      .oauth-button.github:hover {
        background: #0d1117;
        border-color: #8b949e;
      }

      .oauth-button.google:hover {
        background: #1a1a1a;
        border-color: #8ab4f8;
      }
    }
  `;
}
