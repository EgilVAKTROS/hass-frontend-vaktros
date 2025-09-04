import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators";
import { fireEvent } from "../common/dom/fire_event";
import type { LocalizeFunc } from "../common/translations/localize";
import "../components/ha-icon-next";
import "../components/ha-list";
import "../components/ha-list-item";
import type { AuthProvider } from "../data/auth";
import "./ha-oauth-login";

declare global {
  interface HTMLElementTagNameMap {
    "ha-pick-auth-provider": HaPickAuthProvider;
  }
  interface HASSDomEvents {
    "pick-auth-provider": AuthProvider;
  }
}

@customElement("ha-pick-auth-provider")
export class HaPickAuthProvider extends LitElement {
  @property({ attribute: false }) public authProviders: AuthProvider[] = [];

  @property({ attribute: false }) public localize!: LocalizeFunc;

  @property({ attribute: false }) public redirectUri?: string;

  protected render() {
    const oauthProviders = this.authProviders.filter(
      (provider) =>
        provider.type === "oauth" ||
        provider.id.includes("github") ||
        provider.id.includes("google")
    );
    const regularProviders = this.authProviders.filter(
      (provider) => !oauthProviders.includes(provider)
    );

    return html`
      ${oauthProviders.length > 0
        ? html`
            <div class="oauth-section">
              <ha-oauth-login
                .localize=${this.localize}
                .redirectUri=${this.redirectUri}
                @oauth-error=${this._handleOAuthError}
              ></ha-oauth-login>
              ${regularProviders.length > 0
                ? html`
                    <div class="divider">
                      <span
                        >${this.localize("ui.panel.page-authorize.or")}</span
                      >
                    </div>
                  `
                : ""}
            </div>
          `
        : ""}
      ${regularProviders.length > 0
        ? html`
            <h3>
              <span
                >${this.localize(
                  "ui.panel.page-authorize.pick_auth_provider"
                )}</span
              >
            </h3>
            <ha-list>
              ${regularProviders.map(
                (provider) => html`
                  <ha-list-item
                    hasMeta
                    role="button"
                    .auth_provider=${provider}
                    @click=${this._handlePick}
                  >
                    ${provider.name}
                    <ha-icon-next slot="meta"></ha-icon-next>
                  </ha-list-item>
                `
              )}
            </ha-list>
          `
        : ""}
    `;
  }

  private _handlePick(ev) {
    fireEvent(this, "pick-auth-provider", ev.currentTarget.auth_provider);
  }

  private _handleOAuthError(ev) {
    const { provider, error } = ev.detail;
    // Could fire an event to show error message to user
    // For now, we handle the error silently or could add error display
  }

  static styles = css`
    .oauth-section {
      margin-bottom: 24px;
    }

    .divider {
      display: flex;
      align-items: center;
      margin: 24px 0;
      text-align: center;
    }

    .divider:before,
    .divider:after {
      content: "";
      flex: 1;
      height: 1px;
      background: var(--divider-color, #e0e0e0);
    }

    .divider:before {
      margin-right: 16px;
    }

    .divider:after {
      margin-left: 16px;
    }

    .divider span {
      background: var(--card-background-color, white);
      padding: 0 12px;
      color: var(--secondary-text-color, #727272);
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h3 {
      margin: 0 -16px;
      position: relative;
      z-index: 1;
      text-align: center;
      font-size: var(--ha-font-size-m);
      font-weight: var(--ha-font-weight-normal);
      line-height: var(--ha-line-height-normal);
    }
    h3:before {
      border-top: 1px solid var(--divider-color);
      content: "";
      margin: 0 auto;
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      z-index: -1;
    }
    h3 span {
      background: var(--card-background-color);
      padding: 0 15px;
    }
    ha-list {
      margin: 16px -16px 0;
      --mdc-list-side-padding: 24px;
    }

    @media (prefers-color-scheme: dark) {
      .divider span {
        background: var(--card-background-color, #1e1e1e);
        color: var(--secondary-text-color, #9e9e9e);
      }
    }
  `;
}
