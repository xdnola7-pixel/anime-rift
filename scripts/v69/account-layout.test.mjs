import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.dirname(fileURLToPath(import.meta.url));
const accounts = readFileSync(path.join(folder, 'assets', 'accounts.js'), 'utf8');
const access = readFileSync(path.join(folder, 'assets', 'access.js'), 'utf8');
const styles = readFileSync(path.join(folder, 'assets', 'accounts.css'), 'utf8');

test('Google stays on access and password registration is inside Perfil > Cuenta', () => {
  assert.match(access, /id="ar-v69-google-button"/);
  assert.doesNotMatch(accounts, /google\.after\(holder\)/);
  assert.doesNotMatch(accounts, /function loginForm\(/);
  assert.match(accounts, /class="ar-v69-account-password-form"/);
  assert.match(accounts, /data-guest-only/);
  assert.match(accounts, /attachProfilePanel\(\)/);
  assert.match(accounts, /\[data-account-google\]/);
  assert.match(styles, /\.ar-v69-account-password-form/);
});
