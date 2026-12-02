import { randomBytes, randomInt } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const FIGHTER_COUNT = 118;
export const MAX_PLAYERS = 10;
export const MAX_SPECTATORS = 10;
export const MAPS = Object.freeze(['neo_tokio', 'templo_sakura', 'el_vacio']);
export const MAX_AVATAR_CHARS = 4096;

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

// Only tiny JPEG thumbnails, not full gallery images or external tracking URLs.
export function publicAvatar(value) {
  return typeof value === 'string' && value.length <= MAX_AVATAR_CHARS &&
    /^data:image\/jpeg;base64,[a-z\d+/]+={0,2}$/i.test(value) ? value : '';
}

export class RoomRegistry {
  constructor({ maxRooms = 120, maxPlayers = MAX_PLAYERS, newCode = roomCode } = {}) {
    this.rooms = new Map();
    this.membership = new Map();
    this.maxRooms = maxRooms;
    this.maxPlayers = maxPlayers;
    this.newCode = newCode;
    this.created = 0;
  }

  get size() { return this.rooms.size; }

  findMember(id) {
    const code = this.membership.get(id);
    if (!code) throw new RoomError('NOT_IN_ROOM', 'Entra primero a una sala.');
    const room = this.rooms.get(code);
    if (!room || !room.players.has(id)) throw new RoomError('NOT_IN_ROOM', 'No perteneces a esa sala.');
    return room;
  }

  create(id, name, { visibility = 'public', avatar = '', capacity = this.maxPlayers } = {}) {
    if (this.membership.has(id)) throw new RoomError('ALREADY_IN_ROOM', 'Sal de tu sala actual.');
    if (this.rooms.size >= this.maxRooms) throw new RoomError('SERVER_FULL', 'Hay demasiadas salas. Inténtalo luego.');
    if (!['public', 'private'].includes(visibility)) throw new RoomError('BAD_VISIBILITY', 'Tipo de sala inválido.');
    let code;
    do { code = this.newCode(); } while (this.rooms.has(code));
    const room = {
      code, visibility, hostId: id, mapId: MAPS[0], phase: 'lobby', started: false,
      matchId: null, seed: null, winnerId: null, createdAt: ++this.created,
      maxPlayers: Math.min(this.maxPlayers, capacity), spectators: new Map(), lineup: null,
      players: new Map([[id, { id, name: displayName(name), avatar: publicAvatar(avatar),
        fighter: null, ready: false, loaded: false }]]),
    };
    this.rooms.set(code, room);
    this.membership.set(id, code);
    return this.snapshot(room);
  }

  publicRooms(limit = 40, modern = true) {
    return [...this.rooms.values()]
      .filter(room => room.visibility === 'public' && (modern || (room.maxPlayers<=5 && room.phase==='lobby' && room.players.size<room.maxPlayers)) && (room.spectators.size < MAX_SPECTATORS ||
        (room.phase === 'lobby' && room.players.size < room.maxPlayers)))
      .sort((a, b) => b.players.size - a.players.size || a.createdAt - b.createdAt)
      .slice(0, Math.max(1, Math.min(40, limit)))
      .map(room => ({
        code: room.code, host: room.players.get(room.hostId)?.name || 'Jugador',
        mapId: room.mapId, players: room.players.size, maxPlayers: room.maxPlayers,
        phase:room.phase, spectators:room.spectators.size, maxSpectators:MAX_SPECTATORS,
        members: [...room.players.values()].map(p => ({ name: p.name, avatar: p.avatar })),
      }));
  }

