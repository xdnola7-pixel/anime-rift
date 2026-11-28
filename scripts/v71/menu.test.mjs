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
    dataset: {}, style: {}, children: [], value: '', hidden: false,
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
  const card = element();
  card.classList.add('locked');
  card['aria-disabled'] = 'true';
  const label = element();
  label.closest = selector => selector === '.modeCard' ? card : null;
  const badge = element();
  const description = element();
  const controls = element();
  const parts = new Map([
    ['.soonBadge', badge], ['.modeDesc', description], ['.modeControls', controls],
  ]);
  card.querySelector = selector => parts.get(selector);

  const root = element();
  root.querySelector = selector => {
    if (!root.parts.has(selector)) root.parts.set(selector, element());
    return root.parts.get(selector);
  };
  root.parts = new Map();
  const document = {
    readyState: 'complete', activeElement: null,
    querySelector: selector => selector === '#screen-mode [data-i18n="modeMulti"]' ? label : null,
    createElement: tag => tag === 'section' ? root : element(),
    body: element(),
    addEventListener() {},
  };
  const window = {
    AnimeRiftMultiplayerConfig: {},
    addEventListener() {},
    dispatchEvent() {},
  };
  vm.runInNewContext(client, { document, window, navigator: {}, setTimeout, clearInterval });

  assert.equal(card.id, 'rift71-mode-card');
  assert.equal(card.dataset.rift71Entry, 'ready');
  assert.equal(card.classList.contains('locked'), false);
  assert.equal(card['aria-disabled'], undefined);
  assert.equal(card.role, 'button');
  assert.equal(card.tabindex, '0');
  assert.equal(badge.textContent, 'BETA ONLINE');
  assert.match(description.textContent, /cinco luchadores/i);
  assert.equal(controls.children.length, 1);
  assert.match(controls.children[0].textContent, /ABRIR PORTAL/);
  assert.equal(root.hidden, true);

  card.fire('click', { target: { closest: () => null } });
  assert.equal(root.hidden, false);
  assert.equal(root.classList.contains('open'), true);
  window.AnimeRiftV71.close();
  assert.equal(root.hidden, true);

  let stopped = false;
  controls.children[0].fire('click', { stopPropagation() { stopped = true; } });
  assert.equal(stopped, true);
  assert.equal(root.hidden, false);
  assert.equal(document.body.children.includes(root), true);
  assert.doesNotMatch(client, /createElement\(['"]button['"]\);\s*openButton/);
  assert.match(css, /#rift71-open\s*\{display:none!important\}/);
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
  assert.match(css, /@media\(max-width:650px\)/);
});
