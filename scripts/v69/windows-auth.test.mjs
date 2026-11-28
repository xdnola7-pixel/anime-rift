import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { publicFirebaseConfig } from './build-windows-auth.mjs';

const folder = path.dirname(fileURLToPath(import.meta.url));
const desktopModule = path.join(folder, 'firebase-pc.mjs');
const source = readFileSync(existsSync(desktopModule) ? desktopModule :
  path.resolve(folder, '../../windows/auth/firebase-pc.mjs'), 'utf8')
  .replace(/^import[\s\S]*?;\n/gm, '');

function desktop() {
  const docs = new Map();
  const users = new Map();
  const auth = { currentUser: null, authStateReady: async () => {} };
  let nextUid = 0;
  const context = {
    window: { AnimeRiftDesktopOAuth: { google: async () => ({ idToken: 'google-id-token' }) } }, firebasePublicConfig: { apiKey: 'public-test', projectId: 'test' },
    initializeApp: () => ({}), initializeAuth: () => auth, browserLocalPersistence: {},
    getFirestore: () => ({}),
    createUserWithEmailAndPassword: async (_, email, password) => {
      if (users.has(email)) throw new Error('email-already-in-use');
      const user = { uid: 'testuid-' + ++nextUid, email, displayName: '' };
      users.set(email, { user, password }); auth.currentUser = user; return { user };
    },
    signInWithEmailAndPassword: async (_, email, password) => {
      const item = users.get(email);
      if (!item || item.password !== password) throw new Error('invalid-credential');
      auth.currentUser = item.user; return { user: item.user };
    },
    updateProfile: async (user, data) => Object.assign(user, data),
    signOut: async () => { auth.currentUser = null; },
    EmailAuthProvider: { credential: () => ({}) }, linkWithCredential: async () => {},
    GoogleAuthProvider: { credential: idToken => ({ idToken }) },
    signInWithCredential: async (_, credential) => {
      if (credential.idToken !== 'google-id-token') throw new Error('bad google token');
      const user = { uid: 'same-google-uid-as-android', email: 'player@gmail.com', displayName: 'Daniel' };
      auth.currentUser = user;
      return { user };
    },
    doc: (_, collection, id) => collection + '/' + id,
    setDoc: async (ref, data, opts) => {
      const old = docs.get(ref);
      if (ref.startsWith('v69Handles/') && old && old.uid !== auth.currentUser.uid) {
        throw new Error('permission-denied');
      }
      docs.set(ref, opts?.merge ? { ...old, ...data } : structuredClone(data));
    },
    getDoc: async ref => ({ exists: () => docs.has(ref), data: () => docs.get(ref) }),
    Date, JSON, String, Number, Object,
  };
  vm.runInNewContext(source, context);
  return { api: context.window.AnimeRiftGoogleNative, auth, docs, users };
}

test('Windows config uses only public Android Firebase project identifiers', () => {
  const config = publicFirebaseConfig({
    project_info: { project_id: 'anime-rift-c8684', private_key: 'never-export-this' },
    client: [{ client_info: { android_client_info: { package_name: 'com.animerift.v69' } },
      api_key: [{ current_key: 'public-test-key' }], oauth_client: [{ client_secret: 'never-export' }] }],
  });
  assert.equal(config.apiKey, 'public-test-key');
  assert.equal(config.authDomain, 'anime-rift-c8684.firebaseapp.com');
  assert.equal(JSON.stringify(config).includes('never-export'), false);
});

test('Windows registration and sign-in use Firebase, not local passwords', async () => {
  const { api, users, docs } = desktop();
  const registered = await api.register('dani_69', 'super-secure-123');
  assert.equal(registered.provider, 'password');
  assert.equal(registered.name, 'dani_69');
  assert.equal(docs.get('v69Profiles/' + registered.id).handle, 'dani_69');
  assert.equal(docs.get('v69Handles/dani_69').uid, registered.id);
  assert.equal(JSON.stringify([...docs]).includes('super-secure-123'), false);
  await api.signOut();
  const signedIn = await api.signInPassword('dani_69', 'super-secure-123');
  assert.equal(signedIn.id, registered.id);
  assert.equal(users.size, 1);
  await assert.rejects(() => api.signInPassword('dani_69', 'wrongpassword'), /invalid-credential/);
});

test('Windows cloud saves use the same UID and document schema as Android', async () => {
  const { api, docs } = desktop();
  const first = await api.register('dani_69', 'password-123');
  const payload = { schema: 1, values: { animeRift_prof_v22: '{"xp":50}' } };
  await api.putSave(payload);
  assert.deepEqual(JSON.parse(docs.get('v69Saves/' + first.id).blob), payload);
  assert.deepEqual((await api.getSave()).payload, payload);
  await api.saveProfile({ handle: 'dani_69', displayName: 'Daniel', avatar: '' });
  assert.equal((await api.getProfile()).displayName, 'Daniel');
  await api.signOut();
  const second = await api.register('miku_69', 'another-password');
  assert.equal(await api.getSave(), null);
  assert.notEqual(second.id, first.id);
  assert.equal(docs.get('v69Saves/' + second.id), undefined);
});

test('Windows Google sign-in exchanges the external browser ID token for the Firebase UID', async () => {
  const { api } = desktop();
  assert.equal(api.platform, 'windows');
  const signedIn = await api.signIn();
  assert.equal(signedIn.id, 'same-google-uid-as-android');
  assert.equal(signedIn.provider, 'google');
});
