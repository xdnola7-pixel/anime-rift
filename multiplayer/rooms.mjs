import { randomInt } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const FIGHTER_COUNT = 118;

export class RoomError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'RoomError';
    this.code = code;
  }
}

function roomCode() {
  return Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
}

function displayName(value) {
  if (typeof value !== 'string') return 'Jugador';
  return value.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Jugador';
}

export class RoomRegistry {
  constructor() {
    this.rooms = new Map();
    this.membership = new Map();
  }

  get size() { return this.rooms.size; }

  findMember(id) {
    const code = this.membership.get(id);
    if (!code) throw new RoomError('NOT_IN_ROOM', 'Entra primero a una sala.');
    const room = this.rooms.get(code);
    if (!room || !room.players.has(id)) throw new RoomError('NOT_IN_ROOM', 'No perteneces a esa sala.');
    return room;
  }

  create(id, name) {
    if (this.membership.has(id)) throw new RoomError('ALREADY_IN_ROOM', 'Sal de tu sala actual.');
    let code;
    do { code = roomCode(); } while (this.rooms.has(code));
    const room = {
      code,
      hostId: id,
      started: false,
      players: new Map([[id, { id, name: displayName(name), fighter: null, ready: false }]]),
    };
    this.rooms.set(code, room);
    this.membership.set(id, code);
    return this.snapshot(room);
  }

  join(id, code, name) {
    if (this.membership.has(id)) throw new RoomError('ALREADY_IN_ROOM', 'Sal de tu sala actual.');
    if (typeof code !== 'string' || !/^[A-Z2-9]{6}$/.test(code.trim().toUpperCase())) {
      throw new RoomError('BAD_CODE', 'El código debe tener seis caracteres.');
    }
    const room = this.rooms.get(code.trim().toUpperCase());
    if (!room) throw new RoomError('NOT_FOUND', 'No encontramos esa sala.');
    if (room.players.size >= 2) throw new RoomError('FULL', 'La sala ya tiene dos jugadores.');
    if (room.started) throw new RoomError('IN_PROGRESS', 'La partida ya comenzó.');
    room.players.set(id, { id, name: displayName(name), fighter: null, ready: false });
    this.membership.set(id, room.code);
    return this.snapshot(room);
  }

  select(id, fighter) {
    const room = this.findMember(id);
    if (room.started) throw new RoomError('IN_PROGRESS', 'No puedes cambiar durante un combate.');
    if (!Number.isInteger(fighter) || fighter < 0 || fighter >= FIGHTER_COUNT) {
      throw new RoomError('BAD_FIGHTER', `Selecciona un luchador de 0 a ${FIGHTER_COUNT - 1}.`);
    }
    const player = room.players.get(id);
    player.fighter = fighter;
    player.ready = false;
    for (const member of room.players.values()) member.ready = false;
    return this.snapshot(room);
  }

  ready(id, value) {
    const room = this.findMember(id);
    if (room.started) throw new RoomError('IN_PROGRESS', 'La partida ya comenzó.');
    const player = room.players.get(id);
    if (player.fighter === null && value === true) {
      throw new RoomError('NO_FIGHTER', 'Selecciona un personaje primero.');
    }
    if (typeof value !== 'boolean') throw new RoomError('BAD_READY', 'Estado de listo inválido.');
    player.ready = value;
    if (room.players.size === 2 && [...room.players.values()].every(p => p.ready)) room.started = true;
    return this.snapshot(room);
  }

  relay(id, kind, payload) {
    const room = this.findMember(id);
    if (!room.started || room.players.size !== 2) throw new RoomError('NOT_STARTED', 'Aún no comienza la partida.');
    if (!['input', 'state'].includes(kind)) throw new RoomError('BAD_MESSAGE', 'Tipo de evento inválido.');
    if (kind === 'state' && room.hostId !== id) throw new RoomError('NOT_HOST', 'Solo el anfitrión puede publicar estado.');
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new RoomError('BAD_PAYLOAD', 'El evento debe ser un objeto.');
    }
    if (JSON.stringify(payload).length > 2048) throw new RoomError('TOO_LARGE', 'El evento es demasiado grande.');
    return { to: [...room.players.keys()].find(playerId => playerId !== id), from: id, kind, payload };
  }

  leave(id) {
    const code = this.membership.get(id);
    if (!code) return null;
    const room = this.rooms.get(code);
    this.membership.delete(id);
    if (!room) return null;
    room.players.delete(id);
    if (room.players.size === 0) {
      this.rooms.delete(code);
      return null;
    }
    room.started = false;
    room.hostId = [...room.players.keys()][0];
    for (const player of room.players.values()) player.ready = false;
    return this.snapshot(room);
  }

  snapshot(room) {
    return {
      code: room.code,
      hostId: room.hostId,
      started: room.started,
      players: [...room.players.values()].map(p => ({ ...p })),
    };
  }
}
