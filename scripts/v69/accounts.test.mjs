import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const base = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(base, '../..');
const nativeSource = readFileSync(path.join(root, 'android-app/auth/native-google.mjs'), 'utf8').replace(/^import .*$/gm, '');
const engineSource = readFileSync(path.join(base, 'assets/engine-sync.js'), 'utf8');

function createNativeBridge() {
  const documents = new Map();
  let user = null;
  const auth = {
    async signInWithGoogle(options) {
      assert.equal(options.useCredentialManager, false);
      user = { uid: 'uid_google', displayName: 'Daniel', email: 'daniel@example.com' };
      return { user };
    },
    async createUserWithEmailAndPassword({ email, password }) {
      assert.equal(password, 'Password123!');
      user = { uid: 'uid_password', email, displayName: null };
      return { user };
    },
    async signInWithEmailAndPassword({ email }) { user = { uid: 'uid_password', email }; return { user }; },
    async getCurrentUser() { return { user }; },
    async updateProfile({ displayName }) { user.displayName = displayName; },
    async linkWithEmailAndPassword() {},
    async signOut() { user = null; },
  };
  const firestore = {
    async setDocument({ reference, data, merge }) {
      if (!merge && documents.has(reference) && reference.startsWith('v69Handles/')) {
        throw new Error('PERMISSION_DENIED: handle already reserved');
      }
      documents.set(reference, merge ? { ...documents.get(reference), ...data } : data);
    },
    async getDocument({ reference }) { return { snapshot: { data: documents.get(reference) || null } }; },
  };
  const window = {};
  vm.runInNewContext(nativeSource, { window, FirebaseAuthentication: auth, FirebaseFirestore: firestore });
  return { bridge: window.AnimeRiftGoogleNative, documents };
}

test('Google access still uses native Firebase and returns a stable identity', async () => {
  const { bridge } = createNativeBridge();
  const user = await bridge.signIn();
  assert.equal(user.id, 'uid_google');
  assert.equal(user.provider, 'google');
  assert.equal((await bridge.getCurrentUser()).id, 'uid_google');
});

test('username/password is validated and stored only in Firebase Authentication', async () => {
  const { bridge, documents } = createNativeBridge();
  await assert.rejects(() => bridge.register('ab', 'Password123!'), /Usuario inválido/);
  await assert.rejects(() => bridge.register('jugador_1', '12345'), /contraseña/);
  const created = await bridge.register('jugador_1', 'Password123!');
  assert.equal(created.provider, 'password');
  assert.equal(created.name, 'jugador_1');
  assert.equal(documents.get('v69Handles/jugador_1').uid, 'uid_password');
  assert.equal(documents.get('v69Profiles/uid_password').displayName, 'jugador_1');
  assert.equal(JSON.stringify([...documents.values()]).includes('Password123!'), false);
});

test('cloud saves are scoped to the signed-in UID', async () => {
  const { bridge, documents } = createNativeBridge();
  await bridge.signIn();
  await bridge.putSave({ schema: 1, values: { animeRift_prof_v22: '{"xp":5}' } });
  assert.equal(JSON.parse(documents.get('v69Saves/uid_google').blob).values.animeRift_prof_v22, '{"xp":5}');
  const saved = await bridge.getSave();
  assert.equal(saved.payload.values.animeRift_prof_v22, '{"xp":5}');
  await bridge.signOut();
  await assert.rejects(() => bridge.getSave(), /Debes iniciar sesión/);
});

test('known game saves can be captured and restored without copying credentials', () => {
  class FakeStorage {
    #items = new Map();
    setItem(key, value) { this.#items.set(String(key), String(value)); }
    getItem(key) { return this.#items.get(String(key)) ?? null; }
    removeItem(key) { this.#items.delete(String(key)); }
  }
  const localStorage = new FakeStorage();
  const events = [];
  const window = { dispatchEvent: e => events.push(e.type), location: { reload() {} } };
  class CustomEvent { constructor(type) { this.type = type; } }
  vm.runInNewContext(engineSource, { window, Storage: FakeStorage, localStorage, CustomEvent, Date, Set });
  localStorage.setItem('animeRift_prof_v22', '{"xp":12,"matches":2}');
  localStorage.setItem('password-secret', 'never-copy-this');
  const snapshot = window.AnimeRiftSaveBridge.capture();
  assert.equal(snapshot.values.animeRift_prof_v22, '{"xp":12,"matches":2}');
  assert.equal(Object.hasOwn(snapshot.values, 'password-secret'), false);
  assert.equal(events.includes('animerift:savechanged'), true);
  localStorage.setItem('animeRift_prof_v22', '{"xp":1}');
  window.AnimeRiftSaveBridge.restore(snapshot);
  assert.equal(localStorage.getItem('animeRift_prof_v22'), '{"xp":12,"matches":2}');
});
