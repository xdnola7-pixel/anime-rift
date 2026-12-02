import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomRegistry, RoomError, FIGHTER_COUNT, MAX_PLAYERS, MAPS, publicAvatar } from '../rooms.mjs';

test('codes are unique and unreadable; room count is bounded', () => {
  const rooms = new RoomRegistry({ maxRooms: 200 });
  const codes = new Set(Array.from({ length: 200 }, (_, i) => rooms.create('p-' + i, 'Jugador').code));
  assert.equal(codes.size, 200);
  for (const code of codes) assert.match(code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.throws(() => rooms.create('overflow', 'Jugador'), e => e.code === 'SERVER_FULL');
});

test('public rooms show in search, private rooms only by code', () => {
  const rooms = new RoomRegistry();
  const privateRoom = rooms.create('private', 'Kaien', { visibility: 'private' });
  const publicRoom = rooms.create('public', 'Rem', { visibility: 'public' });
  assert.equal(rooms.publicRooms().length, 1);
  assert.equal(rooms.publicRooms()[0].code, publicRoom.code);
  assert.equal(rooms.join('friend', privateRoom.code.toLowerCase(), 'Rin').players.length, 2);
  assert.equal(rooms.joinPublic('another', 'Miku').code, publicRoom.code);
  assert.throws(() => rooms.join('bot', 'AAAAAA', 'Bot'), e => e.code === 'NOT_FOUND');
  assert.throws(() => rooms.create('another', 'Miku'), e => e.code === 'ALREADY_IN_ROOM');
});

test('public rooms include profile photos of every participant with safe initials fallback', () => {
  const rooms = new RoomRegistry();
  const hostPhoto = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  const guestPhoto = 'data:image/jpeg;base64,/9j/4AAQSkZZZg==';
  const { code } = rooms.create('host', 'Kaien', { avatar: hostPhoto });
  rooms.join('guest', code, 'Rem', 'https://other-site.example/track.svg');
  rooms.join('third', code, 'Rin', guestPhoto);
  const [publicRoom] = rooms.publicRooms();
  assert.deepEqual(publicRoom.members, [
    { name: 'Kaien', avatar: hostPhoto },
    { name: 'Rem', avatar: '' },
    { name: 'Rin', avatar: guestPhoto },
  ]);
  assert.deepEqual(Object.keys(publicRoom.members[0]), ['name', 'avatar'], 'no Firebase UID is exposed');
  assert.equal(publicAvatar('data:image/svg+xml;base64,c3Zn'), '');
  assert.equal(publicAvatar('data:image/jpeg;base64,' + 'a'.repeat(4096)), '');
  rooms.updateAvatar('guest', guestPhoto);
  assert.equal(rooms.publicRooms()[0].members[1].avatar, guestPhoto);
  assert.equal(rooms.updateAvatar('not-in-a-room', guestPhoto), null);
  const privateRoom = rooms.create('private', 'Yuki', { visibility: 'private', avatar: hostPhoto });
  assert.ok(!rooms.publicRooms().some(room => room.code === privateRoom.code));
});

test('one public room holds ten fighters and leaves spectator seats available', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('p0', 'Anfitrión');
  for (let i = 1; i < MAX_PLAYERS; i++) {
    assert.equal(rooms.join('p' + i, code, 'Rival ' + i).players.length, i + 1);
  }
  assert.equal(rooms.publicRooms()[0].players, 10);
  assert.throws(() => rooms.join('sixth', code, 'Sexto'), e => e.code === 'FULL');
});

test('host picks map; selecting characters or changing the map clears readiness', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  assert.throws(() => rooms.chooseMap('guest', MAPS[2]), e => e.code === 'NOT_HOST');
  assert.throws(() => rooms.chooseMap('host', 'unknown'), e => e.code === 'BAD_MAP');
  assert.equal(rooms.chooseMap('host', MAPS[2]).mapId, MAPS[2]);
  assert.throws(() => rooms.select('host', FIGHTER_COUNT), e => e.code === 'BAD_FIGHTER');
  assert.throws(() => rooms.ready('host', true), e => e.code === 'NO_FIGHTER');
  rooms.select('host', 0);
  rooms.select('guest', FIGHTER_COUNT - 1);
  rooms.ready('host', true);
  assert.equal(rooms.select('guest', 1).players.some(p => p.ready), false);
  rooms.ready('host', true);
  assert.equal(rooms.chooseMap('host', MAPS[1]).players.some(p => p.ready), false);
  assert.ok(RoomError.prototype instanceof Error);
});

test('two to five players must ready and load before battle starts', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.join('third', code, 'T');
  for (const [id, fighter] of [['host', 0], ['guest', 4], ['third', 9]]) {
    rooms.select(id, fighter);
  }
  assert.equal(rooms.ready('host', true).phase, 'lobby');
  assert.equal(rooms.ready('guest', true).phase, 'lobby');
  const loading = rooms.ready('third', true);
  assert.equal(loading.phase, 'loading');
  assert.equal(loading.started, false);
  assert.match(loading.matchId, /^[a-f0-9]{16}$/);
  assert.throws(() => rooms.join('fourth', code, '4'), e => e.code === 'IN_PROGRESS');
  assert.throws(() => rooms.ready('host', false), e => e.code === 'IN_PROGRESS');
  rooms.loaded('host');
  rooms.loaded('guest');
  assert.equal(rooms.loaded('third').phase, 'playing');
  assert.equal(rooms.findMember('host').started, true);
});

