import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { installV71, validServerUrl, V71_MARKER } from './install.mjs';

test('V71 installs public lobby resources in PC and Android exactly once', () => {
  for (const platform of ['pc', 'cel']) {
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'rift-v71-'));
    try {
      const index = path.join(tmp, 'index.html');
      writeFileSync(index, '<html><head><!-- ANIME-RIFT-V70-COMBAT-PROGRESSION --></head><body><script>const WORLD_WIDTH = 3600;</script></body></html>');
      assert.equal(installV71({ index, platform, serverUrl: 'wss://rooms.example.com/ws' }), true);
      assert.equal(installV71({ index, platform, serverUrl: 'wss://rooms.example.com/ws' }), false);
      const html = readFileSync(index, 'utf8');
      assert.equal(html.split(V71_MARKER).length - 1, 1);
      assert.match(html, /v71\/client\.js/);
      assert.match(html, /v71\/maps\.js/);
      assert.match(html, /v71\/impact\.js/);
      assert.match(html, /v71\/rewards\.js/);
      assert.match(html, /v71\/online\.js/);
      assert.match(html, /const WORLD_WIDTH = 4800;/);
      assert.doesNotMatch(html, /const WORLD_WIDTH = 3600;/);
      assert.match(html, /v71\/v71\.css/);
      for (const name of ['client.js', 'config.js', 'v71.css', 'maps.js', 'impact.js', 'rewards.js', 'online.js', 'online-backdrop.webp']) {
        assert.equal(existsSync(path.join(tmp, 'v71', name)), true);
      }
      const config = readFileSync(path.join(tmp, 'v71', 'config.js'), 'utf8');
      assert.match(config, /wss:\/\/rooms\.example\.com\/ws/);
      assert.doesNotMatch(config, /client_secret|PRIVATE_KEY|BEGIN PRIVATE KEY/i);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  }
});

test('only encrypted public servers or local test URLs are bundled', () => {
  for (const url of ['', 'wss://online.example.com', 'wss://online.example.com/ws', 'ws://localhost:8787']) {
    assert.equal(validServerUrl(url), true, url);
  }
  for (const url of ['ws://public.example.com', 'https://online.example.com', 'wss://a.example.com/?token=x',
    'wss://a.example.com@evil.com', 'javascript:alert(1)']) {
    assert.equal(validServerUrl(url), false, url);
  }
});

test('both native platforms expose Firebase ID tokens without storing them in URLs', () => {
  const windows = readFileSync(new URL('../../windows/auth/firebase-pc.mjs', import.meta.url), 'utf8');
  const android = readFileSync(new URL('../../android-app/auth/native-google.mjs', import.meta.url), 'utf8');
  assert.match(windows, /async getMultiplayerToken\(\)/);
  assert.match(windows, /getIdToken\(\)/);
  assert.match(android, /async getMultiplayerToken\(\)/);
  assert.match(android, /firebase\.getIdToken\(\)/);
  const client = readFileSync(new URL('./client.js', import.meta.url), 'utf8');
  assert.match(client, /type: 'auth', token/);
  assert.doesNotMatch(client, /localStorage\.setItem\([^\n]*token/);
});
