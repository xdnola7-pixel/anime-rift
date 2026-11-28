/* Anime Rift V71 — recovery dashes, Rift Break blast and arena KOs.
 * Shared classic combat physics for EXE/APK; the story mode has its own unit
 * implementation and is handled separately below. */
(() => {
  'use strict';
  if (window.AnimeRiftV71Impact) return;

  const MAX_RECOVERIES = 3;
  const burstFx = [];
  let lastEffectAt = -Infinity;
  const canRecover = (f) => !!f && !f.grounded &&
    (f.v71Recoveries || 0) > 0 && f.hp > 0;

  function grantRecovery(f) {
    if (!f || f.hp <= 0) return;
    // A new launch can rescue a fighter even if the normal aerial dash was
    // already consumed. Charges disappear when feet touch a platform.
    f.v71Recoveries = MAX_RECOVERIES;
    f.v71RecoveryGrantedAt = performance.now();
    f.airDash = false;
  }

  function recover(f, direction, story = false) {
    if (!canRecover(f) || f.dash > 0 || f.dashCd > 0 ||
        f.stun > 0 || f.guard) return false;
    const toCenter = story ? (f.x > 640 ? -1 : 1) :
      (f.x < 100 ? 1 : f.x > WORLD_WIDTH - 100 ? -1 : 0);
    const dir = Math.sign(direction || toCenter || f.face || 1);
    f.v71Recoveries -= 1;
    f.v71RecoveryUsed=(f.v71RecoveryUsed||0)+1;
    if(f.v71Recoveries===0)f.v71TripleUsed=(f.v71TripleUsed||0)+1;
    const playerControlled = gameMode==='online'
      ? f === window.AnimeRiftV71Online?.getLocalFighter?.()
      : f === p || f === v41Fight?.hero;
    if (playerControlled && typeof prof === 'object' && prof) {
      prof.v71RescueDashes = Math.min(1000000,(Number(prof.v71RescueDashes)||0)+1);
      if (f.v71Recoveries === 0) {
        prof.v71TripleRescues = Math.min(100000,(Number(prof.v71TripleRescues)||0)+1);
      }
      try {saveProf();} catch (_) {}
    }
    f.airDash = true;
    f.launch = 0;
    f.dash = .22;
    f.dashCd = .30;
    f.dashDir = dir;
    f.vx = dir * (story ? 780 : 920);
    f.vy = Math.min(f.vy, -225);
    f.invuln = Math.max(f.invuln || 0, .11);
    f.face = dir;
    if (story) {
      f.animation = 'run';f.animTime = .27;
      v41FxPush({kind:'afterimage',x:f.x,y:f.y,life:.32,maxLife:.32});
    } else {
      f.sqX = 1.2;f.sqY = .86;
      burst(f.x - dir * 18,f.y - 46,f.r.col,16,250,'star');
      addRing(f.x,f.y-45,f.r.col,12,110,.27);
    }
    try {playSfx('dash');} catch (_) {}
    return true;
  }

  // In classic duels all input paths (keyboard, touch and CPU) call dash().
  const oldDash = dash;
  dash = function v71RecoveryDash(f, forcedDir = 0) {
    if (canRecover(f)) {
      const move = Math.abs(f.move || 0) > .12 ? Math.sign(f.move) : 0;
      return recover(f, forcedDir || move);
    }
    return oldDash(f, forcedDir);
  };

  function explosion(x, y, tint, knockout = false) {
    const now = performance.now();
    if (now - lastEffectAt < 110) return;
    lastEffectAt = now;
    burstFx.push({x,y,col:tint || '#f3b9ff',at:now,duration:knockout?1000:850,ko:knockout});
    if (burstFx.length > 4) burstFx.shift();
    try {
      addRing(x,y,'#ffffff',24,280,.48);
      addRing(x,y,tint||'#cc7fff',30,215,.60);
      burst(x,y,'#fff5c9',cfg.quality==='low'?24:65,knockout?620:540,'star');
      burst(x,y,tint||'#ba80ff',cfg.quality==='low'?10:30,430,'sq');
      addShake(knockout?24:20);
      addFlash(knockout?.28:.18);
      if(knockout)addPopup(x,y-115,'¡EXPULSIÓN!', '#FFE28A',26);
    } catch (_) {}
  }

  const oldHit = hit;
  hit = function v71RiftImpact(attacker, target, damage, fin, options) {
    const beforeLaunch = target?.launch || 0;
    const result = oldHit(attacker,target,damage,fin,options);
    if (target?.hp > 0 && target.launch > Math.max(.30,beforeLaunch + .055) && target.vy < -650) {
      grantRecovery(target);
      explosion(target.x,target.y-68,attacker?.r?.col);
    } else if (target?.hp > 0 && target.pct >= 85 && target.stun > .12 &&
               (Math.abs(target.vx) > 180 || target.vy < -250)) {
      grantRecovery(target);
    }
    return result;
  };

  const oldStepFighter = stepFighter;
  stepFighter = function v71RecoveryPhysics(f, dt) {
    const beforeHp = f.hp;
    const result = oldStepFighter(f,dt);
    if (f.grounded || f.hp <= 0) f.v71Recoveries = 0;
    if (beforeHp > 0 && f.hp <= 0 && gameMode !== 'training' &&
        (f.x < -160 || f.x > WORLD_WIDTH+160 ||
         f.y > WORLD_HEIGHT || f.y < -340)) {
      // Ringouts instantly end the duel; this only adds the missing cinematic.
      explosion(Math.max(0,Math.min(WORLD_WIDTH,f.x)),
        Math.max(-140,Math.min(WORLD_HEIGHT,f.y-55)),f.r?.col,true);
    }
    return result;
  };

  const oldUpdateAI = updateAI;
  updateAI = function v71RecoveryAI(dt) {
    if (e && canRecover(e) && e.dashCd<=0 && e.stun<=0 &&
       (e.x<155 || e.x>WORLD_WIDTH-155 || e.y<15 || e.y>650)) {
      dash(e,e.x < WORLD_WIDTH/2 ? 1 : -1);
    }
    return oldUpdateAI(dt);
  };

  // The main renderer leaves the canvas in screen coordinates after HUD.
  // This short, capped overlay is rendered once, respecting reduced flashes.
  const oldDraw = draw;
  draw = function v71DrawRiftBlasts(now) {
    const result = oldDraw(now);
    if (!burstFx.length && !(curScreen === 'game' && gameMode!=='online' && canRecover(p))) return result;
    c.save();
    c.setTransform(1,0,0,1,0,0);
    const count = cfg.quality==='low'?12:26;
    for (let i = burstFx.length-1; i>=0; i--) {
      const fx=burstFx[i],elapsed=now-fx.at;
      const u=Math.max(0,Math.min(1,elapsed/fx.duration));
      if (u>=1){burstFx.splice(i,1);continue;}
      const x=640+(fx.x-camX)*camZoom;
      const y=360+(fx.y-camY)*camZoom;
      if(x<-230||x>1510||y<-240||y>940)continue;
      c.save();c.translate(x,y);
      c.globalAlpha=(1-u)*(cfg.reduceFlash?.55:.93);
      const outer=(fx.ko?340:260)*Math.pow(u,.65)+35;
      const inner=27+u*90;
      c.lineWidth=fx.ko?6:4;
      for(let j=0;j<count;j++){
        const a=Math.PI*2*j/count + (j%2)*.045;
        const r=outer*(j%3===0?1.3:j%2===0?.82:1);
        c.strokeStyle=j%4===0?'#ffffff':j%3===0?'#ffe9a2':fx.col;
        c.beginPath();c.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke();
      }
      c.strokeStyle='#ffffff';c.lineWidth=5*(1-u)+1;
      c.beginPath();c.arc(0,0,20+outer*.50,0,Math.PI*2);c.stroke();
      c.strokeStyle=fx.col;c.lineWidth=7*(1-u)+1;
      c.beginPath();c.arc(0,0,14+outer*.72,0,Math.PI*2);c.stroke();
      c.restore();
    }
    if (canRecover(p) && curScreen === 'game' && gameMode!=='online') {
      c.save();c.globalAlpha=.92;
      c.fillStyle='#151125e8';c.fillRect(470,643,340,40);
      c.strokeStyle='#c18aff';c.lineWidth=2;c.strokeRect(470,643,340,40);
      c.textAlign='center';c.font='900 18px system-ui';c.fillStyle='#fff2d7';
      c.fillText(`DASHES DE RESCATE · ${p.v71Recoveries}`,640,670);
      c.restore();
    }
    c.restore();
    return result;
  };

  // Story uses separate Hero/Enemy structs, damage and collision routines.
  const oldStoryHitHero = v41HitHero;
  v41HitHero = function v71StoryHeroLaunch(damage,attacker,opts) {
    const hero = v41Fight?.hero,before = hero?.launch || 0;
    const result=oldStoryHitHero(damage,attacker,opts);
    if(hero?.hp>0 && hero.launch>Math.max(.30,before+.055)) {
      grantRecovery(hero);
      storyExplosion(hero.x,hero.y-65,'#c788ff');
    } else if(hero?.hp>0 && hero.pct>=85 && hero.stun>.12 && hero.vy< -135) {
      grantRecovery(hero);
    }
    return result;
  };

  const oldStoryHitEnemy = v41HitEnemy;
  v41HitEnemy = function v71StoryEnemyLaunch(enemy,damage,opts) {
    const before=enemy?.launch || 0;
    const result=oldStoryHitEnemy(enemy,damage,opts);
    if(enemy && enemy.launch>Math.max(.30,before+.055)) {
      grantRecovery(enemy);
      storyExplosion(enemy.x,enemy.y-65,enemy.r?.col || '#ffe4a4');
    } else if(enemy?.hp>0 && enemy.pct>=85 && enemy.stun>.12 && enemy.vy < -135) {
      grantRecovery(enemy);
    }
    return result;
  };

  function storyExplosion(x,y,col) {
    const fight=v41Fight;if(!fight)return;
    fight.shake=Math.max(fight.shake,22);
    fight.flash=Math.max(fight.flash,.22);
    for(const [r,life,color] of [[90,.35,'#ffffff'],[155,.55,col],[225,.72,'#ffe3a4']]) {
      v41FxPush({kind:'enemyArc',x,y,r,color,life,maxLife:life,face:1});
    }
    const n=cfg.quality==='low'?14:42;
    for(let i=0;i<n;i++) {
      const a=i*2*Math.PI/n,speed=170+Math.random()*400;
      fight.sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
        life:.55+Math.random()*.35,col:i%3===0?'#ffffff':col});
    }
  }

  const oldStoryDash=v41Dash;
  v41Dash=function v71StoryRecoveryDash() {
    const h=v41Fight?.hero;
    if (canRecover(h)) {
      const direction=(v41Held.right?1:0)-(v41Held.left?1:0);
      return recover(h,direction,true);
    }
    return oldStoryDash();
  };
  const oldStoryPhysics=v41Physics;
  v41Physics=function v71StoryGroundRecovery(unit,dt,plats) {
    const result=oldStoryPhysics(unit,dt,plats);
    if(unit.grounded || unit.hp<=0)unit.v71Recoveries=0;
    return result;
  };

  window.AnimeRiftV71Impact=Object.freeze({
    version:71,recoveryDashes:MAX_RECOVERIES,
    // Remote peers can show the same explosion using authoritative snapshots.
    // This is visual only and never changes health or knockback on their PC.
    showRiftBreak: f=>{if(f)explosion(f.x,f.y-68,f.r?.col);},
    showKnockout: f=>{if(f)explosion(f.x,f.y-68,f.r?.col,true);},
  });
})();
