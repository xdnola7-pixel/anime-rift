import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { FirebaseFirestore } from '@capacitor-firebase/firestore';

// The Android build uses the native Firebase session for both Google and
// username/password accounts. Passwords never enter our own database.
const firebase = FirebaseAuthentication;
const db = FirebaseFirestore;
const HANDLE = /^[a-z][a-z0-9_]{2,15}$/;
const INTERNAL_DOMAIN = 'accounts.animerift.invalid';

function validHandle(input) {
  const value = String(input || '').trim().toLowerCase();
  if (!HANDLE.test(value) || /^(admin|support|system|moderator|firebase|google|animerift)$/.test(value)) {
    throw new Error('Usuario inválido: usa de 3 a 16 letras, números o _.');
  }
  return value;
}

async function currentUser() {
  const { user } = await firebase.getCurrentUser();
  if (!user?.uid) throw new Error('Debes iniciar sesión para guardar en la nube.');
  return user;
}

function publicIdentity(user) {
  if (!user?.uid) return null;
  const passwordAccount = String(user.email || '').endsWith('@' + INTERNAL_DOMAIN);
  return {
    id: user.uid,
    name: user.displayName || (passwordAccount ? user.email.split('@')[0] : 'Jugador'),
    provider: passwordAccount ? 'password' : 'google',
  };
}

function internalEmail(handle) {
  return validHandle(handle) + '@' + INTERNAL_DOMAIN;
}

const api = {
  async signIn() {
    // Credential Manager caused failures on some test devices. Use the
    // Google Sign-In SDK with native Firebase Auth instead.
    const result = await firebase.signInWithGoogle({ useCredentialManager: false });
    const identity = publicIdentity(result?.user);
    if (!identity) throw new Error('Google no devolvió una cuenta autenticada.');
    return identity;
  },

  async getCurrentUser() {
    const { user } = await firebase.getCurrentUser();
    return publicIdentity(user);
  },

  async getMultiplayerToken() {
    await currentUser();
    const { token } = await firebase.getIdToken();
    if (!token) throw new Error('Firebase no pudo renovar la sesión multijugador.');
    return token;
  },

  async register(handle, password) {
    const name = validHandle(handle);
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      throw new Error('La contraseña debe tener entre 8 y 72 caracteres.');
    }
    const { user } = await firebase.createUserWithEmailAndPassword({
      email: internalEmail(name), password,
    });
    const identity = publicIdentity(user);
    if (!identity) throw new Error('Firebase no confirmó el registro.');
    await firebase.updateProfile({ displayName: name });
    // If the Firestore setup is incomplete, retain the Firebase account and
    // report the problem. Never silently delete a newly created account.
    await api.reserveHandle(name);
    await api.saveProfile({ handle: name, displayName: name, avatar: '' });
    return { ...identity, name };
  },

  async signInPassword(handle, password) {
    const { user } = await firebase.signInWithEmailAndPassword({
      email: internalEmail(handle), password,
    });
    const identity = publicIdentity(user);
    if (!identity) throw new Error('No se pudo iniciar sesión.');
    return identity;
  },

  async linkPassword(handle, password) {
    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      throw new Error('La contraseña debe tener entre 8 y 72 caracteres.');
    }
    await currentUser();
    await firebase.linkWithEmailAndPassword({ email: internalEmail(handle), password });
  },

  async reserveHandle(handle) {
    const uid = (await currentUser()).uid;
    const name = validHandle(handle);
    await db.setDocument({ reference: 'v69Handles/' + name,
      data: { uid }, merge: false });
    return name;
  },

  async getProfile() {
    const uid = (await currentUser()).uid;
    const { snapshot } = await db.getDocument({ reference: 'v69Profiles/' + uid });
    return snapshot?.data || null;
  },

  async saveProfile(data) {
    const user = await currentUser();
    const uid = user.uid;
    const clean = {
      handle: validHandle(data?.handle),
      displayName: String(data?.displayName || '').trim().slice(0, 20),
      avatar: String(data?.avatar || '').slice(0, 48000),
      updatedAt: Date.now(),
    };
    // A password account signs in via its username-derived email. Changing its
    // handle without changing credentials would make the account unreachable.
    const loginHandle = String(user.email || '').toLowerCase().endsWith('@' + INTERNAL_DOMAIN) ?
      user.email.split('@')[0].toLowerCase() : null;
    if (loginHandle && clean.handle !== loginHandle) {
      throw new Error('No puedes cambiar el usuario de acceso; cambia solo tu nombre visible.');
    }
    if (clean.displayName.length < 2) clean.displayName = 'Jugador';
    if (clean.avatar && !/^data:image\/jpeg;base64,[a-z\d+/=]+$/i.test(clean.avatar)) {
      throw new Error('El avatar debe ser una imagen JPEG comprimida.');
    }
    await db.setDocument({ reference: 'v69Profiles/' + uid, data: clean, merge: true });
    return clean;
  },

  async updateDisplayName(name) {
    await currentUser();
    await firebase.updateProfile({ displayName: String(name || '').trim().slice(0, 20) });
  },

  async getSave() {
    const uid = (await currentUser()).uid;
    const { snapshot } = await db.getDocument({ reference: 'v69Saves/' + uid });
    const data = snapshot?.data;
    if (!data?.blob) return null;
    return { payload: JSON.parse(data.blob), updatedAt: Number(data.updatedAt) || 0 };
  },

  async putSave(payload) {
    const uid = (await currentUser()).uid;
    const blob = JSON.stringify(payload);
    if (blob.length > 240000) throw new Error('El guardado supera el límite seguro de la nube.');
    await db.setDocument({ reference: 'v69Saves/' + uid,
      data: { schema: 1, blob, updatedAt: Date.now() }, merge: false });
  },

  async signOut() { await firebase.signOut(); },
};

window.AnimeRiftGoogleNative = Object.freeze(api);
