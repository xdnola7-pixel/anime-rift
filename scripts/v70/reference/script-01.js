
/* V46.1 title rescue. The original, hand-animated gameplay frames are the art.
   No external fonts, canvases, libraries, pictures or requests are necessary. */
(function animeRiftV47Title(){
  'use strict';
  const screen=document.getElementById('screen-title');
  const stage=screen?.querySelector('.titleStage');
  if(!screen||!stage)return;
  document.body.classList.add('v47');
  document.title='Anime Rift V46.1 — La Grieta se Abre';
  stage.querySelectorAll('.v47Ensemble').forEach(n=>n.remove());
  const oldCast=stage.querySelector('.v45Cast');
  if(oldCast){oldCast.setAttribute('aria-hidden','true');oldCast.remove();}
  const oldGraphics=stage.querySelectorAll('.v38TitleHero,.v34TitleHero,.v38HeroSukuna,.v38HeroNaruto');
  oldGraphics.forEach(n=>n.setAttribute('aria-hidden','true'));
  const cast=[
    {name:'REM',title:'LEALTAD',game:'Rem',x:118,y:389,size:1.52,c:'#9adfff'},
    {name:'GOJO',title:'INFINITO',game:'Gojo Satoru',x:293,y:385,size:1.62,c:'#c6abff'},
    {name:'AGNES',title:'LA CIENTÍFICA',game:'Agnes Tachyon',x:480,y:411,size:2.0,c:'#ffbd89',hero:true},
    {name:'KAIEN',title:'EL VIAJERO',game:'Kaien',x:694,y:411,size:2.05,c:'#ebafff',hero:true},
    {name:'SUKUNA',title:'MALDICIÓN',game:'Sukuna',x:874,y:389,size:1.52,c:'#ff94ad'}
  ];
  const wrap=document.createElement('div');
  wrap.className='v47Ensemble';
  wrap.setAttribute('aria-label','Rem, Gojo, Agnes, Kaien y Sukuna animados con sprites del juego');
  const canvas=document.createElement('canvas');
  canvas.className='v47TitleCanvas';canvas.width=1000;canvas.height=510;
  canvas.setAttribute('aria-hidden','true');
  const labels=document.createElement('div');labels.className='v47Labels';
  cast.forEach((p)=>{
    const el=document.createElement('span');
    el.className='v47Name'+(p.hero?' v47Lead':'');
    el.style.setProperty('--x',`${p.x/10}%`);
    el.style.setProperty('--aura',p.c);
    const text=document.createElement('strong');text.textContent=p.name;
    const subtitle=document.createElement('em');subtitle.textContent=p.title;
    if(p.hero){const lead=document.createElement('span');lead.className='v47LabelTop';lead.textContent='✦ PROTAGONISTA ✦';el.append(lead);}
    el.append(text,subtitle);labels.append(el);
  });
  wrap.append(canvas,labels);stage.append(wrap);
  const wordmark=stage.querySelector('.v45TitleWordmark');
  if(wordmark){
    const tiny=wordmark.querySelector('small');if(tiny)tiny.textContent='BITÁCORA DE AGNES · EXPERIMENTO 001';
    const motto=wordmark.querySelector('em');if(motto)motto.textContent='Agnes dijo «confía en mí». Kaien ya va por el universo 26.';
  }
  const prompt=document.getElementById('pressStartBtn');
  if(prompt)prompt.textContent='✧ CRUZA LA GRIETA ✧';
  const caption=stage.querySelector('.titleEdgeText');
  if(caption)caption.textContent='ANIME RIFT · 29 CAPÍTULOS · TODOS LOS UNIVERSOS';

  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx){window.v47TitleDebug=()=>({status:'canvas-disabled',names:cast.map(p=>p.name)});return;}
  const pi=Math.PI,reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
  const compact=window.matchMedia?.('(max-width: 900px)')?.matches||false;
  const lookup=(name)=>{
    if(name==='Kaien')return {type:'kaien',img:typeof V41_IMG!=='undefined'?V41_IMG[8]:null};
    const r=typeof roster==='undefined'?null:roster.find(p=>p.name===name);
    return {type:'roster',id:r?.id,seq:r&&typeof frames!=='undefined'?frames[r.id]?.idle:null};
  };
  const actors=cast.map(p=>({...p,frames:lookup(p.game)}));
  let draws=0,loaded=0,raf=0,running=false,last=0;
  function drawStone(x,y,r,color,t){
    const spin=Math.sin(t*.8+x*.03)*1.7;
    ctx.save();ctx.translate(x,y);
    const shine=ctx.createRadialGradient(0,-4,10,0,2,r*1.3);
    shine.addColorStop(0,color+'9c');shine.addColorStop(.45,color+'26');shine.addColorStop(1,'#15072900');
    ctx.fillStyle=shine;ctx.beginPath();ctx.ellipse(0,8,r*1.32,27,0,0,2*pi);ctx.fill();
    ctx.fillStyle='#181124d9';ctx.strokeStyle='#d7a9ff70';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(-r*.93,4);ctx.lineTo(-r*.72,-11);ctx.lineTo(-r*.14,-17);ctx.lineTo(r*.41,-12);ctx.lineTo(r*.94,-1);ctx.lineTo(r*.72,10);ctx.lineTo(-r*.54,12);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle=color+'bc';ctx.lineWidth=2.7;ctx.beginPath();ctx.ellipse(0,-4,r*.7,8+spin,0,0,2*pi);ctx.stroke();
    ctx.strokeStyle='#f0d9ff4d';ctx.lineWidth=1;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(i*r*.4,-11);ctx.lineTo(i*r*.47+8,1);ctx.lineTo(i*r*.43-3,10);ctx.stroke();
    }
    ctx.restore();
  }
  function drawActor(p,t){
    const bob=reduce?0:Math.sin(t*2.4+p.x*.019)*3;
    const x=p.x,y=p.y+bob;
    const aura=ctx.createRadialGradient(x,y-110,7,x,y-110,155);
    aura.addColorStop(0,p.c+'45');aura.addColorStop(.45,p.c+'17');aura.addColorStop(1,p.c+'00');
    ctx.fillStyle=aura;ctx.fillRect(x-170,y-280,340,330);
    const source=p.frames;
    let image=null,sx=0,sy=0,sw=136,sh=138;
    if(source.type==='kaien'){
      image=source.img;
      const n=reduce?0:Math.floor(t*5.5)%6;
      sx=(n%6)*136;sy=Math.floor(n/6)*138;
    } else if(source.seq?.length){
      const n=reduce?0:Math.floor(t*6+p.x*.07)%source.seq.length;
      const fr=source.seq[n];image=fr?.[0]||null;
      if(fr&&fr.length>=8){sx=fr[4];sy=fr[5];sw=fr[6];sh=fr[7]}
      else if(fr){sw=fr[2]||image?.naturalWidth||136;sh=fr[3]||image?.naturalHeight||138;}
    }
    if(image?.naturalWidth){
      const w=136*p.size,h=138*p.size;
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.shadowColor=p.c+'a5';ctx.shadowBlur=p.hero?22:13;
      ctx.drawImage(image,sx,sy,sw,sh,x-w*.5,y-h,w,h);
      ctx.restore();loaded++;
    }else{
      // An unobtrusive placeholder while embedded atlases finish decoding.
      ctx.save();ctx.strokeStyle=p.c+'7d';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(x,y-80,30,0,2*pi);ctx.stroke();
      ctx.strokeStyle=p.c+'44';ctx.beginPath();ctx.moveTo(x,y-50);ctx.lineTo(x,y-8);ctx.stroke();ctx.restore();
    }
  }
  function paint(t){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    loaded=0;
    ctx.save();ctx.strokeStyle='#d597ff43';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(28,435);ctx.bezierCurveTo(236,462,432,451,520,448);ctx.bezierCurveTo(654,449,768,457,983,432);ctx.stroke();
    ctx.restore();
    for(const p of actors)drawStone(p.x,p.y+3,p.hero?84:66,p.c,t);
    for(const p of actors)drawActor(p,t);
    const sparkCount=reduce?9:23;
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<sparkCount;i++){
      const x=(i*159.77+43)%980;
      const y=reduce?(i*73)%440:(i*79.35-t*8*(.5+i%3)+14000)%455;
      const blink=reduce?.45:.18+.28*Math.sin(t*2.7+i*1.7)**2;
      ctx.globalAlpha=blink;ctx.fillStyle=i%2?'#f6deff':'#a2d9ff';
      ctx.beginPath();ctx.arc(x,y,1.3+(i%3)*.65,0,2*pi);ctx.fill();
    }
    ctx.restore();draws++;
  }
  function tick(ms){
    if(!running)return;
    if(document.hidden||!screen.classList.contains('active')){running=false;raf=0;return;}
    const step=compact||(typeof cfg!=='undefined'&&cfg.quality==='low')?1000/24:1000/35;
    if(!last||ms-last>=step){last=ms;paint(ms/1000)}
    if(!reduce)raf=requestAnimationFrame(tick);else{running=false;raf=0;}
  }
  function begin(){
    if(document.body.classList.contains('v60'))return;
    if(running||document.hidden||!screen.classList.contains('active'))return;
    running=true;last=0;raf=requestAnimationFrame(tick);
  }
  const observer=new MutationObserver(begin);
  observer.observe(screen,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',begin);
  for(const p of actors){
    const images=p.frames.type==='kaien'?[p.frames.img]:(p.frames.seq||[]).map(f=>f[0]);
    images.forEach(img=>{if(img&&!img.complete)img.addEventListener('load',()=>{if(reduce)paint(0);else begin()},{once:true});});
  }
  begin();
  window.v47TitleDebug=()=>({version:'046.1',names:actors.map(p=>p.name),atlasIds:actors.map(p=>p.frames.id??null),
    loadedSprites:loaded,framesDrawn:draws,active:screen.classList.contains('active'),reducedMotion:reduce,
    canvas:[canvas.width,canvas.height],usesPortraitImages:false});
})();

