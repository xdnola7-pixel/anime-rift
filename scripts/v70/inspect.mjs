import { readFileSync } from 'node:fs';

// Read-only build-time inspector for the private V68 engine. No assets are
// exported, and no user/account data is inspected.
const filename = process.argv[2];
if (!filename) throw new Error('Uso: node scripts/v70/inspect.mjs ruta-al-html');

const source = readFileSync(filename, 'utf8');
const html = source.replace(
  /data:(?:image\/[\w.+-]+|audio\/[\w.+-]+|font\/[\w.+-]+);base64,[A-Za-z0-9+/=]+/g,
  '[recurso integrado]',
);
console.log('INSPECT_V70 size_raw=' + source.length + ' size_clean=' + html.length);

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
console.log('SCRIPT_COUNT ' + scripts.length);
for (let i = 0; i < scripts.length; i++) {
  const body = scripts[i][1];
  console.log('SCRIPT_' + i + ' len=' + body.length + ' first=' + body.slice(0, 100).replace(/\s+/g, ' '));
}

const globals = [...new Set([...html.matchAll(/(?:window\.|globalThis\.)([a-zA-Z_$][\w$]{2,})/g)].map(m => m[1]))];
console.log('WINDOW_GLOBALS ' + globals.slice(0, 250).join(', '));
const ids = [...new Set([...html.matchAll(/\bid=["']([a-zA-Z][\w-]{1,70})["']/g)].map(m => m[1]))];
console.log('DOM_IDS ' + ids.slice(0, 320).join(', '));
const storage = [...new Set([...html.matchAll(/(?:localStorage|sessionStorage)\.(?:setItem|getItem)\(\s*['"]([^'"]+)['"]/g)].map(m => m[1]))];
console.log('STORAGE_KEYS ' + storage.slice(0, 120).join(', '));

const words = process.argv.slice(3);
const keywords = words.length ? words : [
  'vs cpu', 'vsCPU', 'vs_cpu', 'expert', 'difficulty', 'dificultad', 'cpu',
  'boss', 'jefe', 'fase 2', 'phase 2', 'phase2', 'story', 'historia',
  'dialogue', 'dialogos', 'diálogos', 'aura', 'title', 'título',
  'unlock', 'logro', 'mastery', 'maestría', 'skill', 'habilidad', 'kaien',
];
for (const keyword of keywords) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'gi');
  let match;
  let count = 0;
  const hits = [];
  while ((match = regex.exec(html)) !== null) {
    if (hits.length < 18) {
      const left = Math.max(0, match.index - 165);
      const right = Math.min(html.length, match.index + keyword.length + 260);
      hits.push((html.slice(left, right)).replace(/\s+/g, ' '));
    }
    count++;
    if (count > 4000) break;
  }
  console.log('KEYWORD ' + keyword + ' total=' + count);
  hits.forEach((hit, index) => console.log('HIT ' + keyword + ' ' + index + ' ' + hit));
}
