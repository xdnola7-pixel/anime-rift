import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomError, RoomRegistry, FIGHTER_COUNT, MAX_PLAYERS, publicAvatar } from './rooms.mjs';

const MAX_CONNECTIONS = 250;
const AUTH_TIMEOUT_MS = 12_000;
const HEARTBEAT_MS = 30_000;

function cleanName(value) {
  return String(value || 'Jugador').replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/g, ' ').trim().slice(0, 20) || 'Jugador';
}

async function firebaseVerifier() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId || !/^[a-z0-9-]+$/.test(projectId)) {
    throw new Error('FIREBASE_PROJECT_ID debe apuntar al proyecto que autentica a los jugadores.');
  }
  const [{ initializeApp, applicationDefault, getApps }, { getAuth }] = await Promise.all([
    import('firebase-admin/app'), import('firebase-admin/auth'),
  ]);
  if (!getApps().length) initializeApp({ credential: applicationDefault(), projectId });
  const auth = getAuth();
  return token => auth.verifyIdToken(token);
}

// Reusable in tests with a fake verifier. Production ALWAYS verifies Firebase
// ID tokens server-side; no passwords, tokens or Firebase Admin keys ship in the EXE/APK.
export async function createRiftServer({
  host = process.env.RIFT_HOST || '127.0.0.1',
  port = Number(process.env.PORT || 8787),
  verifyToken,
  ratingStore,
} = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT inválido.');
  const verify = verifyToken || await firebaseVerifier();
  let channel = {required:false, maintenance:false};
  async function refreshChannel() {
    try {
      const response = await fetch('https://anime-rift-central.onrender.com/v1/channel', {signal:AbortSignal.timeout(5000)});
      if (!response.ok) return;
      const next = await response.json();
      if (typeof next.required === 'boolean' && typeof next.maintenance === 'boolean') channel=next;
    } catch { /* Keep last known policy during outages. */ }
  }
  void refreshChannel();
  const channelTimer=setInterval(refreshChannel,60000);
  channelTimer.unref();
  const rooms = new RoomRegistry();
  const clients = new Map();
  const identities = new Map();
  const waiting = new Map(), duels = new Map();
  const board = async () => ratingStore || (await import('firebase-admin/firestore')).getFirestore();
  const key = uid => Buffer.from(uid).toString('base64url');
  async function settle(duel, winner){
    if(duel.settling)return;duel.settling=true;
    try{
      const db=await board(), receipt=db.collection('riftRankMatches').doc(duel.matchId);
      await db.runTransaction(async tx=>{
        if((await tx.get(receipt)).exists)return;
        const refs=duel.members.map(m=>db.collection('riftRatings').doc(key(m.uid)));
        const docs=await tx.getAll(...refs);
        const pts=docs.map(d=>Number(d.get('points'))||0);
        for(const [i,m] of duel.members.entries()){
          const delta=winner==='EMPATE'?0:m.id===winner?30:-20;
          tx.set(refs[i],{name:m.name,points:Math.max(0,pts[i]+delta),games:(docs[i].get('games')||0)+1});
        }
        tx.create(receipt,{winner,at:Date.now()});
      });
      for(const m of duel.members)sendTo(m.id,{type:'rank_notice',message:'Resultado registrado en la clasificación.'});
    }catch{
      for(const m of duel.members)sendTo(m.id,{type:'rank_notice',message:'No se pudo guardar el resultado ranked.'});
    }finally{for(const m of duel.members)if(duels.get(m.id)===duel)duels.delete(m.id);}
  }

  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== '/health') {
      res.writeHead(404, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end('{"error":"not_found"}');
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ status: 'ok', rooms: rooms.size, fighters: FIGHTER_COUNT, maxPlayers: MAX_PLAYERS }));
  });
  const wss = new WebSocketServer({
    server, maxPayload: 16384, perMessageDeflate: false, clientTracking: true,
  });

  function send(ws, data) {
    if (ws?.readyState === WebSocket.OPEN && ws.bufferedAmount < 65536) ws.send(JSON.stringify(data));
  }
  function sendTo(id, data) { send(clients.get(id), data); }
  function broadcast(snapshot) {
    if (!snapshot) return;
    for (const member of snapshot.players) sendTo(member.id, { type: 'room', ...snapshot,ranked:duels.has(member.id) });
  }
  function eventToRoom(snapshot, event) {
    if (!snapshot) return;
    for (const member of snapshot.players) sendTo(member.id, event);
  }
  function lobbyList() {
    const list = { type: 'rooms', rooms: rooms.publicRooms() };
    for (const ws of clients.values()) send(ws, list);
  }
  function sendError(ws, error) {
    const reason = error instanceof RoomError ? error : new RoomError('INTERNAL', 'Ocurrió un error.');
    send(ws, { type: 'error', code: reason.code, message: reason.message });
  }

  wss.on('connection', ws => {
    if (wss.clients.size > MAX_CONNECTIONS) {
      ws.close(1013, 'Server busy');
      return;
    }
    const id = randomUUID();
    let uid = null;
    let name = 'Jugador';
    let avatar = '';
    let authenticating = false;
    let buildVersion=null, protocol=71;
    let closed = false;
    let counted = 0;
    let windowStart = Date.now();
    ws.isAlive = true;

    const authTimer = setTimeout(() => {
      if (!uid && ws.readyState === WebSocket.OPEN) ws.close(1008, 'Authentication required');
    }, AUTH_TIMEOUT_MS);
    authTimer.unref?.();
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', async raw => {
      const now = Date.now();
      if (now - windowStart >= 1000) { windowStart = now; counted = 0; }
      if (++counted > 45) { ws.close(1008, 'Message rate exceeded'); return; }
      let message;
      try {
        message = JSON.parse(raw.toString('utf8'));
        if (!message || typeof message !== 'object' || Array.isArray(message)) throw new Error('bad-json');
      } catch { sendError(ws, new RoomError('BAD_JSON', 'Mensaje inválido.')); return; }
      if (!uid) {
        if (message.type !== 'auth' || typeof message.token !== 'string' ||
            message.token.length < 50 || message.token.length > 8192 || authenticating) {
          sendError(ws, new RoomError('AUTH_REQUIRED', 'Inicia sesión con Google o tu usuario.'));
          return;
        }
        authenticating = true;
        try {
          const verified = await verify(message.token);
          if (closed || !verified?.uid || typeof verified.uid !== 'string' || verified.uid.length > 128) {
            throw new Error('Token inválido.');
          }
          uid = verified.uid;
          buildVersion=message.buildVersion;
          protocol=message.protocol ?? 71;
          // Firebase identity takes priority over a client-supplied nickname.
          name = cleanName(verified.name || message.name || 'Jugador');
          avatar = publicAvatar(message.avatar);
          const existing = identities.get(uid);
          if (existing && existing !== ws) existing.close(1008, 'Account connected elsewhere');
          identities.set(uid, ws);
          clients.set(id, ws);
          clearTimeout(authTimer);
          send(ws, { type: 'welcome', ranked:true, playerId: id, fighters: FIGHTER_COUNT, maxPlayers: MAX_PLAYERS });
          send(ws, { type: 'rooms', rooms: rooms.publicRooms() });
        } catch {
          sendError(ws, new RoomError('AUTH_FAILED', 'Tu sesión de Firebase expiró. Vuelve a entrar.'));
          ws.close(1008, 'Authentication failed');
        } finally { authenticating = false; }
        return;
      }

      try {
        if (['create','join','quick_join','ready','rank_queue'].includes(message.type)) {
          if (channel.maintenance) throw new RoomError('MAINTENANCE','Mantenimiento en curso.');
          if (protocol!==71) throw new RoomError('INCOMPATIBLE_PROTOCOL','Protocolo incompatible.');
          if (channel.required && channel.release) {
            const parse = s => typeof s==='string' && /^\d+\.\d+\.\d+$/.test(s) ? s.split('.').map(Number) : null;
            const actual=parse(buildVersion), minimum=parse(channel.release.version);
            const diff=actual && minimum ? actual.map((x,i)=>x-minimum[i]).find(x=>x!==0) || 0 : -1;
            if(diff<0) throw new RoomError('UPDATE_REQUIRED','Actualiza Anime Rift antes de entrar.');
          }
        }
        if(message.type==='rank_table'){
          try{
            const db=await board();const [rows,own]=await Promise.all([db.collection('riftRatings').orderBy('points','desc').limit(100).get(),db.collection('riftRatings').doc(key(uid)).get()]);
            send(ws,{type:'rank_table',points:own.get('points')||0,rows:rows.docs.map(d=>({name:d.get('name'),points:d.get('points')}))});
          }catch{send(ws,{type:'rank_notice',message:'La clasificación global no está disponible.'});}
          return;
        }
        if(message.type==='rank_cancel'){waiting.delete(id);send(ws,{type:'rank_notice',message:'Búsqueda cancelada.'});return;}
        if(message.type==='rank_queue'){
          if(rooms.membership.has(id)||duels.has(id))throw new RoomError('IN_ROOM','Sal de la sala actual.');
          if(waiting.has(id))return;
          const next=waiting.values().next().value,member={id,uid,name,avatar};
          if(!next){waiting.set(id,member);send(ws,{type:'rank_notice',message:'Buscando rival para ranked 1 contra 1…'});return;}
          waiting.delete(next.id);
          const first=rooms.create(next.id,next.name,{visibility:'private',avatar:next.avatar});
          rooms.findMember(next.id).maxPlayers=2;rooms.findMember(next.id).rankOnly=true;const snap=rooms.join(id,first.code,name,avatar);
          const duel={members:[next,member],matchId:null,reports:new Map()};
          duels.set(next.id,duel);duels.set(id,duel);broadcast(snap);
          eventToRoom(snap,{type:'rank_notice',message:'Duelo ranked · Elige tu luchador y confirma.'});return;
        }
        const duel=duels.get(id);
        if(message.type==='rank_report'){
          if(!duel||message.matchId!==duel.matchId||!duel.matchId)return;
          const completed=rooms.findMember(id);if(completed.phase!=='results'||completed.winnerId!==message.winnerId)return;
          if(message.winnerId!=='EMPATE'&&!duel.members.some(m=>m.id===message.winnerId))return;
          duel.reports.set(id,message.winnerId);
          if(duel.reports.size===2&&new Set(duel.reports.values()).size===1)await settle(duel,message.winnerId);
          return;
        }
        if(['join','create','quick_join'].includes(message.type))waiting.delete(id);
        if(message.type==='join'&&[...duels.keys()].some(pid=>rooms.membership.get(pid)===String(message.code).trim().toUpperCase()))throw new RoomError('RANKED','Duelo reservado.');
        if (message.type === 'list') {
          send(ws, { type: 'rooms', rooms: rooms.publicRooms() });
        } else if (message.type === 'create') {
          broadcast(rooms.create(id, name, { visibility: message.visibility, avatar }));
          lobbyList();
        } else if (message.type === 'join') {
          broadcast(rooms.join(id, message.code, name, avatar));
          lobbyList();
        } else if (message.type === 'quick_join') {
          broadcast(rooms.joinPublic(id, name, avatar));
          lobbyList();
        } else if (message.type === 'avatar_update') {
          avatar = publicAvatar(message.avatar);
          broadcast(rooms.updateAvatar(id, avatar));
          lobbyList();
        } else if (message.type === 'select') {
          broadcast(rooms.select(id, message.fighter));
        } else if (message.type === 'map') {
          broadcast(rooms.chooseMap(id, message.mapId));
          lobbyList();
        } else if (message.type === 'ready') {
          const snapshot = rooms.ready(id, message.value);
          broadcast(snapshot);
          if (snapshot.phase === 'loading') {
            eventToRoom(snapshot, { type: 'match_loading', mapId: snapshot.mapId, matchId: snapshot.matchId });
            lobbyList();
          }
        } else if (message.type === 'loaded') {
          const snapshot = rooms.loaded(id);
          broadcast(snapshot);
          if (snapshot.started) {
            if(duel)duel.matchId=snapshot.matchId;
            eventToRoom(snapshot, { type: 'match_start', hostId: snapshot.hostId,
              mapId: snapshot.mapId, matchId: snapshot.matchId, seed: snapshot.seed });
          }
        } else if (message.type === 'relay') {
          const relay = rooms.relay(id, message.kind, message.payload);
          for (const target of relay.to) sendTo(target, { type: 'relay', from: id, kind: relay.kind, payload: relay.payload });
        } else if (message.type === 'finish') {
          const snapshot = rooms.finish(id, message.matchId, message.winnerId);
          eventToRoom(snapshot, { type: 'match_result', matchId: snapshot.matchId,
            winnerId: snapshot.winnerId });
          broadcast(snapshot);
          lobbyList();
        } else if (message.type === 'return') {
          if(duel||rooms.findMember(id).rankOnly){broadcast(rooms.leave(id));send(ws,{type:'left'});}else broadcast(rooms.returnToLobby(id));
          lobbyList();
        } else if (message.type === 'leave') {
          abandon();
          broadcast(rooms.leave(id));
          send(ws, { type: 'left' });
          lobbyList();
        } else {
          throw new RoomError('UNKNOWN', 'Comando no reconocido.');
        }
      } catch (error) { sendError(ws, error); }
    });

    ws.on('close', cleanup);
    ws.on('error', cleanup);
    function abandon(){
      waiting.delete(id);
      const duel=duels.get(id);if(!duel)return;
      const other=duel.members.find(m=>m.id!==id);
      if(duel.matchId&&!duel.reports.size){void settle(duel,other.id);return;}
      if(!duel.settling){for(const m of duel.members)duels.delete(m.id);}
    }
    function cleanup() {
      if (closed) return;
      closed = true;
      abandon();
      clearTimeout(authTimer);
      clients.delete(id);
      if (uid && identities.get(uid) === ws) identities.delete(uid);
      broadcast(rooms.leave(id));
      lobbyList();
    }
  });

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) { ws.terminate(); continue; }
      ws.isAlive = false;
      ws.ping();
    }
  }, HEARTBEAT_MS);
  heartbeat.unref?.();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });

  return {
    server, wss, rooms, port: server.address().port,
    async close() {
      clearInterval(heartbeat);
      for (const ws of wss.clients) ws.terminate();
      await new Promise(resolve => wss.close(resolve));
      clearInterval(channelTimer);
      await new Promise(resolve => server.close(resolve));
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rift = await createRiftServer();
  console.log(`Anime Rift V71 room server on ${process.env.RIFT_HOST || '127.0.0.1'}:${rift.port}`);
}


