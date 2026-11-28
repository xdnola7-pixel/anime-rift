import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

// Loaded exclusively inside the Capacitor Android app. This invokes Google's
// native account chooser; it does not send OAuth traffic through a WebView.
const firebase = FirebaseAuthentication;

window.AnimeRiftGoogleNative = Object.freeze({
  async signIn() {
    // Some Android devices reject the Credential Manager flow before Firebase is reached.
    // Use the supported Google Sign-In SDK path while preserving native Firebase auth.
    const result = await firebase.signInWithGoogle({ useCredentialManager: false });
    const user = result?.user;
    if (!user || typeof user.uid !== 'string' || !user.uid) {
      throw new Error('Google no devolvió una cuenta autenticada.');
    }
    return {
      id: user.uid,
      name: user.displayName || 'Jugador',
      provider: 'google',
    };
  },

  async signOut() {
    await firebase.signOut();
  },
});
