import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const sourceDir = path.dirname(fileURLToPath(import.meta.url));
export const V70_MARKER = '<!-- ANIME-RIFT-V70-COMBAT-PROGRESSION -->';

/** Instala una única capa V70 en el mismo HTML usado por PC y Android. */
export function installV70({index, platform}) {
  if (!['pc', 'cel'].includes(platform)) throw new Error('Plataforma V70 no reconocida');
  if (!existsSync(index)) throw new Error('No existe el juego preparado: ' + index);
  const destinationDir = path.join(path.dirname(index), 'v70');
  mkdirSync(destinationDir, {recursive: true});
  for (const name of ['combat.js', 'progression.js', 'v70.css']) {
    copyFileSync(path.join(sourceDir, name), path.join(destinationDir, name));
  }
  let html = readFileSync(index, 'utf8');
  if (html.includes(V70_MARKER)) return false;
  if (!html.includes('ANIME-RIFT-V69-ACCESS')) {
    throw new Error('V70 exige V69 instalada para proteger inicio de sesión y guardado.');
  }
  if (!html.includes('</head>')) throw new Error('El HTML no tiene un encabezado válido.');

  // Ambas pantallas del clásico consultan una tabla con solo 3 nombres.
  // Agregamos la etiqueta sin reescribir la lógica original de los duelos.
  const labels = /\[\s*'FÁCIL'\s*,\s*'NORMAL'\s*,\s*'DIFÍCIL'\s*\]/g;
  const replacements = [...html.matchAll(labels)].length;
  if (!replacements) throw new Error('La tabla de dificultad V68 cambió. Revisar antes de compilar.');
  html = html.replace(labels, "['FÁCIL','NORMAL','DIFÍCIL','EXPERTO']");
  html = html.replace('Cada oponente experto tiene 350.', 'Los oponentes expertos han aumentado su resistencia.');

  // La pantalla de acceso pertenece técnicamente a V69, pero es la misma
  // interfaz para ambas plataformas. Actualizar únicamente las etiquetas
  // visibles, sin cambiar su autenticación ni las claves de guardado.
  const accessJs = path.join(path.dirname(index), 'v69', 'access.js');
  if (existsSync(accessJs)) {
    const original = readFileSync(accessJs, 'utf8');
    const branded = original
      .replace('ANIME RIFT <b>/</b> V69', 'ANIME RIFT <b>/</b> V70.2')
      .replace('V69 ALPHA BUILD', 'V70.2 · VERSIÓN DE PRUEBA');
    if (branded !== original) writeFileSync(accessJs, branded, 'utf8');
  }

  const links = `${V70_MARKER}\n<link rel="stylesheet" href="v70/v70.css">\n`+
    '<script src="v70/combat.js" defer></script>\n'+
    '<script src="v70/progression.js" defer></script>\n';
  html = html.replace('</head>', links + '</head>');
  writeFileSync(index, html, 'utf8');
  return true;
}


