'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { googleDesktopLogin, redeemCode } = require('./google-oauth.cjs');
const {parseDesktopOAuthJson, getStoredDesktopSecret, storeDesktopSecret} = require('./google-oauth-local.cjs');
const {mkdtempSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');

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

test('Public desktop PKCE never bundles or sends a client secret', async () => {
  await googleDesktopLogin({
    clientId, timeoutMs: 3000,
    openExternal: async url => {
      const oauth = new URL(url);
      assert.ok(!oauth.searchParams.has('client_secret'));
      const address = new URL(oauth.searchParams.get('redirect_uri'));
      address.searchParams.set('state', oauth.searchParams.get('state'));
      address.searchParams.set('code', 'freshcode');
      await fetch(address.toString());
    },
    exchange: async ({clientSecret, code}) => {
      assert.equal(clientSecret, undefined);
      assert.equal(code, 'freshcode');
      return {idToken:'google-id-token-for-firebase'};
    },
  });
  await assert.rejects(redeemCode({
    code:'code', clientId, nonce:'nonce',
    redirectUri:'http://127.0.0.1:1234/oauth/callback',
    codeVerifier:'verifier',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      assert.equal(options.body.has('client_secret'), false);
      assert.equal(options.body.get('code_verifier'), 'verifier');
      assert.equal(options.body.get('redirect_uri'), 'http://127.0.0.1:1234/oauth/callback');
      return {ok:false, status:400, json:async()=>({error:'invalid_grant'})};
    },
  }), /invalid_grant/);
});

test('A desktop JSON selected by the player matches the public client ID', () => {
  const json = JSON.stringify({installed:{client_id:clientId,client_secret:'LOCAL_TEST_VALUE',
    auth_uri:'https://accounts.google.com/o/oauth2/auth'}});
  assert.equal(parseDesktopOAuthJson(json,clientId).clientSecret,'LOCAL_TEST_VALUE');
  assert.throws(()=>parseDesktopOAuthJson('{broken',clientId),/JSON válido/);
  assert.throws(()=>parseDesktopOAuthJson(JSON.stringify({web:{client_id:clientId}}),clientId),/Aplicación de escritorio/);
  assert.throws(()=>parseDesktopOAuthJson(JSON.stringify({installed:{client_id:'other',client_secret:'x'}}),clientId),/otro cliente/);
  assert.throws(()=>parseDesktopOAuthJson(JSON.stringify({installed:{client_id:clientId}}),clientId),/credencial necesaria/);
});

test('A locally selected desktop secret is encrypted at rest, never in a build', () => {
  const folder=mkdtempSync(path.join(tmpdir(),'anime-rift-google-local-'));
  const safeStorage={isEncryptionAvailable:()=>true,
    encryptString:value=>Buffer.from('encrypted:'+Buffer.from(value).toString('base64')),
    decryptString:buffer=>Buffer.from(buffer.toString().slice('encrypted:'.length),'base64').toString('utf8')};
  try {
    assert.equal(getStoredDesktopSecret({userDataPath:folder,safeStorage}),null);
    assert.equal(storeDesktopSecret({userDataPath:folder,safeStorage,clientSecret:'TEST_ONLY_LOCAL'}),true);
    assert.equal(getStoredDesktopSecret({userDataPath:folder,safeStorage}),'TEST_ONLY_LOCAL');
    assert.equal(getStoredDesktopSecret({userDataPath:folder,safeStorage:{isEncryptionAvailable:()=>false}}),null);
    assert.equal(storeDesktopSecret({userDataPath:folder,safeStorage:{isEncryptionAvailable:()=>false},clientSecret:'TEST'}),false);
  } finally { rmSync(folder,{recursive:true,force:true}); }
});

test("An imported desktop credential is used only in Google's token POST", async () => {
  const secret='PRIVATE_LOCAL_TEST';
  await redeemCode({code:'good-code',clientId,clientSecret:secret,nonce:'test-nonce',
    redirectUri:'http://127.0.0.1:14322/oauth/callback',codeVerifier:'pkce-verifier',
    fetchImpl:async(url,options)=>{
      assert.equal(url,'https://oauth2.googleapis.com/token');
      assert.equal(options.body.get('client_secret'),secret);
      assert.equal(options.body.get('code_verifier'),'pkce-verifier');
      return {ok:false,status:400,json:async()=>({error:'invalid_grant'})};
    }}).then(()=>assert.fail('Se esperaba un rechazo del código de prueba'),error=>assert.match(error.message,/invalid_grant/));
});


