
/* Anime Rift 46.4 — coherent illustrated UI using original in-game assets. */
(function animeRiftV50(){
  'use strict';
  document.body.classList.add('v50');
  const debug={loaderClean:false,selectionBackdrop:false,transparentFighters:false,
    storyCover:false,kaienAnimated:false};

  function cleanLoader(){
    const screen=document.getElementById('v45LoadScreen');
    const glyph=screen?.querySelector('.v45LoadGlyph');
    if(!screen||!glyph)return;
    // The initial HTML contains Agnes's real sprite crop, not a placeholder.
    // V49 replaces that still frame with her existing animation on startup.
    for(const node of glyph.childNodes){
      if(node.nodeType===3&&node.textContent?.includes('✦'))node.remove();
    }
    const subtitle=screen.querySelector('.v45LoadCore>p');
    if(subtitle)subtitle.textContent='UN MUNDO SE ABRE. OTRO NOS ESPERA.';
    const facts=[
      'Agnes asegura que no habrá explosiones. Qué frase tan sospechosa.',
      'Kaien aprendió a sobrevivir. Lo de explicar su hoz sigue pendiente.',
      'Cada universo tiene sus propias reglas. La gravedad opina lo contrario.',
      'Consejo del viajero: una buena guardia vale más que una pose bonita.',
      'La grieta lleva la cuenta. Kaien preferiría no saber cuántas veces ha caído.'
    ];
    const fact=screen.querySelector('#v45LoadFact');
    if(fact){
      let n=0;fact.textContent=facts[0];
      const update=()=>{
        if(!screen.isConnected||screen.classList.contains('finished'))return;
        fact.textContent=facts[++n%facts.length];setTimeout(update,4500);
      };
      setTimeout(update,4500);
    }
    debug.loaderClean=!glyph.textContent?.includes('✦');
  }

  function installSelectionWorld(){
    const layout=document.querySelector('#screen-char .charLayout');
    if(!layout||layout.querySelector('.v50SelectionWorld'))return;
    const world=document.createElement('div');world.className='v50SelectionWorld';
    const image=document.createElement('img');image.alt='';image.decoding='async';
    image.src=v28StageArt[1]?.src||v28StageArt[0]?.src||'';
    world.append(image);
    for(let i=0;i<12;i++){
      const petal=document.createElement('i');
      petal.style.setProperty('--spark-x',`${5+(i*31)%88}%`);
      petal.style.setProperty('--spark-time',`${6+i%4*2}s`);
      petal.style.setProperty('--spark-delay',`${-i*.77}s`);
      world.append(petal);
    }
    layout.prepend(world);
    const label=document.createElement('div');label.className='v50WorldMark';
    label.textContent='ELIGE A QUIÉN LLEVARÁS A LA GRIETA';
    layout.append(label);
    debug.selectionBackdrop=!!image.src;
    const previous=drawPortraitCanvas;
    drawPortraitCanvas=function(target,id,t,win=false,state='idle'){
      if(target!=='charPoseP1'&&target!=='charPoseP2')return previous(target,id,t,win,state);
      const scene=prepareSceneCanvas(target);
      if(!scene)return previous(target,id,t,win,state);
      const {ctx,w,h}=scene;
      const floor=h*.95;
      const size=Math.min(h*.96,w*1.68);
      paintPixelFighter(ctx,id,w*.5,floor,size,t,{
        flip:target==='charPoseP2',state:win?'combat_idle':state,effects:false
      });
    };
    debug.transparentFighters=true;
  }

  function installStoryCover(){
    const card=document.getElementById('modeStoryCard');
    if(!card||card.querySelector('.v50StoryScene')||typeof v41SpriteFrame!=='function')return;
    const cover=document.createElement('div');cover.className='v50StoryScene';
    const image=document.createElement('img');image.alt='';image.decoding='async';cover.append(image);
    const gate=document.createElement('div');gate.className='v50StoryGate';cover.append(gate);
    const hero=document.createElement('canvas');hero.id='v50KaienStory';hero.width=360;hero.height=320;
    hero.setAttribute('role','img');hero.setAttribute('aria-label','Kaien animado frente a la grieta');
    cover.append(hero);card.prepend(cover);
    const headline=card.querySelector('.modeTitle');if(headline)headline.textContent='CRÓNICAS DE LA GRIETA';
    const text=card.querySelector('.modeDesc');
    if(text)text.textContent='Kaien nunca pidió esa hoz. Veintiséis universos después, todavía busca a quien pueda decirle por qué lo eligió.';
    const chapter=document.createElement('div');chapter.className='v50NextChapter';
    card.querySelector('.v45StoryTagline')?.insertAdjacentElement('afterend',chapter);
    let lastProgress=-1;
    function updateChapter(){
      const progress=v41Save.progress||0;
      if(progress===lastProgress)return;lastProgress=progress;
      const fight=V41_FIGHTS[Math.min(progress,V41_FIGHTS.length-1)];
      const info=V41_CHAPTERS[fight?.chapterIndex??26];
      const index=typeof info?.stage==='number'?info.stage:1;
      image.src=v28StageArt[index]?.src||v28StageArt[1]?.src||'';
      const caption=progress>=V41_FIGHTS.length?'LA ÚLTIMA PUERTA':`CAPÍTULO ${String((fight?.chapterIndex??0)+1).padStart(2,'0')}`;
      const name=progress>=V41_FIGHTS.length?'EL UMBRAL FINAL':info?.title||'SIN REGRESO';
      const next=progress>=V41_FIGHTS.length?'EL DESTINO DE LA GRIETA':`SIGUIENTE RIVAL · ${fight?.name||'DESCONOCIDO'}`;
      chapter.replaceChildren();
      const tag=document.createElement('small');tag.textContent=caption;
      const title=document.createElement('b');title.textContent=name;
      const rival=document.createElement('span');rival.textContent=next;
      chapter.append(tag,title,rival);
    }
    updateChapter();
    const ctx=hero.getContext('2d');
    if(!ctx){debug.storyCover=true;return}
    let last=-1000,lastCheck=0;
    function animate(now){
      if(!card.isConnected)return;
      requestAnimationFrame(animate);
      if(now-lastCheck>1400){lastCheck=now;updateChapter()}
      if(typeof curScreen!=='undefined'&&curScreen!=='mode')return;
      if(now-last<1000/25)return;last=now;
      const t=now/1000;
      ctx.clearRect(0,0,360,320);
      ctx.save();ctx.globalAlpha=.75;ctx.fillStyle='#cf78ff';
      ctx.beginPath();ctx.ellipse(179,298,95,12,0,0,Math.PI*2);ctx.fill();ctx.restore();
      v41SpriteFrame(ctx,V41_IMG[8],Math.floor(t*4)%6,178,292+Math.sin(t*3)*3,1.83,1);
    }
    requestAnimationFrame(animate);
    debug.storyCover=!!image.src;
    debug.kaienAnimated=true;
  }

  function installStageNavigator(){
    const panel=document.getElementById('stageInfoPanel');
    const gallery=document.getElementById('stageThumbs');
    if(!panel||!gallery||panel.querySelector('.v50StageNavigator'))return;
    const nav=document.createElement('div');nav.className='v50StageNavigator';
    const back=document.createElement('button');back.type='button';back.textContent='‹ ANTERIOR';
    back.setAttribute('aria-label','Escenario anterior');
    const counter=document.createElement('span');counter.className='v50StageCount';
    const next=document.createElement('button');next.type='button';next.textContent='SIGUIENTE ›';
    next.setAttribute('aria-label','Escenario siguiente');
    nav.append(back,counter,next);panel.append(nav);
    function update(){
      if(typeof stage!=='number')return;
      counter.textContent=`DESTINO ${String(stage+1).padStart(2,'0')} / ${String(stages.length).padStart(2,'0')}`;
    }
    function move(delta){
      if(!gallery.children.length||typeof stage!=='number')return;
      const index=(stage+delta+stages.length)%stages.length;
      const target=gallery.children[index];
      if(!target)return;
      target.click();
      target.scrollIntoView?.({behavior:'smooth',block:'nearest',inline:'center'});
      update();
    }
    back.addEventListener('click',()=>move(-1));
    next.addEventListener('click',()=>move(1));
    const original=renderStageScreen;
    renderStageScreen=function(...args){
      const result=original.apply(this,args);update();return result;
    };
    update();
    debug.stageNavigator=true;
  }

  for(const fn of [cleanLoader,installSelectionWorld,installStoryCover,installStageNavigator]){
    try{fn()}catch(error){console.error('Anime Rift 46.4:',error)}
  }
  window.v50Debug=()=>({...debug,chapters:V41_CHAPTERS.length,worlds:stages.length,
    fighters:roster.length,loadingStarInText:document.getElementById('v45LoadScreen')?.querySelector('.v45LoadGlyph')?.textContent?.includes('✦')||false});
})();

