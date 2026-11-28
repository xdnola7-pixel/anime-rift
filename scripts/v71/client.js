/* Anime Rift V71 · lobby online, Firebase ID token y 5 jugadores.
 * El combate usa el motor compartido mediante online.js, sin alterar los
 * modos de juego locales o la autenticación existente.
 */
(() => {
  'use strict';
  if (window.AnimeRiftV71) return;
  const config = window.AnimeRiftMultiplayerConfig || {};
  const maps = { neo_tokio: 'NEO TOKIO', templo_sakura: 'TEMPLO SAKURA', el_vacio: 'EL VACÍO' };
  const mapIndex = {neo_tokio:0,templo_sakura:1,el_vacio:2};
  const phrases = [
    'No naciste para mirar la grieta desde lejos.',
    'El rival que esperas también está preparando su mejor técnica.',
    'Una victoria empieza mucho antes del primer golpe.',
    'Cinco voluntades. Una arena. Ningún destino escrito.',
    'Que el miedo se quede fuera del portal.',
    'Cuando el mapa despierte, que tu voluntad no tiemble.',
    'La leyenda no se hereda: se pelea.',
    'Respira. El siguiente combate puede cambiarlo todo.',
  ];
  const serverUrl = typeof config.serverUrl === 'string' ? config.serverUrl.trim() : '';
  const validUrl = /^wss:\/\/[^\s/?#]+(?:\/[^\s?#]*)?$/.test(serverUrl) ||
    /^ws:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?(?:\/[^\s?#]*)?$/.test(serverUrl);
  let root, modeCard, socket, playerId = null, room = null, publicRooms = [];
  let quoteTimer = null, loadingMatch = null, connected = false;
  let pendingConnect = false, lastMessage = '';
  const identity = () => window.AnimeRiftV69?.getIdentity?.();
  const $ = selector => root?.querySelector(selector);

  function note(message, isError = false) {
    lastMessage = String(message || '');
    const node = $('[data-rift-status]');
    if (node) { node.textContent = lastMessage; node.dataset.error = String(isError); }
  }
  function send(type, options = {}) {
    if (!connected || socket?.readyState !== WebSocket.OPEN) {
      note('Aún no hay conexión con el servidor. Pulsa ACTUALIZAR para reconectar.', true);
      return false;
    }
    socket.send(JSON.stringify({ type, ...options }));
    return true;
  }
  function stopQuotes() {
    if (quoteTimer) clearInterval(quoteTimer);
    quoteTimer = null;
    loadingMatch = null;
  }

  async function connect() {
    if (connected || pendingConnect) return;
    if (!validUrl) { note('Servidor en preparación. La dirección WSS se configurará al publicarlo.', true); return; }
    const user = identity();
    if (!user?.id || user.provider === 'guest') {
      note('Para jugar online necesitas entrar con Google o tu usuario y contraseña.', true);
      return;
    }
    if (typeof window.AnimeRiftGoogleNative?.getMultiplayerToken !== 'function') {
      note('Actualiza el juego para activar la sesión online.', true);
      return;
    }
    pendingConnect = true;
    note('Verificando tu sesión de Firebase…');
    try {
      const token = await window.AnimeRiftGoogleNative.getMultiplayerToken();
      if (!token || typeof token !== 'string') throw new Error('No recibimos la sesión.');
      socket = new WebSocket(serverUrl);
      socket.addEventListener('open', () => {
        // ID token only in the encrypted WebSocket message, never in URL or storage.
        socket.send(JSON.stringify({ type: 'auth', token, name: user.name || 'Jugador' }));
        note('Conectando con el servidor de salas…');
      });
      socket.addEventListener('message', event => {
        let msg;
        try { msg = JSON.parse(event.data); } catch { return; }
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'welcome') {
          playerId = msg.playerId;
          connected = true;
          pendingConnect = false;
          note('Conectado · Cuenta de Firebase verificada ✓');
          send('list');
        } else if (msg.type === 'rooms' && Array.isArray(msg.rooms)) {
          publicRooms = msg.rooms;
          renderPublicRooms();
        } else if (msg.type === 'room' && Array.isArray(msg.players)) {
          room = msg;
          if (room.phase !== 'loading') stopQuotes();
          renderLobby();
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-room', {detail: msg}));
        } else if (msg.type === 'left') {
          room = null;
          stopQuotes();
          renderLobby();
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-left'));
        } else if (msg.type === 'error') {
          note(String(msg.message || 'Error de sala.').slice(0, 180), true);
        } else if (msg.type === 'match_loading') {
          beginLoading(msg.matchId);
        } else if (msg.type === 'match_start') {
          stopQuotes();
          note('Jugadores sincronizados · Servidor listo ✓');
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-match', { detail: msg }));
          renderLobby();
        } else if (msg.type === 'relay') {
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-relay', { detail: msg }));
        }
      });
      socket.addEventListener('close', () => {
        connected = false;
        pendingConnect = false;
        playerId = null;
        room = null;
        stopQuotes();
        note('Servidor desconectado. Reconecta para buscar salas.', true);
        renderLobby();
        window.dispatchEvent(new CustomEvent('animerift:multiplayer-left'));
      });
      socket.addEventListener('error', () => {
        note('No pudimos conectar con el servidor online. Verifica la conexión.', true);
      });
    } catch {
      pendingConnect = false;
      note('Tu sesión venció. Vuelve a iniciar sesión desde Cuenta.', true);
    }
  }

  function fighterLabel(id) {
    if (!Number.isInteger(id) || id < 0) return 'SIN PERSONAJE';
    try {
      const fighters = typeof roster !== 'undefined' ? roster : null;
      const item = Array.isArray(fighters) ? fighters[id] : null;
      if (typeof item === 'string') return item.slice(0, 34);
      return String(item?.name || item?.displayName || 'Luchador ' + (id + 1)).slice(0, 34);
    } catch { return 'Luchador ' + (id + 1); }
  }

  function renderPublicRooms() {
    const area = $('[data-rift-rooms]');
    if (!area) return;
    area.replaceChildren();
    if (!publicRooms.length) {
      const empty = document.createElement('div');
      empty.className = 'rift71-empty';
      empty.innerHTML='<span aria-hidden="true" class="rift71-empty-symbol">✧</span>'+
        '<strong>EL PORTAL ESTÁ EN CALMA</strong>'+
        '<span>Aún no hay salas públicas. Puedes abrir la primera.</span>';
      area.appendChild(empty);
      return;
    }
    for (const item of publicRooms.slice(0, 40)) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'rift71-room-entry';
      const name=document.createElement('strong');
      name.textContent=String(item.host||'Jugador').slice(0,20);
      const info=document.createElement('span');
      info.textContent=String(maps[item.mapId]||'ARENA')+' · '+
        String(item.players)+'/'+String(item.maxPlayers)+' JUGADORES';
      const arrow=document.createElement('b');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
      b.append(name,info,arrow);
      b.disabled = !connected || !!room;
      b.addEventListener('click', () => send('join', { code: String(item.code) }));
      area.appendChild(b);
    }
  }

  function renderLobby() {
    const listView = $('[data-rift-list-view]');
    const lobbyView = $('[data-rift-lobby-view]');
    const loadView = $('[data-rift-load-view]');
    if (!listView || !lobbyView || !loadView) return;
    listView.hidden = !!room;
    lobbyView.hidden = !room;
    loadView.hidden = !room || room.phase !== 'loading';
    if (!room) { renderPublicRooms(); return; }
    const own = room.players.find(p => p.id === playerId);
    const host = room.hostId === playerId;
    $('[data-rift-code]').textContent = room.code || '------';
    $('[data-rift-visibility]').textContent = room.visibility === 'private' ? 'SALA PRIVADA' : 'SALA PÚBLICA';
    $('[data-rift-occupancy]').textContent = room.players.length + '/' + room.maxPlayers;
    const members = $('[data-rift-members]');
    members.replaceChildren();
    for (let i = 0; i < room.maxPlayers; i++) {
      const p = room.players[i];
      const item = document.createElement('div');
      item.className = 'rift71-player' + (p?.id === playerId ? ' mine' : '');
      const title = document.createElement('strong');
      title.textContent = p ? (p.name + (p.id === room.hostId ? ' ★' : '')) : 'ESPERANDO RIVAL';
      const detail = document.createElement('span');
      detail.textContent = p ? fighterLabel(p.fighter) + ' · ' +
        (room.phase === 'loading' ? (p.loaded ? 'CARGADO ✓' : 'CARGANDO…') : p.ready ? 'LISTO ✓' : 'PREPARÁNDOSE') :
        'CUPO LIBRE';
      item.append(title, detail);
      members.appendChild(item);
    }
    const select = $('[data-rift-fighter]');
    if (select && own && document.activeElement !== select) select.value = String(own.fighter ?? '');
    if (select) select.disabled = room.phase !== 'lobby';
    const map = $('[data-rift-map]');
    if (map) { map.value = room.mapId; map.disabled = !host || room.phase !== 'lobby'; }
    const ready = $('[data-rift-ready]');
    if (ready) {
      ready.disabled = room.phase !== 'lobby' || !own || own.fighter === null;
      ready.textContent = own?.ready ? 'CANCELAR LISTO' : 'ESTOY LISTO ↗';
    }
    const state = $('[data-rift-phase]');
    if (state) state.textContent = room.phase === 'lobby' ? 'PREPARANDO COMBATE' :
      room.phase === 'loading' ? 'ABRIENDO EL MAPA' : 'SALA SINCRONIZADA';
    $('[data-rift-room-note]').textContent = room.phase === 'playing' ?
      'Combate todos contra todos en curso. Si sales, termina tu participación.' :
      'Al menos 2 jugadores. Todos deben elegir luchador y pulsar Listo.';
    renderPublicRooms();
  }

  function beginLoading(matchId) {
    if (!room || loadingMatch === matchId) return;
    stopQuotes();
    loadingMatch = matchId;
    let index = 0;
    const quote = $('[data-rift-quote]');
    if (quote) quote.textContent = phrases[index];
    quoteTimer = setInterval(() => {
      index = (index + 1) % phrases.length;
      if (quote) quote.textContent = phrases[index];
    }, 4700);
    renderLobby();
    // Decode only selected fighters and the stage painting before declaring
    // readiness. A bounded timeout protects slower Android WebViews.
    const decode=async image=>{
      if(!image||image.complete&&image.naturalWidth)return;
      if(typeof image.decode==='function')await image.decode().catch(()=>{});
    };
    const load=async()=>{
      const selected=room?.players.map(x=>x.fighter).filter(Number.isInteger)||[];
      const jobs=[];
      for(const fighterId of selected){
        if(typeof v32EnsureAtlas==='function'){
          try{const ret=v32EnsureAtlas(fighterId);if(ret?.then)jobs.push(ret.catch(()=>{}));}catch(_){}
        }
        const image=typeof frames!=='undefined'?frames[fighterId]?.idle?.[0]?.[0]:null;
        if(image)jobs.push(decode(image));
      }
      const mapArt=typeof v28StageArt!=='undefined'?v28StageArt[mapIndex[room?.mapId]]:null;
      if(mapArt)jobs.push(decode(mapArt));
      await Promise.allSettled(jobs);
    };
    Promise.race([load(),new Promise(resolve=>setTimeout(resolve,12000))]).catch(()=>{})
      .then(()=>new Promise(resolve=>setTimeout(resolve,1200)))
      .then(()=>{if(room?.phase==='loading'&&loadingMatch===matchId)send('loaded');});
  }

  function open() {
    if (!root) return;
    root.hidden = false;
    root.classList.add('open');
    connect();
  }
  function close() {
    root.hidden = true;
    root.classList.remove('open');
    // Keep room connection alive while the player navigates menus.
  }
  function installMenuEntry() {
    const label = document.querySelector('#screen-mode [data-i18n="modeMulti"]');
    const card = label?.closest('.modeCard');
    if (!card) return false;
    if (card.dataset.rift71Entry === 'ready') return true;
    modeCard = card;
    card.id = 'rift71-mode-card';
    card.classList.remove('locked');
    card.removeAttribute('aria-disabled');
    card.dataset.rift71Entry = 'ready';
    card.setAttribute('role','button');
    card.setAttribute('tabindex','0');
    card.setAttribute('aria-label','Multijugador. Buscar o crear salas online');
    label.textContent = 'MULTIJUGADOR';
    const badge=card.querySelector('.soonBadge');
    if(badge){badge.className='liveBadge rift71-beta-badge';badge.textContent='BETA ONLINE';}
    const desc=card.querySelector('.modeDesc');
    if(desc)desc.textContent='Entra a la arena con hasta cinco luchadores. Crea una sala, invita a tus rivales y pelea por ser el último en pie.';
    const controls=card.querySelector('.modeControls');
    if(controls){
      controls.replaceChildren();
      const button=document.createElement('button');
      button.className='fgBtn small cta rift71-enter-btn';
      button.type='button';
      button.textContent='ABRIR PORTAL  ›';
      controls.appendChild(button);
      button.addEventListener('click',event=>{event.stopPropagation();open();});
    }
    card.addEventListener('click',event=>{
      if(event.target.closest('button'))return;
      open();
    });
    card.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
    });
    return true;
  }
  function mount() {
    root = document.createElement('section');
    root.id = 'rift71-overlay';
    root.hidden = true;
    root.innerHTML = '<div class="rift71-panel" role="dialog" aria-modal="true" aria-label="Portal multijugador Anime Rift">' +
      '<header class="rift71-topbar"><div class="rift71-brand"><span class="rift71-mark" aria-hidden="true">◈</span>' +
      '<span><small>PORTAL DIMENSIONAL</small><b>ANIME RIFT <em>/ ONLINE</em></b></span></div>' +
      '<div class="rift71-top-actions"><span class="rift71-version">V71 · BETA</span>' +
      '<button type="button" data-rift-action="close" aria-label="Volver a elegir modo">‹ VOLVER</button></div></header>' +
      '<div class="rift71-headline"><div class="rift71-headline-text">' +
      '<span class="rift71-eyebrow">01 / ANTES DEL COMBATE</span>' +
      '<h1>ABRE UNA <i>GRIETA.</i></h1>' +
      '<p>Una arena. Hasta cinco rivales. Solo uno queda en pie.</p></div>' +
      '<div class="rift71-orbit" aria-hidden="true"><span>AR</span></div></div>' +
      '<div class="rift71-statusline"><span class="rift71-status-led" aria-hidden="true"></span>' +
      '<p class="rift71-status" data-rift-status role="status">Conectando…</p></div>' +
      '<div class="rift71-main" data-rift-list-view>' +
      '<div class="rift71-feature-stack">' +
      '<button type="button" class="rift71-feature-card" data-rift-action="quick">' +
      '<span class="rift71-card-index">01 / EMPAREJAMIENTO</span>' +
      '<span class="rift71-feature-title">BUSCAR <strong>PARTIDA</strong></span>' +
      '<span class="rift71-card-sub">Encuentra una sala pública y entra al combate.</span>' +
      '<span class="rift71-card-footer"><span>2–5 JUGADORES</span><b aria-hidden="true">↗</b></span></button>' +
      '<div class="rift71-create-row">' +
      '<button type="button" class="rift71-mini-card" data-rift-action="create"><small>02 / CREA TU ARENA</small>' +
      '<strong>SALA PÚBLICA</strong><span>Que entre quien se atreva <b aria-hidden="true">↗</b></span></button>' +
      '<button type="button" class="rift71-mini-card rift71-private-card" data-rift-action="private"><small>03 / SOLO INVITADOS</small>' +
      '<strong>SALA PRIVADA</strong><span>Comparte un código <b aria-hidden="true">↗</b></span></button></div>' +
      '<div class="rift71-code-entry"><label for="rift71-code"><small>04 / ¿TE INVITARON?</small>' +
      '<strong>ENTRAR CON CÓDIGO</strong></label><div class="rift71-code-field">' +
      '<input id="rift71-code" data-rift-join-code maxlength="6" autocomplete="off" spellcheck="false" aria-label="Código de sala" placeholder="CÓDIGO DE 6 CARACTERES">' +
      '<button type="button" data-rift-action="join">UNIRME ↗</button></div></div></div>' +
      '<aside class="rift71-room-board"><div class="rift71-board-top"><span class="rift71-eyebrow">SALAS ACTIVAS / PÚBLICAS</span>' +
      '<button type="button" data-rift-action="refresh">↻ ACTUALIZAR</button></div>' +
      '<h2>GRIETAS <i>ABIERTAS</i></h2><div class="rift71-room-list" data-rift-rooms></div>' +
      '<div class="rift71-board-bottom">LA PRÓXIMA LEYENDA PODRÍA SER LA TUYA. <span>✦</span></div></aside></div>' +
      '<div class="rift71-lobby-view" data-rift-lobby-view hidden>' +
      '<div class="rift71-room-head"><span data-rift-visibility>SALA</span>' +
      '<b data-rift-code>------</b><button type="button" data-rift-action="copy">COPIAR CÓDIGO</button>' +
      '<small data-rift-occupancy>1/5</small></div>' +
      '<p class="rift71-eyebrow">ELIGE TU LUCHADOR · ESPERA A LOS DEMÁS</p>' +
      '<div class="rift71-members" data-rift-members></div>' +
      '<div class="rift71-pickers"><label>LUCHADOR<select data-rift-fighter></select></label>' +
      '<label>MAPA<select data-rift-map>' +
      '<option value="neo_tokio">NEO TOKIO</option><option value="templo_sakura">TEMPLO SAKURA</option>' +
      '<option value="el_vacio">EL VACÍO</option></select></label></div>' +
      '<div class="rift71-actions"><button type="button" data-rift-ready>ESTOY LISTO ↗</button>' +
      '<button type="button" data-rift-action="leave">SALIR DE LA SALA</button></div>' +
      '<p class="rift71-footnote" data-rift-room-note></p>' +
      '<div class="rift71-load" data-rift-load-view hidden><span data-rift-phase>CARGANDO MAPA</span>' +
      '<blockquote data-rift-quote>Que el miedo se quede fuera del portal.</blockquote></div></div>' +
      '<footer class="rift71-footer"><span>◈ ANIME RIFT / 71</span>' +
      '<span>CINCO VOLUNTADES. UNA SOLA GRIETA.</span><span>SIN CHAT · CUENTAS VERIFICADAS</span></footer></div>';
    document.body.append(root);
    if(!installMenuEntry() && typeof MutationObserver!=='undefined'){
      const observer=new MutationObserver(()=>{
        if(installMenuEntry())observer.disconnect();
      });
      observer.observe(document.body,{childList:true,subtree:true});
      setTimeout(()=>observer.disconnect(),10000);
    }
    const fighter = $('[data-rift-fighter]');
    const option = document.createElement('option');
    option.value = ''; option.textContent = 'SELECCIONA TU PERSONAJE';
    fighter.appendChild(option);
    for (let i = 0; i < 118; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = fighterLabel(i);
      fighter.appendChild(opt);
    }
    fighter.addEventListener('change', () => {
      if (fighter.value !== '') send('select', { fighter: Number(fighter.value) });
    });
    $('[data-rift-map]').addEventListener('change', event => send('map', { mapId: event.target.value }));
    $('[data-rift-ready]').addEventListener('click', () => {
      const own = room?.players.find(p => p.id === playerId);
      if (own) send('ready', { value: !own.ready });
    });
    root.addEventListener('click', event => {
      const action = event.target.closest('button[data-rift-action]')?.dataset.riftAction;
      if (action === 'close') close();
      if (action === 'refresh') { if (connected) send('list'); else connect(); }
      if (action === 'create') send('create', { visibility: 'public' });
      if (action === 'private') send('create', { visibility: 'private' });
      if (action === 'quick') send('quick_join');
      if (action === 'join') send('join', { code: $('[data-rift-join-code]').value.trim().toUpperCase() });
      if (action === 'copy' && room?.code) {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(room.code).then(() => note('Código copiado ✓'))
            .catch(() => note('Copia el código de seis letras que aparece arriba.'));
        } else note('Copia el código de seis letras que aparece arriba.');
      }
      if (action === 'leave') send('leave');
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !root.hidden) close();
    });
    window.addEventListener('animerift:identity', event => {
      if (!event.detail?.id && socket) { socket.close(); }
    });
    renderPublicRooms();
    note(validUrl ? 'Entra con tu cuenta para conectar.' : 'Servidor online pendiente de publicar.');
  }
  window.AnimeRiftV71 = Object.freeze({
    open, close,
    getRoom: () => room,
    getPlayerId: () => playerId,
    leave: () => send('leave'),
    sendInput: payload => send('relay', { kind: 'input', payload }),
    sendState: payload => send('relay', { kind: 'state', payload }),
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else mount();
})();
