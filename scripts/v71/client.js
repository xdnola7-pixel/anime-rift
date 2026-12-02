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
  let root, socket, playerId = null, room = null, publicRooms = [];
  let quoteTimer = null, loadingMatch = null, connected = false;
  let pendingConnect = false, pendingReturn = false;
  let lastMessage = '', lastConnectionError = '';
  const identity = () => window.AnimeRiftV69?.getIdentity?.();
  const $ = selector => root?.querySelector(selector);

  // Share only a tiny thumbnail of the photo the player chose for their
  // account. The full gallery photo stays on the player's device/Firebase.
  function safeAvatar(value) {
    return typeof value === 'string' && value.length <= 4096 &&
      /^data:image\/jpeg;base64,[a-z\d+/]+={0,2}$/i.test(value) ? value : '';
  }
  async function loadMyAvatar() {
    const getProfile = window.AnimeRiftGoogleNative?.getProfile;
    if (typeof getProfile !== 'function') return '';
    try {
      const profile = await Promise.race([
        getProfile.call(window.AnimeRiftGoogleNative),
        new Promise(resolve => setTimeout(() => resolve(null), 3000)),
      ]);
      const raw = profile?.avatar;
      if (typeof raw !== 'string' || raw.length > 48000 ||
          !/^data:image\/jpeg;base64,[a-z\d+/]+={0,2}$/i.test(raw)) return '';
      const photo = new Image();
      await Promise.race([
        new Promise((resolve, reject) => {
          photo.onload = resolve;
          photo.onerror = reject;
          photo.src = raw;
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Avatar timeout')), 2000)),
      ]);
      const side = Math.min(photo.naturalWidth, photo.naturalHeight);
      if (!side) return '';
      for (const size of [64, 48, 36, 28]) {
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const context = canvas.getContext('2d');
        if (!context) return '';
        context.drawImage(photo,
          (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side, side,
          0, 0, size, size);
        const thumb = safeAvatar(canvas.toDataURL('image/jpeg', 0.58));
        if (thumb) return thumb;
      }
    } catch { /* Account images are optional. */ }
    return '';
  }

  function note(message, isError = false) {
    lastMessage = String(message || '');
    const node = $('[data-rift-status]');
    if (node) { node.textContent = lastMessage; node.dataset.error = String(isError); }
  }
  function send(type, options = {}) {
    if (!connected || socket?.readyState !== WebSocket.OPEN) {
      // Keep the exact login/network error instead of replacing it on click.
      if (!pendingConnect) void connect();
      if (!lastMessage) note('Conectando con las salas…');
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
    lastConnectionError = '';
    note('Verificando tu sesión de Firebase…');
    try {
      const token = await window.AnimeRiftGoogleNative.getMultiplayerToken();
      if (!token || typeof token !== 'string') throw new Error('No recibimos la sesión.');
      const avatar = await loadMyAvatar();
      socket = new WebSocket(serverUrl);
      socket.addEventListener('open', () => {
        // ID token only in the encrypted WebSocket message, never in URL or storage.
        socket.send(JSON.stringify({ type: 'auth', protocol:75, token, name: user.name || 'Jugador', avatar }));
        note('Conectando con el servidor de salas…');
      });
      socket.addEventListener('message', event => {
        let msg;
        try { msg = JSON.parse(event.data); } catch { return; }
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'welcome') {
          const watch=$('[data-rift-action=watch]');if(watch)watch.hidden=!msg.maxSpectators;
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
          if (pendingReturn && room.phase === 'results') {
            pendingReturn = false;
            send('return');
          }
          if (room.phase === 'lobby') pendingReturn = false;
        } else if (msg.type === 'left') {
          room = null;
          pendingReturn = false;
          stopQuotes();
          renderLobby();
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-left'));
        } else if (msg.type === 'error') {
          const reason = String(msg.message || 'Error de sala.').slice(0, 180);
          if (!connected) lastConnectionError = reason;
          note(reason, true);
        } else if (msg.type === 'match_loading') {
          beginLoading(msg.matchId);
        } else if (msg.type === 'match_start') {
          stopQuotes();
          note('Jugadores sincronizados · Servidor listo ✓');
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-match', { detail: msg }));
          renderLobby();
        } else if (msg.type === 'match_result') {
          stopQuotes();
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-result', { detail: msg }));
        } else if (msg.type === 'relay') {
          window.dispatchEvent(new CustomEvent('animerift:multiplayer-relay', { detail: msg }));
        }
      });
      socket.addEventListener('close', () => {
        connected = false;
        pendingConnect = false;
        playerId = null;
        room = null;
        pendingReturn = false;
        stopQuotes();
        note(lastConnectionError || 'Servidor desconectado. Pulsa ACTUALIZAR para buscar salas.', true);
        renderLobby();
        window.dispatchEvent(new CustomEvent('animerift:multiplayer-left'));
      });
      socket.addEventListener('error', () => {
        lastConnectionError = 'No pudimos conectar con el servidor online. Pulsa ACTUALIZAR para reintentar.';
        note(lastConnectionError, true);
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
      empty.innerHTML='<span aria-hidden="true" class="rift71-empty-symbol">✦</span>'+
        '<strong>TODAVÍA NO HAY SALAS</strong>'+
        '<span>Abre una sala pública y que comience la pelea.</span>';
      area.appendChild(empty);
      return;
    }
    for (const item of publicRooms.slice(0, 40)) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'rift71-room-entry';
      const portraits = document.createElement('div');
      portraits.className = 'rift71-room-portraits';
      portraits.setAttribute('aria-label', 'Fotos de perfil de los jugadores en la sala');
      const members = Array.isArray(item.members) && item.members.length ? item.members.slice(0, 10) :
        [{ name: item.host || 'Jugador', avatar: '' }];
      for (const member of members) {
        const avatar = document.createElement('span');
        avatar.className = 'rift71-room-avatar';
        const playerName = String(member?.name || 'Jugador').slice(0, 20);
        const thumbnail = safeAvatar(member?.avatar);
        avatar.title = playerName;
        if (thumbnail) {
          const image = document.createElement('img');
          image.src = thumbnail;
          image.alt = 'Foto de perfil de ' + playerName;
          image.loading = 'lazy';
          image.decoding = 'async';
          avatar.appendChild(image);
        } else {
          avatar.textContent = playerName.slice(0, 1).toUpperCase();
          avatar.setAttribute('aria-label', 'Avatar de ' + playerName);
        }
        portraits.appendChild(avatar);
      }
      const name=document.createElement('strong');
      name.textContent=String(item.host||'Jugador').slice(0,20);
      const info=document.createElement('span');
      info.textContent=String(maps[item.mapId]||'ARENA')+' · '+
        String(item.players)+'/'+String(item.maxPlayers)+' JUGADORES';
      const arrow=document.createElement('b');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
      b.append(portraits,name,info,arrow);
      b.disabled = !connected || !!room || item.players>=item.maxPlayers || (item.phase && item.phase!=='lobby');
      b.addEventListener('click', () => send('join', { code: String(item.code) }));
      area.appendChild(b);
      if(item.maxSpectators){
        const watch=document.createElement('button');watch.className='rift75-watch';watch.type='button';
        watch.textContent='Espectar · '+item.spectators+'/'+item.maxSpectators;
        watch.disabled=!connected||!!room||item.spectators>=item.maxSpectators;
        watch.onclick=()=>send('join',{code:item.code,role:'spectator'});area.appendChild(watch);
      }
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
    $('[data-rift-occupancy]').textContent = room.players.length + '/' + room.maxPlayers + ' luchadores · ' + (room.spectators?.length||0) + '/' + (room.maxSpectators||0) + ' en la grada';
    const members = $('[data-rift-members]');
    members.replaceChildren();
    for (let i = 0; i < room.maxPlayers; i++) {
      const p = room.players[i];
      const item = document.createElement('div');
      item.className = 'rift71-player' + (p?.id === playerId ? ' mine' : '');
      if (p) {
        const portrait = document.createElement('div');
        portrait.className = 'rift71-member-avatar';
        const thumbnail = safeAvatar(p.avatar);
        if (thumbnail) {
          const image = document.createElement('img');
          image.src = thumbnail;
          image.alt = 'Foto de perfil de ' + p.name;
          portrait.appendChild(image);
        } else {
          portrait.textContent = String(p.name || 'J').slice(0, 1).toUpperCase();
          portrait.setAttribute('aria-label', 'Avatar de ' + p.name);
        }
        item.appendChild(portrait);
      }
      const title = document.createElement('strong');
      title.textContent = p ? (p.name + (p.id === room.hostId ? ' ★' : '')) : 'ESPERANDO RIVAL';
      const detail = document.createElement('span');
      detail.textContent = p ? fighterLabel(p.fighter) + ' · ' +
        (room.phase === 'results' ? 'PARTIDA TERMINADA' :
          room.phase === 'loading' ? (p.loaded ? 'CARGADO ✓' : 'CARGANDO…') :
          p.ready ? 'LISTO ✓' : 'PREPARÁNDOSE') :
        'CUPO LIBRE';
      item.append(title, detail);
      members.appendChild(item);
    }
    const select = $('[data-rift-fighter]');
    if (select && own && document.activeElement !== select) select.value = String(own.fighter ?? '');
    if (select) select.disabled = !own || room.phase !== 'lobby';
    const map = $('[data-rift-map]');
    if (map) { map.value = room.mapId; map.disabled = !host || room.phase !== 'lobby'; }
    const ready = $('[data-rift-ready]');
    if (ready) {
      ready.disabled = room.phase !== 'lobby' || !own || own.fighter === null;
      ready.textContent = own?.ready ? 'CANCELAR LISTO' : 'ESTOY LISTO ↗';
    }
    const state = $('[data-rift-phase]');
    if (state) state.textContent = room.phase === 'lobby' ? 'PREPARANDO COMBATE' :
      room.phase === 'loading' ? 'ABRIENDO EL MAPA' :
      room.phase === 'results' ? 'COMBATE TERMINADO' : 'SALA SINCRONIZADA';
    $('[data-rift-room-note]').textContent = room.phase === 'playing' ?
      'Combate todos contra todos en curso. Si sales, termina tu participación.' :
      room.phase === 'results' ? 'Elige Volver a la sala en la pantalla de resultados.' :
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
        // Pre-decode a bounded set of *selected* fighter animation frames,
        // not just idle. This avoids white/transparent frames on the first
        // dash, attack or ultimate in Android WebView without loading all 118.
        const animations=typeof frames!=='undefined'?frames[fighterId]:null;
        let frameCount=0;
        const seen=new Set();
        const visit=(value,depth=0)=>{
          if(!value||depth>4||frameCount>=(room.players.length>5?6:12))return;
          if(Array.isArray(value)){
            for(const item of value)visit(item,depth+1);
          }else if(typeof value==='object'&&
            ('naturalWidth' in value||typeof value.decode==='function')){
            if(!seen.has(value)){seen.add(value);frameCount++;jobs.push(decode(value));}
          }
        };
        if(animations&&typeof animations==='object'){
          for(const action of Object.values(animations))visit(action);
        }
      }
      const mapArt=typeof v28StageArt!=='undefined'?v28StageArt[mapIndex[room?.mapId]]:null;
      if(mapArt)jobs.push(decode(mapArt));
      await Promise.allSettled(jobs);
    };
    Promise.race([load(),new Promise(resolve=>setTimeout(resolve,12000))]).catch(()=>{})
      .then(()=>new Promise(resolve=>setTimeout(resolve,1200)))
      .then(()=>{if(room?.phase==='loading'&&loadingMatch===matchId&&room.players.some(m=>m.id===playerId))send('loaded');});
  }

  function open() {
    if (!root) return;
    root.hidden = false;
    root.classList.add('open');
    if (connected) loadMyAvatar().then(avatar => {
      if (connected) send('avatar_update', { avatar });
    });
    connect();
  }
  function close() {
    root.hidden = true;
    root.classList.remove('open');
    // Keep room connection alive while the player navigates menus.
  }
  function installMenuEntry() {
    const grid=document.querySelector('#screen-mode .modeGrid');
    if(!grid)return false;
    // The V62 mode screen shows only Story, CPU and Training. Its old
    // 'Próximamente' nodes are removed/hidden at runtime, so never reuse one.
    let card=grid.querySelector('#rift71-mode-card');
    if(!card){
      card=document.createElement('button');
      card.id='rift71-mode-card';
      card.type='button';
      card.className='rift71-play-card';
      card.setAttribute('aria-label','Multijugador. Buscar o crear salas online');
      card.innerHTML='<span class="rift71-play-kicker">◈ &nbsp; MODO ONLINE <small>V71 BETA</small></span>'+
        '<span class="rift71-play-title">MULTI<b>JUGADOR</b></span>'+
        '<span class="rift71-play-desc">10 luchadores · 10 espectadores</span>'+
        '<span class="rift71-play-action">ABRIR PORTAL <b aria-hidden="true">↗</b></span>';
      card.addEventListener('click',open);
      grid.appendChild(card);
    }
    // Keep the obsolete locked entry out of the layout, if it still exists.
    for(const title of grid.querySelectorAll('[data-i18n="modeMulti"]')){
      const placeholder=title.closest('.modeCard');
      if(placeholder){
        placeholder.hidden=true;
        placeholder.style.setProperty('display','none','important');
      }
    }
    return true;
  }
  function mount() {
    root = document.createElement('section');
    root.id = 'rift71-overlay';
    root.hidden = true;
    root.innerHTML = '<div class="rift71-panel" role="dialog" aria-modal="true" aria-label="Portal multijugador Anime Rift">' +
      '<header class="rift71-topbar"><div class="rift71-brand"><span class="rift71-mark" aria-hidden="true">✦</span>' +
      '<span><small>EL PORTAL ESTÁ ABIERTO</small><b>ANIME RIFT <em>/ ONLINE</em></b></span></div>' +
      '<div class="rift71-top-actions"><span class="rift71-version">V71</span>' +
      '<button type="button" data-rift-action="close" aria-label="Volver a elegir modo">‹ VOLVER</button></div></header>' +
      '<div class="rift71-statusline"><span class="rift71-status-led" aria-hidden="true"></span>' +
      '<p class="rift71-status" data-rift-status role="status">Conectando…</p></div>' +
      '<div class="rift71-main" data-rift-list-view>' +
      '<div class="rift71-feature-stack">' +
      '<button type="button" class="rift71-feature-card" data-rift-action="quick">' +
      '<span class="rift71-card-index">EMPAREJAMIENTO · TODOS CONTRA TODOS</span>' +
      '<span class="rift71-feature-title">BUSCAR <strong>COMBATE</strong></span>' +
      '<span class="rift71-card-sub">Tu próximo rival está al otro lado.</span>' +
      '<span class="rift71-card-footer"><span>ENCONTRAR RIVALES</span><b aria-hidden="true">›</b></span></button>' +
      '<div class="rift71-create-row">' +
      '<button type="button" class="rift71-mini-card" data-rift-action="create">' +
      '<small>ACCESO LIBRE</small><strong>SALA PÚBLICA</strong><span>Abre una sala para todos <b aria-hidden="true">›</b></span></button>' +
      '<button type="button" class="rift71-mini-card rift71-private-card" data-rift-action="private">' +
      '<small>SOLO INVITADOS</small><strong>SALA PRIVADA</strong><span>Comparte tu código <b aria-hidden="true">›</b></span></button></div>' +
      '<div class="rift71-code-entry"><label for="rift71-code">' +
      '<strong>CÓDIGO DE INVITACIÓN</strong></label><div class="rift71-code-field">' +
      '<input id="rift71-code" data-rift-join-code maxlength="6" autocomplete="off" spellcheck="false" aria-label="Código de sala" placeholder="ESCRIBE TU CÓDIGO">' +
      '<button type="button" data-rift-action="join">JUGAR</button><button type="button" data-rift-action="watch" hidden>ESPECTAR</button></div></div></div>' +
      '<aside class="rift71-room-board"><div class="rift71-board-top">' +
      '<h2>SALAS <i>DISPONIBLES</i></h2>' +
      '<button type="button" data-rift-action="refresh" aria-label="Actualizar salas">↻</button></div>' +
      '<div class="rift71-room-list" data-rift-rooms></div>' +
      '<div class="rift71-board-bottom">JUGADORES Y GRADA <span>✦</span></div></aside></div>' +
      '<div class="rift71-lobby-view" data-rift-lobby-view hidden>' +
      '<div class="rift71-room-head"><span data-rift-visibility>SALA</span>' +
      '<b data-rift-code>------</b><button type="button" data-rift-action="copy">COPIAR CÓDIGO</button>' +
      '<small data-rift-occupancy>1/10</small></div>' +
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
      '<footer class="rift71-footer"><span>✦ ANIME RIFT / 71</span>' +
      '<span>SOLO UNO QUEDA EN PIE.</span><span>SIN CHAT · CUENTAS VERIFICADAS</span></footer></div>';
    document.body.append(root);
    installMenuEntry();
    if(typeof MutationObserver!=='undefined'){
      // Game mode screens may be rendered again after initial boot. Keep the
      // entry attached on every rebuild; no duplicate and no timer deadline.
      const observer=new MutationObserver(()=>installMenuEntry());
      observer.observe(document.body,{childList:true,subtree:true});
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
      if(action==='watch')send('join',{code:$('[data-rift-join-code]').value.trim().toUpperCase(),role:'spectator'});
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
    sendFinish: (matchId, winnerId) => send('finish', { matchId, winnerId }),
    returnToRoom: () => {
      if (!room || room.phase === 'lobby') return true;
      if (room.phase === 'results') return send('return');
      // A fast tap can happen before the host's result reaches the server.
      // Queue it so the button never strands the room in "playing".
      pendingReturn = true;
      return true;
    },
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else mount();
})();

