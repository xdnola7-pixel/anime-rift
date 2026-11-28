import test from 'node:test';
import assert from 'node:assert/strict';
import {RoomRegistry} from '../rooms.mjs';

function readyFight() {
  const rooms=new RoomRegistry({newCode:()=> 'TEST77'});
  rooms.create('host','Anfitrión');
  rooms.join('guest','TEST77','Rival');
  rooms.join('third','TEST77','Invitado');
  for(const id of ['host','guest','third'])rooms.select(id,0);
  for(const id of ['host','guest','third'])rooms.ready(id,true);
  for(const id of ['host','guest','third'])rooms.loaded(id);
  return rooms;
}

test('a defeated player may leave without cancelling the other two fighters',()=>{
  const rooms=readyFight();
  const matchId=rooms.findMember('host').matchId;
  const state=rooms.leave('third');
  assert.equal(state.phase,'playing');
  assert.equal(state.matchId,matchId);
  assert.deepEqual(state.players.map(x=>x.id),['host','guest']);
  assert.deepEqual(rooms.relay('host','state',{s:4}).to,['guest']);
  assert.throws(()=>rooms.join('another','TEST77','Otro'),e=>e.code==='IN_PROGRESS');
  const last=rooms.leave('guest');
  assert.equal(last.phase,'playing');
  assert.equal(last.players.length,1);
  assert.equal(rooms.leave('host'),null);
});

test('if authoritative host leaves during a fight, remaining players get a new lobby',()=>{
  const rooms=readyFight();
  const state=rooms.leave('host');
  assert.equal(state.phase,'lobby');
  assert.equal(state.hostId,'guest');
  assert.equal(state.matchId,null);
  assert.equal(state.players.every(x=>!x.ready),true);
});
