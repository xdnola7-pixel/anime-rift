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
console.log('\n=== WORLD WIDTH / CAMERA / TRAIN REFERENCES ===');
let printed=0;
for(let i=0;i<lines.length && printed<120;i++) {
  const line=lines[i];
  if(line.length>6000)continue;
  if(/WORLD_WIDTH|WORLD_HEIGHT|v28TrainIndex|function (?:dash|jump|update|drawArena|drawPlatforms)\s*\(/.test(line)){
    console.log(String(i+1).padStart(6,' ')+': '+line.slice(0,350));
    printed++;
  }
}
console.log('\n=== TARGETED MAP RUNTIME SNIPPETS ===');
for(const [start,end] of [[7350,7380],[9750,9775],[10758,10802],[11088,11140],[16035,16080],[16445,16478],[16535,16592],[16904,16934],[17092,17126],[12565,12585]]){
  console.log(`\n--- LINES ${start}-${end} ---`);
  for(let i=start-1;i<end;i++) if(lines[i]?.length<6000)console.log(`${String(i+1).padStart(6,' ')}: ${lines[i]}`);
}
console.log('\n=== STAGE GROUPS AND CAMERA ===');
for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(line.length>6000)continue;
  if(/(?:const|let) (?:V45_STAGE_FIRST|V46_FIRST|V46_NEW_FIRST|WORLD_SEEDS)\b|\bsingleScreen\b|\bcamX\s*=/.test(line)){
    console.log(`${String(i+1).padStart(6,' ')}: ${line.slice(0,350)}`);
  }
}
console.log('\n=== COMBAT AND RINGOUT REFERENCES ===');
for(let i=0;i<lines.length;i++){
 const line=lines[i];if(line.length>1500)continue;
 if(/(?:function|(?:let|const)\s+)\s*\w*(?:[Dd]ash|[Rr]ing[Oo]ut|[Rr]ift[Bb]reak|[Kk]nock|[Ll]aunch|[Hh]it|[Bb]last|[Ee]xplosion|[Vv]ictory|[Rr]espawn|[Rr]ecover|[Uu]pdate[Ff]ighter|[Uu]pdate[Pp]hysic|[Dd]raw[Ff]x)\w*\s*(?:\(|=)|\.dashCd|\.dashTime|\.airDash|\.jumps\b|RIFT BREAK|Rift Break|ringout|blastZone|stockCount/i.test(line)){
   console.log(`${String(i+1).padStart(6,' ')}: ${line.slice(0,350)}`);
 }
}
console.log('\n=== COMBAT ENGINE CONTEXT ===');
for(const [start,end] of [[9152,9235],[9665,9780],[9800,9860],[10048,10120],[10168,10240],[10270,10335]]){
 console.log(`\n--- LINES ${start}-${end} ---`);
 for(let i=start-1;i<end;i++) if(lines[i]?.length<2000)console.log(`${String(i+1).padStart(6,' ')}: ${lines[i]}`);
}
console.log('\n=== HIT, STORY AND VISUALS DETAIL ===');
for(const [start,end] of [[9468,9605],[9779,9804],[9975,10052],[10455,10595],[14676,14812],[14945,15028],[15448,15506]]){
 console.log(`\n--- LINES ${start}-${end} ---`);
 for(let i=start-1;i<end;i++)if(lines[i]?.length<2500)console.log(`${String(i+1).padStart(6,' ')}: ${lines[i]}`);
}
console.log('\n=== ONLINE RENDER INTEGRATION ===');
for(let i=0;i<lines.length;i++){
 const line=lines[i];if(line.length>1600)continue;
 if(/(?:function|(?:let|const))\s+(?:draw|drawFighter|renderFighter|drawParticles|drawRings|drawProjectile|drawHUD|startCombat|stopCombat|attack|resolve|drawArena|renderStageSnapshot)\s*(?:\(|=)|drawFighter\(|drawWorldDecor\(|function loop\(/.test(line))
   console.log(`${String(i+1).padStart(6,' ')}: ${line.slice(0,350)}`);
}
for(const [start,end] of [[9240,9280],[9610,9658],[10120,10165],[10590,10685],[10685,10740]]){
 console.log(`\n--- LINES ${start}-${end} ---`);
 for(let i=start-1;i<end;i++)if(lines[i]?.length<2400)console.log(`${String(i+1).padStart(6,' ')}: ${lines[i]}`);
}
console.log('\n=== ONLINE HOST COMBAT PHYSICS CROSSCHECK ===');
for(const [start,end] of [[9201,9247],[9660,9715],[9770,9820],[9870,9932],[9933,10048]]){
 console.log(`\n--- LINES ${start}-${end} ---`);
 for(let i=start-1;i<end;i++)if(lines[i]?.length<1700)console.log(`${String(i+1).padStart(6,' ')}: ${lines[i]}`);
}

console.log('\n=== MAIN PLAY MENU AND MODE SELECTOR ===');
const menuHits=[];
const menuRegex=/JUGAR|MODO[S]? DE JUEGO|VERSUS CPU|VS CPU|VS LOCAL|HISTORIA|MULTIJUGADOR|modeSelect|modeCard|screenMode|id=["'](?:main|mode|play|gameModes|vsCpu|menu)["']|function showScreen|function goScreen|function openMode/i;
for(let i=0;i<lines.length;i++){
 const line=lines[i];
 if(line.length>4000)continue;
 if(menuRegex.test(line))menuHits.push(i);
}
console.log('MENU HITS',menuHits.length);
const seen=new Set();
for(const hit of menuHits.slice(0,160))for(let i=Math.max(0,hit-3);i<=Math.min(lines.length-1,hit+8);i++){
 if(seen.has(i)||lines[i].length>2500)continue;
 seen.add(i);
 console.log(`${String(i+1).padStart(6,' ')}: ${lines[i].slice(0,1250)}`);
}