/* V46.1 carousel rescue. Decode-on-demand foreground images paint themselves
   without waiting for a canvas thumbnail to be manually refreshed. */
(function animeRiftV47Stages(){
  'use strict';
  const gallery=document.getElementById('stageThumbs');
  if(!gallery)return;
  function getStageArt(index){
    if(index>=4&&index<12&&typeof v35OriginalArenas!=='undefined'){
      const painted=v35OriginalArenas[index-4];
      if(painted?.src)return painted;
    }
    if(typeof v28StageArt!=='undefined')return v28StageArt[index]||null;
    return null;
  }
  function fixGallery(){
    const images=[];
    [...gallery.children].forEach((thumb,index)=>{
      const art=getStageArt(index);
      if(!art?.src)return;
      let img=thumb.querySelector('.v47StageThumbArt');
      if(!img){
        img=document.createElement('img');
        img.className='v47StageThumbArt';
        img.loading=index<6?'eager':'lazy';
        img.decoding='async';
        img.draggable=false;
        img.alt='';img.setAttribute('aria-hidden','true');
        img.addEventListener('error',()=>img.remove(),{once:true});
        const name=thumb.querySelector('span');
        thumb.insertBefore(img,name||null);
      }
      if(img.src!==art.src)img.src=art.src;
      images.push(index);
    });
    const current=typeof stage!=='undefined'?stage:0;
    const art=getStageArt(current);
    const diagram=document.getElementById('platDiagram');
    if(diagram&&art?.src){
      diagram.classList.add('v47ArtDiagram');
      diagram.style.backgroundImage=`linear-gradient(180deg,#0a0f2bb0,#11102c8c),url("${art.src}")`;
    }
    return images;
  }
  if(typeof renderStageScreen==='function'){
    const original=renderStageScreen;
    renderStageScreen=function(...args){
      const result=original.apply(this,args);
      fixGallery();
      return result;
    };
  }
  fixGallery();
  window.v47StageDebug=()=>({
    thumbnails:gallery.children.length,
    painted:[...gallery.children].filter(t=>!!t.querySelector('.v47StageThumbArt')).length,
    list:fixGallery()
  });
})();

