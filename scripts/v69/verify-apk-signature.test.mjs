import test from 'node:test';
import assert from 'node:assert/strict';
import { signerSha1, expectedFirebaseSha1, allowedFirebaseSha1s } from './verify-apk-signature.mjs';

const SHA1 = '9bcae721cbce2fa64421b7f46a300a74455de593';
const NEW_SHA1 = '4f296156f40add2fb54237fa8c6c2b7f619a740b';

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

test('accepts multiple registered hashes without removing the old Android fingerprint', () => {
  const config = {client:[
    {client_info:{android_client_info:{package_name:'com.animerift.v69'}},oauth_client:[
      {client_type:1,android_info:{certificate_hash:SHA1.toUpperCase()}},
      {client_type:1,android_info:{certificate_hash:NEW_SHA1}},
      {client_type:3,android_info:{certificate_hash:'0'.repeat(40)}},
    ]},
    {client_info:{android_client_info:{package_name:'com.other.game'}},oauth_client:[
      {client_type:1,android_info:{certificate_hash:'f'.repeat(40)}},
    ]},
  ]};
  assert.deepEqual(allowedFirebaseSha1s(config,'com.animerift.v69'),[SHA1,NEW_SHA1]);
});
