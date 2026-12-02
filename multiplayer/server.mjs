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
} = {}) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT inválido.');
  const verify = verifyToken || await firebaseVerifier();
  const rooms = new RoomRegistry();
  const clients = new Map();
  const identities = new Map();

  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== '/health') {
      res.writeHead(404, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end('{"error":"not_found"}');
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ status: 'ok', rooms: rooms.size, fighters: FIGHTER_COUNT, maxPlayers: MAX_PLAYERS, maxSpectators:10 }));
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
    for (const member of [...snapshot.players,...snapshot.spectators]) sendTo(member.id, snapshot.closed?{type:'left'}:{ type:'room', ...snapshot });
  }
  function eventToRoom(snapshot, event) {
    if (!snapshot) return;
    for (const member of [...snapshot.players,...snapshot.spectators]) sendTo(member.id, event);
  }
  function lobbyList() {
    const legacy={type:"rooms",rooms:rooms.publicRooms(40,false)};
    const list = { type: 'rooms', rooms: rooms.publicRooms() };
    for (const ws of clients.values()) send(ws, ws.rift75?list:legacy);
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
          // Firebase identity takes priority over a client-supplied nickname.
          name = cleanName(verified.name || message.name || 'Jugador');
          avatar = publicAvatar(message.avatar);
          const existing = identities.get(uid);
          if (existing && existing !== ws) existing.close(1008, 'Account connected elsewhere');
          ws.rift75=message.protocol===75;
          identities.set(uid, ws);
          clients.set(id, ws);
          clearTimeout(authTimer);
          send(ws, { type: 'welcome', playerId: id, fighters: FIGHTER_COUNT, maxPlayers: MAX_PLAYERS, maxSpectators:10 });
          send(ws, { type: 'rooms', rooms: rooms.publicRooms(40,ws.rift75) });
        } catch {
          sendError(ws, new RoomError('AUTH_FAILED', 'Tu sesión de Firebase expiró. Vuelve a entrar.'));
          ws.close(1008, 'Authentication failed');
        } finally { authenticating = false; }
        return;
      }

      try {
        if (message.type === 'list') {
          send(ws, { type: 'rooms', rooms: rooms.publicRooms(40,ws.rift75) });
        } else if (message.type === 'create') {
          broadcast(rooms.create(id, name, { visibility: message.visibility, avatar, capacity:ws.rift75?10:5 }));
          lobbyList();
        } else if (message.type === 'join') {
          const target=typeof message.code==='string'?rooms.rooms.get(message.code.trim().toUpperCase()):null;
          if(!ws.rift75 && (target?.maxPlayers>5||message.role==='spectator'))throw new RoomError('UPDATE','Esta sala requiere la edición V75.');
          const view = rooms.join(id, message.code, name, avatar, message.role==='spectator');
          broadcast(view);
          if(message.role==='spectator' && view.phase==='playing')send(ws,{type:'match_start',matchId:view.matchId,mapId:view.mapId,hostId:view.hostId,seed:view.seed});
          lobbyList();
        } else if (message.type === 'quick_join') {
          broadcast(rooms.joinPublic(id, name, avatar, ws.rift75));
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
          broadcast(rooms.returnToLobby(id));
          lobbyList();
        } else if (message.type === 'leave') {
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
    function cleanup() {
      if (closed) return;
      closed = true;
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
      await new Promise(resolve => server.close(resolve));
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rift = await createRiftServer();
  console.log(`Anime Rift V71 room server on ${process.env.RIFT_HOST || '127.0.0.1'}:${rift.port}`);
}


