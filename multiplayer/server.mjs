import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { RoomError, RoomRegistry, FIGHTER_COUNT } from './rooms.mjs';

const host = process.env.RIFT_HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8787);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT inválido.');

const rooms = new RoomRegistry();
const clients = new Map();
const server = http.createServer((req, res) => {
  if (req.url !== '/health') {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
    return;
  }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify({ status: 'ok', rooms: rooms.size, fighters: FIGHTER_COUNT }));
});

const wss = new WebSocketServer({ server, maxPayload: 4096, perMessageDeflate: false });

function send(client, data) {
  if (client?.readyState === WebSocket.OPEN) client.send(JSON.stringify(data));
}

function broadcast(snapshot) {
  if (!snapshot) return;
  for (const player of snapshot.players) send(clients.get(player.id), { type: 'room', ...snapshot });
}

wss.on('connection', ws => {
  const id = randomUUID();
  clients.set(id, ws);
  let counted = 0;
  let windowStart = Date.now();
  let closed = false;
  send(ws, { type: 'welcome', playerId: id, fighters: FIGHTER_COUNT });

  ws.on('message', raw => {
    const now = Date.now();
    if (now - windowStart >= 1000) { windowStart = now; counted = 0; }
    if (++counted > 40) {
      ws.close(1008, 'Message rate exceeded');
      return;
    }
    let message;
    try {
      message = JSON.parse(raw.toString('utf8'));
      if (!message || typeof message !== 'object' || Array.isArray(message)) throw new Error();
    } catch {
      send(ws, { type: 'error', code: 'BAD_JSON', message: 'Mensaje JSON inválido.' });
      return;
    }
    try {
      if (message.type === 'create') {
        broadcast(rooms.create(id, message.name));
      } else if (message.type === 'join') {
        broadcast(rooms.join(id, message.code, message.name));
      } else if (message.type === 'select') {
        broadcast(rooms.select(id, message.fighter));
      } else if (message.type === 'ready') {
        const snapshot = rooms.ready(id, message.value);
        broadcast(snapshot);
        if (snapshot.started) broadcastEvent(snapshot, { type: 'match_start', hostId: snapshot.hostId });
      } else if (message.type === 'relay') {
        const event = rooms.relay(id, message.kind, message.payload);
        send(clients.get(event.to), { type: 'relay', from: event.from, kind: event.kind, payload: event.payload });
      } else if (message.type === 'leave') {
        broadcast(rooms.leave(id));
        send(ws, { type: 'left' });
      } else {
        throw new RoomError('UNKNOWN', 'Comando no reconocido.');
      }
    } catch (error) {
      const reason = error instanceof RoomError ? error : new RoomError('INTERNAL', 'Ocurrió un error.');
      send(ws, { type: 'error', code: reason.code, message: reason.message });
    }
  });

  ws.on('close', cleanup);
  ws.on('error', cleanup);
  function cleanup() {
    if (closed) return;
    closed = true;
    clients.delete(id);
    broadcast(rooms.leave(id));
  }
});

function broadcastEvent(snapshot, message) {
  for (const player of snapshot.players) send(clients.get(player.id), message);
}

server.listen(port, host, () => {
  console.log(`Anime Rift V69 private-room prototype at ws://${host}:${server.address().port}`);
});
