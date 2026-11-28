
/* V46.2 corrections: minimal wordmark, sound unlock, battle outcomes,
   genuine 67-fighter selection improvements and discoverable 26-world atlas.
   This is appended after all previous game systems have booted. */
(function animeRiftV48(){
  'use strict';
  document.body.classList.add('v48');
  document.title='Anime Rift V46.2 — PC y CEL';
  const byId=id=>document.getElementById(id);
  const debug={title:false,search:false,worlds:false,music:false,results:false};

  function cleanTitle(){
    const mark=document.querySelector('#screen-title .v45TitleWordmark');
    if(!mark)return;
    mark.querySelector('small')?.remove();
    mark.querySelector('em')?.remove();
    const title=mark.querySelector('strong');
    if(title)title.setAttribute('aria-label','Anime Rift');
    const ensemble=document.querySelector('#screen-title .v47Ensemble');
    for(const label of ensemble?.querySelectorAll('.v47Name')||[]){
      label.querySelector('.v47LabelTop')?.remove();
      if(label.querySelector('strong')?.textContent?.trim()==='AGNES')label.classList.remove('v47Lead');
      if(label.querySelector('strong')?.textContent?.trim()==='KAIEN')label.classList.add('v48KaienLead');
    }
    debug.title=!!title&&!mark.querySelector('small')&&!mark.querySelector('em');
  }

  function enhanceCharacters(){
    const center=document.querySelector('#screen-char .charCenter');
    const heading=center?.querySelector('.rosterHeading');
    const rosterGrid=byId('rosterTiles'),pager=byId('rosterPager');
    if(!center||!heading||!rosterGrid||!pager||typeof roster==='undefined')return;
    const searchRow=document.createElement('div');searchRow.className='v48SearchRow';
    const search=document.createElement('input');search.type='search';
    search.id='v48CharSearch';search.placeholder='Busca un personaje entre los 118...';
    search.setAttribute('aria-label','Buscar luchador entre todos los universos');
    search.autocomplete='off';search.spellcheck=false;
    const clear=document.createElement('button');clear.type='button';clear.textContent='✕ LIMPIAR';
    clear.onclick=()=>{search.value='';renderCharScreen();search.focus()};
    searchRow.append(search,clear);heading.insertAdjacentElement('afterend',searchRow);
    const escape=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function applyFilter(){
      const q=search.value.trim().toLocaleLowerCase('es');
      if(!q){pager.style.removeProperty('display');byId('rosterCount').textContent=`${roster.length} LUCHADORES`;return;}
      pager.style.setProperty('display','none','important');
      const found=roster.map((r,id)=>({r,id})).filter(({r})=>
        r.name.toLocaleLowerCase('es').includes(q)||r.style.toLocaleLowerCase('es').includes(q));
      byId('rosterCount').textContent=`${found.length} ENCONTRADOS`;
      rosterGrid.replaceChildren();
      for(const {r,id} of found.slice(0,16)){
        const b=document.createElement('button');b.type='button';b.className='rosterTile'+(id===choice?' p1Sel':'')+(id===rivalChoice?' cpuSel':'');
        b.title=`${r.name} · RANGO ${r.rank}`;
        const master=getMasteryInfo(id);
        b.innerHTML=`<canvas class="tileSpriteCv" width="96" height="96" data-fighter="${id}" aria-label="Sprite de ${escape(r.name)}"></canvas>`+
          `<div><b>${escape(r.name)}</b><small>${escape(r.rarityLabel)}</small><em class="tileMastery">✦ M${master.level}</em></div>`+
          (id===choice?'<span class="tileMark">P1</span>':'')+
          (id===rivalChoice?'<span class="tileMark cpu">CPU</span>':'');
        b.onclick=()=>{
          if(editingSlot===0)choice=id;else rivalChoice=id;
          rosterPage=Math.floor(id/ROSTER_PAGE_SIZE);
          showcaseChar=choice;previewAnim='combat_idle';previewAnimTouchedAt=performance.now();
          playSfx('uiOk');renderCharScreen();
        };
        rosterGrid.append(b);
      }
      if(!found.length){const msg=document.createElement('div');msg.className='v48SearchEmpty';
        msg.textContent='Aquí no aparece nadie. Prueba con otro nombre.';rosterGrid.append(msg);}
      else if(found.length>16){const msg=document.createElement('div');msg.className='v48SearchEmpty';
        msg.textContent=`Mostrando 16 de ${found.length}. Escribe unas letras más.`;rosterGrid.append(msg);}
    }
    const original=renderCharScreen;
    renderCharScreen=function(...args){const result=original.apply(this,args);applyFilter();return result;};
    search.addEventListener('input',()=>renderCharScreen());
    applyFilter();debug.search=true;
  }

  function enhanceWorlds(){
    const gallery=byId('stageThumbs');
    const layout=document.querySelector('#screen-stage .stageLayout');
    if(!gallery||!layout||typeof stages==='undefined')return;
    function artFor(i){
      if(i>=4&&i<12&&typeof v35OriginalArenas!=='undefined'&&v35OriginalArenas[i-4]?.src)
        return v35OriginalArenas[i-4].src;
      return typeof v28StageArt!=='undefined'?v28StageArt[i]?.src||'':'';
    }
    const nav=document.createElement('div');nav.className='v48WorldNav';
    const count=document.createElement('strong');
    const name=document.createElement('span');
    const prev=document.createElement('button');prev.type='button';prev.textContent='‹ ANTERIOR';prev.setAttribute('aria-label','Escenario anterior');
    const all=document.createElement('button');all.type='button';all.className='v48AtlasBtn';all.textContent='▦ VER LOS 26 MUNDOS';
    const next=document.createElement('button');next.type='button';next.textContent='SIGUIENTE ›';next.setAttribute('aria-label','Siguiente escenario');
    nav.append(count,name,prev,all,next);layout.insertBefore(nav,gallery);

    const atlas=document.createElement('div');atlas.className='v48WorldAtlas';atlas.hidden=true;
    atlas.setAttribute('role','dialog');atlas.setAttribute('aria-modal','true');
    atlas.setAttribute('aria-label','Elegir uno de los 26 escenarios');
    const head=document.createElement('div');head.className='v48AtlasHead';
    const title=document.createElement('strong');title.textContent='ELIGE TU DESTINO · 26 MUNDOS';
    const close=document.createElement('button');close.type='button';close.textContent='✕ CERRAR';
    close.onclick=()=>{atlas.hidden=true;all.focus()};
    head.append(title,close);
    const grid=document.createElement('div');grid.className='v48AtlasGrid';
    const cards=[];
    for(let i=0;i<stages.length;i++){
      const b=document.createElement('button');b.type='button';b.className='v48AtlasCard';
      b.setAttribute('aria-label',`Elegir ${stages[i].name}`);
      const src=artFor(i);
      if(src){const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';img.decoding='async';b.append(img);}
      const number=document.createElement('small');number.textContent=String(i+1).padStart(2,'0');
      const label=document.createElement('b');label.textContent=stages[i].name;
      b.append(number,label);
      b.onclick=()=>{stage=i;atlas.hidden=true;renderStageScreen();ensureVisible();};
      grid.append(b);cards.push(b);
    }
    atlas.append(head,grid);layout.append(atlas);
    const total=stages.length;
    function ensureVisible(){
      const thumb=gallery.children[stage];if(!thumb)return;
      const left=thumb.offsetLeft-gallery.offsetLeft-(gallery.clientWidth-thumb.clientWidth)/2;
      if(Number.isFinite(left)&&gallery.scrollTo)gallery.scrollTo({left:Math.max(0,left),behavior:'smooth'});
    }
    function update(){
      count.textContent=`${String(stage+1).padStart(2,'0')} / ${total}`;
      name.textContent=stages[stage]?.name||'';
      cards.forEach((b,i)=>{b.classList.toggle('sel',i===stage);b.setAttribute('aria-pressed',String(i===stage));});
    }
    function navigate(delta){stage=(stage+delta+total)%total;renderStageScreen();ensureVisible();}
    prev.onclick=()=>navigate(-1);next.onclick=()=>navigate(1);
    all.onclick=()=>{update();atlas.hidden=false;grid.scrollTop=0;close.focus()};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!atlas.hidden){e.stopPropagation();atlas.hidden=true;all.focus();}});
    const original=renderStageScreen;
    renderStageScreen=function(...args){const result=original.apply(this,args);update();return result;};
    update();ensureVisible();
    window.v48WorldDebug=()=>({total,atlasCards:cards.length,current:stage,open:!atlas.hidden,
      illustrated:cards.filter(c=>!!c.querySelector('img')).length});
    debug.worlds=true;
  }

  function animateResults(){
    const overlay=byId('result');
    if(!overlay||typeof drawPortraitCanvas!=='function'||typeof paintPixelFighter!=='function')return;
    let shownAt=0;
    function changed(){
      const visible=overlay.style.display==='flex';
      overlay.classList.toggle('v48Victory',visible&&ko?.label!=='DERROTA');
      overlay.classList.toggle('v48Defeat',visible&&ko?.label==='DERROTA');
      if(visible)shownAt=performance.now();
    }
    new MutationObserver(changed).observe(overlay,{attributes:true,attributeFilter:['style']});
    const original=drawPortraitCanvas;
    drawPortraitCanvas=function(target,id,t,win=false,state='idle'){
      if(target!=='resPoseCv'||overlay.style.display!=='flex')return original(target,id,t,win,state);
      const scene=prepareSceneCanvas(target);if(!scene)return original(target,id,t,win,state);
      const {ctx,w,h}=scene;
      const actor=roster[id]||roster[choice];if(!actor)return original(target,id,t,win,state);
      const defeat=ko?.label==='DERROTA';
      const elapsed=Math.max(0,(performance.now()-(shownAt||performance.now()))/1000);
      const hue=defeat?'#ff638e':actor.col;
      const floor=paintPixelBackdrop(ctx,w,h,t,hue);
      const scale=Math.min(h*.78,w*1.31);
      const idle=frames[id]||frames[choice];
      let pose;
      if(defeat)pose=elapsed<.55?'hurt':idle?.defeat?.length?'defeat':idle?.ko?.length?'ko':'hurt';
      else pose=elapsed<1.8&&idle?.ult?.length?'ult':idle?.combat_idle?.length?'combat_idle':'idle';
      if(!paintPixelFighter(ctx,id,w*.5,floor,scale,t,{state:pose,effects:!defeat}))
        return original(target,id,t,win,state);
      ctx.save();
      ctx.globalCompositeOperation='screen';
      const particles=defeat?15:44;
      for(let i=0;i<particles;i++){
        const a=i*2.39996;
        const speed=(defeat?16:38)+i%7*7;
        const x=(w*.5+Math.cos(a)*(45+(elapsed*speed+i*13)%(w*.47)))%w;
        const y=((floor-100+Math.sin(a)*(20+(elapsed*speed*1.15+i*9)%(h*.6)))+h*3)%h;
        ctx.globalAlpha=(defeat?.11:.2)+.5*Math.sin(elapsed*2.3+i*.7)**2;
        ctx.fillStyle=i%3===0?'#ffe1ac':i%3===1?'#fff':hue;
        const r=defeat?1.7:2.4+i%3;
        ctx.fillRect(x,y,r,r);
      }
      ctx.restore();
      ctx.save();ctx.strokeStyle=defeat?'#ff98a575':'#eac5ff9b';ctx.lineWidth=defeat?1.5:3;
      ctx.shadowColor=hue;ctx.shadowBlur=defeat?5:19;
      ctx.beginPath();ctx.ellipse(w*.5,floor+3,Math.min(w*.36,145),12,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      ctx.save();ctx.textAlign='center';ctx.font=`italic 900 ${Math.min(26,w*.09)}px Georgia,serif`;
      ctx.fillStyle=defeat?'#ffc4d1':'#ffe5a0';ctx.shadowColor=hue;ctx.shadowBlur=16;
      if(!defeat)ctx.fillText('LA GRIETA ES TUYA',w*.5,Math.max(32,h*.11));ctx.restore();
    };
    window.v48ResultDebug=()=>({visible:overlay.style.display==='flex',label:ko?.label||'',animated:true});
    debug.results=true;
  }

  function restoreMusic(){
    if(typeof v34SetBgm!=='function'||typeof v34Prefs==='undefined')return;
    // A compact build might omit a track. Never select an absent file and then
    // report it as "now playing" while the music element fails silently.
    for(const mode of ['menu','battle','defeat']){
      if(Array.isArray(V34_AUDIO_FILES[mode]))
        V34_AUDIO_FILES[mode]=V34_AUDIO_FILES[mode].filter(song=>!!V36_AUDIO_DATA[song[2]]);
    }
    function hasAudibleTrack(){
      return v34MusicDeck.some(t=>t.element&&!t.element.paused&&!t.failed);
    }
    function gestureUnlock(){
      if(!v34Prefs.musicEnabled||cfg.masterVol*cfg.musicVol<=0)return;
      const mode=v34MusicMode;
      if(mode==='battle'){
        if(!hasAudibleTrack()&&typeof v36PlayBattleClip==='function'){
          v36LastClipAt=-1e9;v36ClipCount=0;v36PlayBattleClip('start');
        }
      }else if(['menu','victory','defeat'].includes(mode)&&!hasAudibleTrack()){
        v34StopAudio();v34MusicMode='none';v34SetBgm(mode);
      }
    }
    // Called synchronously during the interaction, when browsers allow audio.
    document.addEventListener('pointerdown',gestureUnlock,{capture:true,passive:true});
    document.addEventListener('keydown',gestureUnlock,{capture:true});
    document.addEventListener('touchstart',gestureUnlock,{capture:true,passive:true});
    if(typeof startCombat==='function'){
      const original=startCombat;
      startCombat=function(...args){
        const result=original.apply(this,args);
        if(v34Prefs.musicEnabled&&v34MusicMode==='battle'&&typeof v36PlayBattleClip==='function'){
          v36LastClipAt=-1e9;v36ClipCount=0;
          v36PlayBattleClip('start');
        }
        return result;
      };
    }
    window.v48MusicDebug=()=>({enabled:v34Prefs.musicEnabled,mode:v34MusicMode,
      tracks:v34MusicDeck.length,playing:hasAudibleTrack(),embedded:Object.keys(V36_AUDIO_DATA).length});
    debug.music=true;
  }
  for(const install of [cleanTitle,enhanceCharacters,enhanceWorlds,animateResults,restoreMusic]){
    try{install();}catch(err){console.error('Anime Rift V46.2 patch:',err);}
  }
  window.v48Debug=()=>({...debug,worlds:typeof stages!=='undefined'?stages.length:0,
    fighters:typeof roster!=='undefined'?roster.length:0});
})();

