
/* Anime Rift 53 — combat polish, story expansion and future fighter kit.
   No new assets are required; all changes reuse the existing engine. */
(function animeRiftV53(){
  'use strict';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const storyDebug={chapterInterludes:0,stageMotion:0,storyHazards:0,duelHazards:0,phaseChanges:0};

  // Honor the user's actual keyboard layout. Keep Shift as an alternate dash.
  V41_PC_KEYS.q='dash';
  const storyKeys=document.querySelector('#screen-story .v41-foot strong');
  if(storyKeys)storyKeys.textContent='A/D MOVER · W SALTAR · Q DASH · F BLOQUEAR · J GOLPEAR · Z/X/C/V/B/N TÉCNICAS · M ULTI · K FORMA';

  // The atlas registry is now reusable for future batches, with one common
  // animation/combat specification instead of fighter-specific code branches.
  const futureAtlases=new Map(),futurePacks=new Map();
  const required=['idle','walk','jump','attack','one','two','ult','hurt','ko','guard'];
  function validateFighterPack(pack){
    if(!pack||!Array.isArray(pack.meta)||pack.meta.length!==10)
      throw new Error('Cada personaje necesita meta con 10 campos (nombre, anime, rango, elemento, color, estilo, 3 técnicas y variante).');
    const [name,anime,rank,,,,,,,variant]=pack.meta;
    if(typeof name!=='string'||!name.trim()||typeof anime!=='string'||!anime.trim())
      throw new Error('El personaje necesita nombre y universo.');
    if(roster.some(r=>r.name.toLowerCase()===name.toLowerCase()))
      throw new Error('Personaje duplicado: '+name);
    if(!['C','B','A','S','SS','SSS'].includes(rank))throw new Error(name+': rango inválido');
    if(!['rush','barrier','burst','projectile','balanced','power','summon'].includes(variant))
      throw new Error(name+': variante de combate no reconocida');
    const columns=pack.cols??6,rows=pack.rows??8;
    if(!Number.isInteger(columns)||columns<1||columns>12||!Number.isInteger(rows)||rows<1||rows>12)
      throw new Error(name+': la cuadrícula del atlas necesita columnas y filas válidas');
    for(const key of ['portrait','atlas'])if(typeof pack[key]!=='string'||!/^data:image\//.test(pack[key]))
      throw new Error(name+': falta imagen '+key+' en formato data:image');
    if(!pack.frames||typeof pack.frames!=='object')throw new Error(name+': faltan cuadros de animación');
    for(const key of required){
      const list=pack.frames[key];
      if(!Array.isArray(list)||!list.length||list.some(x=>!Number.isInteger(x)||x<0||x>=columns*rows))
        throw new Error(name+': animación '+key+' incompleta o fuera de la hoja '+columns+'×'+rows);
    }
    return true;
  }
  function registerFighter(pack){
    validateFighterPack(pack);
    const [name,anime,rank,element,col,style,pow1,pow2,ultimate,variant]=pack.meta;
    const id=roster.length;
    if(pack.id!==undefined&&pack.id!==id)throw new Error(name+': ID esperado '+id+', recibido '+pack.id);
    const fast=variant==='rush',defense=variant==='barrier';
    const rarityLabel={C:'COMÚN (C)',B:'RARO (B)',A:'ÉPICO (A)',S:'LEGENDARIO (S)',SS:'MÍTICO (SS)',SSS:'CELESTIAL (SSS)'}[rank];
    const fighter={id,name,anime,rank,rarityLabel,style,col,element,variant,
      difficulty:fast?'★★☆ (Ágil)':'★★★ (Técnica)',accent:'#ffe6a7',
      bgGrad:'linear-gradient(135deg,#11132c,'+col+'70)',
      quote:'«'+name+' atraviesa la grieta desde '+anime+'.»',
      moves:[pow1,pow2,ultimate],
      moveDescs:[['COMBO BÁSICO','Tres golpes enlazados y doble salto.'],
        [pow1,'Habilidad direccional con trayectoria propia.'],
        [pow2,defense?'Contraataque y defensa táctica.':'Técnica cancelable en un combo.'],
        [ultimate,'Definitiva que consume energía Rift.']],
      speed:fast?387:352,jumpV:fast?-603:-575,reach:fast?112:128,
      dmg:fast?8.5:9.5,weight:fast?.94:1.06,
      stats:[['VELOCIDAD',fast?94:79],['ALCANCE',fast?75:89],['PODER',rank==='SSS'?95:rank==='SS'?91:83],
        ['DEFENSA',defense?94:72],['MOVILIDAD',fast?94:78]],
      icons:{one:roster[1].icons.one,two:roster[0].icons.two,ult:roster[1].icons.ult}};
    const portrait=new Image();portrait.decoding='async';portrait.src=pack.portrait;
    const atlas=new Image();atlas.decoding='async';
    const columns=pack.cols??6;
    const srcFrames={...pack.frames};
    for(const [target,fallback] of Object.entries({combat_idle:'idle',defeat:'ko'}))
      if(!srcFrames[target]?.length)srcFrames[target]=srcFrames[fallback];
    const actions={};
    for(const [state,indices] of Object.entries(srcFrames))
      actions[state]=indices.map(index=>[atlas,.5,136,138,(index%columns)*136,Math.floor(index/columns)*138,136,138]);
    // Publish only once everything is valid: a failed import cannot shift IDs.
    roster.push(fighter);frames.push(actions);
    ANIME_FULL_SRC.push(pack.portrait);ANIME_BUST_SRC.push(pack.portrait);
    fullImgs.push(portrait);bustImgs.push(portrait);
    futureAtlases.set(id,atlas);futurePacks.set(id,pack);
    return {id,name,anime,animations:Object.keys(actions).length};
  }
  async function inspectFighterSprites(pack){
    validateFighterPack(pack);
    const atlas=new Image();atlas.decoding='async';atlas.src=pack.atlas;
    if(typeof atlas.decode==='function')await atlas.decode();
    else await new Promise((resolve,reject)=>{
      if(atlas.complete&&atlas.naturalWidth)return resolve();
      atlas.onload=resolve;atlas.onerror=()=>reject(new Error(pack.meta[0]+': no se pudo abrir el atlas'));
    });
    const cols=pack.cols??6,rows=pack.rows??8;
    const imageWidth=cols*136,imageHeight=rows*138;
    if(atlas.naturalWidth!==imageWidth||atlas.naturalHeight!==imageHeight)
      throw new Error(pack.meta[0]+': la hoja debe medir '+imageWidth+'×'+imageHeight+' ('+cols+'×'+rows+' cuadros de 136×138).');
    const canvas=document.createElement('canvas');canvas.width=imageWidth;canvas.height=imageHeight;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    if(!context)throw new Error('No se pudo analizar la transparencia del atlas');
    context.drawImage(atlas,0,0);
    const raw=context.getImageData(0,0,imageWidth,imageHeight).data;
    const used=new Set(Object.values(pack.frames).flat());
    for(const index of used){
      const left=(index%cols)*136,top=Math.floor(index/cols)*138;
      let pixels=0;
      for(let y=6;y<132;y+=3)for(let x=6;x<130;x+=3){
        if(raw[((top+y)*imageWidth+(left+x))*4+3]>65)pixels++;
      }
      if(pixels<15)throw new Error(pack.meta[0]+': el cuadro '+index+' está vacío o es casi transparente');
    }
    return {name:pack.meta[0],framesChecked:used.size,valid:true};
  }
  const oldAtlasLoader=v32EnsureAtlas;
  v32EnsureAtlas=function(id){
    if(futureAtlases.has(id)){
      const img=futureAtlases.get(id);
      if(img&&!img.src)img.src=futurePacks.get(id).atlas;
      return;
    }
    return oldAtlasLoader(id);
  };
  window.AnimeRiftFighterKit=Object.freeze({
    validate:validateFighterPack,inspectSprites:inspectFighterSprites,register:registerFighter,
    registerMany(packs){
      if(!Array.isArray(packs))throw new Error('Se esperaba una lista de personajes.');
      const names=new Set();
      for(let i=0;i<packs.length;i++){
        const p=packs[i];validateFighterPack(p);
        const name=p.meta[0].toLowerCase();
        if(names.has(name))throw new Error('Repetido en este lote: '+p.meta[0]);
        names.add(name);
        if(p.id!==undefined&&p.id!==roster.length+i)throw new Error('Orden de ID incorrecto en '+p.meta[0]);
      }
      return packs.map(registerFighter);
    },
    async importVerified(packs){
      if(!Array.isArray(packs))throw new Error('Se esperaba una lista de personajes.');
      const names=new Set(),checks=[];
      for(let i=0;i<packs.length;i++){
        const pack=packs[i];validateFighterPack(pack);
        const key=pack.meta[0].toLowerCase();
        if(names.has(key))throw new Error('Personaje duplicado en el lote: '+pack.meta[0]);
        names.add(key);
        if(pack.id!==undefined&&pack.id!==roster.length+i)throw new Error(pack.meta[0]+': orden de ID incorrecto');
        checks.push(await inspectFighterSprites(pack));
      }
      return {characters:packs.map(registerFighter),checks};
    },
    get rosterSize(){return roster.length;},
    get pendingAtlases(){return futureAtlases.size;},
    requiredAnimations:required.slice()
  });

  // All twenty-six arenas share real colliders. Story fights spawn exactly
  // on the selected map's floor, not 23 px beneath its collision plane.
  const originalNewBattle=v41NewBattle;
  v41NewBattle=function(stageId,maxHp,enemies,item){
    const fight=originalNewBattle(stageId,maxHp,enemies,item);
    // Later V46 stages use private, illustrated storyPlats at y=593.
    // Keep that source of truth; the native 3600m stage floor is not the
    // same collision plane as the 1280px story arena.
    const ground=fight.storyPlats?.[0]?.[1]??stages[stageId]?.plats?.[0]?.[1]??fight.ground;
    fight.ground=ground;
    if(fight.storyPlats?.[0])fight.storyPlats[0][1]=ground;
    fight.hero.y=fight.hero.prevY=ground;
    for(const e of enemies){e.y=ground;e.prevY=ground;}
    fight.hazardAt=9+Math.random()*5;
    fight.hazard=null;
    fight.phaseAnnouncement=false;
    return fight;
  };
  // V40 already contains animation definitions for the eight extra stages;
  // their geometry simply wasn't updated by the story controller.
  const originalStoryMotions=v41MoveClassicPlatforms;
  v41MoveClassicPlatforms=function(f,dt){
    // V46 already moves storyPlats with the painted geometry and carries
    // riders. Delegate first; never replace those stage-local coordinates.
    if(!f||f.storyPlats||f.stage<=3){storyDebug.stageMotion++;return originalStoryMotions(f,dt);}
    const defs=v28Motions?.[f.stage],base=v28BasePlats?.[f.stage],plats=stages[f.stage]?.plats;
    if(!defs||!base||!plats)return;
    const t=f.elapsed;
    for(const [key,[ampX,ampY,speed]] of Object.entries(defs)){
      const i=Number(key),p=plats[i],src=base[i];if(!p||!src)continue;
      const beforeX=p[0],beforeY=p[1];
      p[0]=src[0]+Math.sin(t*speed+i*1.2)*ampX;
      p[1]=src[1]+Math.sin(t*speed*.79+i*1.46)*ampY;
      const dx=p[0]-beforeX,dy=p[1]-beforeY;
      if(Math.abs(dx)>50||Math.abs(dy)>30)continue;
      for(const unit of [f.hero,...f.enemies]){
        if(unit.hp<=0||!unit.grounded||Math.abs(unit.y-beforeY)>9||unit.x<beforeX-18||unit.x>beforeX+p[2]+18)continue;
        unit.x=clamp(unit.x+dx,24,1256);unit.y+=dy;
      }
    }
    storyDebug.stageMotion++;
  };
  const stageIncidents=[
    [{name:'DESCARGA DE NEÓN',kind:'strike',color:'#73edff'},{name:'SOBRECARGA DEL TENDIDO',kind:'pulse',color:'#b2d1ff'}],
    [{name:'RÁFAGA DE PÉTALOS',kind:'gust',color:'#ffa5d6'},{name:'RAÍCES DESPIERTAS',kind:'vortex',color:'#eb8dc2'}],
    [{name:'FALLA GRAVITATORIA',kind:'vortex',color:'#c286ff'},{name:'ECO INVERTIDO',kind:'pulse',color:'#e3baff'}],
    [{name:'LUCES DE LUGUNICA',kind:'pulse',color:'#ffe6ae'},{name:'VIENTO DE LOS JARDINES',kind:'gust',color:'#bbffe6'}],
    [{name:'TEMBLOR DE MURALLAS',kind:'strike',color:'#ffb28d'},{name:'SOMBRAS ERRANTES',kind:'vortex',color:'#bba0fa'}],
    [{name:'MAREA IMPOSIBLE',kind:'gust',color:'#77e8ff'},{name:'OLA FANTASMA',kind:'pulse',color:'#9cd6ff'}],
    [{name:'LUNA ESCARLATA',kind:'pulse',color:'#ff7b9d'},{name:'ECLIPSE VIOLETA',kind:'vortex',color:'#f68dff'}],
    [{name:'DOMINIO INESTABLE',kind:'vortex',color:'#d18fff'},{name:'CORTE MALDITO',kind:'strike',color:'#e56dfa'}],
    [{name:'VENTISCA ANTIGUA',kind:'stasis',color:'#7fe8ff'},{name:'HIELO ERRANTE',kind:'strike',color:'#c5f5ff'}],
    [{name:'CHISPA ABISMAL',kind:'strike',color:'#ff945f'},{name:'LLUVIA DE CENIZAS',kind:'gust',color:'#e0a4bb'}],
    [{name:'CONSTELACIÓN CAÍDA',kind:'strike',color:'#fff0b1'},{name:'PULSO CELESTIAL',kind:'pulse',color:'#e3b7ff'}],
    [{name:'RELOJ FRACTURADO',kind:'stasis',color:'#bba9ff'},{name:'SEGUNDO ROBADO',kind:'vortex',color:'#ffc0ec'}],
    [{name:'SELLOS DE SHIBUYA',kind:'vortex',color:'#ed8bba'},{name:'TREN ESPECTRAL',kind:'strike',color:'#92e2fd'}],
    [{name:'MAREA DEL REY MARINO',kind:'pulse',color:'#8be3d9'},{name:'ROMPIENTE FANTASMA',kind:'gust',color:'#f9c58c'}],
    [{name:'GLICINAS DESATADAS',kind:'gust',color:'#eab7db'},{name:'BOSQUE DESPIERTO',kind:'vortex',color:'#e6aaff'}],
    [{name:'PULSO DE REIATSU',kind:'pulse',color:'#d7eaf2'},{name:'CORTE DE ALMAS',kind:'strike',color:'#83bada'}],
    [{name:'GRAVEDAD CAPRICHOSA',kind:'vortex',color:'#c6b5fd'},{name:'COLUMNAS SIN PESO',kind:'stasis',color:'#fbe0ad'}],
    [{name:'MONARCA EN LAS SOMBRAS',kind:'vortex',color:'#c6a5f7'},{name:'SOLDADO DE PENUMBRA',kind:'strike',color:'#837df2'}],
    [{name:'ECO DE MAGIA ANTIGUA',kind:'pulse',color:'#e6dcb8'},{name:'RUNAS DEL OLVIDO',kind:'stasis',color:'#8bc2b4'}],
    [{name:'LLUVIA DE KUNAI',kind:'strike',color:'#f4b88f'},{name:'CLONES DEL VIENTO',kind:'gust',color:'#88bdce'}],
    [{name:'ALIENTO DEL BARRANCO',kind:'gust',color:'#ffb377'},{name:'RUGIDO DE BASALTO',kind:'pulse',color:'#ec6653'}],
    [{name:'SIMULACRO DE IMPACTO',kind:'strike',color:'#f8c37b'},{name:'DRONES DESCONTROLADOS',kind:'vortex',color:'#a4e7f8'}],
    [{name:'PÁGINAS PROHIBIDAS',kind:'gust',color:'#d6c3ff'},{name:'GRIMORIO SIN DUEÑO',kind:'stasis',color:'#f4cf8c'}],
    [{name:'DESCARGA EN LOS RIELES',kind:'strike',color:'#91e7f4'},{name:'ÚLTIMO TREN',kind:'pulse',color:'#d8a5f9'}],
    [{name:'NOCHE DE ESPORAS',kind:'stasis',color:'#bcf0b3'},{name:'RAÍCES VIAJERAS',kind:'vortex',color:'#ffdf93'}],
    [{name:'ECLIPSE EN EL ALTAR',kind:'pulse',color:'#f9cc8c'},{name:'CORONA OSCURA',kind:'vortex',color:'#8ed8d9'}]
  ];
  if(stageIncidents.length!==26)throw new Error('Anime Rift V53: faltan eventos de escenario');
  function impactStory(unit,f,z,player){
    const distance=Math.abs(unit.x-z.x);
    const radius=z.kind==='gust'?150:z.kind==='vortex'?134:92;
    if(distance>radius)return;
    const intensity=1-distance/radius;
    const amount=z.kind==='strike'?14:z.kind==='pulse'?11:z.kind==='stasis'?7:8;
    if(player){
      v41HitHero(amount,null,{fin:z.kind==='strike',frost:z.kind==='stasis'});
      if(z.kind==='stasis')unit.slow=Math.max(unit.slow,1.8);
    }else{
      // Environmental damage must never silently win the chapter or award
      // Kaien a combo, mastery or energy that he did not earn.
      unit.hp=Math.max(1,unit.hp-Math.max(1,Math.round(amount*.56)));
      unit.pct=(unit.pct||0)+amount*1.5;
      unit.stun=Math.max(unit.stun||0,z.kind==='stasis'?.42:.2);
      unit.flash=.19;
      if(z.kind==='stasis')unit.slow=Math.max(unit.slow,1.8);
    }
    if(z.kind==='vortex')unit.vx+=(z.x-unit.x)*1.3;
    else if(z.kind==='gust')unit.vx+=Math.sign(unit.x-z.x||1)*(190+150*intensity);
    else if(z.kind==='strike')unit.vy=Math.min(unit.vy,-260);
  }
  const originalStoryEvents=v41StageEvents;
  v41StageEvents=function(dt){
    const f=v41Fight;if(!f||v41Scene!=='fight')return;
    if(f.stage>=4)originalStoryEvents(dt); // V46 native anomalies remain active.
    f.hazardAt-=dt;
    if(!f.hazard&&f.hazardAt<=0){
      const variants=stageIncidents[f.stage]||stageIncidents[0];
      const rare=Math.random()<.27;
      const event=variants[rare?1:0];
      const target=rare&&f.enemies.length?f.enemies.find(e=>e.hp>0)||f.hero:f.hero;
      f.hazard={x:clamp(target.x+(Math.random()-.5)*340,130,1135),life:3.1,maxLife:3.1,
        triggered:false,kind:event.kind,name:event.name,color:event.color};
      f.hazardAt=15+Math.random()*12;
      storyDebug.storyHazards++;
      v41Announce('⚠ '+event.name+' · ALÉJATE DEL CÍRCULO');
    }
    const z=f.hazard;if(!z)return;
    z.life-=dt;
    if(z.life<=1.18&&!z.triggered){
      z.triggered=true;f.flash=.10;f.shake=Math.max(f.shake,7);
      impactStory(f.hero,f,z,true);
      for(const e of f.enemies)if(e.hp>0)impactStory(e,f,z,false);
      const colors=[z.color,'#f5e8ff','#fff0b3'];
      const count=cfg.quality==='low'?8:20;
      for(let i=0;i<count;i++)f.sparks.push({x:z.x+(Math.random()-.5)*115,y:f.ground-60-Math.random()*65,
        vx:(Math.random()-.5)*280,vy:-120-Math.random()*180,life:.5+Math.random()*.4,col:colors[i%3]});
      try{playSfx(z.kind==='strike'?'heavy':'rift')}catch(_){}
    }
    if(z.life<=0)f.hazard=null;
  };
  const oldStoryAmbient=v41DrawLegacyMapAnimations;
  v41DrawLegacyMapAnimations=function(ctx,f,t){
    // Delegate actual platform art and the original arena anomaly to V46.
    // Only overlay the new readable warning, never duplicate their ledges.
    oldStoryAmbient(ctx,f,t);
    const z=f.hazard;
    if(z){
      const grow=z.triggered?1.3:1+Math.sin(t*9)*.08;
      const r=(z.kind==='gust'?150:z.kind==='vortex'?134:92)*grow;
      ctx.save();ctx.lineWidth=z.triggered?7:3;
      ctx.strokeStyle=z.color;ctx.shadowColor=z.color;ctx.shadowBlur=z.triggered?22:12;
      ctx.beginPath();ctx.ellipse(z.x,f.ground-4,r,r*.22,0,0,Math.PI*2);ctx.stroke();
      ctx.shadowBlur=0;ctx.fillStyle='#110b30c9';ctx.fillRect(z.x-90,f.ground-162,180,25);
      ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff7df';
      ctx.fillText(z.triggered?'¡IMPACTO!':z.name,z.x,f.ground-146);
      if(!z.triggered){
        ctx.globalAlpha=.17+.17*Math.sin(t*8)**2;ctx.fillStyle=z.color;
        ctx.fillRect(z.x-r,f.ground-215,r*2,207);
      }
      ctx.restore();
    }
    if(f.stage===1){
      for(const i of [3,7]){
        const phase=(f.elapsed+i*1.07)%17;
        if(phase<11.5||phase>15.2)continue;
        const plat=stages[1].plats[i];if(!plat||plat[0]>1280)continue;
        ctx.save();ctx.strokeStyle=phase>13.2?'#fa9ccf':'#ffca75';ctx.lineWidth=3;
        ctx.setLineDash([12,8]);ctx.beginPath();ctx.moveTo(plat[0],plat[1]-4);ctx.lineTo(plat[0]+plat[2],plat[1]-4);ctx.stroke();ctx.restore();
      }
    }
  };

  // AI learns spacing, evasion and phase changes as the story advances,
  // without granting unfair invincibility or untelegraphed attacks.
  const oldStoryAI=v41CpuThink;
  v41CpuThink=function(e,dt){
    const f=v41Fight,h=f?.hero;
    if(!f||!h||e.hp<=0)return oldStoryAI(e,dt);
    const depth=f.final?1:clamp((f.item?.chapterIndex||0)/25,0,1);
    const previousUses=e.uses.slice();
    e.aiThink=Math.min(e.aiThink,.21-depth*.06);
    oldStoryAI(e,dt);
    if(e.uses[1]>previousUses[1])e.skillCds[1]*=1-depth*.25;
    if(e.uses[2]>previousUses[2])e.skillCds[2]*=1-depth*.23;
    // Do not make the opponent stand still inside a visibly charging hazard.
    const z=f.hazard;
    if(z&&!z.triggered&&z.life<1.95&&z.life>1.12&&e.stun<=0&&e.dashCd<=0&&Math.abs(e.x-z.x)<125){
      e.dash=.20;e.dashCd=1.6;e.dashDir=e.x>=z.x?1:-1;
      e.face=Math.sign(h.x-e.x)||e.face;
    }
    const threat=f.fx.find(fx=>['slash','spirit','scythe'].includes(fx.kind)&&
      Math.abs(fx.x-e.x)<115&&Math.abs(fx.y-(e.y-75))<120);
    if(depth>.4&&threat&&e.stun<=0&&e.dashCd<=0&&e.guardHp<25&&Math.random()<dt*(1.5+depth*2)){
      e.dash=.18;e.dashCd=2.8;e.dashDir=Math.sign(e.x-h.x)||1;
    }
    if(!e.phased&&e.hp>0&&e.hp<=e.maxHp*.43&&(depth>.34||f.final)){
      e.phased=true;e.energy=clamp(e.energy+24,0,100);
      e.aiThink=.06;f.shake=Math.max(f.shake,5);
      storyDebug.phaseChanges++;
      v41Announce('⚔ '+e.name.toUpperCase()+' · SEGUNDA FASE');
    }
  };

  // The VS CPU rival uses the very same hit, projectile, guard and dash
  // functions as the player. Only its tactical choices change here.
  const originalDuelAI=updateAI;
  updateAI=function(dt){
    originalDuelAI(dt);
    if(gameMode==='training'||!active||ko||!e||e.hp<=0||!p)return;
    e.v53TacticTimer=Math.max(0,(e.v53TacticTimer||0)-dt);
    const dx=p.x-e.x,adx=Math.abs(dx),dy=Math.abs(p.y-e.y);
    if(duelEvent&&!duelEvent.triggered&&duelEvent.life<1.8&&duelEvent.life>1.1&&
       Math.abs(e.x-duelEvent.x)<138&&e.dashCd<=0&&e.stun<=0){
      e.guard=false;dash(e,e.x>=duelEvent.x?1:-1);e.v53TacticTimer=.45;return;
    }
    if(e.v53TacticTimer>0||e.stun>0||e.anim>.08||e.guard||e.guardLock>0)return;
    const level=Number(difficulty)||0;
    // Punish predictable long-range windups with an available projectile.
    if(level>=1&&p.anim>.23&&adx>e.r.reach+40&&adx<560&&dy<190&&e.cd[1]<=0){
      if(attack(e,p,1))e.v53TacticTimer=.7;
    }
    // Hard CPU occasionally uses guard-break pressure instead of basic spam.
    else if(level>=2&&p.guard&&adx<e.r.reach+35&&e.cd[2]<=0){
      if(attack(e,p,2))e.v53TacticTimer=.9;
    }
    // Do not reward a CPU that stands motionless under a jumping opponent.
    else if(level>=1&&dy>105&&adx<280&&e.grounded&&e.jumps<2&&Math.random()<dt*1.4){
      jump(e);e.v53TacticTimer=.4;
    }
  };
  const originalStoryHud=v41Hud;
  v41Hud=function(){
    originalStoryHud();
    const low=!!v41Fight&&v41Fight.hero.hp/v41Fight.hero.maxHp<.26;
    document.querySelector('#screen-story .v41-hpbox')?.classList.toggle('v53-critical',low);
  };
  const originalStageInfoScreen=renderStageScreen;
  renderStageScreen=function(...args){
    const result=originalStageInfoScreen.apply(this,args);
    const panel=document.getElementById('stageInfoPanel');
    if(!panel||!stages[stage])return result;
    let hint=panel.querySelector('.v53-stage-warning');
    if(!hint){hint=document.createElement('div');hint.className='v53-stage-warning';panel.append(hint);}
    const known=stageIncidents[stage]?.map(i=>i.name)||V37_STAGE_EVENTS[stage]||[];
    hint.textContent='⚠ EVENTOS RAROS: '+(known.join(' / ')||'ANOMALÍAS DIMENSIONALES')+' · AVISO ANTES DEL IMPACTO';
    return result;
  };

  // The original VS CPU maps show rare events, but those were ambient only.
  // This adds fair, telegraphed collisions to casual CPU fights (not training).
  let duelEvent=null,duelStart=-1,duelClock=0,duelNext=12;
  function duelIncidentType(st){
    return stageIncidents[st]?.[0]?.kind||'pulse';
  }
  function updateDuelHazard(dt){
    if(gameMode==='training'||!active||ko)return;
    if(duelStart!==matchStartMs){duelStart=matchStartMs;duelClock=0;duelNext=11+Math.random()*4;duelEvent=null;}
    duelClock+=dt;
    if(!duelEvent&&duelClock>=duelNext){
      const target=Math.random()<.5?p:e;
      const eventName=stageIncidents[stage]?.[Math.random()<.24?1:0]?.name||
        V37_STAGE_EVENTS[stage]?.[0]||'ANOMALÍA RIFT';
      duelEvent={x:clamp(target.x+(Math.random()-.5)*350,180,WORLD_WIDTH-180),
        y:stages[stage]?.plats?.[0]?.[1]||570,kind:duelIncidentType(stage),
        name:eventName,color:stages[stage]?.trim||'#d5a3ff',life:3.1,triggered:false};
      duelNext=duelClock+18+Math.random()*16;
      storyDebug.duelHazards++;
      const notice=document.getElementById('v37WorldEvent');
      if(notice){notice.textContent='⚠ '+eventName+' · ¡ESQUIVA!';notice.classList.add('show');}
    }
    const z=duelEvent;if(!z)return;
    z.life-=dt;
    if(z.life<=1.12&&!z.triggered){
      z.triggered=true;
      for(const fighter of [p,e]){
        if(!fighter||fighter.hp<=0||fighter.invuln>0||Math.abs(fighter.x-z.x)>105||Math.abs(fighter.y-z.y)>155)continue;
        const dmg=z.kind==='strike'?13:z.kind==='pulse'?10:8;
        fighter.hp=Math.max(0,fighter.hp-dmg);
        fighter.pct+=dmg*1.5;fighter.stun=Math.max(fighter.stun,.16);
        fighter.vy=Math.min(fighter.vy,-220);
        if(z.kind==='stasis')fighter.slow=Math.max(fighter.slow,1.5);
        if(z.kind==='gust')fighter.speed+=(fighter.x>z.x?1:-1)*240;
        addPopup(fighter.x,fighter.y-100,'⚠ -'+dmg,z.color,17);
      }
      addShake(8);try{playSfx('heavy')}catch(_){}
    }
    if(z.life<=0)duelEvent=null;
  }
  const oldAfterPhysics=v28AfterPhysics;
  v28AfterPhysics=function(dt){oldAfterPhysics(dt);updateDuelHazard(dt);};
  const oldWorldEffects=v28WorldEffects;
  v28WorldEffects=function(t){
    oldWorldEffects(t);
    const z=duelEvent;
    if(!active||gameMode==='training'||!z)return;
    c.save();const r=98+Math.sin(t*11)*7;
    c.strokeStyle=z.color;c.shadowColor=z.color;c.shadowBlur=15;c.lineWidth=z.triggered?7:3;
    c.beginPath();c.ellipse(z.x,z.y-2,r,18,0,0,Math.PI*2);c.stroke();
    if(!z.triggered){
      c.setLineDash([8,8]);c.beginPath();c.moveTo(z.x,z.y-205);c.lineTo(z.x,z.y-18);c.stroke();
      c.setLineDash([]);c.globalAlpha=.35;c.fillStyle=z.color;
      c.fillRect(z.x-100,z.y-8,200,5);
    }
    c.shadowBlur=0;c.textAlign='center';c.font='bold 14px system-ui';
    c.fillStyle='#ffeacc';c.fillText(z.triggered?'IMPACTO':z.name,z.x,z.y-208);
    c.restore();
  };

  // Chapter scenes are written individually. The mystery of the previous
  // scythe owner stays open for future chapters, not spoiled by filler lines.
  const chapterScenes=[
    {pre:[['KAIEN','La hoz señala el camino como si lo recordara. Yo no conozco este jardín.'],['NARRADOR','Bajo las ramas, una marca idéntica a la del arma aparece en una piedra y se desvanece al tocarla.']],post:[['KAIEN','El símbolo se borró, pero juraría que alguien lo había trazado para mí.'],['NARRADOR','Una campana distante acompaña la apertura de la segunda puerta.']]},
    {pre:[['KAIEN','Aquí nadie me conoce. Por un instante, eso me parece un regalo.'],['NARRADOR','La calle está intacta, pero las grietas siguen reflejándose en las ventanas.']],post:[['KAIEN','Casi olvidé que podía hablar sin justificar cada herida.'],['NARRADOR','Una flor cae dentro del portal. No arde; continúa flotando entre los mundos.']]},
    {pre:[['KAIEN','Cinco voces y una sola puerta. La grieta parece disfrutar complicándome las cosas.'],['NARRADOR','La música se detiene exactamente cuando la hoja deja de temblar.']],post:[['KAIEN','No todos los encuentros tienen que empezar con miedo.'],['NARRADOR','Por primera vez, Kaien no avanza hasta escuchar el último acorde.']]},
    {pre:[['KAIEN','Es la misma nieve de mis sueños, pero mi ciudad nunca tuvo este invierno.'],['NARRADOR','Una huella aparece delante de él sin que nadie haya pisado el suelo.']],post:[['KAIEN','Si el camino deja huellas, alguien ha pasado antes que yo.'],['NARRADOR','La próxima puerta se abre con un sonido parecido al cristal roto.']]},
    {pre:[['KAIEN','La guitarra desafina. Qué alivio: hay cosas que no cambian ni entre dimensiones.'],['NARRADOR','Una vibración se transmite por la hoja al ritmo de los acordes.']],post:[['KAIEN','Aprendí a reconocer el valor de alguien que toca aunque tenga miedo.'],['NARRADOR','El eco musical permanece incluso después de desaparecer el escenario.']]},
    {pre:[['KAIEN','Me confunden con parte del festival. Ojalá pudiera quitarme este disfraz de viajero.'],['NARRADOR','Las luces de la feria dibujan la silueta de una corona sobre la hoja.']],post:[['KAIEN','Una mentira puede convertirse en refugio. Pero tarde o temprano tendré que decir quién soy.'],['NARRADOR','En el siguiente portal, la corona de luz se vuelve una ecuación.']]},
    {pre:[['KAIEN','Si este laboratorio encuentra una explicación, quizás pueda descansar de tantas preguntas.'],['NARRADOR','Los aparatos registran un pulso que no pertenece a ninguno de los presentes.']],post:[['KAIEN','La fórmula midió mi poder, no mi voluntad. Son cosas distintas.'],['NARRADOR','Un segundo pulso responde desde el extremo opuesto de la grieta.']]},
    {pre:[['KAIEN','Las voces se mezclan con el ruido de una puerta que nunca termina de cerrarse.'],['NARRADOR','Un reflejo morado aparece en la pantalla cuando nadie está cantando.']],post:[['KAIEN','Las canciones dejan recuerdos incluso en quien no recuerda su propio camino.'],['NARRADOR','Una nota queda suspendida y se transforma en una letra ilegible.']]},
    {pre:[['KAIEN','No quiero saber qué pasaría si alguien escribiera el nombre de mi mundo.'],['NARRADOR','Un papel en blanco vuela contra la hoja. En su superficie comienza a formarse un símbolo.']],post:[['KAIEN','No soy un renglón en la libreta de nadie.'],['NARRADOR','La tinta se disuelve. El símbolo permanece grabado un instante en el acero.']]},
    {pre:[['KAIEN','Aquí estudian a las personas como si fueran piezas. Mi llegada habrá arruinado más de un cálculo.'],['NARRADOR','Una cámara de seguridad muestra a Kaien atravesando la puerta antes de que ocurra.']],post:[['KAIEN','Si alguien puede anticiparme, voy a tener que aprender a cambiar de decisión.'],['NARRADOR','El registro de la cámara se borra por sí solo.']]},
    {pre:[['KAIEN','Una promesa escuchada entre ruinas puede importar más que una orden entre reyes.'],['NARRADOR','La hoja absorbe una chispa del hechizo y la devuelve convertida en silencio.']],post:[['KAIEN','Desviar una explosión fue sencillo. Aceptar ayuda todavía me cuesta.'],['NARRADOR','La última chispa cae sobre un círculo que parece una cerradura.']]},
    {pre:[['KAIEN','Si viviera tantos años, ¿seguiría buscando una respuesta o aprendería a dejarla ir?'],['NARRADOR','Un árbol conserva cicatrices que parecen mucho más antiguas que el portal.']],post:[['KAIEN','Lo breve no vale menos por terminar. Recordaré eso.'],['NARRADOR','Las cicatrices del árbol brillan cuando Kaien da el último paso.']]},
    {pre:[['KAIEN','La ciudad está llena de presencias. No consigo distinguir fantasmas de recuerdos.'],['NARRADOR','Una sombra imita cada movimiento de Kaien con medio segundo de retraso.']],post:[['KAIEN','La sombra desapareció en cuanto dejé de perseguirla.'],['NARRADOR','Por un instante, la hoz parece no proyectar sombra alguna.']]},
    {pre:[['KAIEN','La respiración mueve el arma. Nunca me habían enseñado que lo primero era escuchar.'],['NARRADOR','Cinco pasos diferentes se sincronizan con el latido de la grieta.']],post:[['KAIEN','Cada forma de respirar conserva una historia que no me pertenece.'],['NARRADOR','La hoja tiembla, pero esta vez no intenta elegir el siguiente golpe.']]},
    {pre:[['KAIEN','El sonido de estas cadenas recuerda al metal que encontré junto al monstruo.'],['NARRADOR','Una chispa roja revela por un instante una inscripción bajo el mango.']],post:[['KAIEN','Luché sin dejar que el ruido decidiera por mí.'],['NARRADOR','Las letras se apagan antes de que consiga leerlas.']]},
    {pre:[['KAIEN','La presión aumenta cada vez que oculto lo que siento. Tal vez esa sea la verdadera pelea.'],['NARRADOR','Los edificios se inclinan levemente hacia el punto donde la hoja toca el suelo.']],post:[['KAIEN','No puedo controlar la ciudad. Puedo empezar por controlar mi próximo paso.'],['NARRADOR','Las fachadas recuperan su forma. Una fisura permanece abierta en el cielo.']]},
    {pre:[['KAIEN','Si hubo un héroe en mi mundo, ¿por qué nadie recuerda su rostro cuando pregunto por él?'],['NARRADOR','El reflejo de la hoja muestra una figura con capa, pero la imagen se interrumpe.']],post:[['KAIEN','El título de héroe no explica una decisión. Voy a buscar los hechos.'],['NARRADOR','En el filo aparece una marca semejante a una firma incompleta.']]},
    {pre:[['KAIEN','Si la magia desaparece, sigo teniendo dos manos y una razón para resistir.'],['NARRADOR','La hoja pierde su resplandor al acercarse al guerrero de espada negra.']],post:[['KAIEN','Puedo seguir luchando cuando la hoz se queda en silencio.'],['NARRADOR','El resplandor vuelve, pero responde con un pulso más lento y estable.']]},
    {pre:[['KAIEN','Este mar no tiene bordes visibles. Quizás la grieta tampoco los tenga.'],['NARRADOR','Una ola atraviesa el portal sin mojar la cubierta.']],post:[['KAIEN','No necesito poseer un horizonte para elegir hacia dónde caminar.'],['NARRADOR','El olor del océano acompaña a Kaien hasta la siguiente dimensión.']]},
    {pre:[['KAIEN','Un recuerdo de alguien que no conocí cruza el bosque cuando levanto el filo.'],['NARRADOR','La sombra de un árbol parece dividirse en seis antes de volver a una sola.']],post:[['KAIEN','El pasado de esa criatura no tiene derecho a decidir mi futuro.'],['NARRADOR','La sombra de la hoz se mueve por primera vez en dirección contraria a Kaien.']]},
    {pre:[['KAIEN','La maldición habla en un idioma que no sé, pero mi arma parece comprenderlo.'],['NARRADOR','Un anillo violeta se cierra sobre la hoja. Una energía nueva despierta en sus manos.']],post:[['KAIEN','Puedo sentir cómo se transforma el poder. El siguiente paso será aprender a detenerlo.'],['NARRADOR','La grieta devuelve la misma energía, como si estuviera midiendo la respuesta.']]},
    {pre:[['KAIEN','Si la hoja tiene memoria, mi primer deber es no confundirla con mi identidad.'],['NARRADOR','Una voz llega desde el acero: no pronuncia un nombre, sino una advertencia.']],post:[['KAIEN','No necesito conocer su nombre para rechazar una orden injusta.'],['NARRADOR','La advertencia cambia de tono: ya no parece dirigida a Kaien, sino a alguien detrás de él.']]},
    {pre:[['KAIEN','Hay segundos que no he vivido y que, sin embargo, siento haber perdido.'],['NARRADOR','Un reloj retrocede tres veces antes de volver a señalar la hora correcta.']],post:[['KAIEN','Si este viaje fue planeado, todavía puedo sorprender a quien lo planeó.'],['NARRADOR','El reloj se detiene justo cuando se abre la puerta siguiente.']]},
    {pre:[['KAIEN','Una sombra puede seguirte sin intentar dominarte. La mía todavía tiene que aprenderlo.'],['NARRADOR','Cientos de figuras oscuras se apartan para dejar un camino libre.']],post:[['KAIEN','La lealtad no es obediencia ciega. Ahora sé reconocer la diferencia.'],['NARRADOR','El suelo queda vacío. Bajo la capa de polvo aparece otro fragmento del símbolo.']]},
    {pre:[['KAIEN','Quizá el enemigo más difícil sea alguien que no necesita demostrar nada.'],['NARRADOR','Una bolsa de compras rueda por la calle. El hombre de la capa suspira antes de recogerla.']],post:[['KAIEN','Después de todo lo que he visto, todavía puedo aprender a reírme de mí mismo.'],['NARRADOR','La última puerta aparece sin relámpagos ni profecías: simplemente se abre.']]},
    {pre:[['KAIEN','Cada universo dejó algo en mí. No solo fuerza; también preguntas que antes no sabía formular.'],['NARRADOR','La hoz proyecta en el cielo la forma de los portales atravesados. Todos apuntan al mismo centro.']],post:[['KAIEN','Siento el peso de cada batalla, pero ya no necesito esconderme detrás del acero.'],['NARRADOR','La grieta final no se abre hacia delante. Se abre alrededor de él.']]}
  ];
  if(chapterScenes.length!==26)throw new Error('Anime Rift V53: faltan escenas de capítulo');
  const originalPreDialogue=v41PreDialogue,originalPostDialogue=v41PostDialogue;
  v41PreDialogue=function(item){
    const existing=originalPreDialogue(item),extra=chapterScenes[item.chapterIndex];
    if(!extra||item.fighterIndex!==0)return existing;
    storyDebug.chapterInterludes++;
    return [...existing.slice(0,2),...extra.pre,...existing.slice(2)];
  };
  v41PostDialogue=function(item){
    const existing=originalPostDialogue(item),chapter=V41_CHAPTERS[item.chapterIndex],extra=chapterScenes[item.chapterIndex];
    if(!extra||item.fighterIndex!==chapter.fighters.length-1)return existing;
    return [...existing,...extra.post];
  };
  V41_CHAPTERS[V41_FINALE_INDEX].closing+=' El umbral se divide en veintiocho reflejos. En uno de ellos, Kaien ve a una figura inclinada sobre el monstruo caído; cuando intenta acercarse, la imagen desaparece.';
  window.v53Debug=()=>({
    ...storyDebug,fighters:roster.length,chapters:V41_CHAPTERS.length,
    dialogExtras:chapterScenes.reduce((n,ch)=>n+ch.pre.length+ch.post.length,0),
    playableStages:stages.length,hazardThemes:stageIncidents.length,storyDash:V41_PC_KEYS.q,
    duelHazard:duelEvent?.name||null,storyHazard:v41Fight?.hazard?.name||null,
    fighterKitReady:!!window.AnimeRiftFighterKit
  });
})();

