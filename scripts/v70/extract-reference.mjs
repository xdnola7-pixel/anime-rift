import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const source = process.argv[2];
const destination = process.argv[3];
if (!source || !destination) throw new Error('Uso: extract-reference.mjs fuente destino');

// Extract only text, never the original 180+ MB embedded imagery/audio.
const raw = readFileSync(source, 'utf8');
const cleaned = raw.replace(
  /data:(?:image\/[\w.+-]+|audio\/[\w.+-]+|font\/[\w.+-]+);base64,[A-Za-z0-9+/=]+/g,
  '[asset redacted]',
);
const scripts = [...cleaned.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
if (scripts.length < 16 || scripts.length > 24) throw new Error('Cambió la estructura del motor V68.');
mkdirSync(destination, { recursive: true });
const manifest = { scriptCount: scripts.length, files: [] };
scripts.forEach((match, index) => {
  const filename = `script-${String(index).padStart(2, '0')}.js`;
  const content = match[1];
  if (content.length > 800_000) throw new Error('Script inesperadamente grande.');
  writeFileSync(path.join(destination, filename), content, 'utf8');
  manifest.files.push({ filename, bytes: Buffer.byteLength(content) });
});
writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Motor de referencia extraído: ' + manifest.scriptCount + ' scripts, solo texto.');
