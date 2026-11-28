import test from 'node:test';
import assert from 'node:assert/strict';
import { signerSha1, expectedFirebaseSha1 } from './verify-apk-signature.mjs';

const SHA1 = '9bcae721cbce2fa64421b7f46a300a74455de593';

test('extracts actual SHA-1 from apksigner output', () => {
  assert.equal(signerSha1('Signer #1 certificate SHA-1 digest: ' + SHA1 + '\n'), SHA1);
  assert.throws(() => signerSha1('No signing info'), /No fue posible/);
});

test('reads Firebase Android OAuth SHA-1 for the exact package', () => {
  const config = { client: [{ client_info: { android_client_info: { package_name: 'com.animerift.v69' } },
    oauth_client: [{ client_type: 1, android_info: { certificate_hash: SHA1 } }] }] };
  assert.equal(expectedFirebaseSha1(config, 'com.animerift.v69'), SHA1);
  assert.throws(() => expectedFirebaseSha1(config, 'com.otro.paquete'), /no tiene cliente/);
});
