import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync, unlinkSync, readFileSync, writeFileSync } from 'node:fs';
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
  // Windows incluye bsdtar, que extrae ZIP sin depender del modulo Expand-Archive.
  // Expand-Archive falla en algunas imagenes de GitHub Actions con ZIP grandes.
  execFileSync('tar.exe', ['-xf', zipPath, '-C', config.destination], { stdio: 'inherit' });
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


if (choice === 'cel') {
  // Evitar que WebView analice 150 MB de imágenes y música base64 en un solo HTML.
  // Se preservan todos los bytes originales dentro del APK, sin conexión a Internet.
  const originalHtml = readFileSync(index, 'utf8');
  const embeddedDir = path.join(config.destination, 'assets', 'embedded');
  mkdirSync(embeddedDir, { recursive: true });
  const extensions = {
    'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg',
    'image/gif': 'gif', 'audio/mpeg': 'mp3',
    'font/woff': 'woff', 'font/woff2': 'woff2',
  };
  let extractedRefs = 0;
  const filenames = new Set();
  const optimizedHtml = originalHtml.replace(
    /data:(image\/(?:webp|png|jpeg|gif)|audio\/mpeg|font\/woff2?);base64,([A-Za-z0-9+/=]+)/g,
    (uri, mime, encoded) => {
      const bytes = Buffer.from(encoded, 'base64');
      if (bytes.length === 0) throw new Error('Recurso vacío: ' + mime);
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
      const name = hash + '.' + extensions[mime];
      if (!filenames.has(name)) {
        writeFileSync(path.join(embeddedDir, name), bytes);
        filenames.add(name);
      }
      extractedRefs++;
      return 'assets/embedded/' + name;
    },
  );
  if (extractedRefs < 400 || filenames.size < 400 ||
      /data:(?:image|audio|font)\/[\w.+-]+;base64,/.test(optimizedHtml)) {
    throw new Error('No se pudieron extraer todos los recursos móviles.');
  }
  // Ajustes exclusivos del APK: menús desplazables en pantallas horizontales
  // pequeñas, sin modificar ni el juego original ni la compilación de PC.
  const mobileCss = path.join(root, 'scripts', 'android-mobile.css');
  if (!existsSync(mobileCss)) throw new Error('Falta scripts/android-mobile.css');
  copyFileSync(mobileCss, path.join(config.destination, 'mobile-layout.css'));
  const htmlWithMobileLayout = optimizedHtml.replace(
    '</head>',
    '<link rel="stylesheet" href="mobile-layout.css">\n</head>',
  );
  if (htmlWithMobileLayout === optimizedHtml) throw new Error('No se pudo incluir el diseño móvil.');
  writeFileSync(index, htmlWithMobileLayout);
  const afterSize = Buffer.byteLength(htmlWithMobileLayout);
  if (afterSize > 4_000_000) throw new Error('El HTML móvil sigue siendo demasiado grande.');
  console.log('Optimización móvil: ' + extractedRefs + ' referencias, ' + filenames.size + ' recursos offline.');
  console.log('HTML móvil: ' + Math.round(htmlSize / 1048576) + ' MiB -> ' + (afterSize / 1048576).toFixed(1) + ' MiB.');
  console.log('Interfaz móvil: navegación táctil y scroll de menús incluidos.');
}

if (choice === 'pc') {
  // Electron también sufría al abrir el HTML monolítico de ~184 MiB.
  // Mantener los recursos intactos, pero como archivos locales accesibles por file://.
  // No tocar el código del juego, los controles, el audio ni el ajuste móvil.
  const originalHtml = readFileSync(index, 'utf8');
  const embeddedDir = path.join(config.destination, 'assets', 'embedded');
  mkdirSync(embeddedDir, { recursive: true });
  const extensions = {
    'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg',
    'image/gif': 'gif', 'audio/mpeg': 'mp3',
    'font/woff': 'woff', 'font/woff2': 'woff2',
  };
  let extractedRefs = 0;
  const filenames = new Set();
  const optimizedHtml = originalHtml.replace(
    /data:(image\/(?:webp|png|jpeg|gif)|audio\/mpeg|font\/woff2?);base64,([A-Za-z0-9+/=]+)/g,
    (uri, mime, encoded) => {
      const bytes = Buffer.from(encoded, 'base64');
      if (bytes.length === 0) throw new Error('Recurso vacío: ' + mime);
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
      const name = hash + '.' + extensions[mime];
      if (!filenames.has(name)) {
        writeFileSync(path.join(embeddedDir, name), bytes);
        filenames.add(name);
      }
      extractedRefs++;
      return 'assets/embedded/' + name;
    },
  );
  if (extractedRefs < 400 || filenames.size < 400 ||
      /data:(?:image|audio|font)\/[\w.+-]+;base64,/.test(optimizedHtml)) {
    throw new Error('No se pudieron extraer todos los recursos de PC.');
  }
  writeFileSync(index, optimizedHtml);
  const afterSize = Buffer.byteLength(optimizedHtml);
  if (afterSize > 4_000_000) throw new Error('El HTML de PC sigue siendo demasiado grande.');
  console.log('Optimización PC: ' + extractedRefs + ' referencias, ' + filenames.size + ' recursos offline.');
  console.log('HTML PC: ' + Math.round(htmlSize / 1048576) + ' MiB -> ' + (afterSize / 1048576).toFixed(1) + ' MiB.');
}

// V69: insertar el portal de acceso después de optimizar la V68 sin tocar su motor.
const { installV69 } = await import('./v69/install.mjs');
installV69({ index, platform: choice });

// V70 se incorpora al mismo paquete HTML del EXE y del APK, conservando V69.
const { installV70 } = await import('./v70/install.mjs');
installV70({ index, platform: choice });
// V71: pantalla de salas online, conexión Firebase y preparación para el combate.
// Si no hay servidor público, la interfaz explica que está pendiente de publicar.
const { installV71 } = await import('./v71/install.mjs');
installV71({ index, platform: choice });
console.log('Portal V69 instalado para ' + choice.toUpperCase());

