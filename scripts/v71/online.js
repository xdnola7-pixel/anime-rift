/* Anime Rift V71 — host-authoritative 2–5 player free-for-all.
 * Reuses real fighter sprites, cooldowns, hitboxes, attacks, collision platforms
 * and keyboard/touch input. The host simulates; peers send inputs and receive
 * bounded snapshots over the Firebase-verified room WebSocket.
 */
(() => {
  'use strict';
  if (window.AnimeRiftV71Online) return;

  const MAP_INDEX={neo_tokio:0,templo_sakura:1,el_vacio:2};
  const BIT={JUMP:1,DASH:2,ATTACK:4,ONE:8,TWO:16,ULT:32,BLOCK:64,DOWN:128};
  const SNAPSHOT_MS=72,INPUT_MS=55;
  const ANDROID=typeof navigator!=='undefined'&&/Android/i.test(navigator.userAgent||'');
  let match=null;
  let ui=null,finale=null;
  const lobby=()=>window.AnimeRiftV71;
  const currentUser=()=>lobby()?.getPlayerId?.();
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

  function finite(value,min,max,fallback=0) {
    const number=Number(value);
    return Number.isFinite(number)?clamp(number,min,max):fallback;
  }
  function pack(f) {
    return [Math.round(f.x),Math.round(f.y),Math.round(f.vx),Math.round(f.vy),
      Math.round(f.hp),Math.round(f.pct),f.face>0?1:-1,f.grounded?1:0,
      Math.round((f.anim||0)*100),f.kind||0,Math.round((f.stun||0)*100),
      Math.round((f.dash||0)*100),f.guard?1:0,Math.round(f.energy||0),
      Math.round((f.launch||0)*100),Math.round((f.move||0)*100),
      Math.max(0,Math.min(3,Math.floor(f.v71Recoveries||0))),
      Math.max(0,Math.min(999,Math.floor(f.v71RecoveryUsed||0))),
      Math.max(0,Math.min(999,Math.floor(f.v71TripleUsed||0)))];
  }
  function unpack(f,encoded,smooth=1) {
    if(!Array.isArray(encoded)||encoded.length!==19||encoded.some(x=>!Number.isFinite(x)))return false;
    const tx=finite(encoded[0],-200,5000),ty=finite(encoded[1],-400,940);
    f.v71NetX=tx;f.v71NetY=ty;
    f.x+=(tx-f.x)*smooth;
    f.y+=(ty-f.y)*smooth;
    f.vx=finite(encoded[2],-3000,3000);f.vy=finite(encoded[3],-3000,3000);
    f.hp=finite(encoded[4],0,1000);f.pct=finite(encoded[5],0,3000);
    f.face=encoded[6]>=0?1:-1;f.grounded=!!encoded[7];
    f.anim=finite(encoded[8],0,200)/100;f.kind=Math.floor(finite(encoded[9],0,3));
    f.stun=finite(encoded[10],0,500)/100;f.dash=finite(encoded[11],0,300)/100;
    f.guard=!!encoded[12];f.energy=finite(encoded[13],0,100);
    f.launch=finite(encoded[14],0,500)/100;f.move=finite(encoded[15],-100,100)/100;
    f.v71Recoveries=Math.floor(finite(encoded[16],0,3));
    f.v71RecoveryUsed=Math.floor(finite(encoded[17],0,999));
    f.v71TripleUsed=Math.floor(finite(encoded[18],0,999));
    return true;
  }

  function buttonMask() {
    const hold=(keys.attack?BIT.ATTACK:0)|(keys.block?BIT.BLOCK:0)|
      ((keys.crouch||stickY>.6)?BIT.DOWN:0);
    let edge=0;
    for(const [key,bit] of [['jump',BIT.JUMP],['dash',BIT.DASH],
      ['attack',BIT.ATTACK],['one',BIT.ONE],['two',BIT.TWO],['ult',BIT.ULT]]){
      if(pulse.has(key))edge|=bit;
    }
    pulse.clear();
    return {move:finite(stickX||((keys.right?1:0)-(keys.left?1:0)),-1,1),
      held:hold,edge};
  }

  function newUnit(member,index,total) {
    const x=clamp(720+index*(3200/Math.max(1,total-1)),300,4500);
    const f=makeFighter(member.fighter,x);
    f.face=x<2400?1:-1;
    return {id:member.id,name:String(member.name||'Jugador').slice(0,20),
      unit:f,input:{move:0,held:0,edge:0,at:0},alive:true};
  }

  function roomIsPlaying(room) {return !!room&&room.phase==='playing';}
  function showControls() {
    if(ui)return;
    ui=document.createElement('div');
    ui.id='rift71-online-controls';
    ui.innerHTML='<button type="button" data-online-exit>✕ SALIR DEL COMBATE</button>'+
      '<div data-online-banner role="status"></div>';
    document.body.appendChild(ui);
    ui.querySelector('[data-online-exit]').addEventListener('click',()=>stop(true));
  }
  function banner(message) {
    if(ui)ui.querySelector('[data-online-banner]').textContent=message||'';
  }

  function showFinale(winner) {
    if(finale||!match)return;
    const iWon=!!winner&&winner.id===match.self;
    const tied=!winner;
    finale=document.createElement('section');
    finale.id='rift71-finale';
    finale.setAttribute('role','dialog');
    finale.setAttribute('aria-modal','true');
    finale.setAttribute('aria-label','Resultado de la partida online');
    finale.innerHTML='<div class="rift71-cine-rays" aria-hidden="true"></div>'+
      '<div class="rift71-cine-panel">'+
      '<span class="rift71-cine-kicker">ANIME RIFT / ÚLTIMO EN PIE</span>'+
      '<div class="rift71-cine-seal" aria-hidden="true">✦</div>'+
      '<h2 data-cine-title></h2><p data-cine-winner></p>'+
      '<span class="rift71-cine-message" data-cine-message></span>'+
      '<button type="button" data-cine-return>↶ VOLVER A LA SALA</button>'+
      '<span class="rift71-cine-foot">OTRA RONDA · MISMOS RIVALES · TÚ DECIDES</span>'+
      '</div>';
    finale.dataset.result=tied?'draw':iWon?'win':'loss';
    finale.querySelector('[data-cine-title]').textContent=tied?'EMPATE':match.watching?'RESULTADO':iWon?'VICTORIA':'DERROTA';
    finale.querySelector('[data-cine-winner]').textContent=winner?
      `${winner.name.toUpperCase()} · ÚLTIMO EN PIE`:'LA GRIETA NO DEJÓ SOBREVIVIENTES';
    finale.querySelector('[data-cine-message]').textContent=match.watching?'Partida terminada.':iWon?
      'El escenario cayó en silencio. Tu leyenda acaba de empezar.':
      tied?'No hubo vencedor. La próxima grieta espera.':
      'Perdiste este combate, no la oportunidad de volver.';
    finale.querySelector('[data-cine-return]').addEventListener('click',returnToRoom);
    document.body.appendChild(finale);
    const exit=ui?.querySelector('[data-online-exit]');
    if(exit)exit.hidden=true;
  }

  function returnToRoom() {
    if(!match?.finished)return;
    // A result is not a "leave": keep the verified player in their room.
    if(!match.watching)lobby()?.returnToRoom?.();
    stop(false);
  }

  function start(event) {
    if(match)return;
    const info=event?.detail||{};
    const room=lobby()?.getRoom?.();
    const self=currentUser();
    const watching=room?.spectators?.some(m=>m.id===self);
    const lineup=room?.lineup||room?.players||[];
    if(!roomIsPlaying(room)||!self||(!watching&&!room.players.some(m=>m.id===self))||
       !Number.isInteger(MAP_INDEX[info.mapId])||lineup.length<2||
       lineup.length>10||!info.matchId||room.matchId!==info.matchId)return;
    const selfMember=watching?lineup[0]:room.players.find(x=>x.id===self);
    const rival=lineup.find(x=>x.id!==selfMember.id);
    if(!Number.isInteger(selfMember.fighter)||!Number.isInteger(rival?.fighter)||
       !lineup.every(x=>Number.isInteger(x.fighter)&&x.fighter>=0&&x.fighter<118))return;
    let combatStarted=false;
    try {
      stage=MAP_INDEX[info.mapId];
      choice=selfMember.fighter;
      rivalChoice=rival.fighter;
      gameMode='online';
      startCombat();
      combatStarted=true;
      cancelAnimationFrame(raf);
      const players=lineup.map((member,index)=>newUnit(member,index,lineup.length));
      p=players[0].unit;e=players[1].unit;
      match={id:info.matchId,host:info.hostId===self,self,players,watching,
        inputSeq:0,stateSeq:-1,finished:false,winner:null,raf:0,
        at:performance.now(),lastInput:0,lastSnapshot:0,lastDraw:0,elapsed:0};
      document.body.classList.toggle('rift75-spectating',!!watching);
      showControls();
      lobby()?.close?.();
      const shortcut=document.getElementById('rift71-open');
      if(shortcut)shortcut.hidden=true;
      banner(watching?'GRADA · ESPECTANDO EN DIRECTO':'TODOS CONTRA TODOS · UN K.O. Y QUEDAS ELIMINADO');
      match.raf=requestAnimationFrame(frame);
    } catch(error) {
      console.error('Rift online start failed',error);
      if(match)stop(false);
      else if(combatStarted){try{exitToMenu('main');}catch(_){}}
      lobby()?.open?.();
    }
  }

  function takeRemoteInput(id,payload) {
    if(!match?.host||!payload||payload.m!==match.id)return;
    const actor=match.players.find(x=>x.id===id);
    if(!actor||id===match.self||!actor.alive)return;
    const seq=finite(payload.s,0,1e9,-1);
    if(seq<=(actor.input.seq??-1))return;
    actor.input.seq=seq;
    actor.input.move=finite(payload.x,-1,1);
    actor.input.held=Math.floor(finite(payload.h,0,255));
    actor.input.edge|=Math.floor(finite(payload.b,0,255));
    actor.input.at=performance.now();
  }

  function receiveSnapshot(id,payload) {
    if(!match||match.host||!payload||payload.m!==match.id ||
       id!==lobby()?.getRoom?.()?.hostId || !Array.isArray(payload.f))return;
    const seq=finite(payload.s,0,1e9,-1);
    if(seq<=match.stateSeq||payload.f.length!==match.players.length)return;
    match.stateSeq=seq;
    for(let i=0;i<match.players.length;i++){
      const actor=match.players[i];
      const oldHp=actor.unit.hp,oldLaunch=actor.unit.launch;
      const usedBefore=actor.unit.v71RecoveryUsed||0;
      const triplesBefore=actor.unit.v71TripleUsed||0;
      if(!unpack(actor.unit,payload.f[i],match.stateSeq===seq&&seq===0?1:0))return;
      actor.alive=actor.unit.hp>0;
      if(actor.id===match.self && typeof prof==='object' && prof){
        const added=Math.max(0,actor.unit.v71RecoveryUsed-usedBefore);
        const triples=Math.max(0,actor.unit.v71TripleUsed-triplesBefore);
        if(added||triples){
          prof.v71RescueDashes=(Number(prof.v71RescueDashes)||0)+added;
          prof.v71TripleRescues=(Number(prof.v71TripleRescues)||0)+triples;
          try{saveProf();}catch(_){}
        }
      }
      if(oldHp>actor.unit.hp+2) {
        try {playSfx('hit');}catch(_){}
      }
      if(oldHp>0&&actor.unit.hp<=0){
        try{window.AnimeRiftV71Impact?.showKnockout?.(actor.unit);}catch(_){}
      }
      if(actor.unit.launch>.35 && oldLaunch<.15) {
        try{window.AnimeRiftV71Impact?.showRiftBreak?.(actor.unit);}catch(_){}
      }
    }
    if(payload.w!==undefined && payload.w!==null)endRound(String(payload.w));
  }

  function consumeInput(actor,command,now,dt) {
    if(!actor.alive)return;
    const f=actor.unit;
    const move=finite(command.move,-1,1);
    f.move=move;
    const held=Math.floor(finite(command.held,0,255));
    const edge=Math.floor(finite(command.edge,0,255));
    const wasGuarding=f.guard;
    f.guard=!!(held&BIT.BLOCK)&&f.anim<=0&&f.stun<=0&&f.guardLock<=0&&f.guardHp>4;
    if(f.guard&&!wasGuarding)f.guardStart=now;
    f.crouch=!!(held&BIT.DOWN);
    if(f.crouch&&!f.dropHeld)tryDropPlatform(f);
    f.dropHeld=f.crouch;
    if(f.stun<=0&&!f.guard&&f.dash<=0){
      const slow=f.slow>0?.72:1;
      const maxSpeed=(f.anim>0?115:f.crouch&&f.grounded?120:f.r.speed)*slow;
      f.speed+=(move*maxSpeed-f.speed)*Math.min(1,dt*(f.grounded?21:14));
      f.x+=f.speed*dt;
      if(Math.abs(move)>.14)f.face=Math.sign(move);
    }else f.speed=0;
    if(edge&BIT.JUMP)f.jumpBuf=.16;
    if(f.jumpBuf>0&&jump(f))f.jumpBuf=0;
    if(f.crouch&&!f.grounded&&f.vy>0)f.vy+=720*dt;
    if(edge&BIT.DASH)dash(f);
    const target=nearestTarget(actor);
    if(!target)return;
    let abilityUsed=false;
    for(const [flag,ability] of [[BIT.ONE,1],[BIT.TWO,2],[BIT.ULT,3]]){
      if(edge&flag)abilityUsed=attack(f,target.unit,ability)||abilityUsed;
    }
    if(!abilityUsed&&((held&BIT.ATTACK)||(edge&BIT.ATTACK)))attack(f,target.unit,0);
    command.edge=0;
    command.at=now;
  }

  function nearestTarget(actor) {
    if(!match)return null;
    const f=actor.unit;
    const foes=match.players.filter(x=>x!==actor&&x.alive);
    foes.sort((a,b)=>{
      const distance=t=>Math.abs(t.unit.x-f.x)+Math.abs(t.unit.y-f.y)*.65+
        ((t.unit.x-f.x)*f.face<0?300:0);
      return distance(a)-distance(b);
    });
    return foes[0]||null;
  }

  function updateMovingPlatforms(now) {
    const base=v28BasePlats[stage],delta=v28PlatformDelta[stage],plats=stages[stage].plats;
    const defs=v28Motions[stage]||{},t=now/1000;
    for(let i=0;i<plats.length;i++){
      const from=base[i];if(!from)continue;
      const x=plats[i][0],y=plats[i][1],motion=defs[i];
      if(motion){
        plats[i][0]=from[0]+Math.sin(t*motion[2]+i*1.2)*motion[0];
        plats[i][1]=from[1]+Math.sin(t*motion[2]*.79+i*1.46)*motion[1];
      }
      delta[i]={dx:Math.abs(plats[i][0]-x)<50?plats[i][0]-x:0,
        dy:Math.abs(plats[i][1]-y)<30?plats[i][1]-y:0};
    }
  }

  function updateWorldEffects(dt,authoritative=true) {
    for(const s of shots){
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;
      // Peers only animate VFX. They must never apply projectile damage.
      if(!authoritative)continue;
      if(!s.b||s.b.hp<=0){s.t=0;continue;}
      const y=s.b.y-(s.b.crouch&&s.b.grounded?42:62);
      if(Math.abs(s.x-s.b.x)<38&&Math.abs(s.y-y)<62){
        hit(s.a,s.b,s.kind==='ice'?13:8,true,{frost:s.kind==='ice'});
        s.t=0;
      }
    }
    shots=shots.filter(s=>s.t>0);
    for(const fx of particles){fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;fx.vy+=260*dt;fx.t-=dt;}
    particles=particles.filter(fx=>fx.t>0).slice(-350);
    for(const rg of rings)rg.t-=dt;
    rings=rings.filter(x=>x.t>0).slice(-80);
    for(const msg of popups){msg.y-=48*dt;msg.t-=dt;}
    popups=popups.filter(x=>x.t>0).slice(-50);
    for(const pl of pillars)pl.t-=dt;
    pillars=pillars.filter(x=>x.t>0);
  }

  function hostTick(dt,now) {
    const current=match;if(!current||current.finished)return;
    updateMovingPlatforms(now);
    for(const actor of current.players){
      if(!actor.alive)continue;
      if(actor.id===current.self){
        const c=buttonMask();
        actor.input.move=c.move;actor.input.held=c.held;actor.input.edge|=c.edge;
        actor.input.at=now;
      } else if(now-actor.input.at>800){
        actor.input.move=0;actor.input.held=0;
      }
      consumeInput(actor,actor.input,now,dt);
      stepFighter(actor.unit,dt);
      if(actor.unit.hp<=0)actor.alive=false;
    }
    updateWorldEffects(dt);
    const remaining=current.players.filter(x=>x.alive);
    if(remaining.length<=1){
      const winnerId=remaining[0]?.id||'EMPATE';
      // Publish the last authoritative hit BEFORE changing the server phase.
      lobby()?.sendState?.({m:current.id,s:++current.inputSeq,
        f:current.players.map(x=>pack(x.unit)),w:winnerId});
      endRound(winnerId);
      return;
    }
    if(now-current.lastSnapshot>=SNAPSHOT_MS){
      current.lastSnapshot=now;
      lobby()?.sendState?.({m:current.id,s:++current.inputSeq,
        f:current.players.map(x=>pack(x.unit)),w:null});
    }
  }

  function nonHostInput(now) {
    if(!match||match.finished)return;
    if(match.watching)return;
    const command=buttonMask();
    const local=match.players.find(x=>x.id===match.self);
    if(!local?.alive)return;
    const input=local.input;
    input.edge|=command.edge;
    input.held=command.held;
    input.move=command.move;
    if(now-match.lastInput<INPUT_MS)return;
    match.lastInput=now;
    lobby()?.sendInput?.({m:match.id,s:++match.inputSeq,x:input.move,
      h:input.held,b:input.edge});
    input.edge=0;
  }

  function cameraFollow(dt) {
    if(!match)return;
    const living=match.players.filter(x=>x.alive);
    const units=(living.length?living:match.players).map(x=>x.unit);
    const min=Math.min(...units.map(x=>x.x)),max=Math.max(...units.map(x=>x.x));
    const focus=match.players.find(x=>x.id===match.self)?.unit;
    const center=(min+max)/2;
    const targetX=focus?.hp>0?center*.62+focus.x*.38:center;
    const zoom=clamp(1200/(max-min+570),.68,1.02);
    const half=640/zoom;
    camX+=(clamp(targetX,half,WORLD_WIDTH-half)-camX)*Math.min(1,dt*5);
    camY+=(clamp(units.reduce((n,f)=>n+f.y,0)/units.length-115,285,415)-camY)*Math.min(1,dt*4);
    camZoom+=(zoom-camZoom)*Math.min(1,dt*4);
  }

  function updateButtonsForLocal() {
    if(!match)return;
    const own=match.players.find(x=>x.id===match.self);
    if(!own)return;
    const original=p;
    try{p=own.unit;updateButtons();}finally{p=original;}
  }

  function frame(now){
    const current=match;if(!current)return;
    const dt=clamp((now-current.at)/1000,0,.033);current.at=now;
    try{
      screenFlash=Math.max(0,screenFlash-dt*1.4);
      fightBanner=Math.max(0,fightBanner-dt);
      shake*=Math.pow(.90,dt*60);
      if(parryBanner){parryBanner.t-=dt;if(parryBanner.t<=0)parryBanner=null;}
      if(current.host)hostTick(dt,now);
      else {
        nonHostInput(now);
        updateWorldEffects(dt,false);
        for(const actor of current.players){
          const unit=actor.unit;
          if(Number.isFinite(unit.v71NetX))unit.x+=(unit.v71NetX-unit.x)*Math.min(1,dt*13);
          if(Number.isFinite(unit.v71NetY))unit.y+=(unit.v71NetY-unit.y)*Math.min(1,dt*13);
        }
      }
      cameraFollow(dt);
      updateButtonsForLocal();
      // Performance mode on Android keeps 60 Hz input/physics, while capping
      // only expensive canvas paints at 45 Hz to lower battery/GPU load.
      const lowPower=ANDROID&&typeof cfg==='object'&&
        /^(?:low|performance|rendimiento)$/i.test(String(cfg?.quality||''));
      if(!lowPower||now-current.lastDraw>=1000/45||current.finished){
        draw(now);current.lastDraw=now;
      }
    }catch(error){
      console.error('Rift online combat tick failed',error);
      banner('El combate encontró un error. Regresando al menú.');
      stop(true);return;
    }
    if(!current.finished)current.raf=requestAnimationFrame(frame);
  }

  // The V68 renderer already paints players 0 and 1 using identical sprite
  // sheets. Add 3–5 in its real world coordinate transform before drawing HUD.
  const originalDrawSprite=drawSprite;
  drawSprite=function v71HideEliminatedSprite(ctx,f,x,y,scale,t){
    if(match?.players.some(actor=>actor.unit===f&&!actor.alive))return;
    return originalDrawSprite(ctx,f,x,y,scale,t);
  };
  const originalDrawHUD=drawHUD;
  drawHUD=function v71DrawFreeForAllHUD(now) {
    if(!match)return originalDrawHUD(now);
    const t=now/1000;
    c.save();c.translate(640,360);c.scale(camZoom,camZoom);c.translate(-camX,-camY);
    for(const actor of match.players.slice(2)){
      const unit=actor.unit;
      if(!actor.alive)continue;
      drawGroundShadow(unit);
      drawSprite(c,unit,unit.x,unit.y,3.15,t);
      drawElementFX(unit,t);
    }
    c.restore();
    const width=247;
    match.players.forEach((actor,index)=>{
      const x=8+(index%5)*(width+8),y=13+Math.floor(index/5)*68,unit=actor.unit;
      c.save();c.globalAlpha=actor.alive?1:.5;
      c.fillStyle='#0b0d22d9';c.fillRect(x,y,width,64);
      c.strokeStyle=actor.id===match.self?'#fff1b6':unit.r.col;
      c.lineWidth=actor.id===match.self?3:1.5;c.strokeRect(x,y,width,64);
      c.fillStyle='#f7f2ff';c.font='900 13px system-ui';c.textAlign='left';
      c.fillText((actor.id===match.self?'▶ ':'')+actor.name.slice(0,19),x+9,y+19);
      c.fillStyle='#27243b';c.fillRect(x+9,y+29,width-18,8);
      c.fillStyle=unit.r.col;c.fillRect(x+9,y+29,(width-18)*clamp(unit.hp/360,0,1),8);
      c.fillStyle=actor.alive?'#fff2dc':'#ff7394';c.font='900 12px system-ui';
      c.fillText(actor.alive?`${Math.round(unit.hp)} VIDA · ${Math.round(unit.pct)}%`:'ELIMINADO',x+9,y+55);
      c.restore();
    });
    const local=match.players.find(x=>x.id===match.self)?.unit;
    if(local?.v71Recoveries>0&&!local.grounded){
      c.save();c.fillStyle='#171025dc';c.fillRect(480,641,320,37);
      c.textAlign='center';c.font='900 15px system-ui';c.fillStyle='#fff2d7';
      c.fillText(`RESCATE AÉREO · ${local.v71Recoveries} DASHES`,640,665);c.restore();
    }
  };

  function endRound(winnerId){
    if(!match||match.finished)return;
    match.finished=true;
    match.winner=winnerId;
    const winner=match.players.find(x=>x.id===winnerId);
    banner(winner?`${winner.name.toUpperCase()} GANA · ÚLTIMO EN PIE`:'EMPATE · NADIE QUEDÓ EN PIE');
    try{playSfx('ko');}catch(_){}
    cancelAnimationFrame(match.raf);
    showFinale(winner);
    if(match.host&&lobby()?.getRoom?.()?.phase==='playing'){
      lobby()?.sendFinish?.(match.id,winnerId);
    }
  }

  function stop(sendLeave=false){
    const old=match;if(!old)return;
    match=null;document.body.classList.remove('rift75-spectating');
    cancelAnimationFrame(old.raf);
    if(ui){ui.remove();ui=null;}
    if(finale){finale.remove();finale=null;}
    if(sendLeave)lobby()?.leave?.();
    try{exitToMenu('main');}catch(error){console.warn('Rift exit',error);}
    if(!sendLeave)lobby()?.open?.();
  }

  window.addEventListener('animerift:multiplayer-match',start);
  window.addEventListener('animerift:multiplayer-relay',event=>{
    const {from,kind,payload}=event.detail||{};
    if(kind==='input')takeRemoteInput(from,payload);
    if(kind==='state')receiveSnapshot(from,payload);
  });
  window.addEventListener('animerift:multiplayer-result',event=>{
    if(match&&event.detail?.matchId===match.id)endRound(event.detail.winnerId);
  });
  window.addEventListener('animerift:multiplayer-room',event=>{
    if(!match)return;
    const room=event.detail;
    if(room?.phase==='results'&&room.matchId===match.id){
      endRound(room.winnerId||'EMPATE');
      return;
    }
    // Another player may have pressed Return first. Keep each finale visible
    // until that player makes their own choice to return to the same room.
    if(match.finished&&room?.phase==='lobby')return;
    if(!roomIsPlaying(room)||room.matchId!==match.id){stop(false);return;}
    const connectedIds=new Set(room.players.map(x=>x.id));
    for(const actor of match.players){
      if(!connectedIds.has(actor.id)){
        actor.alive=false;
        actor.unit.hp=0;
        actor.unit.v71Recoveries=0;
      }
    }
    const survivors=match.players.filter(actor=>actor.alive);
    if(survivors.length<=1)endRound(survivors[0]?.id||'EMPATE');
  });
  window.addEventListener('animerift:multiplayer-left',()=>stop(false));
  document.addEventListener('keydown',event=>{
    if(match&&event.key==='Escape'){
      event.preventDefault();event.stopImmediatePropagation();
      if(match.finished)returnToRoom();else stop(true);
    }
  },true);
  window.AnimeRiftV71Online=Object.freeze({
    get active(){return !!match;},
    get players(){return match?.players.length||0;},
    getLocalFighter:()=>match?.players.find(x=>x.id===match.self)?.unit||null,
    returnToRoom,
    exit:()=>stop(true),
    pack,unpack,
  });
})();

