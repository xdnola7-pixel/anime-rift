'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {mkdtempSync,writeFileSync,rmSync}=require('node:fs');
const path=require('node:path');
const {tmpdir}=require('node:os');
const {googleBrowserLogin,isGoogleIdToken}=require('./google-web-oauth.cjs');

const testToken=['a'.repeat(40),'b'.repeat(52),'c'.repeat(48)].join('.');

function fixture() {
  const folder=mkdtempSync(path.join(tmpdir(),'rift-browser-google-'));
  const bundlePath=path.join(folder,'bridge.js');
  writeFileSync(bundlePath,'/* public test bundle: no credentials */');
  return {bundlePath,cleanup:()=>rmSync(folder,{recursive:true,force:true})};
}

test('the desktop browser bridge opens localhost and returns a Google token without a JSON file',async()=>{
  const f=fixture();
  try {
    const result=await googleBrowserLogin({bundlePath:f.bundlePath,timeoutMs:3000,
      openExternal:async uri=>{
        const url=new URL(uri);
        assert.equal(url.hostname,'localhost');
        assert.ok(url.searchParams.get('state').length>=40);
        const page=await fetch(uri);
        assert.equal(page.status,200);
        const csp=page.headers.get('content-security-policy');
        assert.match(csp,/script-src 'self' https:\/\/apis\.google\.com/);
        assert.doesNotMatch(csp,/script-src[^;]*unsafe-(?:eval|inline)/);
        assert.match(await page.text(),/Continuar con Google/);
        const bundle=await fetch(new URL('/bridge.js',uri));
        assert.equal(bundle.status,200);
        assert.match(await bundle.text(),/public test bundle/);
        const response=await fetch(new URL('/complete',uri),{
          method:'POST',headers:{'Content-Type':'application/json',Origin:url.origin},
          body:JSON.stringify({state:url.searchParams.get('state'),idToken:testToken}),
        });
        assert.equal(response.status,200);
      }});
    assert.equal(result.idToken,testToken);
  } finally {f.cleanup();}
});

test('the loopback handler rejects forged origin and state before accepting the real browser',async()=>{
  const f=fixture();
  try {
    const result=await googleBrowserLogin({bundlePath:f.bundlePath,timeoutMs:3000,
      openExternal:async uri=>{
        const url=new URL(uri),route=new URL('/complete',uri);
        const headers={'Content-Type':'application/json',Origin:url.origin};
        const forged=await fetch(route,{method:'POST',headers:{...headers,Origin:'https://evil.example'},
          body:JSON.stringify({state:url.searchParams.get('state'),idToken:testToken})});
        assert.equal(forged.status,403);
        const wrongState=await fetch(route,{method:'POST',headers,
          body:JSON.stringify({state:'wrong',idToken:testToken})});
        assert.equal(wrongState.status,403);
        const valid=await fetch(route,{method:'POST',headers,
          body:JSON.stringify({state:url.searchParams.get('state'),idToken:testToken})});
        assert.equal(valid.status,200);
      }});
    assert.equal(result.idToken,testToken);
  } finally {f.cleanup();}
});

test('the bridge rejects malformed tokens and eventually times out safely',async()=>{
  const f=fixture();
  try {
    assert.equal(isGoogleIdToken('not-a-jwt'),false);
    assert.equal(isGoogleIdToken(testToken),true);
    await assert.rejects(()=>googleBrowserLogin({bundlePath:f.bundlePath,timeoutMs:90,
      openExternal:async uri=>{
        const url=new URL(uri);
        const response=await fetch(new URL('/complete',uri),{
          method:'POST',headers:{'Content-Type':'application/json',Origin:url.origin},
          body:JSON.stringify({state:url.searchParams.get('state'),idToken:'nope'}),
        });
        assert.equal(response.status,403);
      }}),/Se agotó el tiempo/);
  } finally {f.cleanup();}
});
