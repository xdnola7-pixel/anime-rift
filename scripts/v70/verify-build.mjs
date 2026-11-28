import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';

const index = process.argv[2];
if (!index || !existsSync(index)) throw new Error('Indica un index.html preparado para verificar V70.');
const html = readFileSync(index,'utf8');
const dir = path.dirname(index);
for (const marker of ['ANIME-RIFT-V69-ACCESS', 'ANIME-RIFT-V70-COMBAT-PROGRESSION']) {
  if (!html.includes(marker)) throw new Error('Falta la capa de juego: ' + marker);
}
for (const resource of ['combat.js','progression.js','v70.css']) {
  if (!existsSync(path.join(dir,'v70',resource))) throw new Error('Falta recurso V70: '+resource);
  if (!html.includes('v70/'+resource)) throw new Error('El HTML no carga '+resource);
}
if (!html.includes("'DIFÍCIL','EXPERTO'")) throw new Error('Falta la nueva dificultad de VS CPU.');
if (!html.includes('v41HitEnemy') || !html.includes('v41CpuThink')) {
  throw new Error('No se encontró el motor de historia esperado para la extensión V70.');
}
console.log('V70 preparado: motor de combate, progresión, dificultad Experto y V69 presentes.');
