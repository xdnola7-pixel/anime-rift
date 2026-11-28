import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const choice = process.argv[2];
const configurations = {
  pc: {
    zip: 'Anime_Rift_V68_PC_Jukebox_PRUEBA.zip',
    html: 'Anime_Rift_V68_PC_Jukebox_Dimensional.html',
    destination: path.join(root, 'windows', 'game'),
  },
  cel: {
    zip: 'Anime_Rift_V68_CEL_Jukebox_PRUEBA.zip',
    html: 'Anime_Rift_V68_CEL_Jukebox_Dimensional.html',
    destination: path.join(root, 'android-app', 'www'),
  },
};

if (!Object.hasOwn(configurations, choice)) {
  console.error('Uso: node scripts/prepare.mjs pc|cel');
  process.exit(1);
}

const config = configurations[choice];
const sourceDir = process.env.V68_SOURCE_DIR
  ? path.resolve(process.env.V68_SOURCE_DIR)
  : path.join(root, 'sources');
const zipPath = path.join(sourceDir, config.zip);
if (!existsSync(zipPath)) {
  console.error(`Falta ${config.zip}. Copia el ZIP original dentro de sources/.`);
  process.exit(1);
}

mkdirSync(config.destination, { recursive: true });
console.log(`Descomprimiendo ${config.zip}...`);
if (process.platform === 'win32') {
  // LiteralPath evita que caracteres especiales de nombres se interpreten como comodines.
  const psQuote = (value) => `'${value.replaceAll("'", "''")}'`;
  execFileSync('powershell.exe', [
    '-NoProfile', '-NonInteractive', '-Command',
    `Expand-Archive -LiteralPath ${psQuote(zipPath)} -DestinationPath ${psQuote(config.destination)} -Force`,
  ], { stdio: 'inherit' });
} else {
  execFileSync('unzip', ['-q', '-o', zipPath, '-d', config.destination], { stdio: 'inherit' });
}

const extracted = path.join(config.destination, config.html);
const index = path.join(config.destination, 'index.html');
if (!existsSync(extracted)) {
  throw new Error(`El ZIP no contiene ${config.html}`);
}
copyFileSync(extracted, index);
// No empaquetar dos copias del HTML enorme: conservar únicamente index.html.
unlinkSync(extracted);

const tracks = readdirSync(path.join(config.destination, 'audio', 'v68'))
  .filter((name) => /^\d{2}\.mp3$/.test(name));
const htmlSize = statSync(index).size;
if (tracks.length !== 14 || htmlSize < 10_000_000) {
  throw new Error(`Contenido inesperado: HTML ${htmlSize} bytes, ${tracks.length} audios externos.`);
}
console.log(`LISTO: ${choice.toUpperCase()} • ${Math.round(htmlSize / 1_048_576)} MiB HTML • 14 MP3 externos.`);
console.log(`Entrada empaquetable: ${index}`);
