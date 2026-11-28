/* Anime Rift V71 — skill-linked rewards, rare secrets and story dialogue.
 * Everything is earned in gameplay, offline and with the same account save. */
(() => {
  'use strict';
  if (window.AnimeRiftV71Rewards) return;

  const stat = key => Math.max(0,Number(prof[key])||0);
  const mastered = level => roster.filter(x => getMasteryInfo(x.id).level >= level).length;
  const saga = () => Math.max(0,Number(v41Save?.progress)||0);
  const secretState = () => prof.v71Secrets && typeof prof.v71Secrets === 'object' ? prof.v71Secrets : {};
  const hasSecret = key => secretState()[key] === true;
  const title = (id,name,desc,check) => ({id:'v71_'+id,name,desc,check});
  const newTitles = [
    title('first_rescue','Instinto de Supervivencia','Usa tu primer dash de rescate.',()=>stat('v71RescueDashes')>=1),
    title('rescue_15','Paso Entre Grietas','Usa 15 dashes de rescate.',()=>stat('v71RescueDashes')>=15),
    title('rescue_75','Fantasma del Borde','Usa 75 dashes de rescate.',()=>stat('v71RescueDashes')>=75),
    title('rescue_250','Ala Inquebrantable','Usa 250 dashes de rescate.',()=>stat('v71RescueDashes')>=250),
    title('triple_1','Tres Segundas Oportunidades','Agota tres dashes en un lanzamiento.',()=>stat('v71TripleRescues')>=1),
    title('triple_12','El Que Siempre Regresa','Completa 12 rescates triples.',()=>stat('v71TripleRescues')>=12),
    title('combo_30','Sin Dar Respiro','Alcanza un combo de 30 golpes.',()=>stat('bestCombo')>=30),
    title('combo_45','Tormenta Interminable','Alcanza un combo de 45 golpes.',()=>stat('bestCombo')>=45),
    title('rift_60','Astillas del Horizonte','Ejecuta 60 Rift Breaks.',()=>stat('totalRifts')>=60),
    title('rift_150','Quebrador de Cielos','Ejecuta 150 Rift Breaks.',()=>stat('totalRifts')>=150),
    title('expert_40','Cazador de Mentes','Vence 40 veces a la CPU experta.',()=>stat('v70ExpertWins')>=40),
    title('expert_100','El Error de la Máquina','Vence 100 veces a la CPU experta.',()=>stat('v70ExpertWins')>=100),
    title('story_80','Memoria de las Ruinas','Vence a 80 rivales de Historia.',()=>saga()>=80),
    title('story_100','El Eco del Final','Alcanza 100 victorias de Historia.',()=>saga()>=100),
    title('master_team','Límite Roto','Alcanza maestría 10 con tres personajes.',()=>mastered(10)>=3),
    title('master_crew','Huésped del Infinito','Alcanza maestría 5 con doce personajes.',()=>mastered(5)>=12),
    title('wins_150','Centella de la Grieta','Gana 150 duelos.',()=>stat('wins')>=150),
    title('wins_300','La Última Silueta','Gana 300 duelos.',()=>stat('wins')>=300),
    title('nexus','Una Voz en el Nexo','Descubre la señal del nexo.',()=>hasSecret('nexo')),
    title('night','Hijo de Medianoche','Encuentra el mensaje oculto nocturno.',()=>hasSecret('noche')),
    title('seven','Séptima Resurrección','Sobrevive a siete rescates triples.',()=>hasSecret('seven')),
  ];
  TITLES_CATALOG.push(...newTitles.filter(x => !TITLES_CATALOG.some(old => old.id === x.id)));

  const aura = (id,name,col,req,ok,desc) => ({id:'v71_'+id,name,col,req,ok,desc});
  const newAuras = [
    aura('feather','Plumas del Retorno','#d4ccff','15 dashes de rescate',()=>stat('v71RescueDashes')>=15,'Estelas que quedan cuando el mundo intenta expulsarte.'),
    aura('comet','Cometa de Tres Colas','#ffca88','12 rescates triples',()=>stat('v71TripleRescues')>=12,'Tres rastros atravesando el aire.'),
    aura('prism','Prisma Sin Fin','#9be8ff','30 golpes en combo',()=>stat('bestCombo')>=30,'Destellos que se parten con cada impacto.'),
    aura('solar','Reactor Solar','#ffc157','60 Rift Breaks',()=>stat('totalRifts')>=60,'Un núcleo de luz que apenas puedes contener.'),
    aura('midnight','Medianoche Azul','#668aff','40 victorias en Experto',()=>stat('v70ExpertWins')>=40,'Oscuridad atravesada por una estela helada.'),
    aura('orchid','Orquídea Astral','#fd89e0','Maestría 10 con tres personajes',()=>mastered(10)>=3,'Pétalos de una flor que nació entre universos.'),
    aura('phantom','Filo Fantasma','#a69bff','250 dashes de rescate',()=>stat('v71RescueDashes')>=250,'La réplica de tus pasos se queda atrás.'),
    aura('horizon','Horizonte Quebrado','#fff3c5','150 Rift Breaks',()=>stat('totalRifts')>=150,'Fragmentos dorados de una explosión imposible.'),
    aura('quiet','Silencio del Nexo','#aaf5c9','Encuentra la señal secreta',()=>hasSecret('nexo'),'Una luz que responde cuando nadie la llama.'),
    aura('nocturne','Eclipse Púrpura','#aa78ed','Descubre el secreto nocturno',()=>hasSecret('noche'),'Un pequeño eclipse detrás de tu sombra.'),
    aura('phoenix','Séptimo Regreso','#ff8c9d','Encuentra el séptimo secreto del rescate',()=>hasSecret('seven'),'No todas las caídas terminan en derrota.'),
  ];
  v31AURAS.push(...newAuras.filter(x => !v31AURAS.some(old => old.id === x.id)));

  function unlockSecret(key,message) {
    if (hasSecret(key)) return;
    prof.v71Secrets={...secretState(),[key]:true};
    saveProf();
    try {v31Toast(`✦ SECRETO · ${message}`);} catch(_) {}
    try {playSfx('rift');}catch(_) {}
    if(curScreen==='profile')renderProfileScreen();
    if(curScreen==='collection')renderCollectionTab();
  }

  const codes={nexo:'nexo',medianoche:'noche'};
  let trail='';
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||
       event.target?.closest?.('input,textarea,[contenteditable]'))return;
    if(event.key.length!==1)return;
    trail=(trail+event.key.toLowerCase()).slice(-18);
    for(const [word,key] of Object.entries(codes)){
      if(trail.endsWith(word))unlockSecret(key,word==='nexo'?'EL NEXO RESPONDIÓ':'LA NOCHE TAMBIÉN PELEA');
    }
  });

  const oldRecord=recordMatchToProfile;
  recordMatchToProfile=function v71RecordsAndSecrets(...args){
    const result=oldRecord.apply(this,args);
    if(stat('v71TripleRescues')>=7)unlockSecret('seven','SIETE VECES EN PIE');
    return result;
  };

  // Account import/export remains safe between the EXE and APK. The older
  // import layer may not recognize new counters, so restore them with bounds.
  const oldImport=v31ApplyImportedSave;
  v31ApplyImportedSave=function v71ImportNewProgress(payload){
    const result=oldImport(payload);
    const source=payload?.profile;
    if(source && typeof source==='object') {
      for(const key of ['v71RescueDashes','v71TripleRescues']){
        prof[key]=Math.max(0,Math.min(1000000,Math.floor(Number(source[key])||0)));
      }
      const raw=source.v71Secrets && typeof source.v71Secrets==='object'?source.v71Secrets:{};
      prof.v71Secrets=Object.fromEntries(['nexo','noche','seven'].map(key=>[key,raw[key]===true]));
      const equippedTitle=TITLES_CATALOG.find(x=>x.id===source.equippedTitle&&x.check());
      const equippedAura=v31AURAS.find(x=>x.id===source.riftAura&&x.ok());
      if(equippedTitle)prof.equippedTitle=equippedTitle.id;
      if(equippedAura)prof.riftAura=equippedAura.id;
      saveProf();
    }
    return result;
  };

  // A larger bank of scene-specific lines reduces the repetitive feeling
  // without replacing the established story's character-written dialogue.
  const exchanges = [
    ['KAIEN','No me mires la hoz. Mira dónde estoy pisando.'],
    ['KAIEN','Ese último golpe me enseñó algo. Tú aún no lo has notado.'],
    ['NARRADOR','Algo se movió bajo los escombros. Ninguno quiso mirar primero.'],
    ['KAIEN','Si necesitas tiempo para respirar, te lo concedo. Solo una vez.'],
    ['KAIEN','No voy a fingir que esto no me da miedo. Voy a pelear igual.'],
    ['NARRADOR','Un relámpago iluminó dos sombras que ya no podían retirarse.'],
    ['KAIEN','Tu postura cambió. Ahora sí estás tomándome en serio.'],
    ['KAIEN','La hoja pesa menos cuando dejo de dudar. Qué curioso.'],
    ['NARRADOR','El suelo crujió y el silencio duró más que cualquier amenaza.'],
    ['KAIEN','No necesito que confíes en mí. Solo que no te apartes.'],
    ['KAIEN','Ese truco ya lo vi una vez. La segunda no me lo comes.'],
    ['NARRADOR','Por un segundo, la grieta pareció contener la respiración.'],
    ['KAIEN','Llevas rato midiendo mi alcance. Te dejé hacerlo.'],
    ['KAIEN','La próxima vez que saltes, piensa bien dónde vas a caer.'],
    ['NARRADOR','Las luces del horizonte parpadearon como si reconocieran al rival.'],
    ['KAIEN','No sé qué hay al otro lado. Sí sé quién va a cruzar primero.'],
    ['KAIEN','¿Escuchaste eso? No fue el viento. Mantente atento.'],
    ['NARRADOR','Un pétalo cayó sobre el filo, pero nadie bajó la guardia.'],
    ['KAIEN','Una derrota más no me rompe. Llevo demasiadas para contarlas.'],
    ['KAIEN','Todavía me queda un movimiento que no te he mostrado.'],
    ['NARRADOR','El portal se abrió apenas un instante. Fue suficiente.'],
    ['KAIEN','Hoy no me interesa demostrar nada. Me interesa terminar esto.'],
    ['KAIEN','Tus manos tiemblan. Las mías también. Seguimos.'],
    ['NARRADOR','Un eco respondió desde la oscuridad sin pronunciar nombre alguno.'],
  ];
  const oldIntro=v41PreDialogue;
  v41PreDialogue=function v71StoryIntro(item){
    const lines=oldIntro(item);
    if(!item||!Array.isArray(lines))return lines;
    const chapter=Math.max(0,Number(item.chapterIndex)||0);
    const rival=Math.max(0,Number(item.fighterIndex)||0);
    const index=(chapter*13+rival*7)%exchanges.length;
    if((chapter+rival)%2===0)lines.splice(Math.max(1,lines.length-1),0,exchanges[index].slice());
    return lines;
  };
  const oldOutro=v41PostDialogue;
  v41PostDialogue=function v71StoryOutro(item){
    const lines=oldOutro(item);
    if(!item||!Array.isArray(lines))return lines;
    const chapter=Math.max(0,Number(item.chapterIndex)||0);
    if(chapter%4===0)lines.push(exchanges[(chapter*3+19)%exchanges.length].slice());
    return lines;
  };

  window.AnimeRiftV71Rewards=Object.freeze({version:71,titles:newTitles.length,auras:newAuras.length,secrets:3});
  const ribbon=document.querySelector('.v70-edition-ribbon');
  if(ribbon)ribbon.textContent='✦ V71 · COMBATE EXPANDIDO';
})();
