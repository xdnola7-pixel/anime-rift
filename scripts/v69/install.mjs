import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.dirname(fileURLToPath(import.meta.url));
const MARKER = '<!-- ANIME-RIFT-V69-ACCESS -->';

/** Adds the opt-in V69 access layer without altering the original V68 game logic. */
export function installV69({ index, platform }) {
  if (!['cel', 'pc'].includes(platform)) throw new Error('Plataforma V69 inválida.');
  const destination = path.dirname(index);
  const html = readFileSync(index, 'utf8');
  if (html.includes(MARKER)) return false;
  if (!html.includes('</head>') || !html.includes('</body>')) {
    throw new Error('El HTML fuente no tiene la estructura requerida para V69.');
  }

  const assetFolder = path.join(destination, 'v69');
  mkdirSync(assetFolder, { recursive: true });
  for (const file of ['access.css', 'access.js', 'config.js']) {
    copyFileSync(path.join(folder, 'assets', file), path.join(assetFolder, file));
  }
  for (const file of ['accounts.css', 'accounts.js', 'engine-sync.js']) {
    copyFileSync(path.join(folder, 'assets', file), path.join(assetFolder, file));
  }
  // The approved Kaien manga/pixel-art icon is used as actual character art.
  const kaien = path.resolve(folder, '..', '..', 'branding', 'kaien-icon.png');
  if (existsSync(kaien)) copyFileSync(kaien, path.join(assetFolder, 'kaien.png'));

  const tags = `${MARKER}\n<link rel="stylesheet" href="v69/access.css">\n<script src="v69/config.js" defer></script>\n<script src="v69/access.js" defer></script>\n`;
  const bridge = platform === 'cel' ? 'google-native.js' : 'firebase-pc.js';
  const platformTags = tags.replace('<script src="v69/access.js" defer></script>',
    '<link rel="stylesheet" href="v69/accounts.css">\n<script src="v69/' + bridge + '" defer></script>\n<script src="v69/access.js" defer></script>\n<script src="v69/engine-sync.js" defer></script>\n<script src="v69/accounts.js" defer></script>');
  writeFileSync(index, html.replace('</head>', platformTags + '</head>'), 'utf8');
  return true;
}
