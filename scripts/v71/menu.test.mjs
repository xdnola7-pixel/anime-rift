import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const client = readFileSync(new URL('./client.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('./v71.css', import.meta.url), 'utf8');

function element() {
  const listeners = new Map();
  const classes = new Set();
  return {
    dataset: {}, style: { setProperty(name, value) { this[name] = value; } },
    children: [], value: '', hidden: false,
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
    },
    addEventListener(name, handler) { listeners.set(name, handler); },
    fire(name, event = {}) { listeners.get(name)?.(event); },
    append(...children) { this.children.push(...children); },
    appendChild(child) { this.children.push(child); },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; },
    closest() { return null; },
  };
}

test('multiplayer is a working card within JUGAR, not a floating overlay shortcut', () => {
  const placeholder = element();
  placeholder.classList.add('locked');
  const label = element();
  label.closest = selector => selector === '.modeCard' ? placeholder : null;
  const grid = element();
  grid.children.push(placeholder);
  let legacyInDom = false;
  grid.querySelector = selector => grid.children.find(x => selector === '#rift71-mode-card' && x.id === 'rift71-mode-card');
  grid.querySelectorAll = selector => selector === '[data-i18n="modeMulti"]' && legacyInDom ? [label] : [];

  const root = element();
  root.querySelector = selector => {
    if (!root.parts.has(selector)) root.parts.set(selector, element());
    return root.parts.get(selector);
  };
  root.parts = new Map();
  const document = {
    readyState: 'complete', activeElement: null,
    querySelector: selector => selector === '#screen-mode .modeGrid' ? grid : null,
    createElement: tag => tag === 'section' ? root : element(),
    body: element(),
    addEventListener() {},
  };
  let mutationCallback;
  class MutationObserver {
    constructor(callback) { mutationCallback = callback; }
    observe() {}
  }
  const window = {
    AnimeRiftMultiplayerConfig: {},
    addEventListener() {},
    dispatchEvent() {},
  };
  vm.runInNewContext(client, { document, window, MutationObserver, navigator: {}, setTimeout, clearInterval });

  const card = grid.querySelector('#rift71-mode-card');
  assert.ok(card, 'a real card appears even if the original MULTIJUGADOR entry does not exist');
  assert.equal(card.id, 'rift71-mode-card');
  assert.equal(card.type, 'button');
  assert.equal(card.className, 'rift71-play-card');
  assert.match(card.innerHTML, /MULTI<b>JUGADOR/);
  assert.match(card.innerHTML, /ABRIR PORTAL/);
  assert.equal(root.hidden, true);

  card.fire('click');
  assert.equal(root.hidden, false);
  assert.equal(root.classList.contains('open'), true);
  window.AnimeRiftV71.close();
  assert.equal(root.hidden, true);

  legacyInDom = true;
  mutationCallback();
  assert.equal(placeholder.hidden, true, 'obsolete entry is hidden if added later');
  assert.equal(placeholder.style.display, 'none');

  // Simulate the game replacing the mode selection panel after startup.
  grid.replaceChildren(placeholder);
  mutationCallback();
  const rebuilt = grid.querySelector('#rift71-mode-card');
  assert.ok(rebuilt, 'the card returns after a game UI rebuild');
  assert.notEqual(rebuilt, card);
  mutationCallback();
  assert.equal(grid.children.filter(x => x.id === 'rift71-mode-card').length, 1);
  rebuilt.fire('click');
  assert.equal(root.hidden, false);
  assert.equal(document.body.children.includes(root), true);
  assert.doesNotMatch(client, /createElement\(['"]button['"]\);\s*openButton/);
  assert.match(css, /#rift71-open\s*\{display:none!important\}/);
  assert.match(css, /grid-template-columns:minmax\(0,1\.58fr\).*minmax\(0,1fr\)!important/);
  assert.match(css, /#screen-mode #rift71-mode-card/);
});

test('online lobby keeps all protocol actions and hooks after its redesign', () => {
  for (const action of ['close', 'quick', 'create', 'private', 'join', 'refresh', 'copy', 'leave']) {
    assert.match(client, new RegExp('data-rift-action="' + action + '"'), action);
  }
  for (const hook of ['status', 'rooms', 'list-view', 'lobby-view', 'load-view', 'members',
    'fighter', 'map', 'ready', 'phase', 'quote', 'join-code']) {
    assert.match(client, new RegExp('data-rift-' + hook + '(?:[= >])'), hook);
  }
  assert.match(css, /#rift71-overlay \.rift71-feature-card/);
  assert.match(css, /#rift71-overlay \.rift71-room-board/);
  assert.match(css, /url\('online-backdrop\.webp'\)/, 'the reference artwork is used by the real game UI');
  assert.match(client, /BUSCAR <strong>COMBATE<\/strong>/);
  assert.match(client, /SALAS <i>DISPONIBLES<\/i>/);
  assert.match(css, /@media\(max-width:650px\)/);
});

test('available rooms show every member photo with initials when no profile image exists', () => {
  assert.match(client, /AnimeRiftGoogleNative\?\.getProfile/, 'account photo is loaded from Firebase');
  assert.match(client, /canvas\.toDataURL\('image\/jpeg'/, 'only a thumbnail is shared');
  assert.match(client, /type: 'auth', token, name: user\.name \|\| 'Jugador', avatar/, 'the photo accompanies the verified session');
  assert.match(client, /item\.members\.slice\(0, 5\)/, 'five participants are supported');
  assert.match(client, /image\.alt = 'Foto de perfil de '/, 'real photos are accessible');
  assert.match(client, /avatar\.textContent = playerName\.slice\(0, 1\)/, 'missing photos use initials');
  assert.match(client, /send\('avatar_update', \{ avatar \}\)/, 'updated profile pictures refresh rooms');
  assert.match(css, /#rift71-overlay \.rift71-room-portraits/, 'gallery appears in each public room card');
});

test('CPU selection remains inside its card on compact landscape layouts', () => {
  assert.match(css, /grid-template-rows:minmax\(280px,1\.25fr\) minmax\(285px,\.75fr\)!important/);
  assert.match(css, /#modeCpuCard[\s\S]*?min-height:285px!important/);
  assert.match(css, /#modeCpuCard[\s\S]*?padding-bottom:18px!important/);
  assert.match(css, /@media\(max-width:900px\)/);
});

test('lobby retains the login/network error when pressing disconnected actions', () => {
  assert.doesNotMatch(client, /Aún no hay conexión con el servidor\. Pulsa ACTUALIZAR para reconectar/);
  assert.match(client, /if \(!pendingConnect\) void connect\(\)/);
  assert.match(client, /lastConnectionError \|\| 'Servidor desconectado/);
  assert.match(client, /if \(!connected\) lastConnectionError = reason/);
});
