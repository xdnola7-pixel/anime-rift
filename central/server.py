"""Central de publicaciones de Anime Rift. Python 3.11+."""
import base64, datetime, hashlib, hmac, json, os, re, secrets, sqlite3, time
from pathlib import Path
from urllib.parse import urlencode
import requests
from flask import Flask, abort, jsonify, redirect, request, session, send_from_directory

app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get('SESSION_SECRET') or secrets.token_hex(32)
app.config.update(SESSION_COOKIE_SECURE=True, SESSION_COOKIE_HTTPONLY=True,
                  SESSION_COOKIE_SAMESITE='Lax', MAX_CONTENT_LENGTH=100000)
repo = 'xdnola7-pixel/anime-rift'
owner = 239892810
root = Path(__file__).resolve().parent
database = os.environ.get('DATABASE_PATH', ':memory:')
api = 'https://api.github.com/repos/' + repo
client_id = os.getenv('GH_CLIENT_ID', '').strip()
legacy_id = os.getenv('GH', '').strip()
if not client_id and re.fullmatch(r'(?:Ov23li[A-Za-z0-9]{14}|[0-9a-fA-F]{20})', legacy_id):
    client_id = legacy_id
callback_url = os.getenv('CALLBACK_URL', 'https://anime-rift-central.onrender.com/callback')
def login_ready():
    return bool(client_id and os.getenv('GH_CLIENT_SECRET'))
fields = ['nombre','novedades','contenido','mejoras','buffs','nerfs','correcciones','anuncios']
platforms = {'windows':'.exe','android':'.apk','web':'.zip'}
def db():
    cx = sqlite3.connect(database, timeout=20)
    cx.row_factory = sqlite3.Row
    return cx
def initialize():
  with db() as cx:
    cx.executescript("""CREATE TABLE IF NOT EXISTS drafts(id INTEGER PRIMARY KEY, body TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, body TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS policy(id INTEGER PRIMARY KEY CHECK(id=1), active INTEGER, required INTEGER DEFAULT 0, maintenance INTEGER DEFAULT 0);
    INSERT OR IGNORE INTO policy(id) VALUES(1);""")

if database != ':memory:': initialize()

@app.get('/health')
def health(): return jsonify(service='anime-rift-central', required_allowed=False)

def configured():
    return all(os.environ.get(k) for k in ('SESSION_SECRET','GH_READ_TOKEN','DATABASE_PATH','GAME_PROTOCOL')) and login_ready() and database != ':memory:'

def gh(path, stream=False):
    r = requests.get(api+path, headers={'Authorization':'Bearer '+os.environ['GH_READ_TOKEN'],
        'Accept':'application/octet-stream' if stream else 'application/vnd.github+json'}, stream=stream, timeout=(5,90))
    r.raise_for_status()
    return r
@app.before_request
def protect():
    if request.path in ('/','/admin') and session.get('owner') != owner: return redirect('/login')
    if request.path in ('/login','/callback') and not login_ready(): return 'Anime Rift · Central de actualizaciones. Configuración privada del propietario pendiente.',503
    if not configured() and request.path=='/v1/channel': return jsonify(required=False,maintenance=False,id=None,release=None)
    if not configured() and request.path not in ('/health','/login','/callback','/admin','/admin/state'): abort(503)
    if request.path.startswith('/admin'):
        if session.get('owner') != owner: abort(401)
        if request.method != 'GET' and not hmac.compare_digest(request.headers.get('X-Rift-CSRF',''),session['csrf']): abort(403)

@app.after_request
def headers(resp):
    resp.headers['Cache-Control']='no-store'
    resp.headers['X-Content-Type-Options']='nosniff'
    resp.headers['Referrer-Policy']='no-referrer'
    resp.headers['X-Frame-Options']='DENY'
    if request.path.startswith('/v1/'): resp.headers['Access-Control-Allow-Origin']='*'
    return resp

@app.get('/login')
def login():
    session.clear()
    session['state']=secrets.token_urlsafe(32)
    return redirect('https://github.com/login/oauth/authorize?'+urlencode({'client_id':client_id,'state':session['state'],'redirect_uri':callback_url}))
@app.get('/callback')
def callback():
    state=session.pop('state',None)
    if not state or not hmac.compare_digest(state,request.args.get('state','')): abort(403)
    r=requests.post('https://github.com/login/oauth/access_token',json={'client_id':client_id,'client_secret':os.environ['GH_CLIENT_SECRET'],'code':request.args.get('code'),'redirect_uri':callback_url},headers={'Accept':'application/json'},timeout=15)
    token=r.json().get('access_token')
    if not token: abort(403)
    user=requests.get('https://api.github.com/user',headers={'Authorization':'Bearer '+token},timeout=15).json()
    if user.get('id')!=owner: abort(403)
    session.clear()
    session.update(owner=owner,csrf=secrets.token_urlsafe(32))
    return redirect('/admin')
@app.get('/admin')
def panel(): return send_from_directory(root/'public','admin.html')
@app.get('/admin/state')
def state():
    if not configured():
        return jsonify(csrf=session['csrf'], drafts=[], history=[], policy=dict(active=None,required=False,maintenance=False))
    with db() as cx:
        items=lambda table:[dict(id=row['id'],**json.loads(row['body'])) for row in cx.execute('SELECT * FROM '+table+' ORDER BY id DESC')]
        return jsonify(csrf=session['csrf'],drafts=items('drafts'),history=items('history'),policy=dict(cx.execute('SELECT * FROM policy').fetchone()))
