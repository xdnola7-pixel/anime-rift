import { initializeApp } from 'firebase/app';
import {
  initializeAuth, browserLocalPersistence, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, updateProfile, signOut, EmailAuthProvider,
  linkWithCredential, signInWithCredential, GoogleAuthProvider,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore/lite';
import { firebasePublicConfig } from './firebase-public-config.mjs';

// Runs in Electron's sandboxed renderer, without Node integration or secrets.
// Firebase Auth owns passwords. Firestore rules bind every save to its owner UID.
const app = initializeApp(firebasePublicConfig);
const auth = initializeAuth(app, { persistence: browserLocalPersistence });
const db = getFirestore(app);
const HANDLE = /^[a-z][a-z0-9_]{2,15}$/;
const DOMAIN = 'accounts.animerift.invalid';

function validHandle(input) {
  const value = String(input || '').trim().toLowerCase();
  if (!HANDLE.test(value) || /^(admin|support|system|moderator|firebase|google|animerift)$/.test(value)) {
    throw new Error('Usuario inválido: usa de 3 a 16 letras, números o _.');
  }
  return value;
}

function internalEmail(handle) { return validHandle(handle) + '@' + DOMAIN; }

async function currentUser() {
  await auth.authStateReady();
  if (!auth.currentUser?.uid) throw new Error('Debes iniciar sesión para guardar en la nube.');
  return auth.currentUser;
}

function identity(user) {
  if (!user?.uid) return null;
  const passwordAccount = String(user.email || '').endsWith('@' + DOMAIN);
  return { id: user.uid, name: user.displayName || (passwordAccount ? user.email.split('@')[0] : 'Jugador'),
    provider: passwordAccount ? 'password' : 'google' };
}

const api = {
  platform: 'windows',

  async signIn() {
    if (typeof window.AnimeRiftDesktopOAuth?.google !== 'function') {
      throw new Error('El puente de Google para Windows no está disponible.');
    }
    const result = await window.AnimeRiftDesktopOAuth.google();
    if (!result || typeof result.idToken !== 'string') throw new Error('Google no devolvió una sesión válida.');
    const credential = GoogleAuthProvider.credential(result.idToken);
    const { user } = await signInWithCredential(auth, credential);
    if (!user?.uid) throw new Error('Firebase no confirmó el inicio con Google.');
    return { ...identity(user), provider: 'google' };
  },

  async getCurrentUser() {
    await auth.authStateReady();
    return identity(auth.currentUser);
  },

  async getMultiplayerToken() {
    // Short-lived Firebase ID token. Never persist it or put it in the WebSocket URL.
    return (await currentUser()).getIdToken();
  },

  async register(handle, password) {
    const name = validHandle(handle);
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      throw new Error('La contraseña debe tener entre 8 y 72 caracteres.');
    }
    const { user } = await createUserWithEmailAndPassword(auth, internalEmail(name), password);
    if (!user?.uid) throw new Error('Firebase no confirmó el registro.');
    await updateProfile(user, { displayName: name });
    await api.reserveHandle(name);
    await api.saveProfile({ handle: name, displayName: name, avatar: '' });
    return { ...identity(user), name, provider: 'password' };
  },

  async signInPassword(handle, password) {
    const { user } = await signInWithEmailAndPassword(auth, internalEmail(handle), password);
    if (!user?.uid) throw new Error('No se pudo iniciar sesión.');
    return { ...identity(user), provider: 'password' };
  },

  async linkPassword(handle, password) {
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      throw new Error('La contraseña debe tener entre 8 y 72 caracteres.');
    }
    const user = await currentUser();
    await linkWithCredential(user, EmailAuthProvider.credential(internalEmail(handle), password));
  },

  async reserveHandle(handle) {
    const uid = (await currentUser()).uid;
    const name = validHandle(handle);
    await setDoc(doc(db, 'v69Handles', name), { uid }, { merge: false });
    return name;
  },

  async getProfile() {
    const uid = (await currentUser()).uid;
    const snap = await getDoc(doc(db, 'v69Profiles', uid));
    return snap.exists() ? snap.data() : null;
  },

  async saveProfile(data) {
    const user = await currentUser();
    const clean = {
      handle: validHandle(data?.handle),
      displayName: String(data?.displayName || '').trim().slice(0, 20),
      avatar: String(data?.avatar || '').slice(0, 48000),
      updatedAt: Date.now(),
    };
    const loginHandle = String(user.email || '').toLowerCase().endsWith('@' + DOMAIN) ?
      user.email.split('@')[0].toLowerCase() : null;
    if (loginHandle && clean.handle !== loginHandle) {
      throw new Error('El usuario de acceso es permanente; cambia tu apodo.');
    }
    if (clean.displayName.length < 2) clean.displayName = 'Jugador';
    if (clean.avatar && !/^data:image\/jpeg;base64,[a-z\d+/=]+$/i.test(clean.avatar)) {
      throw new Error('El avatar debe ser una imagen JPEG comprimida.');
    }
    await setDoc(doc(db, 'v69Profiles', user.uid), clean, { merge: true });
    return clean;
  },

  async updateDisplayName(name) {
    const user = await currentUser();
    await updateProfile(user, { displayName: String(name || '').trim().slice(0, 20) });
  },

  async getSave() {
    const uid = (await currentUser()).uid;
    const snap = await getDoc(doc(db, 'v69Saves', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data?.blob) return null;
    return { payload: JSON.parse(data.blob), updatedAt: Number(data.updatedAt) || 0 };
  },

  async putSave(payload) {
    const uid = (await currentUser()).uid;
    const blob = JSON.stringify(payload);
    if (blob.length > 240000) throw new Error('El guardado supera el límite seguro de la nube.');
    await setDoc(doc(db, 'v69Saves', uid), { schema: 1, blob, updatedAt: Date.now() }, { merge: false });
  },

  async signOut() { await signOut(auth); },
};

window.AnimeRiftGoogleNative = Object.freeze(api);
