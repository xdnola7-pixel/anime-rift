
/* ANIME RIFT V65: menu refinement. Existing rendering, hitboxes, unlocks,
   combat input, saves, and original pixel fighter frames are preserved. */
(function animeRiftV65(){
 'use strict';
 document.body.classList.add('v65');

 const byId=id=>document.getElementById(id);
 const create=(type,className,text)=>{
   const n=document.createElement(type);n.className=className;
   if(text!==undefined)n.textContent=text;return n;
 };
 const configCopy={
   quality:['El arte de la grieta','Que cada universo luzca a tu ritmo: prioriza fluidez, detalles o deja que el juego elija.','✧'],
   fpsCap:['Ritmo del combate','30 FPS cuida la batería; 60 FPS dibuja cada movimiento con mayor suavidad.','◇'],
   particles:['Magia en el ambiente','Pétalos, chispas, nieve y energía acompañan los escenarios cuando activas los efectos.','❀'],
   shadows:['Huellas sobre el suelo','Una sombra bajo el luchador ayuda a calcular el próximo aterrizaje.','◈'],
   shake:['El peso del impacto','Siente el golpe en la imagen: la cámara tiembla durante ataques contundentes.','✷'],
   showFps:['Pulso del equipo','Un pequeño contador te cuenta qué tan fluida va la partida en tiempo real.','◎'],
   timerOn:['Cuenta atrás del duelo','Tú decides si cada enfrentamiento tendrá un reloj de 99 segundos.','⌛'],
   masterVol:['Volumen del universo','El sonido completo de Anime Rift: controla la intensidad de toda la experiencia.','♫'],
   musicVol:['Melodías entre portales','La música del menú y del combate; encuentra el volumen que te acompañe mejor.','♬'],
   sfxVol:['Ecos de batalla','Cada impacto, bloqueo y habilidad tiene su propia voz. Hazla sonar a tu gusto.','♩'],
   touchMode:['Presencia de controles','Automáticos en celular, visibles siempre o fuera de pantalla: elige cómo jugar.','✥'],
   touchScale:['Tamaño de los botones','Ajusta el tamaño de las acciones para que cada toque llegue donde debe.','▣'],
   touchAlpha:['Visibilidad del HUD','De controles discretos a botones bien marcados. La arena sigue siendo protagonista.','◐'],
   touchPadX:['Posición horizontal','Acerca o aleja los controles de los bordes laterales para tus manos.','↔'],
   touchPadY:['Posición vertical','Encuentra la altura cómoda para el joystick y los botones del combate.','↕'],
   stickSens:['Respuesta del joystick','Un toque preciso o un movimiento más decidido: calibra su sensibilidad.','✣'],
   stickDeadzone:['Centro del joystick','Ignora pequeños movimientos involuntarios y mantén firme la posición.','⊙'],
   vibrate:['Respuesta táctil','Cuando tu dispositivo lo permita, los impactos también se sienten en la mano.','✷'],
   lang:['Idioma de la aventura','Escoge la lengua de los menús sin alterar tus partidas guardadas.','文'],
   reduceFlash:['Luz a tu manera','Suaviza los destellos intensos en técnicas definitivas y transiciones.','☼'],
   skipIntro:['Sin rodeos, al ring','Entra directamente al combate y omite la presentación de rivales.','⚡']
 };
 const tabIntros={
   graphics:['EL EQUILIBRIO DE CADA UNIVERSO','La belleza de la grieta se adapta a tu equipo. Elige cuánto brillo, detalle y velocidad quieres llevar a cada duelo.'],
   audio:['LA MÚSICA ENTRE LOS MUNDOS','Cada portal tiene su propio pulso. Mezcla melodías e impactos hasta encontrar la banda sonora de tus batallas.'],
   controls:['TU ESTILO, TUS MOVIMIENTOS','Personaliza cada gesto. Salta, bloquea y domina la arena con los controles donde tus manos los necesitan.'],
   general:['ANTES DE ATRAVESAR EL PORTAL','Aquí guardas tu identidad y ajustas cómo comienzan tus aventuras. El progreso de los duelos sigue contigo.']
 };
 let configUpdates=0,profileUpdates=0,collectionUpdates=0,charUpdates=0,stageUpdates=0;

 function enhanceConfig(){
   const root=byId('cfgBody');if(!root)return;
   const tab=typeof curCfgTab==='string'?curCfgTab:'graphics';
   root.dataset.v65Tab=tab;
   const head=root.querySelector('.v45SectionHead');
   if(head){const text=tabIntros[tab]||tabIntros.graphics;
     const title=head.querySelector('strong'),sub=head.querySelector('small');
     if(title)title.textContent=text[0];if(sub)sub.textContent=text[1];
   }
   root.querySelectorAll('.cfgRow').forEach((row,i)=>{
     const toggle=row.querySelector('[data-ck]');
     const slider=row.querySelector('[data-sk]');
     const key=toggle?.dataset.ck||slider?.dataset.sk||null;
     const content=configCopy[key];
     if(content){
       row.dataset.v65Glyph=content[2];
       row.dataset.v65Setting=key;
       const label=row.querySelector('label'),small=row.querySelector('small');
       if(label)label.textContent=content[0];
       if(slider){
         const holder=row.querySelector('div');
         if(holder&&!holder.querySelector('.v65-card-hint'))holder.append(create('span','v65-card-hint',content[1]));
       }else if(small)small.textContent=content[1];
     }else{
       const label=row.querySelector('label')?.textContent||'';
       row.dataset.v65Glyph=/tecla|ataque|poder|salto|dash|bloque/i.test(label)?'✥':
         /nombre|idioma/i.test(label)?'✧':i%2?'◇':'✦';
     }
   });
   const playlist=root.querySelector('.v34AudioExtra');
   if(playlist){
     const title=playlist.querySelector('b');if(title)title.textContent='EL JUKEBOX DIMENSIONAL';
     const note=playlist.querySelector('small');
     if(note)note.textContent='La música viaja contigo, incluso sin internet. Activa tus favoritos y deja que la siguiente canción abra el portal.';
   }
   const layout=root.querySelector('.v32-editControlsRow');
   if(layout){
     const title=layout.querySelector('b');if(title)title.textContent='✦ TU PROPIO ESTILO DE COMBATE';
     const note=layout.querySelector('small');
     if(note)note.textContent='Arrastra tus botones, ajusta su tamaño y guarda una distribución que se sienta natural al pelear.';
   }
   const note=byId('cfgSavedNote');if(note)note.textContent='✦ AJUSTES GUARDADOS EN ESTE DISPOSITIVO';
   configUpdates++;
 }

 const profileGlyphs=['⚔','✦','◈','♛','✷','◇','✧','★'];
 const profileLabels=[
   'DUELOS DISPUTADOS','VICTORIAS · DERROTAS','TASA DE VICTORIAS','ALMA GEMELA DEL RING',
   'CADENA DE GOLPES','PARRYS PERFECTOS','RIFT BREAKS','HITOS ALCANZADOS'
 ];
 function enhanceProfile(){
   const root=byId('profBody');if(!root)return;
   const head=root.querySelector('.v45SectionHead');
   if(head){
     const title=head.querySelector('strong'),desc=head.querySelector('small');
     if(title)title.textContent='EL LEGADO DE TUS BATALLAS';
     if(desc)desc.textContent='Cada victoria tiene historia. Cada derrota enseñó algo. Este es el camino que llevas escrito en la grieta.';
   }
   root.querySelectorAll('.careerBox').forEach((box,i)=>{
     box.dataset.v65Glyph=profileGlyphs[i%profileGlyphs.length];
     const title=box.querySelector('small');if(title&&profileLabels[i])title.textContent=profileLabels[i];
   });
   const board=root.querySelector('.profileMasteryBoard');
   if(board){
     const title=board.querySelector('h3');if(title)title.textContent='✦ LOS NOMBRES QUE FORJASTE';
     const detail=board.querySelector('p');
     if(detail)detail.textContent='No se hereda la maestría: cada luchador sube de rango en sus propios duelos. Estos son tus caminos más avanzados.';
     board.querySelectorAll('.profileMasteryEntry').forEach((entry,i)=>{
       entry.dataset.v65Glyph=profileGlyphs[i%profileGlyphs.length];
     });
   }
   const history=root.querySelector('.v31-history');
   if(history){
     const title=history.querySelector('h3');if(title)title.textContent='✦ ECOS DE LOS ÚLTIMOS COMBATES';
     history.querySelectorAll('.v31-historyRow').forEach(row=>{
       row.dataset.v65Outcome=/VICTORIA/i.test(row.textContent)?'win':
         /DERROTA/i.test(row.textContent)?'loss':'unknown';
     });
   }
   const favorite=root.querySelector('.v31-favoriteText h3');
   if(favorite)favorite.style.removeProperty('text-transform');
   profileUpdates++;
 }

 const collIntro={
   skins:['EL CAMERINO DIMENSIONAL','Cada atuendo cuenta una versión diferente de tu leyenda. Cambia la apariencia y conserva el talento que ganaste peleando.'],
   portraits:['ROSTROS QUE CRUZARON LA GRIETA','Detrás de cada retrato hay una historia. Elige quién te representa cuando el mundo vea tu perfil.'],
   titles:['INSIGNIAS DE TU LEYENDA','No son palabras bonitas al azar: cada título recuerda algo que conseguiste en la arena.'],
   achievements:['TROFEOS DE LA GRIETA','Golpes, victorias y hazañas que ya nadie te quita. Aquí guardas las pruebas de tus duelos.'],
   mastery:['LA SENDA DE LOS 118 LUCHADORES','Cada combatiente escribe su propio camino. Descubre sus rangos, victorias y el siguiente escalón de maestría.'],
   auras:['EL RESPLANDOR DE TU ALMA','Elige la energía que acompaña tus movimientos. Sus efectos son visuales: la pelea se decide con habilidad.']
 };
 const titleLore=[
   'La primera grieta ya conoce tu nombre.',
   'Una victoria abre caminos que antes no existían.',
   'La defensa perfecta también es una forma de arte.',
   'Cinco golpes, un solo instante que nadie olvidará.',
   'Romper la distancia es romper el destino.',
   'El poder se demuestra con constancia, no con promesas.',
   'Diez combates escriben el inicio de una leyenda.'
 ];
 const seals=['✦','♛','❖','✶','✥','⚜','✧','◇','❀','✷'];
 function enhanceCollection(){
   const root=byId('collBody');if(!root)return;
   const tab=typeof curCollTab==='string'?curCollTab:'skins';
   root.dataset.v65Tab=tab;
   const head=root.querySelector('.v45SectionHead'),intro=collIntro[tab];
   if(head&&intro){
     const title=head.querySelector('strong'),desc=head.querySelector('small');
     if(title)title.textContent=intro[0];if(desc)desc.textContent=intro[1];
   }
   if(tab==='skins'){
     const studio=root.querySelector('.v31-skinSidebar');
     if(studio){
       const title=studio.querySelector('h3');if(title)title.textContent='CAMERINO DIMENSIONAL';
       const desc=studio.querySelector('p');
       if(desc)desc.textContent='El mismo poder, un estilo distinto. Prueba las apariencias que hayas conseguido en tus aventuras.';
     }
     root.querySelectorAll('.v31-skinOption').forEach((row,i)=>row.dataset.v65Glyph=seals[i%seals.length]);
   }
   if(tab==='titles'||tab==='achievements'||tab==='portraits'){
     root.querySelectorAll('.collGrid .collCard').forEach((card,i)=>{
       card.dataset.v65Seal=tab==='portraits'?['◈','✦','◇','❖'][i%4]:seals[i%seals.length];
       if(tab==='portraits')return;
       const detail=card.querySelector('div');
       if(detail&&!detail.querySelector('.v65-lore')){
         detail.append(create('span','v65-lore',titleLore[i%titleLore.length]));
       }
     });
   }
   if(tab==='mastery'){
     root.querySelectorAll('.masteryCollectTile').forEach((tile,i)=>{
       tile.dataset.v65Glyph=seals[i%seals.length];
     });
   }
   collectionUpdates++;
 }

 function enhanceCharacter(){
   const root=byId('screen-char');if(!root)return;
   const title=root.querySelector('.rosterHeading strong');
   if(title)title.textContent='ELIGE QUIÉN CRUZARÁ LA GRIETA';
   root.querySelectorAll('.rosterTile').forEach(tile=>{
     const idx=Number(tile.querySelector('canvas')?.dataset.fighter);
     const oldMark=tile.querySelector('.v65-character-mark');if(oldMark)oldMark.remove();
     if(!Number.isInteger(idx))return;
     const p1=typeof choice==='number'&&idx===choice;
     const p2=typeof rivalChoice==='number'&&idx===rivalChoice;
     if(p1||p2)tile.append(create('span','v65-character-mark',p1?'P1':'CPU'));
     tile.dataset.v65Role=p1?'p1':p2?'cpu':'other';
   });
   charUpdates++;
 }

 // Indexes match the actual 26 playable stages: four originals, eight world
 // additions, ten story worlds and four new dimensions. No fictional hazards.
 const stageStories=[
   'Bajo la lluvia de neón, los tejados se convierten en un campo de batalla. Salta entre pasarelas, domina las alturas y no le regales el siguiente movimiento a tu rival.',
   'Los cerezos tiñen el cielo de rosa mientras los santuarios vigilan desde las alturas. Entre balcones y tejados, hasta un paso sereno puede esconder un duelo feroz.',
   'Más allá del último portal, la oscuridad respira en tonos violetas. Cruza los fragmentos suspendidos con cuidado: aquí cada salto se siente como un desafío al abismo.',
   'Fuentes antiguas y jardines llenos de vida rodean las terrazas de Lugunica. Pelea entre puentes de piedra y reflejos de agua como si el reino entero observara.',
   'Gigantescas murallas proyectan su sombra sobre una ciudad herida. Busca el camino entre torres y escombros: las alturas todavía guardan oportunidades para remontar.',
   'Velas desplegadas, viento marino y madera crujiente marcan el ritmo. En este puerto pirata, los muelles y las cubiertas convierten la distancia en parte del combate.',
   'La luna roja observa en silencio desde lo alto del bosque. Entre ramas y plataformas misteriosas, cada encuentro parece una leyenda contada junto al fuego.',
   'Los sellos de una escuela maldita brillan en sus pasillos oscuros. Sube entre patios y tejados, atento a las sombras que hacen de esta arena un lugar inquietante.',
   'Una aurora helada ilumina puentes de cristal y montañas cubiertas de nieve. Mantén el equilibrio entre las alturas: el paisaje es hermoso, pero el duelo no perdona.',
   'Las brasas del abismo flotan sobre una ciudad vencida por el calor. Entre puentes y tejados volcánicos, la lucha arde con cada salto hacia el siguiente terreno.',
   'Muy por encima de las nubes, un coliseo aguarda a sus próximos campeones. Las terrazas y plataformas del firmamento ofrecen rutas dignas de una final.',
   'Los engranajes de una fortaleza imposible siguen girando contra el tiempo. Busca tu posición entre relojes y pasarelas mientras cada segundo parece estirarse.',
   'Shibuya parpadea bajo una noche de sellos y luces rojas. Enfréntate entre azoteas y estructuras del tren; la ciudad nunca deja de mirar el combate.',
   'Las velas cortan el horizonte mientras la bahía se cubre de espuma. Salta entre muelles, mástiles y pasarelas, como si un tesoro esperara al otro lado del duelo.',
   'Las glicinas caen como una lluvia violeta sobre el sendero de los cazadores. Entre torii y tejados, la calma del bosque esconde una arena exigente.',
   'Las murallas blancas del Seireitei se alzan sobre patios silenciosos. Usa sus puentes de piedra y tejados azules para trazar tu propia ruta entre las alturas.',
   'Un estadio suspendido entre las nubes recibe a los rivales del destino. Cruza columnas y graderías, y convierte cada plataforma en el comienzo de una remontada.',
   'El portal oscureció la ciudad y dejó sus edificios a merced de las sombras. Escaleras y piedras suspendidas se vuelven el camino hacia tu próximo ataque.',
   'Arcos vencidos y piedras cubiertas de musgo conservan recuerdos de mil años. Entre losas y antiguas almenas, la arena todavía susurra historias de otros duelos.',
   'Los rostros de los antiguos Hokage vigilan la aldea al atardecer. Recorre sus techos escalonados y balcones: aquí los saltos son tan importantes como los golpes.',
   'El fuego dejó cicatrices sobre un barranco de roca y huesos gigantes. Busca apoyo entre piedras elevadas por el maná y pelea bajo el rugido de la montaña.',
   'El campo de entrenamiento de los héroes no deja espacio para despistes. Entre edificios de práctica y pasarelas de acero, demuestra que estás listo para el siguiente examen.',
   'Los libros flotan sobre terrazas de mármol, entre rayos y nubes abiertas. La biblioteca guarda secretos antiguos; sus plataformas exigen un ojo atento y buen salto.',
   'Un tren atraviesa la tormenta mientras el andén brilla bajo la lluvia violeta. Escala los elevadores y pelea al ritmo de los destellos entre los rieles.',
   'Las raíces han recuperado los templos y las luciérnagas marcan senderos luminosos. Encuentra una ruta por los puentes del bosque antes de que cambie el duelo.',
   'Un eclipse cubre de sombra la arena imperial. Entre fragmentos suspendidos y runas encendidas, combate bajo un sol que parece haberse detenido.'
 ];
 const expectedStages=['Neo Tokio','Templo Sakura','El Vacío','Jardines de Lugunica','Ciudad de Titanes','Puerto de los Piratas','Bosque de la Luna Roja','Academia de Maldiciones','Reino de Hielo','Ciudad del Infierno','Coliseo Celestial','Castillo del Tiempo','Shibuya: Noche Maldita','Bahía del Sombrero','Sendero de las Glicinas','Murallas del Seireitei','Torneo Sobre las Nubes','Distrito de las Sombras','Ruinas de los Mil Años','Aldea Bajo el Hokage','Barranco del Dragón','Campus de los Héroes','Biblioteca de las Nubes','Estación del Último Tren','Gremio de las Luciérnagas','Desierto del Eclipse'];
 function enhanceStage(){
   const root=byId('stageInfoPanel');if(!root)return;
   const idx=typeof stage==='number'?stage:0;
   const st=typeof stages!=='undefined'?stages[idx]:undefined;
   if(!st||st.name!==expectedStages[idx])return;
   root.style.setProperty('--v65-world-trim',st.trim||'#c9a0ee');
   root.dataset.v65Stage=String(idx+1);
   const desc=byId('stageInfoDesc');
   if(desc&&stageStories[idx])desc.textContent=stageStories[idx];
   const routeTitle=[...root.querySelectorAll('span')].find(el=>
     /DISTRIBUCI[ÓO]N DE PLATAFORMAS|RUTA DE COMBATE/.test(el.textContent||'')&&el.children.length===0);
   if(routeTitle){routeTitle.classList.add('v65-route-heading');
     routeTitle.textContent='✧ RUTA DE COMBATE';
   }
   const badge=root.querySelector('.v62-stage-number');
   if(badge)badge.textContent=`✦ DESTINO ${String(idx+1).padStart(2,'0')} / ${String(stageStories.length).padStart(2,'0')}  ·  CRÓNICAS DE LA GRIETA`;
   stageUpdates++;
 }

 // Wrap existing, fully functional renderers. Never replace their markup,
 // buttons, event handlers, stats or actual sprites.
 const hooks=[
   ['renderConfigTab',enhanceConfig],['renderProfileScreen',enhanceProfile],
   ['renderCollectionTab',enhanceCollection],['renderCharScreen',enhanceCharacter],
   ['renderStageScreen',enhanceStage]
 ];
 for(const [name,decorate] of hooks){
   const fn=window[name];if(typeof fn!=='function')continue;
   window[name]=function(...args){const result=fn.apply(this,args);
     try{decorate()}catch(e){console.warn('Anime Rift V65 panel:',name,e)}
     return result;
   };
 }
 for(const decoration of [enhanceConfig,enhanceProfile,enhanceCollection,enhanceCharacter,enhanceStage]){
   try{decoration()}catch(e){console.warn('Anime Rift V65 initial enhancement:',e)}
 }
 window.AnimeRiftV65=Object.freeze({
   report:()=>({version:65,stageLoreCount:stageStories.length,
     actualStageCount:typeof stages==='undefined'?0:stages.length,
     stageOrderValid:typeof stages!=='undefined'&&stageStories.length===stages.length&&
       stages.every((s,i)=>s.name===expectedStages[i]),
     fighterCount:typeof roster==='undefined'?0:roster.length,
     preserveCombatLogic:true,preserveOriginalSprites:true,
     updates:{config:configUpdates,profile:profileUpdates,collection:collectionUpdates,
       character:charUpdates,stage:stageUpdates}})
 });
})();