@app.get('/admin/releases')
def releases():
    rows=[]
    for page in range(1,101):
        batch=gh('/releases?per_page=100&page='+str(page)).json()
        rows.extend({'id':r['id'],'tag':r['tag_name']} for r in batch if not r['draft'])
        if len(batch)<100: break
    return jsonify(rows)
def clean(data):
    doc={k:str(data.get(k,''))[:5000] for k in fields}
    if not doc['nombre'].strip(): abort(400,'Falta el nombre')
    doc['release']=int(data['release'])
    doc['image']=str(data.get('image',''))[:2048]
    if doc['image'] and not doc['image'].startswith('https://'): abort(400)
    return doc
@app.post('/admin/draft')
def draft():
    data=request.get_json()
    doc=clean(data)
    with db() as cx:
        if data.get('id'):
            if not cx.execute('UPDATE drafts SET body=? WHERE id=?',(json.dumps(doc),int(data['id']))).rowcount: abort(404)
            ident=data['id']
        else: ident=cx.execute('INSERT INTO drafts(body) VALUES(?)',(json.dumps(doc),)).lastrowid
    return jsonify(id=ident)
def inspect(doc):
    r=gh('/releases/'+str(doc['release'])).json()
    tag=r['tag_name']
    if r['draft'] or not re.fullmatch(r'v[1-9]\d*\.\d+\.\d+',tag): abort(422,'Usa un release publicado vX.Y.Z')
    assets={a['name']:a for a in r['assets'] if a['state']=='uploaded'}
    if 'rift-build.json' not in assets: abort(422,'Falta rift-build.json')
    m=gh('/releases/assets/'+str(assets['rift-build.json']['id']),True).json()
    if m['version']!=tag[1:] or m['package']!='com.animerift.p86' or m['protocol']!=int(os.environ['GAME_PROTOCOL']): abort(422,'Compilación incompatible')
    files={}
    for system,suffix in platforms.items():
        entry=m['files'][system]
        a=assets.get(entry['name'])
        if not a or not a['name'].lower().endswith(suffix) or not a['size']: abort(422,'Falta '+system)
        digest=hashlib.sha256()
        strong=hashlib.sha512()
        length=0
        with gh('/releases/assets/'+str(a['id']),True) as stream:
            for chunk in stream.iter_content(1048576): digest.update(chunk); strong.update(chunk); length+=len(chunk)
        if length!=a['size'] or digest.hexdigest()!=entry['sha256'] or a.get('digest')!='sha256:'+digest.hexdigest(): abort(422,'Integridad incorrecta')
        files[system]=dict(asset=a['id'],size=length,sha512=base64.b64encode(strong.digest()).decode(),sha256=digest.hexdigest(),name=a['name'])
    return dict(doc,version=m['version'],protocol=m['protocol'],files=files,date=datetime.datetime.now(datetime.timezone.utc).isoformat())
@app.post('/admin/publish')
def publish():
    data=request.get_json()
    with db() as cx:
        row=cx.execute('SELECT body FROM drafts WHERE id=?',(data['id'],)).fetchone()
    if not row: abort(404)
    release=inspect(json.loads(row[0]))
    with db() as cx:
        if not cx.execute('DELETE FROM drafts WHERE id=? AND body=?',(data['id'],row[0])).rowcount: abort(409)
        key=cx.execute('INSERT INTO history(body) VALUES(?)',(json.dumps(release),)).lastrowid
        cx.execute('UPDATE policy SET active=?,required=? WHERE id=1',(key,False))
    return jsonify(id=key)
@app.post('/admin/policy')
def policy():
    data=request.get_json()
    with db() as cx:
        for k in ('required','maintenance'):
            if k=='required' and data.get(k) is True: abort(409,'Validación multiplataforma pendiente')
            if type(data.get(k)) is bool: cx.execute('UPDATE policy SET '+k+'=? WHERE id=1',(data[k],))
    return jsonify(ok=True)
@app.get('/v1/channel')
def channel():
    with db() as cx: row=cx.execute('SELECT policy.*,history.body FROM policy LEFT JOIN history ON active=history.id').fetchone()
    return jsonify(required=bool(row['required']),maintenance=bool(row['maintenance']),id=row['active'],release=json.loads(row['body']) if row['body'] else None)
@app.get('/v1/download/<int:publication>/<platform>')
def download(publication,platform):
    if platform not in platforms: abort(404)
    with db() as cx: row=cx.execute('SELECT body FROM history WHERE id=?',(publication,)).fetchone()
    if not row: abort(404)
    a=json.loads(row[0])['files'][platform]
    # GitHub authorizes on the API host and gives a temporary storage URL.
    r=requests.get(api+'/releases/assets/'+str(a['asset']),allow_redirects=False,stream=True,headers={'Authorization':'Bearer '+os.environ['GH_READ_TOKEN'],'Accept':'application/octet-stream'},timeout=15)
    with r:
        location=r.headers.get('Location','')
        if r.status_code!=302 or not location.startswith('https://'): abort(502)
    return redirect(location)

@app.get('/v1/feed/<int:publication>/<name>')
def windows_feed(publication,name):
    with db() as cx: row=cx.execute('SELECT body FROM history WHERE id=?',(publication,)).fetchone()
    if not row: abort(404)
    release=json.loads(row[0])
    a=release['files']['windows']
    if name==a['name']: return download(publication,'windows')
    if name!='latest.yml': abort(404)
    # JSON is valid YAML; electron-updater verifies sha512 before invoking NSIS.
    return jsonify(version=release['version'],releaseDate=release['date'],files=[dict(url=a['name'],size=a['size'],sha512=a['sha512'])],path=a['name'],sha512=a['sha512'])
