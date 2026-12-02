import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { createRiftServer } from '../server.mjs';

function peer(port, name) {
  const ws = new WebSocket('ws://127.0.0.1:' + port);
  const inbox = [];
  const waiters = [];
  ws.on('message', raw => {
    const message = JSON.parse(raw.toString());
    inbox.push(message);
    for (const wake of waiters.splice(0)) wake();
  });
  const wait = async (type, predicate = () => true) => {
    const deadline = Date.now() + 3000;
    while (Date.now() < deadline) {
      const index = inbox.findIndex(m => m.type === type && predicate(m));
      if (index >= 0) return inbox.splice(index, 1)[0];
      await Promise.race([
        new Promise(resolve => waiters.push(resolve)),
        new Promise(resolve => setTimeout(resolve, 50)),
      ]);
    }
    throw new Error(name + ': timed out waiting for ' + type);
  };
  const send = (type, options = {}) => ws.send(JSON.stringify({ type, ...options }));
  return {
    ws, wait, send, name,
    async open(avatar = '') {
      // Peers may already be connected if another player authenticated first.
      if (ws.readyState === WebSocket.CONNECTING) {
        await new Promise((resolve, reject) => {
          ws.once('open', resolve); ws.once('error', reject);
        });
      } else if (ws.readyState !== WebSocket.OPEN) {
        throw new Error(name + ': WebSocket was closed before authentication');
      }
      const welcome = wait('welcome');
      send('auth', { token: 'valid-' + name.padEnd(55, 'a'), name, avatar });
      return welcome;
    },
  };
}

test('WebSocket online lobby verifies Firebase, starts 3-player loading, relays only through host', async () => {
  const app = await createRiftServer({
    port: 0,
    verifyToken: async token => {
      if (!token.startsWith('valid-')) throw new Error('invalid token');
      return { uid: token, name: 'Firebase' };
    },
  });
  const players = [];
  try {
    const health = await fetch('http://127.0.0.1:' + app.port + '/health');
    assert.equal(health.status, 200);
    assert.equal((await health.json()).maxPlayers, 10);
    for (const name of ['host', 'guest', 'third']) {
      const player = peer(app.port, name);
      players.push(player);
      player.playerId = (await player.open()).playerId;
    }
    const [host, guest, third] = players;
    host.send('create', { visibility: 'public' });
    const created = await host.wait('room');
    assert.equal(created.players.length, 1);
    const code = created.code;
    guest.send('list');
    const listed = await guest.wait('rooms', msg => msg.rooms.some(r => r.code === code));
    assert.equal(listed.rooms[0].players, 1);
    guest.send('join', { code });
    assert.equal((await guest.wait('room', m => m.players.length === 2)).players.length, 2);
    third.send('join', { code });
    assert.equal((await third.wait('room', m => m.players.length === 3)).players.length, 3);
    host.send('map', { mapId: 'el_vacio' });
    await host.wait('room', m => m.mapId === 'el_vacio');
    for (const [i, p] of players.entries()) p.send('select', { fighter: i + 1 });
    for (const p of players) {
      await p.wait('room', m => m.players.every(x => x.fighter !== null));
    }
    for (const p of players) p.send('ready', { value: true });
    for (const p of players) await p.wait('match_loading');
    for (const p of players) p.send('loaded');
    for (const p of players) await p.wait('match_start');
    guest.send('relay', { kind: 'state', payload: { tick: 99 } });
    assert.equal((await guest.wait('error', m => m.code === 'NOT_HOST')).code, 'NOT_HOST');
    host.send('relay', { kind: 'state', payload: { tick: 1 } });
    assert.equal((await guest.wait('relay', m => m.kind === 'state')).payload.tick, 1);
    assert.equal((await third.wait('relay', m => m.kind === 'state')).payload.tick, 1);
    guest.send('relay', { kind: 'input', payload: { left: true } });
    assert.deepEqual((await host.wait('relay', m => m.kind === 'input')).payload, { left: true });
    guest.send('finish', { matchId: (await guest.wait('room', m => m.phase === 'playing')).matchId,
      winnerId: guest.playerId });
    assert.equal((await guest.wait('error', m => m.code === 'NOT_HOST')).code, 'NOT_HOST');
    const active = (await host.wait('room', m => m.phase === 'playing')).matchId;
    host.send('finish', { matchId: active, winnerId: guest.playerId });
    for (const p of players) {
      const result = await p.wait('match_result');
      assert.equal(result.winnerId, guest.playerId);
      assert.equal((await p.wait('room', m => m.phase === 'results')).winnerId, guest.playerId);
    }
    third.send('return');
    for (const p of players) {
      const back = await p.wait('room', m => m.phase === 'lobby' && m.players.length === 3);
      assert.ok(back.players.every(x => !x.ready));
    }
    host.send('leave');
    await host.wait('left');
    assert.equal((await guest.wait('room', m => m.hostId === guest.playerId &&
      m.phase === 'lobby')).started, false);
  } finally {
    for (const player of players) player.ws.terminate();
    await app.close();
  }
});

test('room discovery broadcasts verified players\' JPEG thumbnails and changes', async () => {
  const app = await createRiftServer({
    port: 0,
    verifyToken: async token => ({ uid: token, name: token.includes('host') ? 'Kaien' : 'Rem' }),
  });
  const host = peer(app.port, 'host');
  const guest = peer(app.port, 'guest');
  const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  try {
    await host.open(photo);
    await guest.open();
    host.send('create', { visibility: 'public' });
    const room = await host.wait('room');
    const firstList = await guest.wait('rooms', m => m.rooms.some(r => r.code === room.code));
    assert.deepEqual(firstList.rooms[0].members, [{ name: 'Kaien', avatar: photo }]);
    guest.send('join', { code: room.code });
    await guest.wait('room', m => m.players.length === 2);
    guest.send('avatar_update', { avatar: photo });
    const updated = await host.wait('rooms', m =>
      m.rooms.some(r => r.code === room.code && r.members[1]?.avatar === photo));
    assert.equal(updated.rooms[0].members.length, 2);
    assert.deepEqual(updated.rooms[0].members.map(p => p.name), ['Kaien', 'Rem']);
    guest.send('avatar_update', { avatar: 'https://third-party.example/tracker.svg' });
    const rejected = await host.wait('rooms', m =>
      m.rooms.some(r => r.code === room.code && r.members[1]?.avatar === ''));
    assert.equal(rejected.rooms[0].members[1].avatar, '');
  } finally {
    host.ws.terminate(); guest.ws.terminate();
    await app.close();
  }
});

test('connections without valid Firebase tokens cannot access rooms', async () => {
  const app = await createRiftServer({
    port: 0,
    verifyToken: async () => { throw new Error('invalid'); },
  });
  const client = peer(app.port, 'invalid');
  try {
    await new Promise((resolve, reject) => {
      client.ws.once('open', resolve); client.ws.once('error', reject);
    });
    client.send('create', { visibility: 'public' });
    assert.equal((await client.wait('error', m => m.code === 'AUTH_REQUIRED')).code, 'AUTH_REQUIRED');
    client.send('auth', { token: 'invalid-token-but-long-enough-to-qualify-as-an-attempt-1234' });
    assert.equal((await client.wait('error', m => m.code === 'AUTH_FAILED')).code, 'AUTH_FAILED');
    assert.equal(app.rooms.size, 0);
  } finally {
    client.ws.terminate();
    await app.close();
  }
});


