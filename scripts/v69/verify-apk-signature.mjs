import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function signerSha1(output) {
  const match = /Signer #1 certificate SHA-1 digest:\s*([a-f0-9]{40})\b/i.exec(output);
  if (!match) throw new Error('No fue posible obtener el SHA-1 de la firma del APK.');
  return match[1].toLowerCase();
}

// Firebase can register several debug/release certificates for one Android app.
// Do not reject a new V71 certificate merely because the older V69 hash is
// still the first entry. Both must belong to this exact package name.
export function allowedFirebaseSha1s(config, packageName) {
  const registered = (config.client || [])
    .filter(c => c.client_info?.android_client_info?.package_name === packageName)
    .flatMap(c => c.oauth_client || [])
    .filter(client => client.client_type === 1)
    .map(client => client.android_info?.certificate_hash?.toLowerCase())
    .filter(hash => /^[a-f0-9]{40}$/.test(hash || ''));
  const allowed = [...new Set(registered)];
  if (!allowed.length) throw new Error('Firebase no tiene cliente OAuth Android con SHA-1.');
  return allowed;
}

// Retained for earlier tests/tools that inspect the first configured hash.
export function expectedFirebaseSha1(config, packageName) {
  return allowedFirebaseSha1s(config, packageName)[0];
}

export function verifyApkSigning(root = repoRoot, androidSdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT) {
  if (!androidSdk) throw new Error('ANDROID_HOME/ANDROID_SDK_ROOT no configurado.');
  const config = JSON.parse(readFileSync(path.join(root, 'android-app/google-services.json'), 'utf8'));
  const capacitor = JSON.parse(readFileSync(path.join(root, 'android-app/capacitor.config.json'), 'utf8'));
  const allowed = allowedFirebaseSha1s(config, capacitor.appId);
  const apk = path.join(root, 'android-app/android/app/build/outputs/apk/debug/app-debug.apk');
  const apksigner = path.join(androidSdk, 'build-tools/36.0.0/apksigner');
  const output = execFileSync(apksigner, ['verify', '--print-certs', apk], { encoding: 'utf8' });
  const actual = signerSha1(output);
  if (!allowed.includes(actual)) throw new Error('El APK usa SHA-1 ' + actual.toUpperCase() +
    ', pero Firebase tiene estas huellas: ' + allowed.map(x=>x.toUpperCase()).join(', ') +
    '. Registra esta firma en Firebase antes de distribuir el APK.');
  return actual.toUpperCase();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Firma del APK validada contra Firebase: ' + verifyApkSigning());
}
