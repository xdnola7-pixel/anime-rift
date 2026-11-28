import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// These fields are client-side Firebase configuration, not OAuth secrets.
// Credentials, service-account keys and database admin tokens are NEVER bundled.
export function publicFirebaseConfig(google, packageName = 'com.animerift.v69') {
  const client = google.client?.find(item => item.client_info?.android_client_info?.package_name === packageName);
  const apiKey = client?.api_key?.[0]?.current_key;
  const projectId = google.project_info?.project_id;
  if (!apiKey || !projectId || !/^[a-z0-9-]+$/.test(projectId)) {
    throw new Error('Faltan la API key pública o el projectId de Firebase.');
  }
  return { apiKey, authDomain: `${projectId}.firebaseapp.com`, projectId };
}

export function prepareWindowsAuth(repoRoot = root) {
  const input = path.join(repoRoot, 'android-app', 'google-services.json');
  const config = publicFirebaseConfig(JSON.parse(readFileSync(input, 'utf8')));
  const target = path.join(repoRoot, 'windows', 'auth', 'firebase-public-config.mjs');
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, 'export const firebasePublicConfig = Object.freeze(' + JSON.stringify(config) + ');\n');
  return target;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  prepareWindowsAuth();
  console.log('Configuración pública de Firebase para EXE preparada.');
}
