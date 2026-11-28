import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const resources = path.join(root, 'android-app', 'android', 'app', 'src', 'main', 'res');
const manifest = path.join(root, 'android-app', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!existsSync(manifest)) {
  throw new Error('Primero ejecuta npx cap add android dentro de android-app/.');
}

const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
for (const density of densities) {
  const dir = path.join(resources, `mipmap-${density}`);
  mkdirSync(dir, { recursive: true });
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
    copyFileSync(path.join(root, 'branding', 'android', `icon-${density}.png`), path.join(dir, name));
  }
}

const foregroundDir = path.join(resources, 'drawable-nodpi');
mkdirSync(foregroundDir, { recursive: true });
copyFileSync(
  path.join(root, 'branding', 'android', 'adaptive-foreground.png'),
  path.join(foregroundDir, 'anime_rift_foreground.png'),
);

const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@android:color/white" />
  <foreground android:drawable="@drawable/anime_rift_foreground" />
</adaptive-icon>
`;
const anydpiDir = path.join(resources, 'mipmap-anydpi-v26');
mkdirSync(anydpiDir, { recursive: true });
for (const filename of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
  writeFileSync(path.join(anydpiDir, filename), adaptive);
}

let manifestXml = readFileSync(manifest, 'utf8');
let patched = false;
manifestXml = manifestXml.replace(/<activity\b[^>]*>/g, (tag) => {
  if (!/android:name="[^"]*MainActivity"/.test(tag)) return tag;
  patched = true;
  if (tag.includes('android:screenOrientation=')) {
    return tag.replace(/android:screenOrientation="[^"]*"/, 'android:screenOrientation="sensorLandscape"');
  }
  return tag.replace('<activity', '<activity android:screenOrientation="sensorLandscape"');
});
if (!patched) throw new Error('No se encontró MainActivity en AndroidManifest.xml.');
writeFileSync(manifest, manifestXml);

console.log('Iconos de Kaien aplicados y orientación horizontal activada en Android.');
