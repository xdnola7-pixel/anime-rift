import { initializeApp } from 'firebase/app';
import {
  initializeAuth, inMemoryPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithPopup,
} from 'firebase/auth';
import { firebasePublicConfig } from './firebase-public-config.mjs';

// Loaded only in the player's real browser on a temporary localhost page.
// Neither an OAuth desktop secret nor any account tokens are stored on disk.
const app = initializeApp(firebasePublicConfig, 'anime-rift-browser-login');
const auth = initializeAuth(app, {
  persistence: inMemoryPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});
const button = document.getElementById('googleButton');
const status = document.getElementById('status');
const state = new URLSearchParams(location.search).get('state');

const messages = {
  'auth/popup-blocked': 'Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes para localhost e inténtalo otra vez.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google. Puedes volver a intentarlo.',
  'auth/unauthorized-domain': 'Firebase no reconoce localhost. Debemos revisar los dominios autorizados del proyecto.',
  'auth/cancelled-popup-request': 'La ventana de acceso fue interrumpida. Vuelve a intentarlo.',
  'auth/internal-error': 'Google no pudo completar el acceso (auth/internal-error). Comprueba que tu navegador permita abrir Google e inténtalo otra vez.',
};

button.addEventListener('click', async () => {
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = 'Abriendo tu cuenta de Google…';
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    // Must be called directly from the click handler so browsers allow popup.
    const signIn = signInWithPopup(auth, provider);
    const result = await signIn;
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.idToken) throw new Error('Google no devolvió un token válido.');
    const response = await fetch('/complete', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({state, idToken: credential.idToken}),
    });
    if (!response.ok) throw new Error('El juego no pudo recibir la confirmación de Google.');
    status.textContent = '✓ Cuenta conectada. Puedes volver a Anime Rift y cerrar esta pestaña.';
    document.body.classList.add('finished');
  } catch (error) {
    status.textContent = messages[error?.code] ||
      'No se completó el acceso. ' + (typeof error?.code === 'string' && /^auth\/[a-z-]{1,48}$/.test(error.code) ? error.code : 'Puedes intentarlo otra vez.');
    button.disabled = false;
  }
});