  join(id, code, name, avatar = '', watch = false) {
    if (this.membership.has(id)) throw new RoomError('ALREADY_IN_ROOM', 'Sal de tu sala actual.');
    if (typeof code !== 'string' || !/^[A-HJ-NP-Z2-9]{6}$/.test(code.trim().toUpperCase())) {
      throw new RoomError('BAD_CODE', 'El código debe tener seis caracteres.');
    }
    const room = this.rooms.get(code.trim().toUpperCase());
    if (!room) throw new RoomError('NOT_FOUND', 'No encontramos esa sala.');
    if(watch){
      if(room.spectators.size>=MAX_SPECTATORS)throw new RoomError('FULL','Las 10 plazas de espectador están ocupadas.');
      room.spectators.set(id,{id,name:displayName(name)});
      this.membership.set(id,room.code);
      return this.snapshot(room);
    }
    if (room.players.size >= room.maxPlayers) throw new RoomError('FULL', 'La sala está llena.');
    if (room.phase !== 'lobby') throw new RoomError('IN_PROGRESS', 'La partida ya comenzó.');
    room.players.set(id, { id, name: displayName(name), avatar: publicAvatar(avatar),
      fighter: null, ready: false, loaded: false });
    this.membership.set(id, room.code);
    this.resetReady(room);
    return this.snapshot(room);
  }

  joinPublic(id, name, avatar = '', modern = true) {
    const room = [...this.rooms.values()].filter(r=>r.visibility==='public'&&(modern||r.maxPlayers<=5)&&r.phase==='lobby'&&r.players.size<r.maxPlayers).sort((a,b)=>b.players.size-a.players.size)[0];
    if (!room) throw new RoomError('NO_PUBLIC_ROOMS', 'No hay salas libres. Crea la primera.');
    return this.join(id, room.code, name, avatar);
  }

  updateAvatar(id, avatar) {
    const code = this.membership.get(id);
    if (!code) return null;
    const room = this.findMember(id);
    room.players.get(id).avatar = publicAvatar(avatar);
    return this.snapshot(room);
  }

  resetReady(room) {
    for (const player of room.players.values()) { player.ready = false; player.loaded = false; }
  }

  select(id, fighter) {
    const room = this.findMember(id);
    if (room.phase !== 'lobby') throw new RoomError('IN_PROGRESS', 'No puedes cambiar durante un combate.');
    if (!Number.isInteger(fighter) || fighter < 0 || fighter >= FIGHTER_COUNT) {
      throw new RoomError('BAD_FIGHTER', `Selecciona un luchador de 0 a ${FIGHTER_COUNT - 1}.`);
    }
    room.players.get(id).fighter = fighter;
    this.resetReady(room);
    return this.snapshot(room);
  }

  chooseMap(id, mapId) {
    const room = this.findMember(id);
    if (id !== room.hostId) throw new RoomError('NOT_HOST', 'Solo el anfitrión cambia el mapa.');
    if (room.phase !== 'lobby') throw new RoomError('IN_PROGRESS', 'El combate ya comenzó.');
    if (!MAPS.includes(mapId)) throw new RoomError('BAD_MAP', 'Mapa desconocido.');
    room.mapId = mapId;
    this.resetReady(room);
    return this.snapshot(room);
  }

  ready(id, value) {
    const room = this.findMember(id);
    if (room.phase !== 'lobby') throw new RoomError('IN_PROGRESS', 'La partida ya comenzó a cargar.');
    if (typeof value !== 'boolean') throw new RoomError('BAD_READY', 'Estado de listo inválido.');
    const player = room.players.get(id);
    if (value && player.fighter === null) throw new RoomError('NO_FIGHTER', 'Selecciona un personaje primero.');
    player.ready = value;
    if (room.players.size >= 2 && [...room.players.values()].every(p => p.ready)) {
      room.phase = 'loading';
      room.matchId = randomBytes(8).toString('hex');
      room.seed = randomInt(0x7fffffff);
      room.winnerId = null;
    }
    return this.snapshot(room);
  }

  loaded(id) {
    const room = this.findMember(id);
    if (room.phase !== 'loading') throw new RoomError('NOT_LOADING', 'La partida no está cargando.');
    room.players.get(id).loaded = true;
    if ([...room.players.values()].every(p => p.loaded)) {
      room.lineup = [...room.players.values()].map(p=>({...p}));
      room.phase = 'playing';
      room.started = true;
    }
    return this.snapshot(room);
  }

