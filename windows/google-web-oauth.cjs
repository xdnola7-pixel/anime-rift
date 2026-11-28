'use strict';

const {createServer} = require('node:http');
const {readFileSync} = require('node:fs');
const {randomBytes} = require('node:crypto');

const PAGE = `<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Conectar Google · Anime Rift</title>
<style>
  :root{color-scheme:dark}*{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,Arial,sans-serif;
    background:radial-gradient(ellipse at 20% 15%,#6e3ca766,transparent 54%),
    radial-gradient(ellipse at 90% 85%,#d0508c30,transparent 50%),#100d1e;color:#f9f5ff}
  .shell{width:min(92vw,490px);padding:36px;border:1px solid #c18dff8c;border-radius:22px;
    background:#191329e8;box-shadow:0 20px 100px #0009,inset 0 1px #ffffff16}
  .eyebrow{font-size:11px;letter-spacing:.18em;color:#cfabff;font-weight:900}
  h1{font-size:clamp(26px,5vw,36px);line-height:1.1;margin:13px 0;font-weight:1000}
  p{color:#c7bcd7;line-height:1.6;font-size:14px;margin:0 0 23px}
  button{width:100%;cursor:pointer;padding:16px 18px;border-radius:12px;border:1px solid #efdcff;
    background:linear-gradient(120deg,#f6e6ff,#d5bdff);color:#241538;font:900 15px system-ui}
  button:hover:not(:disabled){background:#fff}button:disabled{opacity:.55;cursor:wait}
  #status{min-height:46px;margin-top:18px;color:#ebd5ff;font-size:13px;line-height:1.5}
  body.finished button{display:none}body.finished #status{color:#9dffc8}
  footer{border-top:1px solid #ffffff1c;padding-top:15px;margin-top:20px;color:#9786ae;font-size:11px}
</style>
<main class="shell"><span class="eyebrow">✦ PORTAL DE ACCESO · PC</span>
<h1>Vuelve a la grieta.</h1>
<p>Conecta tu cuenta de Google a Anime Rift. Tu navegador se encargará de iniciar sesión; no necesitas descargar archivos.</p>
<button id="googleButton" type="button">Continuar con Google</button>
<div id="status" role="status" aria-live="polite">Pulsa para elegir tu cuenta.</div>
<footer>Conexión temporal y local · Puedes cerrar esta pestaña después.</footer></main>
<script src="/bridge.js" defer></script></html>`;

function isGoogleIdToken(token) {
  return typeof token === 'string' && token.length >= 80 && token.length <= 16384 &&
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token);
}

async function googleBrowserLogin({openExternal, bundlePath, timeoutMs = 180000}) {
  if (typeof openExternal !== 'function') throw new Error('No se pudo abrir el navegador del sistema.');
  const javascript = readFileSync(bundlePath);
  const state = randomBytes(32).toString('base64url');
  let resolveResult, rejectResult, timer;
  const callback = new Promise((resolve,reject)=>{resolveResult=resolve;rejectResult=reject;});
  callback.catch(()=>{});
  let port = 0;
  const server = createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    const fail=(status,message)=>{
      res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'});
      res.end(message);
    };
    if (req.headers.host !== `localhost:${port}`) return fail(403,'Dirección no permitida.');
    const url = new URL(req.url||'/',`http://localhost:${port}`);
    if (req.method==='GET' && url.pathname==='/' && url.searchParams.get('state')===state) {
      // Firebase signInWithPopup dynamically loads Google's GAPI iframe loader
      // from apis.google.com. Blocking that script leaves the browser on
      // auth/internal-error before Google can open the account chooser.
      // Only our bundled script and Google's official GAPI host may execute.
      res.setHeader('Content-Security-Policy',"default-src 'self' https:; script-src 'self' https://apis.google.com; style-src 'unsafe-inline'; connect-src 'self' https:; frame-src https:; img-src 'self' https: data:");
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(PAGE);return;
    }
    if(req.method==='GET'&&url.pathname==='/bridge.js') {
      res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8'});res.end(javascript);return;
    }
    if(req.method==='GET'&&url.pathname==='/favicon.ico') {res.writeHead(204);res.end();return;}
    if(req.method!=='POST'||url.pathname!=='/complete')return fail(404,'Ruta no disponible.');
    if(req.headers.origin!==`http://localhost:${port}`||req.headers['content-type']?.split(';')[0]!=='application/json') {
      return fail(403,'Origen no permitido.');
    }
    let body='',overLimit=false;
    req.on('data',chunk=>{
      body+=chunk.toString('utf8');
      if(body.length>20000){overLimit=true;req.destroy();}
    });
    req.on('end',()=>{
      if(overLimit)return;
      let payload;
      try{payload=JSON.parse(body)}catch{return fail(400,'Solicitud no válida.');}
      if(payload?.state!==state||!isGoogleIdToken(payload?.idToken))return fail(403,'Sesión no válida.');
      res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});
      res.end('{"ok":true}');
      resolveResult({idToken:payload.idToken});
    });
    req.on('error',()=>{});
  });
  try {
    await new Promise((resolve,reject)=>{
      server.once('error',reject);
      server.listen(0,'localhost',resolve);
    });
    port=server.address().port;
    const wait=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('Se agotó el tiempo para iniciar con Google.')),timeoutMs);
    });
    await openExternal(`http://localhost:${port}/?state=${state}`);
    return await Promise.race([callback,wait]);
  } finally {
    clearTimeout(timer);
    callback.catch(()=>{});
    server.close();
  }
}

module.exports={googleBrowserLogin,isGoogleIdToken};
