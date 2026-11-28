'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { googleDesktopLogin, redeemCode } = require('./google-oauth.cjs');

const clientId = '1234567890-testdesktop.apps.googleusercontent.com';

test('Google desktop OAuth opens system browser with PKCE, nonce, state and loopback', async () => {
  let opened;
  const result = await googleDesktopLogin({
    clientId,
    timeoutMs: 3000,
    openExternal: async url => {
      opened = new URL(url);
      assert.equal(opened.hostname, 'accounts.google.com');
      assert.equal(opened.searchParams.get('code_challenge_method'), 'S256');
      const redirect = new URL(opened.searchParams.get('redirect_uri'));
      assert.equal(redirect.hostname, '127.0.0.1');
      const wrong = await fetch(redirect.toString() + '?state=wrong&code=stolen');
      assert.equal(wrong.status, 400);
      redirect.searchParams.set('state', opened.searchParams.get('state'));
      redirect.searchParams.set('code', 'goodcode');
      const response = await fetch(redirect.toString());
      assert.equal(response.status, 200);
    },
    exchange: async ({ code, codeVerifier, nonce, redirectUri }) => {
      assert.equal(code, 'goodcode');
      assert.ok(nonce.length >= 32);
      assert.match(redirectUri, /^http:\/\/127\.0\.0\.1:\d+\/oauth\/callback$/);
      assert.equal(createHash('sha256').update(codeVerifier).digest('base64url'),
        opened.searchParams.get('code_challenge'));
      return { idToken: 'firebase-will-verify' };
    },
  });
  assert.equal(result.idToken, 'firebase-will-verify');
});

test('No desktop client ID fails before opening a browser', async () => {
  let calls = 0;
  await assert.rejects(() => googleDesktopLogin({clientId: '', openExternal: () => {calls++;}}), /ID público/);
  assert.equal(calls, 0);
});

test('Google cancellation is communicated and cannot authenticate', async () => {
  await assert.rejects(() => googleDesktopLogin({
    clientId,
    timeoutMs: 3000,
    openExternal: async url => {
      const address = new URL(new URL(url).searchParams.get('redirect_uri'));
      address.searchParams.set('state', new URL(url).searchParams.get('state'));
      address.searchParams.set('error', 'access_denied');
      await fetch(address.toString());
    },
  }), /canceló/);
});

test('Token exchange checks ID token audience and session nonce before passing to Firebase', async () => {
  const nonce = 'random-nonce';
  const token = claims => {
    const part = value => Buffer.from(JSON.stringify(value)).toString('base64url');
    return `${part({alg:'RS256'})}.${part(claims)}.signature`;
  };
  const claims = { aud: clientId, iss: 'https://accounts.google.com', nonce,
    exp: Math.floor(Date.now()/1000) + 600 };
  const options = {code:'abc', clientId, redirectUri:'http://127.0.0.1:5000/oauth/callback',codeVerifier:'verifier',nonce};
  const good = await redeemCode({...options, fetchImpl: async () => ({ok:true,json:async()=>({id_token:token(claims)})})});
  assert.match(good.idToken, /\./);
  await assert.rejects(() => redeemCode({...options,
    fetchImpl: async () => ({ok:true,json:async()=>({id_token:token({...claims, nonce:'other'})})})
  }), /no corresponde/);
  await assert.rejects(() => redeemCode({...options,
    fetchImpl: async () => ({ok:true,json:async()=>({id_token:token({...claims, aud:'other'})})})
  }), /no corresponde/);
});

test('Google token exchange reports a safe OAuth error code without exposing response details', async () => {
  const options = {
    code:'a-code', clientId, redirectUri:'http://127.0.0.1:5000/oauth/callback',
    codeVerifier:'a-code-verifier', nonce:'a-nonce',
  };
  await assert.rejects(() => redeemCode({
    ...options,
    fetchImpl: async () => ({
      ok: false, status: 401,
      json: async () => ({error:'invalid_client', error_description:'PRIVATE_DETAIL_DO_NOT_DISPLAY'}),
    }),
  }), error => /invalid_client; HTTP 401/.test(error.message) &&
    !error.message.includes('PRIVATE_DETAIL_DO_NOT_DISPLAY'));
  await assert.rejects(() => redeemCode({
    ...options,
    fetchImpl: async () => ({
      ok: false, status: 400,
      json: async () => ({error:'invalid_grant', error_description:'private authorization code'}),
    }),
  }), /invalid_grant; HTTP 400/);
});

test('Desktop credential is sent only in token exchange, never in browser URL', async () => {
  const secret = 'TEST_ONLY_DESKTOP_SECRET';
  await googleDesktopLogin({
    clientId, clientSecret: secret, timeoutMs: 3000,
    openExternal: async url => {
      assert.ok(!url.includes(secret));
      const oauth = new URL(url);
      const address = new URL(oauth.searchParams.get('redirect_uri'));
      address.searchParams.set('state', oauth.searchParams.get('state'));
      address.searchParams.set('code', 'freshcode');
      await fetch(address.toString());
    },
    exchange: async ({clientSecret, code}) => {
      assert.equal(clientSecret, secret);
      assert.equal(code, 'freshcode');
      return {idToken:'google-id-token-for-firebase'};
    },
  });
  const result = await assert.rejects(redeemCode({
    code:'code', clientId, clientSecret:secret, nonce:'nonce',
    redirectUri:'http://127.0.0.1:1234/oauth/callback',
    codeVerifier:'verifier',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      assert.ok(!String(url).includes(secret));
      assert.equal(options.body.get('client_secret'), secret);
      assert.equal(options.body.get('code_verifier'), 'verifier');
      assert.equal(options.body.get('redirect_uri'), 'http://127.0.0.1:1234/oauth/callback');
      return {ok:false, status:400, json:async()=>({error:'invalid_grant'})};
    },
  }), /invalid_grant/);
});
