/* Anime Rift V70 · desafíos, colección y secretos. Todo sin pagos ni multijugador. */
(() => {
  'use strict';
  if (window.AnimeRiftV70Progression) return;

  const wins = () => Number(prof.wins) || 0;
  const fights = () => Number(prof.matches) || 0;
  const combo = () => Number(prof.bestCombo) || 0;
  const parries = () => Number(prof.totalParries) || 0;
  const rifts = () => Number(prof.totalRifts) || 0;
  const damage = () => Number(prof.totalDmg) || 0;
  const progress = () => Number(v41Save?.progress) || 0;
  const expertWins = () => Number(prof.v70ExpertWins) || 0;
  const mastery = () => roster.reduce((level, r) => Math.max(level, getMasteryInfo(r.id).level), 1);
  const masteryCount = level => roster.filter(r => getMasteryInfo(r.id).level >= level).length;
  const secrets = () => (prof.v70Secrets && typeof prof.v70Secrets === 'object') ? prof.v70Secrets : {};
  const hasSecret = code => !!secrets()[code];
  const title = (id, name, desc, check) => ({id: 'v70_' + id, name, desc, check});
  const addTitles = [
    title('firstblood', 'Primer Eco', 'Juega tu primer combate.', () => fights() >= 1),
    title('warrior', 'Espada Despierta', 'Gana 3 duelos oficiales.', () => wins() >= 3),
    title('hunter', 'Cazador de Portales', 'Gana 12 duelos oficiales.', () => wins() >= 12),
    title('immortal', 'Leyenda Persistente', 'Gana 35 duelos oficiales.', () => wins() >= 35),
    title('supreme', 'Soberano del Rift', 'Gana 75 duelos oficiales.', () => wins() >= 75),
    title('road', 'Caminante de Mundos', 'Completa 20 combates.', () => fights() >= 20),
    title('century', 'Centinela Centenario', 'Completa 100 combates.', () => fights() >= 100),
    title('comeback', 'Voluntad Inquebrantable', 'Sigue luchando durante 25 combates.', () => fights() >= 25),
    title('parry5', 'Lectura Perfecta', 'Consigue 5 bloqueos perfectos.', () => parries() >= 5),
    title('parry15', 'Ojo del Contraataque', 'Consigue 15 bloqueos perfectos.', () => parries() >= 15),
    title('parry50', 'Muralla Viviente', 'Consigue 50 bloqueos perfectos.', () => parries() >= 50),
    title('chain8', 'Danza de Ocho Ecos', 'Alcanza un combo de 8 golpes.', () => combo() >= 8),
    title('chain12', 'Cadena Prohibida', 'Alcanza un combo de 12 golpes.', () => combo() >= 12),
    title('chain20', 'Tormenta Sin Fin', 'Alcanza un combo de 20 golpes.', () => combo() >= 20),
    title('rift5', 'Desgarrador Astral', 'Ejecuta 5 Rift Breaks.', () => rifts() >= 5),
    title('rift25', 'Destructor de Dimensiones', 'Ejecuta 25 Rift Breaks.', () => rifts() >= 25),
    title('dmg10k', 'Fuerza Desatada', 'Acumula 10.000 de daño.', () => damage() >= 10000),
    title('dmg50k', 'Cataclismo Viviente', 'Acumula 50.000 de daño.', () => damage() >= 50000),
    title('veteran', 'Discípulo de Cien Duelo', 'Alcanza 200 combates.', () => fights() >= 200),
    title('master3', 'Alumno del Vacío', 'Alcanza maestría 3 con un luchador.', () => mastery() >= 3),
    title('master7', 'Estrella de la Arena', 'Alcanza maestría 7 con un luchador.', () => mastery() >= 7),
    title('master10', 'Sensei Dimensional', 'Alcanza maestría 10 con un luchador.', () => mastery() >= 10),
    title('master20', 'Ascendido', 'Alcanza maestría 20 con un luchador.', () => mastery() >= 20),
    title('squad3', 'Trío de Especialistas', 'Alcanza maestría 3 con 3 luchadores.', () => masteryCount(3) >= 3),
    title('squad8', 'Coleccionista de Técnicas', 'Alcanza maestría 3 con 8 luchadores.', () => masteryCount(3) >= 8),
    title('expert1', 'Pulso Experto', 'Derrota a la CPU en modo Experto.', () => expertWins() >= 1),
    title('expert5', 'Pesadilla de la CPU', 'Gana 5 duelos en Experto.', () => expertWins() >= 5),
    title('expert20', 'La Máquina Se Rinde', 'Gana 20 duelos en Experto.', () => expertWins() >= 20),
    title('saga1', 'Primer Umbral', 'Vence al primer rival de Historia.', () => progress() >= 1),
    title('saga10', 'Viajero de la Grieta', 'Vence a 10 rivales de Historia.', () => progress() >= 10),
    title('saga30', 'Rompefronteras', 'Vence a 30 rivales de Historia.', () => progress() >= 30),
    title('saga60', 'Guardián del Nexo', 'Vence a 60 rivales de Historia.', () => progress() >= 60),
    title('saga100', 'Destino Entre Mundos', 'Vence a 100 rivales de Historia.', () => progress() >= 100),
    title('finale', 'Heredero de la Última Grieta', 'Completa la campaña.', () => !!v41Save?.finale),
    title('secretcode', 'El Que Escucha el Código', 'Descubre un código oculto del Rift.', () => hasSecret('konami')),
    title('secretkaien', 'Nombre Susurrado', 'Encuentra la palabra perdida.', () => hasSecret('kaien')),
    title('secretseal', 'Siete Latidos', 'Despierta el sello escondido.', () => hasSecret('seal')),
  ];
  TITLES_CATALOG.push(...addTitles.filter(t => !TITLES_CATALOG.some(x => x.id === t.id)));

  const aura = (id, name, col, req, ok, desc) => ({id:'v70_'+id,name,col,req,ok,desc});
  const addAuras = [
    aura('ember', 'Brasas Carmesí', '#fa695f', 'Gana 3 duelos', () => wins() >= 3, 'Chispas que parecen ceniza ardiente.'),
    aura('tide', 'Marea de Zafiro', '#42a5ff', 'Juega 12 combates', () => fights() >= 12, 'Un océano diminuto a tu alrededor.'),
    aura('storm', 'Tormenta Eléctrica', '#f9e654', 'Combo de 8 golpes', () => combo() >= 8, 'Destellos amarillos entre cada movimiento.'),
    aura('jade', 'Espíritu de Jade', '#4fe4a4', '5 bloqueos perfectos', () => parries() >= 5, 'Un pulso sereno de energía verde.'),
    aura('bloodmoon', 'Luna Carmesí', '#d7467e', 'Gana 10 combates', () => wins() >= 10, 'Un eclipse que no conoce la calma.'),
    aura('glacier', 'Glaciar Eterno', '#91e8ff', 'Maestría 5', () => mastery() >= 5, 'Cristales de hielo que cruzan el aire.'),
    aura('gold', 'Corona Solar', '#ffc34e', 'Gana 25 combates', () => wins() >= 25, 'Rayos dorados para un campeón.'),
    aura('void', 'Vacío Profundo', '#8b68e9', '25 Rift Breaks', () => rifts() >= 25, 'Fragmentos de un portal que ya no existe.'),
    aura('nebula', 'Nebulosa Rosa', '#ff8ccd', 'Maestría 7', () => mastery() >= 7, 'Polvo estelar en órbita.'),
    aura('zenith', 'Cenit Blanco', '#f4ffff', '50 bloqueos perfectos', () => parries() >= 50, 'Silencio antes del contraataque perfecto.'),
    aura('expert', 'Cazador Experto', '#ffad63', '3 victorias en Experto', () => expertWins() >= 3, 'Energía nítida, obtenida sin piedad de la CPU.'),
    aura('soul', 'Alma del Viajero', '#68e9da', '20 victorias de Historia', () => progress() >= 20, 'Ecos de cada mundo superado.'),
    aura('abyss', 'Abismo Real', '#ad69ff', '60 victorias de Historia', () => progress() >= 60, 'La grieta responde a tu presencia.'),
    aura('finale', 'Origen Infinito', '#fff2b5', 'Completa Historia', () => !!v41Save?.finale, 'La última página de la saga convertida en luz.'),
    aura('secret', 'Secreto del Código', '#a6ff88', 'Descubre el código oculto', () => hasSecret('konami'), 'Hay cosas que los menús no cuentan.'),
    aura('seals', 'Sello de Siete', '#79bdff', 'Descubre el sello oculto', () => hasSecret('seal'), 'El sello te reconoce.'),
    aura('echo', 'Eco de Kaien', '#fe98e9', 'Descubre la palabra oculta', () => hasSecret('kaien'), 'Solo los curiosos escuchan la respuesta.'),
  ];
  v31AURAS.push(...addAuras.filter(a => !v31AURAS.some(x => x.id === a.id)));

  // La exportación usa el perfil completo; restauramos también los campos
  // nuevos cuando se importa un guardado entre PC y Android.
  const oldImport = v31ApplyImportedSave;
  v31ApplyImportedSave = function v70Import(payload) {
    const result = oldImport(payload);
    const incoming = payload?.profile;
    if (incoming && typeof incoming === 'object') {
      prof.v70ExpertWins = Math.max(0, Math.min(100000, Math.floor(Number(incoming.v70ExpertWins) || 0)));
      const raw = incoming.v70Secrets && typeof incoming.v70Secrets === 'object' ? incoming.v70Secrets : {};
      prof.v70Secrets = Object.fromEntries(['konami','kaien','seal'].map(key => [key, raw[key] === true]));
      const equippedTitle = TITLES_CATALOG.find(t => t.id === incoming.equippedTitle && t.check());
      if (equippedTitle) prof.equippedTitle = equippedTitle.id;
      const equippedAura = v31AURAS.find(a => a.id === incoming.riftAura && a.ok());
      if (equippedAura) prof.riftAura = equippedAura.id;
      saveProf();
    }
    return result;
  };

  function secretUnlock(key, message) {
    if (hasSecret(key)) return;
    prof.v70Secrets = {...secrets(), [key]: true};
    saveProf();
    try { playSfx('rift'); } catch (_) {}
    try { v31Toast('✦ SECRETO DESPERTADO · ' + message); } catch (_) {}
    const banner = document.createElement('div');
    banner.className = 'v70-secret-popup';
    banner.textContent = '✦ EASTER EGG · ' + message;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 4100);
    if (curScreen === 'profile') renderProfileScreen();
    if (curScreen === 'collection') renderCollectionTab();
  }
  // Dos códigos para teclado en EXE; el sello también sirve en la APK táctil.
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const kaien = ['k','a','i','e','n'];
  let keyTrail = [];
  document.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        event.target?.closest?.('input,textarea,[contenteditable]')) return;
    keyTrail.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    keyTrail = keyTrail.slice(-12);
    if (konami.every((key,i) => keyTrail[keyTrail.length-konami.length+i] === key)) {
      secretUnlock('konami', 'EL CÓDIGO DE LA GRIETA');
    }
    if (kaien.every((key,i) => keyTrail[keyTrail.length-kaien.length+i] === key)) {
      secretUnlock('kaien', 'KAIEN TE ESCUCHÓ');
    }
  });
  let sealTaps = 0;
  let sealSince = 0;
  const seal = document.createElement('button');
  seal.className = 'v70-secret-seal';
  seal.type = 'button';
  seal.textContent = '✧';
  seal.setAttribute('aria-label', 'Sello dimensional');
  seal.title = 'Una grieta diminuta';
  seal.addEventListener('click', () => {
    const now = Date.now();
    sealTaps = now - sealSince > 3500 ? 1 : sealTaps + 1;
    sealSince = now;
    if (sealTaps >= 7) {
      sealTaps = 0;
      secretUnlock('seal', 'SIETE LATIDOS');
    }
  });
  document.body.appendChild(seal);

  const main = document.getElementById('screen-main');
  if (main && !main.querySelector('.v70-edition-ribbon')) {
    const version = document.createElement('span');
    version.className = 'v70-edition-ribbon';
    version.textContent = '✦ V70 · DESPERTAR';
    main.appendChild(version);
  }

  const oldProfile = renderProfileScreen;
  renderProfileScreen = function v70Profile() {
    const result = oldProfile();
    const body = document.getElementById('profBody');
    if (body && !body.querySelector('.v70-challenge-panel')) {
      const unlocked = addTitles.filter(t => t.check()).length;
      const earnedAuras = v31AURAS.filter(a => a.ok()).length;
      const box = document.createElement('section');
      box.className = 'v70-challenge-panel';
      box.innerHTML = `<h3>✦ DESAFÍOS DE LA NUEVA ERA</h3>
        <p>Todo se desbloquea jugando. Sin tienda y sin ventajas por pagar.</p>
        <div class="v70-challenge-grid">
          <div><small>VICTORIAS EXPERTO</small><b>${expertWins()}</b></div>
          <div><small>TÍTULOS NUEVOS</small><b>${unlocked} / ${addTitles.length}</b></div>
          <div><small>AURAS DESBLOQUEADAS</small><b>${earnedAuras} / ${v31AURAS.length}</b></div>
          <div><small>SECRETOS ENCONTRADOS</small><b>${Object.values(secrets()).filter(Boolean).length} / 3</b></div>
        </div>`;
      body.appendChild(box);
    }
    return result;
  };
  const oldCollection = renderCollectionTab;
  renderCollectionTab = function v70Collection() {
    const result = oldCollection();
    if (curCollTab === 'auras') {
      const body = document.getElementById('collBody');
      if (body && !body.querySelector('.v70-aura-note')) {
        const note = document.createElement('p');
        note.className = 'v70-aura-note';
        note.textContent = `✦ ${v31AURAS.filter(a=>a.ok()).length}/${v31AURAS.length} auras desbloqueadas · Gana duelos, domina personajes, supera la Historia y busca secretos.`;
        body.prepend(note);
      }
    }
    return result;
  };

  window.AnimeRiftV70Progression = Object.freeze({version:70, newTitles:addTitles.length, newAuras:addAuras.length});
})();
