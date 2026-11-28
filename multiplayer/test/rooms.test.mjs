import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomRegistry, RoomError, FIGHTER_COUNT } from '../rooms.mjs';

test('creates unique-looking six-character room codes', () => {
  const rooms = new RoomRegistry();
  const codes = new Set(Array.from({ length: 200 }, (_, i) => rooms.create(`player-${i}`, 'Jugador').code));
  assert.equal(codes.size, 200);
  for (const code of codes) assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/);
});

test('private rooms accept two players, reject third and unknown codes', () => {
  const rooms = new RoomRegistry();
  const first = rooms.create('host', 'Kaien');
  assert.equal(rooms.join('friend', first.code.toLowerCase(), 'Amiga').players.length, 2);
  assert.throws(() => rooms.join('third', first.code, 'Third'), e => e.code === 'FULL');
  assert.throws(() => rooms.join('third', 'AAAAAA', 'Third'), e => e.code === 'NOT_FOUND');
});

test('selection is bounded and both fighters must ready up', () => {
  const rooms = new RoomRegistry();
  const room = rooms.create('host', 'H');
  rooms.join('guest', room.code, 'G');
  assert.throws(() => rooms.select('host', FIGHTER_COUNT), e => e.code === 'BAD_FIGHTER');
  assert.throws(() => rooms.ready('host', true), e => e.code === 'NO_FIGHTER');
  rooms.select('host', 0);
  rooms.select('guest', FIGHTER_COUNT - 1);
  assert.equal(rooms.ready('host', true).started, false);
  assert.equal(rooms.ready('guest', true).started, true);
  assert.throws(() => rooms.select('guest', 4), e => e.code === 'IN_PROGRESS');
});

test('only host publishes match state; both participants may send inputs', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.select('host', 0);
  rooms.select('guest', 1);
  rooms.ready('host', true);
  rooms.ready('guest', true);
  assert.equal(rooms.relay('guest', 'input', { move: 'Q' }).to, 'host');
  assert.equal(rooms.relay('host', 'state', { tick: 1 }).to, 'guest');
  assert.throws(() => rooms.relay('guest', 'state', { tick: 1 }), e => e.code === 'NOT_HOST');
  assert.throws(() => rooms.relay('other', 'input', {}), e => e.code === 'NOT_IN_ROOM');
  assert.throws(() => rooms.relay('host', 'input', { data: 'X'.repeat(2100) }), e => e.code === 'TOO_LARGE');
});

test('disconnecting host assigns new host and resets match', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.select('host', 1);
  rooms.select('guest', 2);
  rooms.ready('host', true);
  rooms.ready('guest', true);
  const remaining = rooms.leave('host');
  assert.equal(remaining.hostId, 'guest');
  assert.equal(remaining.started, false);
  assert.equal(remaining.players[0].ready, false);
  assert.equal(rooms.leave('guest'), null);
  assert.equal(rooms.size, 0);
});

test('changing a fighter clears both readiness flags', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.select('host', 5);
  rooms.select('guest', 6);
  rooms.ready('host', true);
  const snapshot = rooms.select('guest', 7);
  assert.equal(snapshot.players.some(p => p.ready), false);
  assert.ok(RoomError.prototype instanceof Error);
});