test('host multicasts verified state; clients only send input to host', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.join('third', code, 'T');
  for (const id of ['host', 'guest', 'third']) rooms.select(id, 0);
  for (const id of ['host', 'guest', 'third']) rooms.ready(id, true);
  for (const id of ['host', 'guest', 'third']) rooms.loaded(id);
  assert.deepEqual(rooms.relay('guest', 'input', { move: 'Q' }).to, ['host']);
  assert.deepEqual(rooms.relay('host', 'state', { tick: 1 }).to, ['guest', 'third']);
  assert.throws(() => rooms.relay('guest', 'state', { tick: 1 }), e => e.code === 'NOT_HOST');
  assert.throws(() => rooms.relay('other', 'input', {}), e => e.code === 'NOT_IN_ROOM');
  assert.throws(() => rooms.relay('host', 'input', { data: 'X'.repeat(2100) }), e => e.code === 'TOO_LARGE');
});

test('disconnecting the host resets a running room and assigns a new one', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'H');
  rooms.join('guest', code, 'G');
  rooms.select('host', 1);
  rooms.select('guest', 2);
  rooms.ready('host', true);
  rooms.ready('guest', true);
  rooms.loaded('host');
  rooms.loaded('guest');
  const remaining = rooms.leave('host');
  assert.equal(remaining.hostId, 'guest');
  assert.equal(remaining.phase, 'lobby');
  assert.equal(remaining.players[0].ready, false);
  assert.equal(rooms.leave('guest'), null);
  assert.equal(rooms.size, 0);
});

test('host announces winner; both players return to the SAME private lobby for a rematch', () => {
  const rooms = new RoomRegistry();
  const { code } = rooms.create('host', 'Kaien', { visibility: 'private' });
  rooms.join('friend', code, 'Rem');
  rooms.select('host', 0);
  rooms.select('friend', 1);
  const loading = (rooms.ready('host', true), rooms.ready('friend', true));
  rooms.loaded('host'); rooms.loaded('friend');
  assert.throws(() => rooms.finish('friend', loading.matchId, 'friend'), e => e.code === 'NOT_HOST');
  assert.throws(() => rooms.finish('host', loading.matchId, 'outsider'), e => e.code === 'BAD_WINNER');
  assert.throws(() => rooms.finish('host', 'other-match', 'host'), e => e.code === 'BAD_MATCH');
  const result = rooms.finish('host', loading.matchId, 'friend');
  assert.equal(result.phase, 'results');
  assert.equal(result.winnerId, 'friend');
  assert.throws(() => rooms.ready('host', true), e => e.code === 'IN_PROGRESS');
  assert.throws(() => rooms.join('third', code, 'Gojo'), e => e.code === 'IN_PROGRESS');
  assert.throws(() => rooms.finish('host', loading.matchId, 'friend'), e => e.code === 'BAD_MATCH');
  const back = rooms.returnToLobby('friend');
  assert.equal(back.phase, 'lobby');
  assert.equal(back.code, code);
  assert.equal(back.visibility, 'private');
  assert.equal(back.matchId, null);
  assert.equal(back.winnerId, null);
  assert.equal(back.players.length, 2);
  assert.ok(back.players.every(p => !p.ready && p.fighter !== null));
  assert.throws(() => rooms.returnToLobby('host'), e => e.code === 'NOT_FINISHED');
  rooms.ready('host', true);
  const again = rooms.ready('friend', true);
  assert.equal(again.phase, 'loading');
  assert.notEqual(again.matchId, loading.matchId);
});



test('ten fighters and ten viewers, read-only viewers and mid-match arrival',()=>{
  const registry=new RoomRegistry();
  const {code}=registry.create('p0','Host');
  for(let i=1;i<10;i++)registry.join('p'+i,code,'Jugador');
  for(let i=0;i<9;i++)registry.join('s'+i,code,'Grada','',true);
  for(let i=0;i<10;i++)registry.select('p'+i,i);
  for(let i=0;i<10;i++)registry.ready('p'+i,true);
  for(let i=0;i<10;i++)registry.loaded('p'+i);
  const snap=registry.join('s9',code,'Tarde','',true);
  assert.equal(snap.phase,'playing');assert.equal(snap.lineup.length,10);
  assert.equal(snap.spectators.length,10);
  assert.throws(()=>registry.join('another',code,'G','',true),e=>e.code==='FULL');
  assert.throws(()=>registry.relay('s9','input',{}));
  assert.throws(()=>registry.ready('s9',true));
  assert.throws(()=>registry.finish('s9',snap.matchId,'p0'));
  assert.equal(registry.relay('p0','state',{f:[]}).to.length,19);
  assert.equal(registry.leave('s2').phase,'playing');
  assert.equal(registry.leave('p4').lineup.length,10);
});
