import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { installV69 } from './install.mjs';

test('inserts the access layer once, leaving original game HTML intact', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'rift-v69-'));
  try {
    const index = path.join(folder, 'index.html');
    const source = '<!doctype html><html><head><title>V68</title></head><body><div id="game">V68</div></body></html>';
    writeFileSync(index, source);
    assert.equal(installV69({ index, platform: 'cel' }), true);
    const output = readFileSync(index, 'utf8');
    assert.match(output, /v69\/access\.css/);
    assert.match(output, /v69\/access\.js/);
    assert.match(output, /v69\/accounts\.css/);
    assert.match(output, /v69\/engine-sync\.js/);
    assert.match(output, /v69\/accounts\.js/);
    assert.match(output, /v69\/google-native\.js/);
    assert.doesNotMatch(output, /v69\/firebase-pc\.js/);
    assert.match(output, /<div id="game">V68<\/div>/);
    assert.equal(existsSync(path.join(folder, 'v69', 'access.css')), true);
    assert.equal(existsSync(path.join(folder, 'v69', 'accounts.js')), true);
    assert.equal(installV69({ index, platform: 'cel' }), false);
    assert.equal(readFileSync(index, 'utf8'), output);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('Windows loads real account bridge and cloud saves without changing V68 markup', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'rift-v69-pc-'));
  try {
    const index = path.join(folder, 'index.html');
    writeFileSync(index, '<html><head></head><body><main id="game">V68</main></body></html>');
    assert.equal(installV69({ index, platform: 'pc' }), true);
    const output = readFileSync(index, 'utf8');
    assert.match(output, /v69\/firebase-pc\.js/);
    assert.match(output, /v69\/accounts\.css/);
    assert.match(output, /v69\/accounts\.js/);
    assert.match(output, /v69\/engine-sync\.js/);
    assert.doesNotMatch(output, /v69\/google-native\.js/);
    assert.match(output, /<main id="game">V68<\/main>/);
    assert.equal(existsSync(path.join(folder, 'v69', 'accounts.js')), true);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('refuses invalid HTML and unknown platforms', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'rift-v69-'));
  try {
    const index = path.join(folder, 'index.html');
    writeFileSync(index, '<html><body>broken</body></html>');
    assert.throws(() => installV69({ index, platform: 'pc' }), /estructura requerida/);
    assert.throws(() => installV69({ index, platform: 'xbox' }), /Plataforma/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
