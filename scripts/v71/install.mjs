import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.dirname(fileURLToPath(import.meta.url));
export const V71_MARKER = '<!-- ANIME-RIFT-V71-ONLINE-ROOMS -->';

export function validServerUrl(url) {
  if (!url) return true;
  return /^wss:\/\/[-a-zA-Z0-9.]+(?::\d{1,5})?(?:\/[-a-zA-Z0-9_/.]*)?$/.test(url) ||
    /^ws:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?(?:\/[-a-zA-Z0-9_/.]*)?$/.test(url);
}

// Configures the same online lobby for the EXE and the APK.
// The WebSocket endpoint is public; Firebase credentials never enter the HTML.
export function installV71({ index, platform, serverUrl = process.env.RIFT_SERVER_URL || '' }) {
  if (!['pc', 'cel'].includes(platform)) throw new Error('Plataforma V71 inválida.');
  if (!existsSync(index)) throw new Error('No existe el juego preparado: ' + index);
  if (!validServerUrl(serverUrl)) {
    throw new Error('RIFT_SERVER_URL debe ser wss://, o ws://localhost para pruebas locales.');
  }
  const html = readFileSync(index, 'utf8');
  if (html.includes(V71_MARKER)) return false;
  if (!html.includes('ANIME-RIFT-V70-COMBAT-PROGRESSION')) {
    throw new Error('V71 requiere la instalación previa de V70.');
  }
  const target = path.join(path.dirname(index), 'v71');
  mkdirSync(target, { recursive: true });
  for (const name of ['client.js', 'v71.css', 'maps.js', 'impact.js', 'ability-fx.js', 'kaien-refine.js', 'kaien-8frame.webp', 'rem-refine.js', 'rem-8frame.webp', 'gojo-refine.js', 'gojo-8frame.webp', 'rewards.js', 'online.js', 'online-backdrop.webp']) {
    copyFileSync(path.join(folder, name), path.join(target, name));
  }
  writeFileSync(path.join(target, 'config.js'),
    'window.AnimeRiftMultiplayerConfig=Object.freeze(' +
    JSON.stringify({ version: 71, serverUrl }) + ');\n', 'utf8');
  const tags = V71_MARKER + '\n' +
    '<link rel="stylesheet" href="v71/v71.css">\n' +
    '<script src="v71/config.js" defer></script>\n' +
    '<script src="v71/client.js" defer></script>\n' +
    '<script src="v71/maps.js" defer></script>\n' +
    '<script src="v71/impact.js" defer></script>\n' +
    '<script src="v71/ability-fx.js" defer></script>\n' +
    '<script src="v71/kaien-refine.js" defer></script>\n' +
    '<script src="v71/rem-refine.js" defer></script>\n' +
    '<script src="v71/gojo-refine.js" defer></script>\n' +
    '<script src="v71/rewards.js" defer></script>\n' +
    '<script src="v71/online.js" defer></script>\n';
  // WORLD_WIDTH is an immutable const in the original classic-script engine.
  // Update the source once during packaging; the new stage geometry is synced
  // with the moving platform arrays by maps.js on both PC and Android.
  const widthDeclaration = 'const WORLD_WIDTH = 3600;';
  if (html.split(widthDeclaration).length !== 2) {
    throw new Error('El motor no tiene la definición única de WORLD_WIDTH esperada.');
  }
  const widened = html.replace(widthDeclaration, 'const WORLD_WIDTH = 4800;');
  if (!widened.includes('</head>')) throw new Error('El documento no contiene </head>.');
  const accessFile=path.join(path.dirname(index),'v69','access.js');
  if(existsSync(accessFile)){
    const current=readFileSync(accessFile,'utf8');
    const updated=current.replace('ANIME RIFT <b>/</b> V70.2','ANIME RIFT <b>/</b> V71')
      .replace('V70.2 · VERSIÓN DE PRUEBA','V71 · VERSIÓN DE PRUEBA');
    if(updated!==current)writeFileSync(accessFile,updated,'utf8');
  }
  writeFileSync(index, widened.replace('</head>', tags + '</head>'), 'utf8');
  return true;
}

