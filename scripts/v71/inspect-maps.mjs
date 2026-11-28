// Internal read-only inspection of the V68 game engine inside GitHub Actions.
// It only prints small snippets of MAP / collision logic (not art/music blobs).
import { readFileSync } from 'node:fs';
const file = process.argv[2];
if (!file) throw new Error('Usage: node inspect-maps.mjs <prepared-index.html>');
const html = readFileSync(file, 'utf8');
const lines = html.split('\n');
const patterns = [
  /function\s+\w*(?:[Mm]ap|[Ss]tage|[Pp]lat|[Cc]ollis|[Hh]azard|[Aa]rena|[Gg]round|[Ww]orld)\w*\s*\(/,
  /(?:const|let|var)\s+\w*(?:[Mm]ap|[Ss]tage|[Pp]lat|[Cc]ollis|[Hh]azard|[Aa]rena)\w*\s*=/,
  /(?:platforms|movingPlatforms|mapW|mapH|worldW|worldH|stageW|stageH|groundY|mapId|mapIndex|currentMap)\s*(?:=|:)/i,
  /NEO.TOKIO|TEMPLO.SAKURA|EL.VAC[ÍI]O|Neo Tokio|Templo Sakura|El Vacío/i,
];
const matches = [];
for (let i=0; i<lines.length; i++) {
  if (lines[i].length > 6000) continue;
  if (patterns.some(p => p.test(lines[i]))) matches.push(i);
}
console.log('PREPARED_HTML_LINES',lines.length,'MATCHES',matches.length);
const selected = matches.slice(0,180);
for (const lineNo of selected) {
  console.log('\n=== MAP ENGINE line '+(lineNo+1)+' ===');
  for(let j=Math.max(0,lineNo-1);j<=Math.min(lines.length-1,lineNo+9);j++){
    if (lines[j].length<6000) console.log(String(j+1).padStart(6,' ')+': '+lines[j].slice(0,500));
  }
}
