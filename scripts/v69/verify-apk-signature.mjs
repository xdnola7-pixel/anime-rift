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

export function expectedFirebaseSha1(config, packageName) {
  const app = config.client?.find(c => c.client_info?.android_client_info?.package_name === packageName);
  const sha1 = app?.oauth_client?.find(c => c.client_type === 1)?.android_info?.certificate_hash;
  if (!/^[a-f0-9]{40}$/i.test(sha1 || '')) throw new Error('Firebase no tiene cliente OAuth Android con SHA-1.');
  return sha1.toLowerCase();
}

export function verifyApkSigning(root = repoRoot, androidSdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT) {
  if (!androidSdk) throw new Error('ANDROID_HOME/ANDROID_SDK_ROOT no configurado.');
  const config = JSON.parse(readFileSync(path.join(root, 'android-app/google-services.json'), 'utf8'));
  const capacitor = JSON.parse(readFileSync(path.join(root, 'android-app/capacitor.config.json'), 'utf8'));
  const expected = expectedFirebaseSha1(config, capacitor.appId);
  const apk = path.join(root, 'android-app/android/app/build/outputs/apk/debug/app-debug.apk');
  const apksigner = path.join(androidSdk, 'build-tools/36.0.0/apksigner');
  const output = execFileSync(apksigner, ['verify', '--print-certs', apk], { encoding: 'utf8' });
  const actual = signerSha1(output);
  if (actual !== expected) throw new Error('El APK usa SHA-1 ' + actual.toUpperCase() +
    ', pero Firebase espera ' + expected.toUpperCase() + '. No distribuir este APK.');
  return actual.toUpperCase();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Firma del APK validada contra Firebase: ' + verifyApkSigning());
}