  relay(id, kind, payload) {
    const room = this.findMember(id);
    if (room.phase !== 'playing' || room.players.size < 2) {
      throw new RoomError('NOT_STARTED', 'Aún no comienza la partida.');
    }
    if (!['input', 'state'].includes(kind)) throw new RoomError('BAD_MESSAGE', 'Tipo de evento inválido.');
    if (kind === 'state' && room.hostId !== id) {
      throw new RoomError('NOT_HOST', 'Solo el anfitrión puede publicar el estado.');
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new RoomError('BAD_PAYLOAD', 'El evento debe ser un objeto.');
    }
    if (JSON.stringify(payload).length > (kind==='state'?8192:2048)) {
      throw new RoomError('TOO_LARGE', 'El evento es demasiado grande.');
    }
    const recipients = kind === 'input' ? [room.hostId] :
      [...room.players.keys(), ...room.spectators.keys()].filter(playerId => playerId !== id);
    return { to: recipients, from: id, kind, payload };
  }

  // The authoritative host declares the final survivor. Firebase-verified
  // peers may request a return, but never forge another player's victory.
  finish(id, matchId, winnerId) {
    const room = this.findMember(id);
    if (id !== room.hostId) throw new RoomError('NOT_HOST', 'Solo el anfitrión cierra el combate.');
    if (room.phase !== 'playing' || room.matchId !== matchId) {
      throw new RoomError('BAD_MATCH', 'Esta partida ya terminó o cambió.');
    }
    if (winnerId !== 'EMPATE' && !room.players.has(winnerId)) {
      throw new RoomError('BAD_WINNER', 'Ganador inválido para esta sala.');
    }
    room.phase = 'results';
    room.winnerId = winnerId;
    return this.snapshot(room);
  }

  returnToLobby(id) {
    const room = this.findMember(id);
    if (room.phase !== 'results') {
      throw new RoomError('NOT_FINISHED', 'El combate todavía no terminó.');
    }
    room.phase = 'lobby';
    room.started = false;
    room.matchId = null;
    room.seed = null;
    room.winnerId = null;
    this.resetReady(room);
    return this.snapshot(room);
  }

  leave(id) {
    const code = this.membership.get(id);
    if (!code) return null;
    const room = this.rooms.get(code);
    this.membership.delete(id);
    if (!room) return null;
    if(room.spectators.delete(id))return this.snapshot(room);
    const hostLeft = id === room.hostId;
    const inCombat = room.phase === 'playing';
    room.players.delete(id);
    if (room.players.size === 0) {
      this.rooms.delete(code);
      for(const member of room.spectators.keys())this.membership.delete(member);
      return room.spectators.size?{closed:true,spectators:[...room.spectators.values()],players:[]}:null;
    }
    if (hostLeft || !inCombat) {
      // If the authoritative host quits, combat cannot safely continue.
      // Reset the room and let a new host start another match.
      room.phase = 'lobby';
      room.started = false;
      room.matchId = null;
      room.seed = null;
      room.winnerId = null;
      if (hostLeft) room.hostId = [...room.players.keys()][0];
      this.resetReady(room);
    }
    // When a non-host quits a live FFA, keep its matchId and stage. The
    // remaining fighters may finish; peers mark the quitter as eliminated.
    return this.snapshot(room);
  }

  snapshot(room) {
    return {
      code: room.code, visibility: room.visibility, hostId: room.hostId,
      mapId: room.mapId, phase: room.phase, started: room.started,
      matchId: room.matchId, seed: room.seed, winnerId: room.winnerId,
      maxPlayers: room.maxPlayers, maxSpectators:MAX_SPECTATORS, spectators:[...room.spectators.values()],
      lineup:room.phase==='playing'?room.lineup:null,
      players: [...room.players.values()].map(p => ({ ...p })),
    };
  }
}


