
/* Anime Rift V62: live scenic canvas and fully interactive DOM controls.
   Never paint labels or buttons onto a background illustration. */
(function AnimeRiftV62(){
  'use strict';
  document.body.classList.add('v62');
  document.body.classList.remove('v61');
  document.getElementById('v60TitleNav')?.remove();
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const low=()=>reduce||typeof cfg!=='undefined'&&
    (cfg.quality==='low'||cfg.fpsCap<=30||cfg.particles===false);
  document.body.classList.toggle('v62-performance',low());

  const title=document.getElementById('titleTapZone');
  const main=document.getElementById('screen-main');
  if(!title||!main)return;

  function node(tag,klass,parent,contents){
    const el=document.createElement(tag);el.className=klass;
    if(contents!==undefined)el.textContent=contents;
    if(parent)parent.append(el);
    return el;
  }
  function scenicLayer(parent,name){
    const wrap=node('div','v62-cinema',parent);
    wrap.id='v62'+name+'Cinema';
    const canvas=node('canvas','v62-scene-canvas',wrap);
    canvas.width=1280;canvas.height=720;
    canvas.setAttribute('aria-hidden','true');
    return canvas;
  }
  const loading=document.getElementById('v45LoadScreen');
  const loadingCanvas=loading?(document.getElementById('v62LoadCanvas')||node('canvas','v62-loading-canvas',loading)):null;
  if(loadingCanvas){loadingCanvas.id='v62LoadCanvas';
    loadingCanvas.width=1280;loadingCanvas.height=720;
    loadingCanvas.setAttribute('aria-hidden','true');
    if(!loading.querySelector('.v62-loader-wordmark'))node('div','v62-loader-wordmark',loading,'ANIME RIFT');
    loading.setAttribute('aria-label','Abriendo la grieta con Kaien animado');
  }
  const titleCanvas=scenicLayer(title,'Title');
  const titleUI=node('div','v62-title-ui',title);
  const word=node('div','v62-wordmark',titleUI);
  node('strong','',word,'ANIME RIFT');
  node('small','',word,'CRÓNICAS · 118 LUCHADORES · 28 UNIVERSOS');
  node('div','v62-portal-caption',titleUI,'LAS PUERTAS ESTÁN ABIERTAS');
  const cta=document.getElementById('pressStartBtn');
  if(cta){titleUI.append(cta);cta.textContent='ENTRAR EN LA GRIETA';
    cta.setAttribute('role','button');cta.setAttribute('tabindex','0');}
  node('div','v62-title-status',titleUI,'✦ UN NUEVO DESTINO TE ESPERA ✦');

  const mainCanvas=scenicLayer(main,'Main');
  node('div','v62-main-wordmark',main,'ANIME RIFT');
  node('div','v62-main-sub',main,'ELIGE TU DESTINO · RIFT CHRONICLES');
  const profileChip=document.getElementById('mainProfChip');
  if(profileChip){
    const holder=node('div','v62-main-profile',main);
    holder.append(profileChip);
  }
  const tip=node('div','v62-main-tip',main,'Una grieta conecta infinitos destinos. ¿Por dónde empezarás?');
  const rail=document.getElementById('mainCmdRail');
  const railButtons=[...rail.querySelectorAll('.cmdItem')];
  const tips={mode:'Abre Crónicas de la Grieta o lucha contra la CPU.',
    training:'Practica técnicas, parry y combos hasta dominarlos.',
    char:'Encuentra tu luchador entre todos los universos.',
    collection:'Aspectos, retratos, títulos, logros, maestría y auras.',
    profile:'Tu historial, tus victorias y tu luchador favorito.',
    config:'Ajusta gráficos, audio, controles y preferencias.'};
  railButtons.forEach((b,i)=>{
    const label=b.querySelector('.cmdLabel')?.textContent?.trim()||'OPCIÓN '+(i+1);
    b.setAttribute('aria-label',label);
    b.title=label;
    b.addEventListener('mouseenter',()=>{tip.textContent=tips[b.dataset.nav]||label;});
    b.addEventListener('focus',()=>{tip.textContent=tips[b.dataset.nav]||label;});
    b.addEventListener('mouseleave',()=>{tip.textContent='Una grieta conecta infinitos destinos. ¿Por dónde empezarás?';});
  });

  // Sakura particles are live DOM nodes, no flattened fullscreen mockups.
  function motes(parent,count){
    const wrap=node('div','v62-motes',parent);
    wrap.setAttribute('aria-hidden','true');
    if(low())return;
    for(let i=0;i<count;i++){
      const p=node('i','',wrap);
      p.style.setProperty('--lx',`${(i*41+13)%99}%`);
      p.style.setProperty('--ps',`${4+(i*3)%7}px`);
      p.style.setProperty('--dur',`${12+(i*7)%13}s`);
      p.style.setProperty('--delay',`${-i*2.5}s`);
      p.style.setProperty('--delta',`${-95+(i*51)%220}px`);
    }
  }
  motes(title,17);motes(main,15);

  const TAU=Math.PI*2;
  function ready(image){return image&&
    (image.naturalWidth>0||image.width>0)&&(image.naturalHeight>0||image.height>0);}
  function background(ctx,scene,t,isMain){
    if(document.body.classList.contains('v63')){
      ctx.clearRect(0,0,1280,720);
      // New menu scenery lives behind a transparent, moving character layer.
      // Keep the art and interactive controls independently animated.
      const shade=ctx.createLinearGradient(0,0,1280,0);
      shade.addColorStop(0,isMain?'#110b2f77':'#190b2f16');
      shade.addColorStop(1,'#1007230a');
      ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);
      return;
    }
    const gradient=ctx.createLinearGradient(0,0,1280,720);
    gradient.addColorStop(0,'#110e30');gradient.addColorStop(.42,'#372160');
    gradient.addColorStop(1,'#090e28');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,1280,720);
    // Original stage art: scenery is a texture, never an image of a UI.
    try{
      const sc=getScenery(scene);
      const drift=low()?0:Math.sin(t*.12)*13;
      if(ready(sc.far))ctx.drawImage(sc.far,60+drift,0,1280,720,0,0,1280,720);
      if(ready(sc.mid))ctx.drawImage(sc.mid,120-drift*.8,0,1280,720,0,0,1280,720);
    }catch(_){/* Animated gradient stays visible while resources decode. */}
    ctx.fillStyle=isMain?'#10092595':'#160d3061';ctx.fillRect(0,0,1280,720);
    const shade=ctx.createLinearGradient(0,0,1280,0);
    shade.addColorStop(0,isMain?'#0e092ae7':'#0e0b254e');
    shade.addColorStop(.48,isMain?'#160b3255':'#1d124125');
    shade.addColorStop(1,'#110c2820');
    ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);
  }
  function portal(ctx,cx,cy,r,t){
    ctx.save();ctx.translate(cx,cy);
    const center=ctx.createRadialGradient(0,0,r*.05,0,0,r*1.18);
    center.addColorStop(0,'#3c115a78');center.addColorStop(.38,'#8f22d68f');
    center.addColorStop(.63,'#7f2dca38');center.addColorStop(.82,'#d75eff2e');
    center.addColorStop(1,'#8d47ef00');
    ctx.fillStyle=center;ctx.beginPath();ctx.arc(0,0,r*1.18,0,TAU);ctx.fill();
    ctx.globalCompositeOperation='screen';
    for(let ring=0;ring<8;ring++){
      const rr=r*(.36+ring*.095);
      ctx.lineWidth=1.8+(ring%3)*2.1;
      ctx.strokeStyle=['#e8a6ffba','#9a73ff9c','#c4e9ff91','#ffbeefc1'][ring%4];
      ctx.shadowColor=ring%2?'#ab5bff':'#ed8aff';ctx.shadowBlur=9;
      ctx.beginPath();
      const spin=t*(ring%2?-.21:.25)+ring*.8;
      ctx.arc(0,0,rr,spin,spin+Math.PI*(1.42+(ring%3)*.11));
      ctx.stroke();
    }
    ctx.shadowBlur=0;
    for(let i=0;i<(low()?8:20);i++){
      const phase=i*2.39996+t*(i%2?.42:-.32);
      const rad=r*(.3+(i%7)*.09);
      const x=Math.cos(phase)*rad,y=Math.sin(phase)*rad;
      ctx.fillStyle=i%2?'#e8a4ffb8':'#a1d9ffc8';
      ctx.beginPath();ctx.arc(x,y,1+(i%3),0,TAU);ctx.fill();
    }
    ctx.restore();
  }
  function floatingPlatform(ctx,x,y,width,t){
    ctx.save();ctx.translate(x,y);
    const d=low()?0:Math.sin(t*1.65+x*.016)*2.5;
    ctx.translate(0,d);
    const earth=ctx.createLinearGradient(0,0,0,88);
    earth.addColorStop(0,'#32254d');earth.addColorStop(.45,'#211538');
    earth.addColorStop(1,'#0b112b');
    ctx.fillStyle=earth;ctx.strokeStyle='#b77df8b5';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-width*.5,-5);ctx.lineTo(width*.5,-5);
    ctx.lineTo(width*.37,42);ctx.lineTo(width*.16,73);ctx.lineTo(-width*.31,49);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#6230a7';ctx.beginPath();ctx.ellipse(0,-7,width*.52,15,0,0,TAU);ctx.fill();
    ctx.strokeStyle='#efb8ffcc';ctx.beginPath();ctx.ellipse(0,-7,width*.48,11,0,0,TAU);ctx.stroke();
    ctx.restore();
  }
  function sprite(ctx,name,x,y,scale,t,pose='idle',color='#e7b8ff',phase=0){
    let img,sx=0,sy=0,sw=136,sh=138,axis=.5;
    if(name==='Kaien'){
      img=typeof V41_IMG!=='undefined'?V41_IMG[8]:null;
      const fr=Math.floor((t+phase)*6)%6;
      sx=(fr%6)*136;sy=0;
    }else{
      const id=typeof roster!=='undefined'?roster.findIndex(r=>r.name===name):-1;
      if(id<0||typeof frames==='undefined')return false;
      const set=frames[id];
      const seq=set?.[pose]?.length?set[pose]:set?.combat_idle?.length?set.combat_idle:set?.idle;
      if(!seq?.length)return false;
      const fr=seq[Math.abs(Math.floor((t+phase)*6))%seq.length];
      img=fr?.[0];axis=fr?.[1]??.5;sw=fr?.[2]||136;sh=fr?.[3]||138;
      if(fr?.length>=8){sx=fr[4];sy=fr[5];sw=fr[6];sh=fr[7];}
    }
    if(!ready(img))return false;
    const bob=low()?0:Math.sin(t*2.15+phase)*3.7;
    const w=sw*scale,h=sh*scale;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.shadowColor=color;ctx.shadowBlur=14;
    try{ctx.drawImage(img,sx,sy,sw,sh,x-axis*w,y-h+bob,w,h)}catch(_){ctx.restore();return false;}
    ctx.restore();return true;
  }
  function titleScene(ctx,t){
    background(ctx,2,t,false);
    portal(ctx,946,260,220,t);
    // A true panoramic composition — characters occupy distinct depths.
    floatingPlatform(ctx,211,512,265,t);
    floatingPlatform(ctx,624,580,360,t);
    floatingPlatform(ctx,1111,532,270,t);
    sprite(ctx,'Gojo Satoru',208,455,1.48,t,'combat_idle','#b9a0ff',.5);
    sprite(ctx,'Agnes Tachyon',425,396,1.2,t,'walk','#eab6ff',1.4);
    sprite(ctx,'Sukuna',1117,524,2.02,t,'attack','#fa8cb0',2.7);
    sprite(ctx,'Rem',230,610,2.45,t,'attack','#9ee5ff',1.1);
    sprite(ctx,'Kaien',657,567,2.7,t,'idle','#e4a6ff',0.4);
  }
  function loadingScene(ctx,t){
    background(ctx,2,t,false);
    ctx.fillStyle='#13092c61';ctx.fillRect(0,0,1280,720);
    portal(ctx,882,285,260,t*1.3);
    floatingPlatform(ctx,408,618,380,t);
    sprite(ctx,'Kaien',410,610,3.15,t,'idle','#eac3ff',0);
  }
  function mainScene(ctx,t){
    background(ctx,0,t,true);
    portal(ctx,1010,228,205,t);
    floatingPlatform(ctx,930,623,540,t);
    floatingPlatform(ctx,700,515,180,t);
    floatingPlatform(ctx,1190,481,180,t);
    sprite(ctx,'Gojo Satoru',710,504,.92,t,'combat_idle','#b9abff',3.2);
    sprite(ctx,'Agnes Tachyon',1185,468,.86,t,'walk','#ffbdca',1.6);
    sprite(ctx,'Sukuna',1235,565,.9,t,'attack','#ff7ca1',.9);
    const displayId=typeof showcaseChar==='number'?showcaseChar:1;
    const hero=typeof roster!=='undefined'?roster[displayId]:null;
    if(hero)sprite(ctx,hero.name,855,616,1.45,t,'combat_idle',hero.col||'#9ceaff',1.3);
    sprite(ctx,'Kaien',1050,610,1.63,t,'idle','#cb9cf8',2.5);
    // Floating particles and platform glints react to time, not to the cursor alone.
    ctx.save();ctx.fillStyle='#ffdcff';ctx.globalAlpha=.22+.2*Math.sin(t*2.6)**2;
    for(let k=0;k<8;k++)ctx.fillRect(680+k*70,450+Math.sin(t+k)*24,3,3);
    ctx.restore();
  }

  let running=false,raf=0,last=0,draws=0;
  const titleCtx=titleCanvas.getContext('2d',{alpha:true});
  const mainCtx=mainCanvas.getContext('2d',{alpha:true});
  const loadingCtx=loadingCanvas?.getContext('2d',{alpha:false});
  function bannerFrame(canvas,t){
    const context=canvas.getContext('2d',{alpha:true});if(!context)return;
    const w=canvas.width,h=canvas.height;
    context.clearRect(0,0,w,h);
    context.fillStyle='#edb7ff60';
    context.beginPath();context.ellipse(w/2,h-7,w*.38,5,0,0,TAU);context.fill();
    const source=canvas.dataset.actor||'Rem';
    sprite(context,source,w/2,h-9,1.08,t,'combat_idle','#e0a2ff',.7);
  }
  function isActive(){return !document.hidden&&
    (document.getElementById('screen-title')?.classList.contains('active')||main.classList.contains('active')||
     ['config','profile','collection'].some(n=>document.getElementById('screen-'+n)?.classList.contains('active')));}
  function tick(time){
    if(!running)return;
    if(!isActive()){running=false;raf=0;return;}
    const interval=low()?1000/18:1000/29;
    if(!last||time-last>=interval){
      last=time;
      try{
        if(loadingCtx&&loading&&getComputedStyle(loading).display!=='none'){
          loadingScene(loadingCtx,time/1000);
        }
        if(document.getElementById('screen-title')?.classList.contains('active')&&titleCtx&&!document.body.classList.contains('v64')){titleScene(titleCtx,time/1000);draws++;}
        else if(main.classList.contains('active')&&mainCtx&&!document.body.classList.contains('v64')){mainScene(mainCtx,time/1000);draws++;}
        else{
          const canvas=document.querySelector('#screen-config.active .v62-banner-actor, #screen-profile.active .v62-banner-actor, #screen-collection.active .v62-banner-actor');
          if(canvas){bannerFrame(canvas,time/1000);draws++;}
        }
      }catch(error){if(draws<3)console.warn('Escena animada:',error);}
    }
    raf=requestAnimationFrame(tick);
  }
  function begin(){if(running||!isActive())return;
    running=true;last=0;raf=requestAnimationFrame(tick);}
  const screenObserver=new MutationObserver(begin);
  for(const target of [document.getElementById('screen-title'),main,
    document.getElementById('screen-config'),document.getElementById('screen-profile'),
    document.getElementById('screen-collection')]){
    if(target)screenObserver.observe(target,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;cancelAnimationFrame(raf)}else begin();});
  begin();

  // New preview clips for the entire roster. The originals are kept intact.
  let generatedClips=0;
  if(typeof frames!=='undefined')for(const set of frames){
    if(!set?.idle?.length)continue;
    if(!set.select){set.select=[...set.idle.slice(0,2),...(set.combat_idle||set.idle).slice(0,2),...(set.one||set.attack||set.idle).slice(0,2)];generatedClips++;}
    if(!set.victory){set.victory=[...(set.attack||set.idle).slice(-2),...(set.ult||set.attack||set.idle).slice(-2),...set.idle.slice(0,2)];generatedClips++;}
  }
  const animRow=document.getElementById('animPills');
  if(animRow)for(const [key,label] of [['select','ENTRADA'],['victory','VICTORIA']]){
    if(animRow.querySelector('[data-anim="'+key+'"]'))continue;
    const b=node('button','animPill',animRow,label);b.dataset.anim=key;
    b.onclick=()=>{previewAnim=key;previewAnimTouchedAt=performance.now();
      animRow.querySelectorAll('.animPill').forEach(n=>n.classList.toggle('sel',n===b));
      try{playSfx('uiMove')}catch(_){}};
  }

  // Live metadata on each stage, without covering the background canvas.
  function enhanceStage(){
    const info=document.getElementById('stageInfoPanel');if(!info)return;
    let n=info.querySelector('.v62-stage-number');
    if(!n){n=node('div','v62-stage-number',null);info.prepend(n);}
    const idx=typeof stage==='number'?stage:0;
    const total=typeof stages!=='undefined'?stages.length:26;
    n.textContent=`DESTINO ${String(idx+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}  ✦  MUNDO EXPLORABLE`;
  }
  if(typeof renderStageScreen==='function'){
    const originalStage=renderStageScreen;
    renderStageScreen=function(...args){const result=originalStage.apply(this,args);enhanceStage();return result;};
    enhanceStage();
  }

  // Enhance existing data-driven panels after every real render, not by
  // replacing their HTML and accidentally losing event listeners.
  function panelEnhance(which){
    const ids={config:'cfgBody',profile:'profBody',collection:'collBody'};
    const root=document.getElementById(ids[which]);if(!root)return;
    const sceneHead=root.querySelector('.v45SectionHead');
    if(sceneHead){sceneHead.setAttribute('data-v62-live','true');
      sceneHead.setAttribute('aria-label',sceneHead.textContent.trim().replace(/\s+/g,' '));
      let bannerActor=sceneHead.querySelector('.v62-banner-actor');
      if(!bannerActor){
        bannerActor=node('canvas','v62-banner-actor',sceneHead);
        bannerActor.width=190;bannerActor.height=150;
        bannerActor.setAttribute('aria-hidden','true');
      }
      let fighter='Rem';
      if(which==='config')fighter='Agnes Tachyon';
      if(which==='profile'&&typeof prof!=='undefined'&&typeof roster!=='undefined'){
        const uses=Array.isArray(prof.picks)?prof.picks:[];
        const id=uses.indexOf(Math.max(0,...uses));
        fighter=roster[id]?.name||'Rem';
      }
      bannerActor.dataset.actor=fighter;
    }
    root.querySelectorAll('.cfgRow,.collCard,.masteryCollectTile').forEach((row,i)=>{
      row.style.setProperty('--card-index',String(i));
    });
  }
  for(const [name,fn] of [['config','renderConfigTab'],['profile','renderProfileScreen'],['collection','renderCollectionTab']]){
    if(typeof window[fn]==='function'){
      const original=window[fn];
      window[fn]=function(...args){const result=original.apply(this,args);panelEnhance(name);return result;};
    }
    panelEnhance(name);
  }
  window.AnimeRiftV62=Object.freeze({
    report:()=>({version:62,liveButtons:railButtons.filter(b=>getComputedStyle(b.querySelector('.cmdLabel')||b).visibility==='visible').length,
      titleImageBackground:false,draws,generatedClips,fighters:typeof roster!=='undefined'?roster.length:0,
      performanceMode:low()}),
    redraw:()=>{last=0;begin();}
  });
})();

