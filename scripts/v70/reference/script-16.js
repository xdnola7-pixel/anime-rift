
/* Anime Rift V67 — living story encounters (runs after V65/V66 polish). */
(function animeRiftLivingChronicles(){
  'use strict';
  const chapterCount=V41_CHAPTERS.length;
  const rankOf=f=>f?.item?.chapterIndex||0;
  const bladeWeapons=new Set(['sword','greatsword','daggers','kunai','polearm',
    'watersword','frostsword','flamesword','lightningblade','shadowblade',
    'windblade','axe','needle','saw','scissors']);
  const closeWeapons=new Set(['fists','martial','gauntlet','kicks','claws',
    'hands','flail','hammer','pan','stretch','staff']);
  const rangedWeapons=new Set(['cannon','bow','magic','psychic','spatial',
    'lightning','frost','icefire','fire','water','chakra','science','music']);

  function combatStyle(name){
    const w=window.AnimeRiftM1?.get(name)?.weapon||'fists';
    return bladeWeapons.has(w)?'duelist':closeWeapons.has(w)?'brawler':
      rangedWeapons.has(w)?'caster':'trickster';
  }
  const earlierBattle=v41NewBattle;
  v41NewBattle=function(stageId,maxHp,enemies,item){
    const f=earlierBattle(stageId,maxHp,enemies,item);
    if(!item)return f;
    f.v67World=V41_CHAPTERS[item.chapterIndex].world;
    f.v67IntroAt=0;
    f.v67PhaseSeen=false;
    const ch=V41_CHAPTERS[item.chapterIndex];
    const isBoss=item.fighterIndex===ch.fighters.length-1;
    for(const e of enemies){
      e.v67Combat=combatStyle(e.name);e.v67Boss=isBoss;
      e.v67Phase=1;e.v67Cast=null;
      const extraHp=Math.min(138,item.chapterIndex*5+item.fighterIndex*3);
      e.maxHp=e.hp=(isBoss?650:500)+extraHp;
      if(isBoss){e.energy=25;e.guardHp=100;e.skillCds=[0,.65,1.3];}
    }
    return f;
  };

  // Three genuinely different attack roles. The existing M1 logic, guard,
  // cooldowns and Z/X/ultimate engine still decide whether an attack lands.
  const earlierThink=v41CpuThink;
  v41CpuThink=function(e,dt){
    if(!e.v67Combat||!v41Fight?.item)return earlierThink(e,dt);
    const late=e.v67Boss&&e.v67Phase===2;
    if(e.stun<=0){
      const tempo=e.v67Boss?(late?.085:.115):(.17-(rankOf(v41Fight)*.0014));
      e.aiThink=Math.min(e.aiThink,Math.max(.08,tempo));
      if(e.v67Combat==='caster'){
        e.skillCds[1]=Math.max(0,e.skillCds[1]-dt*(late?.52:.17));
        if(e.energy<100)e.energy=Math.min(100,e.energy+dt*(late?3.1:1.2));
      }else if(e.v67Combat==='duelist'){
        e.skillCds[2]=Math.max(0,e.skillCds[2]-dt*(late?.38:.1));
      }else if(e.v67Combat==='brawler'){
        e.cd=Math.max(0,e.cd-dt*(late?.28:.08));
        if(late&&e.dashCd>0)e.dashCd=Math.max(0,e.dashCd-dt*.15);
      }else if(e.v67Combat==='trickster'&&late){
        e.skillCds[1]=Math.max(0,e.skillCds[1]-dt*.35);
        e.skillCds[2]=Math.max(0,e.skillCds[2]-dt*.35);
      }
    }
    return earlierThink(e,dt);
  };

  const earlierCast=v41CpuAttack;
  v41CpuAttack=function(e,k){
    const okay=earlierCast(e,k);
    if(okay&&k>0&&e.v67Combat){
      const pair=window.AnimeRiftSkills?.get(e.name)||[];
      const desc=pair[k===1?0:1];
      e.v67Cast={kind:k,mode:desc?.mode||'strike',type:desc?.type||e.v67Combat,
        started:v41Fight?.elapsed||0,life:k===3?1.0:.70};
    }
    return okay;
  };

  // Every chapter finishes with a real two-stage rival. A short voiced
  // exchange begins at half HP, then the boss returns with fresh technique
  // cooldowns and more pressure. This occurs only once per attempt.
  const earlierHit=v41HitEnemy;
  v41HitEnemy=function(enemy,raw,opt={}){
    const f=v41Fight;
    const result=earlierHit(enemy,raw,opt);
    if(!f?.item||!enemy?.v67Boss||enemy.v67Phase!==1||enemy.hp<=0||
       enemy.hp>enemy.maxHp*.5||f.v67PhaseSeen||f.victory||f.defeat)return result;
    f.v67PhaseSeen=true;enemy.v67Phase=2;
    enemy.energy=Math.max(enemy.energy,100);
    enemy.skillCds=[0,0,0];enemy.cd=0;
    enemy.guardHp=100;enemy.stun=Math.max(enemy.stun,.42);
    enemy.invuln=.55;f.shake=Math.max(f.shake,12);f.flash=.18;
    const lines=V67_BOSS_WORDS[f.item.chapterIndex];
    if(lines){
      v41ShowDialogue([['KAIEN',lines[0]],[enemy.name,lines[1]]],()=>{
        enemy.stun=Math.max(enemy.stun,.28);
        v41BeginFight();v41Announce('✦ SEGUNDA FASE · '+enemy.name.toUpperCase());
      });
    }
    return result;
  };

  function skillTraces(c,e,t){
    const cast=e.v67Cast;
    if(!cast||e.anim<=0||e.kind===0||!v41Fight)return;
    const age=Math.max(0,v41Fight.elapsed-cast.started);
    if(age>cast.life)return;
    const strength=Math.max(0,Math.sin(Math.PI*age/cast.life));
    if(strength<.035)return;
    const style=e.v67Combat;
    const tint=e.r?.col||'#e0bbff';
    c.save();c.translate(e.x,e.y-77);c.scale(e.face,1);
    c.strokeStyle=tint;c.fillStyle=tint;c.lineCap='round';c.lineJoin='round';
    c.globalAlpha*=strength*(e.kind===3?.9:.65);
    c.lineWidth=e.kind===3?6:3;
    if(style==='duelist'){
      const sign=cast.kind===1?1:-1;
      c.beginPath();c.moveTo(7,-37*sign);
      c.quadraticCurveTo(54+age*42,-55*sign,101+age*12,19*sign);c.stroke();
      c.strokeStyle='#ffe9f5';c.lineWidth=1.5;
      c.beginPath();c.moveTo(23,-26*sign);c.lineTo(83+age*12,6*sign);c.stroke();
    }else if(style==='brawler'){
      for(let i=0;i<3;i++){
        const y=i*11-12;
        c.beginPath();c.moveTo(13-i*4,y);c.lineTo(49+age*38-i*5,y-5);
        c.stroke();
      }
    }else if(style==='caster'){
      // Spellcasting belongs to Z/X only; two angular converging rays rather
      // than the same generic M1 spheres or a blue ball from a fist.
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(17,-7+side*15);
        c.lineTo(43+age*28,-18+side*30);
        c.lineTo(77+age*20,-4+side*18);c.stroke();
      }
    }else{
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(14,i*16-20);
        c.lineTo(43+age*24,(2-i)*14-15);
        c.lineTo(65+age*29,(i-1)*9);c.stroke();
      }
    }
    c.restore();
  }

  const earlierDrawEnemy=v41DrawEnemy;
  v41DrawEnemy=function(ctx,e,t){
    if(e?.v67Boss&&e.v67Phase===2&&e.hp>0){
      ctx.save();ctx.translate(e.x,e.y-79);
      const a=.18+.10*Math.sin(t*7);
      ctx.globalAlpha=a;ctx.strokeStyle=e.r?.col||'#d9a5ff';
      ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,40+Math.sin(t*3)*4,84,
        Math.sin(t*1.2)*.18,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<4;i++){
        const angle=t*1.45+i*Math.PI/2;
        ctx.beginPath();ctx.moveTo(Math.cos(angle)*45,Math.sin(angle)*70);
        ctx.lineTo(Math.cos(angle+.13)*61,Math.sin(angle+.13)*91);ctx.stroke();
      }
      ctx.restore();
    }
    const ret=earlierDrawEnemy(ctx,e,t);
    skillTraces(ctx,e,t);
    return ret;
  };

  const earlierHud=v41Hud;
  v41Hud=function(){
    earlierHud();
    const f=v41Fight;if(!f?.item)return;
    const boss=f.enemies.find(e=>e.hp>0&&e.v67Boss);
    if(boss){
      const label=document.getElementById('v41EnemyName');
      if(label)label.textContent=(boss.v67Phase===2?'✦ FASE II · ':'◈ JEFE · ')+boss.name;
    }
  };

  // Animate a world-specific entry title and a subtle portal every chapter.
  // All elements are drawn live; the 26 existing stage paintings remain intact.
  const earlierDrawArena=v41DrawArena;
  v41DrawArena=function(t){
    const ret=earlierDrawArena(t),f=v41Fight;
    if(!f?.item||v41Scene!=='fight'||f.elapsed>3.1)return ret;
    const ctx=document.getElementById('v41Arena')?.getContext('2d');
    if(!ctx)return ret;
    const p=Math.max(0,1-f.elapsed/3.1);
    const entering=Math.min(1,f.elapsed/.32);
    const x=36-(1-entering)*140,y=100;
    ctx.save();ctx.globalAlpha=p*entering;
    const grad=ctx.createLinearGradient(x,0,x+510,0);
    grad.addColorStop(0,'#170d30ea');grad.addColorStop(.76,'#29104abc');grad.addColorStop(1,'#31134900');
    ctx.fillStyle=grad;ctx.fillRect(x,y,510,123);
    ctx.fillStyle='#ffe1ab';ctx.font='900 15px sans-serif';
    ctx.fillText('✦ CRÓNICAS DE LA GRIETA · UNIVERSO '+String(f.item.chapterIndex+1).padStart(2,'0'),x+21,y+25);
    ctx.fillStyle='#fff1dd';ctx.font='italic bold 30px Georgia,serif';
    ctx.fillText(V41_CHAPTERS[f.item.chapterIndex].world,x+21,y+65,458);
    ctx.fillStyle='#b6e8fa';ctx.font='bold 14px sans-serif';
    ctx.fillText('RIVAL '+(f.item.fighterIndex+1)+' / '+V41_CHAPTERS[f.item.chapterIndex].fighters.length+
      ' · '+f.item.name.toUpperCase(),x+21,y+93,468);
    ctx.strokeStyle='#bf79f3';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x+15,y+112);ctx.lineTo(x+16+460*entering,y+112);ctx.stroke();
    ctx.restore();return ret;
  };

  const earlierHub=v41RenderHub;
  v41RenderHub=function(){
    const ret=earlierHub();
    const earned=v41Save.earned??v41Save.progress;
    const points=document.getElementById('v41Points');
    if(points)points.textContent='✦ PUNTOS DISPONIBLES: '+v41Remaining()+
      ' · VICTORIAS GANADAS: '+earned+' · RUTA '+v41Save.progress+'/'+V41_FIGHTS.length;
    const footer=document.getElementById('v41FooterProgress');
    if(footer&&!v41Save.finale)footer.textContent='Kaien · '+earned+
      ' victorias reales · '+v41Remaining()+' puntos libres · Vida base: 500';
    const holder=document.getElementById('v41Chapters');
    for(const button of holder?.querySelectorAll('[data-chapter]')||[]){
      const idx=Number(button.dataset.chapter),ch=V41_CHAPTERS[idx];
      button.style.setProperty('--v67-world-color',stages[ch.stage]?.trim||'#bd8ef7');
      const caption=button.querySelector('small');
      if(caption&&idx!==V41_FINALE_INDEX)
        caption.textContent=ch.world+' · '+ch.fighters.length+' DUELOS · '+
          (idx<v41ChapterOf(v41Save.progress)?'SUPERADO':idx===v41ChapterOf(v41Save.progress)?'EN CURSO':'POR DESCUBRIR');
    }
    const panel=document.getElementById('v41ChapterCopy');
    const selected=V41_CHAPTERS[v41Selected];
    if(panel&&selected&&v41Selected!==V41_FINALE_INDEX){
      const progress=V41_FIGHTS.filter(x=>x.chapterIndex===v41Selected&&
        V41_FIGHTS.indexOf(x)<v41Save.progress).length;
      const boss=selected.fighters[selected.fighters.length-1]?.[0];
      const landscape=stages[selected.stage]?.name||'Escenario dimensional';
      const details=document.createElement('div');details.className='v67ChapterDetails';
      details.innerHTML='<div><small>ARENA VIVA</small><strong>'+v41Esc(landscape)+
        '</strong></div><div><small>ENCUENTROS</small><strong>'+progress+' / '+selected.fighters.length+
        '</strong></div><div><small>JEFE DEL UNIVERSO</small><strong>'+v41Esc(boss||'???')+'</strong></div>';
      const button=panel.querySelector('#v41StartBtn');
      if(button)panel.insertBefore(details,button);
    }
    const journey=document.querySelector('#modeStoryCard .v45StoryProgress span');
    if(journey)journey.textContent='RUTA '+v41Save.progress+' / '+V41_FIGHTS.length+
      ' · '+earned+' VICTORIAS GANADAS';
    return ret;
  };

  // Stage selection is updated immediately, even on screens assembled by
  // earlier menu versions. No placeholder multiplayer or Google-login button.
  const card=document.getElementById('modeStoryCard');
  if(card){
    const badge=card.querySelector('.liveBadge');
    if(badge)badge.textContent=chapterCount+' CAPÍTULOS';
    const desc=card.querySelector('.modeDesc');
    if(desc)desc.textContent='Kaien cruza 28 universos, se enfrenta a 118 rivales y descubre el secreto de la hoz. Los jefes despiertan una segunda fase.';
  }

  // The existing profile import/export UI is shared by desktop and phone.
  // The builder adds a story field to exports; here we restore that field
  // only after checking it belongs to this campaign. V33 files without a
  // story field still import normally and never erase the current campaign.
  const oldImport=v31ApplyImportedSave;
  v31ApplyImportedSave=function(payload){
    const story=payload?.story;
    if(story!==undefined){
      if(!story||typeof story!=='object'||story.schema!==67||
        !Number.isInteger(story.progress)||story.progress<0||story.progress>V41_FIGHTS.length||
        !Number.isInteger(story.earned)||story.earned<0||story.earned>story.progress||
        !story.stats||typeof story.stats!=='object')
        throw Error('El avance de historia de este archivo no es compatible.');
    }
    const result=oldImport(payload);
    if(story!==undefined){
      localStorage.setItem(V41_SAVE_KEY,JSON.stringify(story));
      v41Save=v41Load();v41Write();
      if(document.getElementById('v41Chapters'))v41RenderHub();
    }
    return result;
  };
  try{if(document.getElementById('v41Chapters'))v41RenderHub()}catch(_){}
  window.AnimeRiftV67=Object.freeze({
    report(){
      const all=V41_FIGHTS.map(f=>f.name);
      return {version:67,chapters:chapterCount,worlds:chapterCount-1,
        encounters:all.length,uniqueFighters:new Set(all).size,
        missingRoster:roster.filter(r=>!all.includes(r.name)).map(r=>r.name),
        voiceCount:all.filter(n=>V41_FIGHT_VOICE[n]?.length===3).length,
        stages:new Set(V41_CHAPTERS.map(ch=>ch.stage)).size,
        checkpoint:v41Save.progress,earnedVictories:v41Save.earned,
        currentWorld:V41_CHAPTERS[v41ChapterOf(v41Save.progress)]?.world};
    }
  });
})();

