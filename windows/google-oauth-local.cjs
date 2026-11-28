'use strict';

const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const path = require('node:path');

const DESKTOP_ID = /^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/;
const STORAGE_FILE = 'google-oauth-device.bin';

function parseDesktopOAuthJson(contents, expectedClientId) {
  if (typeof contents !== 'string' || Buffer.byteLength(contents, 'utf8') > 16384) {
    throw new Error('El archivo OAuth es demasiado grande o no es texto JSON.');
  }
  let doc;
  try { doc = JSON.parse(contents); }
  catch { throw new Error('El archivo seleccionado no contiene JSON válido.'); }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc) || !doc.installed) {
    throw new Error('Selecciona el JSON de Google Cloud de tipo Aplicación de escritorio, no el de Android ni Web.');
  }
  const { client_id: id, client_secret: secret } = doc.installed;
  if (!DESKTOP_ID.test(String(id || '')) || id !== expectedClientId) {
    throw new Error('El JSON pertenece a otro cliente OAuth. Selecciona Anime Rift Windows.');
  }
  if (typeof secret !== 'string' || !secret.trim() || secret.length > 2048) {
    throw new Error('El JSON de escritorio no contiene la credencial necesaria.');
  }
  return { clientId:id, clientSecret:secret };
}

function secretPath(userDataPath) {
  return path.join(userDataPath, STORAGE_FILE);
}

function getStoredDesktopSecret({userDataPath, safeStorage}) {
  if (!safeStorage?.isEncryptionAvailable?.()) return null;
  try {
    const blob = readFileSync(secretPath(userDataPath));
    if (blob.length > 8192 || blob.length < 10) return null;
    const value = safeStorage.decryptString(blob);
    return typeof value === 'string' && value.length > 0 && value.length <= 2048 ? value : null;
  } catch { return null; }
}

function storeDesktopSecret({userDataPath, safeStorage, clientSecret}) {
  if (!safeStorage?.isEncryptionAvailable?.()) return false;
  if (typeof clientSecret !== 'string' || !clientSecret || clientSecret.length > 2048) return false;
  const encrypted = safeStorage.encryptString(clientSecret);
  mkdirSync(userDataPath, {recursive:true});
  writeFileSync(secretPath(userDataPath), encrypted, {mode:0o600});
  return true;
}

module.exports = {parseDesktopOAuthJson, getStoredDesktopSecret, storeDesktopSecret};
