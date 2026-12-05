import pb from '@/lib/pocketbaseClient';

// Manual OAuth2 code flow (used because the FastAPI proxy does not forward the
// PocketBase realtime WebSocket that the all-in-one `authWithOAuth2` needs).
// Redirect URL registered in Google must be exactly: <origin>/oauth/callback
export async function beginGoogleLogin(returnTo = '/') {
  const methods = await pb.collection('users').listAuthMethods();
  // Support both old (authProviders) and new (oauth2.providers) response shapes.
  const providers = methods?.oauth2?.providers || methods?.authProviders || [];
  const provider = providers.find((p) => p.name === 'google');
  if (!provider) {
    throw new Error("Google OAuth2 no està activat a PocketBase.");
  }
  const redirectURL = `${window.location.origin}/oauth/callback`;
  // Persist across the external Google redirect and browser tab/context changes.
  localStorage.setItem('pb_oauth_provider', JSON.stringify(provider));
  localStorage.setItem('pb_oauth_returnTo', returnTo || '/');
  const authUrl = provider.authURL || provider.authUrl;
  // PocketBase's manual OAuth example appends the redirect URL directly to authURL.
  // authURL is already prepared with its redirect_uri parameter by PocketBase.
  window.location.assign(authUrl + redirectURL);
}
