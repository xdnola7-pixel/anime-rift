import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleSource = readFileSync(path.join(root, 'android-app/auth/native-google.mjs'), 'utf8')
  .replace(/^import .* from '@capacitor-firebase\\/authentication';\\s*/m, '');

function startBridge(firebase) {
  const window = {};
  vm.runInNewContext(moduleSource, { window, FirebaseAuthentication: firebase });
  return window.AnimeRiftGoogleNative;
}

test('Google Android uses compatible native sign-in SDK and yields identity', async () => {
  let credentialManagerOption = null;
  const bridge = startBridge({
    async signInWithGoogle(options) {
      credentialManagerOption = options.useCredentialManager;
      return { user: { uid: 'firebase-123', displayName: 'Daniel' } };
    },
  });
  const user = await bridge.signIn();
  assert.equal(credentialManagerOption, false);
  assert.equal(user.id, 'firebase-123');
  assert.equal(user.provider, 'google');
});

test('Google sign-in errors are propagated to the access screen', async () => {
  const bridge = startBridge({
    async signInWithGoogle() { throw Object.assign(new Error('10: developer error'), { code: 'auth/internal-error' }); },
  });
  await assert.rejects(() => bridge.signIn(), /10: developer error/);
});
