'use strict';

const { createServer } = require('node:http');
const { randomBytes, createHash } = require('node:crypto');

const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const CLIENT_ID = /^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/;

function freshNonce() { return randomBytes(32).toString('base64url'); }

async function redeemCode({ code, clientId, clientSecret, redirectUri, codeVerifier, nonce, fetchImpl = fetch }) {
  const form = new URLSearchParams({
    client_id: clientId, code, code_verifier: codeVerifier,
    redirect_uri: redirectUri, grant_type: 'authorization_code',
  });
  // Google documents this as optional for desktop PKCE, but a desktop OAuth
  // client may be issued a client_secret. Use it only in the token POST body.
  // Never append it to an authorization URL or print it to logs.
  if (typeof clientSecret === 'string' && clientSecret) form.set('client_secret', clientSecret);
  const response = await fetchImpl(GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  });
  const result = await response.json();
  if (!response.ok || typeof result?.id_token !== 'string') {
    // Google returns a short OAuth error code (for example invalid_grant or
    // invalid_client). Show only that code and HTTP status, never raw provider
    // details, tokens, authorization codes, or request URLs.
    const providerCode = typeof result?.error === 'string' &&
      /^[a-z][a-z0-9_]{1,63}$/.test(result.error) ? result.error : 'respuesta_invalida';
    const httpStatus = Number.isInteger(response.status) ? response.status : 0;
    throw new Error(`Google rechazó el acceso (${providerCode}; HTTP ${httpStatus}).`);
  }
  const segments = result.id_token.split('.');
  let claims;
  try { claims = JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf8')); }
  catch { throw new Error('Google devolvió un token ilegible.'); }
  // This checks the flow binding, not the token signature. Firebase verifies
  // the token on signInWithCredential before treating it as authenticated.
  if (claims.aud !== clientId || claims.nonce !== nonce ||
      !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) ||
      !Number.isFinite(claims.exp) || claims.exp <= Date.now() / 1000) {
    throw new Error('La respuesta de Google no corresponde a esta sesión.');
  }
  return { idToken: result.id_token };
}

async function googleDesktopLogin({ clientId, clientSecret, openExternal, exchange = redeemCode, timeoutMs = 180000 }) {
  if (!CLIENT_ID.test(String(clientId || ''))) {
    throw new Error('Falta configurar el ID público del cliente OAuth Desktop de Google para Windows.');
  }
  if (typeof openExternal !== 'function') throw new Error('No se puede abrir el navegador del sistema.');
  const state = freshNonce();
  const nonce = freshNonce();
  const codeVerifier = freshNonce();
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url');
  let acceptCode;
  let rejectCode;
  const callback = new Promise((resolve, reject) => { acceptCode = resolve; rejectCode = reject; });
  // The browser can return before shell.openExternal settles; attach a rejection
  // handler now, while still propagating the rejection through Promise.race.
  callback.catch(() => {});
  const server = createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    if (req.method !== 'GET' || url.pathname !== '/oauth/callback' || url.searchParams.get('state') !== state) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Solicitud no válida.');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><html lang="es"><meta charset="utf-8"><title>Anime Rift</title>' +
      '<body style="background:#171321;color:white;font:20px system-ui;padding:40px">' +
      '<h1>Anime Rift</h1><p>Ya puedes volver al juego y cerrar esta pestaña.</p></body></html>');
    if (url.searchParams.has('error')) rejectCode(new Error('Google canceló el inicio de sesión.'));
    else if (!url.searchParams.get('code')) rejectCode(new Error('Google no devolvió un código de acceso.'));
    else acceptCode(url.searchParams.get('code'));
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const redirectUri = `http://127.0.0.1:${server.address().port}/oauth/callback`;
  const url = new URL(GOOGLE_AUTH);
  for (const [name, value] of Object.entries({
    client_id: clientId, redirect_uri: redirectUri, response_type: 'code',
    scope: 'openid email profile', state, nonce,
    code_challenge: codeChallenge, code_challenge_method: 'S256',
    prompt: 'select_account',
  })) url.searchParams.set(name, value);
  let timer;
  const expired = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Se agotó el tiempo para entrar con Google.')), timeoutMs);
  });
  try {
    await openExternal(url.toString());
    const code = await Promise.race([callback, expired]);
    return await exchange({ code, clientId, clientSecret, redirectUri, codeVerifier, nonce });
  } finally {
    clearTimeout(timer);
    // A callback rejection and an openExternal rejection must not leak a pending promise.
    callback.catch(() => {});
    server.close();
  }
}

module.exports = { googleDesktopLogin, redeemCode };
