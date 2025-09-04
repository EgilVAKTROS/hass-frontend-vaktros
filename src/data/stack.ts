import { StackClientApp } from "@stackframe/js";

export const stackClientApp = new StackClientApp({
  // You should store these in environment variables based on your project setup
  projectId: "ccaf20ef-ba4a-4b0b-976e-9a260e7047a0",
  publishableClientKey: "pck_r01n6n0cpxege6zf2e86jepmk6x5qc2f8fsrgzpt0wxn0",
  tokenStore: "cookie",
  urls: {
    handler: `${window.location.origin}/handler`,
    signIn: `${window.location.origin}/#/authenticate`,
    signUp: `${window.location.origin}/#/authenticate`,
    afterSignIn: `${window.location.origin}/#/oauth-callback?provider=stack`,
    afterSignUp: `${window.location.origin}/#/oauth-callback?provider=stack`,
    signOut: `${window.location.origin}/#/authenticate`,
    afterSignOut: `${window.location.origin}/#/authenticate?signed_out=true`,
    emailVerification: `${window.location.origin}/handler/email-verification`,
    passwordReset: `${window.location.origin}/handler/password-reset`,
    forgotPassword: `${window.location.origin}/handler/forgot-password`,
    home: `${window.location.origin}/#/authenticate`,
    oauthCallback: `${window.location.origin}/#/oauth-callback`,
    magicLinkCallback: `${window.location.origin}/handler/magic-link-callback`,
    accountSettings: `${window.location.origin}/#/authenticate`,
    teamInvitation: `${window.location.origin}/handler/team-invitation`,
    mfa: `${window.location.origin}/handler/mfa`,
    error: `${window.location.origin}/#/authenticate?error=true`,
  },
});
