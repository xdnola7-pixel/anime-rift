
/* V46.3 — chibi Agnes waits at loading; redesigned select and Duel Neon HUD.
   All fighter portraits, animations and health values use existing game state. */
(function animeRiftV49(){
  'use strict';
  document.body.classList.add('v49');
  document.title='Anime Rift';
  const debug={loader:false,selection:false,storyHud:false,duelHud:true};

  function installAgnesLoader(){
    const screen=document.getElementById('v45LoadScreen');
    const glyph=screen?.querySelector('.v45LoadGlyph');
    if(!screen||!glyph||typeof paintPixelFighter!=='function')return;
    const agnes=roster.findIndex(f=>f.name==='Agnes Tachyon');
    if(agnes<0)return;
    const canvas=document.createElement('canvas');
    canvas.id='v49AgnesLoader';canvas.width=256;canvas.height=256;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Agnes Tachyon chibi animada');
    glyph.replaceChildren(canvas);
    const description=screen.querySelector('.v45LoadCore>p');
    if(description)description.textContent='PREPARANDO LA SIGUIENTE GRIETA';
    const ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)return;
    let last=-1000;
    function animate(ms){
      if(!screen.isConnected||screen.classList.contains('finished'))return;
      requestAnimationFrame(animate);
      if(ms-last<1000/30)return;last=ms;
      const t=ms/1000,stance=t%6.6;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,256,256);
      ctx.save();ctx.translate(128,124);
      ctx.strokeStyle='#d3a1ff66';ctx.lineWidth=1.5;
      for(let i=0;i<3;i++){
        ctx.save();ctx.rotate(t*.12+i*1.6);
        ctx.beginPath();ctx.ellipse(0,0,83+i*10,83+i*10,0,0,Math.PI*1.84);ctx.stroke();ctx.restore();
      }
      ctx.restore();
      const state=stance<3.2?'idle':stance<4.8?'walk':'combat_idle';
      const loaded=paintPixelFighter(ctx,agnes,128,222,164,t,{state,effects:false});
      if(!loaded){
        // Animated fallback while the sprite atlas is still being decoded.
        ctx.save();ctx.globalAlpha=.55+.2*Math.sin(t*2);ctx.strokeStyle='#eabfff';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(128,115,50,-Math.PI*.7,t*1.2%(Math.PI*2));ctx.stroke();ctx.restore();
      }
    }
    requestAnimationFrame(animate);
    debug.loader=true;
  }

  function installSelection(){
    const layout=document.querySelector('#screen-char .charLayout');
    const center=layout?.querySelector('.charCenter');
    if(!center||layout.querySelector('.v49VsSigil'))return;
    const versus=document.createElement('div');versus.className='v49VsSigil';
    versus.textContent='VS';versus.setAttribute('aria-hidden','true');layout.append(versus);
    const detail=document.createElement('details');detail.className='v49Dossier';
    const summary=document.createElement('summary');summary.textContent='FICHA DE COMBATE · ESTADÍSTICAS Y MAESTRÍA';
    const content=document.createElement('div');content.className='v49DossierContent';
    for(const selector of ['#charMasteryCard','#charStats','#charMoves','.balanceNote','.pixelPreviewWrap']){
      const node=center.querySelector(selector);if(node)content.append(node);
    }
    detail.append(summary,content);center.append(detail);
    // Keep keyboard access and focus on the selected fighter instead of moving
    // focus to the top of the long roster after every render.
    summary.setAttribute('aria-label','Abrir o cerrar ficha del luchador seleccionado');
    if(typeof renderCharScreen==='function')renderCharScreen();
    debug.selection=true;
  }

  function installStoryLife(){
    const boxes=document.querySelectorAll('#screen-story .v41-hpbox');
    if(boxes.length<2||typeof v41Hud!=='function')return;
    for(const box of boxes){
      const bar=box.querySelector('.v41-hpbar'),fill=bar?.querySelector('i');
      if(!bar||!fill||bar.querySelector('.v49StoryTrail'))continue;
      const trail=document.createElement('i');trail.className='v49StoryTrail';
      trail.style.width='100%';bar.insertBefore(trail,fill);
      const meter=document.createElement('div');meter.className='v49StoryMeter';
      const p=document.createElement('i');meter.append(p);box.append(meter);
    }
    const original=v41Hud;
    v41Hud=function(...args){
      const result=original.apply(this,args),f=v41Fight;
      if(!f)return result;
      const hero=f.hero;
      const enemy=f.enemies.filter(x=>x.hp>0).sort((a,b)=>Math.abs(a.x-hero.x)-Math.abs(b.x-hero.x))[0]||null;
      boxes.forEach((box,i)=>{
        const trail=box.querySelector('.v49StoryTrail');
        const meter=box.querySelector('.v49StoryMeter>i');
        if(trail)trail.style.width=`${Math.max(0,Math.min(100,i===0?hero.hp/hero.maxHp*100:enemy?enemy.hp/enemy.maxHp*100:0))}%`;
        if(meter)meter.style.width=i===0?`${Math.max(0,Math.min(100,hero.ultMeter||0))}%`:'0%';
        box.classList.toggle('v49InDanger',i===0?hero.hp/hero.maxHp<.2:!!enemy&&enemy.hp/enemy.maxHp<.2);
      });
      return result;
    };
    debug.storyHud=true;
  }

  for(const fn of [installAgnesLoader,installSelection,installStoryLife]){
    try{fn()}catch(e){console.error('Anime Rift V46.3:',e)}
  }
  window.v49Debug=()=>({...debug,agnes:roster.findIndex(f=>f.name==='Agnes Tachyon'),characters:roster.length});
})();

/* Canvas-native competitive health HUD, coordinates follow the 1280x720 arena.
   Drawn in the game canvas so mobile object-fit never misaligns the health bars. */
window.v49DrawTopHud=function v49DrawTopHud(now){
  if(typeof p==='undefined'||!p||!e)return;
  const t=now/1000;
  const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
  function polygon(x,y,w,h,reversed){
    c.beginPath();
    if(reversed){c.moveTo(x+13,y);c.lineTo(x+w,y);c.lineTo(x+w-11,y+h);c.lineTo(x,y+h);}
    else{c.moveTo(x,y);c.lineTo(x+w-13,y);c.lineTo(x+w,y+h);c.lineTo(x+11,y+h);}
    c.closePath();
  }
  for(const [index,f] of [p,e].entries()){
    const right=index===1;
    const accent=right?'#ffa7ca':'#8eeeff';
    const deep=right?'#ed4d83':'#1bbce4';
    const pale=right?'#ffd2df':'#e5ffff';
    const portX=right?1180:18,portY=16,portSize=82;
    const x=right?735:113,w=432,y=31,h=29;
    c.save();
    // Die-cut portrait with original hand-animated pixel atlas frame.
    c.shadowColor=accent;c.shadowBlur=f.exprType==='hurt'?22:7;
    polygon(portX-3,portY-3,portSize+6,portSize+6,right);
    c.fillStyle='#11132b';c.fill();c.strokeStyle=accent;c.lineWidth=2.4;c.stroke();
    c.shadowBlur=0;
    c.save();polygon(portX+2,portY+2,portSize-4,portSize-4,right);c.clip();
    const sprite=frames[f.id]?.idle?.[0];
    if(sprite?.[0]?.complete&&sprite[0].naturalWidth){
      c.imageSmoothingEnabled=false;
      const size=Math.min((portSize-4)/sprite[2],(portSize-4)/sprite[3]);
      const sw=sprite[2]*size,sh=sprite[3]*size;
      if(right){c.translate(portX+portSize,portY);c.scale(-1,1);
        blitFrame(c,sprite,(portSize-sw)*.5,(portSize-sh)*.5,sw,sh)}
      else blitFrame(c,sprite,portX+(portSize-sw)*.5,portY+(portSize-sh)*.5,sw,sh);
    }
    if(f.exprType==='hurt'||f.exprType==='broken'){
      c.fillStyle='#ff3f6555';c.fillRect(portX,portY,portSize,portSize);
    }
    c.restore();
    // Angled metal HP housing with real, delayed damage and directional fill.
    c.shadowColor=accent;c.shadowBlur=9;
    polygon(x-5,y-5,w+10,h+10,right);c.fillStyle='#090b19eb';c.fill();
    c.strokeStyle=accent;c.lineWidth=2;c.stroke();c.shadowBlur=0;
    c.save();polygon(x,y,w,h,right);c.clip();
    c.fillStyle='#1b1935';c.fillRect(x,y,w,h);
    const trail=w*clamp((f.hpTrail??f.hp)/MAX_HP);
    const live=w*clamp(f.hp/MAX_HP);
    c.fillStyle='#fff1dc';
    c.fillRect(right?x+w-trail:x,y,trail,h);
    const grad=c.createLinearGradient(x,y,x+w,y);
    if(f.hp/MAX_HP<.23){grad.addColorStop(0,'#f43c6c');grad.addColorStop(1,'#ff975c')}
    else if(right){grad.addColorStop(0,'#ffbfd3');grad.addColorStop(.65,'#ff7fa7');grad.addColorStop(1,'#e64a81')}
    else{grad.addColorStop(0,'#21bce8');grad.addColorStop(.55,'#50e1f6');grad.addColorStop(1,'#bafaff')}
    c.fillStyle=grad;c.fillRect(right?x+w-live:x,y,live,h);
    c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(x,y,w,5);c.globalAlpha=1;
    c.strokeStyle='#100b2b55';c.lineWidth=1;
    for(let k=1;k<4;k++){const bx=x+w*k/4;c.beginPath();c.moveTo(bx,y+2);c.lineTo(bx,y+h-2);c.stroke()}
    c.restore();
    // Names sit above the gauge; all sizes stay legible on 16:9 phones.
    c.font='italic 900 16px Georgia,serif';c.fillStyle='#fff2df';c.textAlign=right?'right':'left';
    c.shadowColor='#090514';c.shadowBlur=5;
    const name=String(f.r?.name||'LUCHADOR').toUpperCase();
    c.fillText(name,right?x+w-6:x+6,y-10,w*.75);
    c.font='900 15px monospace';c.fillStyle='#0b1025';c.shadowBlur=0;
    c.textAlign=right?'left':'right';
    c.fillText(`${Math.ceil(Math.max(0,f.hp))} / ${MAX_HP}`,right?x+17:x+w-15,y+20);
    // Guard line, energy bar, and readiness pips.
    const guardW=320,gx=right?x+w-guardW:x;
    c.fillStyle='#0d0b24';c.fillRect(gx,y+35,guardW,6);
    c.fillStyle=f.guardLock>0?'#ff4a83':'#8cf7d9';
    const g=guardW*clamp(f.guardHp/100);
    c.fillRect(right?gx+guardW-g:gx,y+35,g,6);
    const energyW=244,ex=right?x+w-energyW:x,ey=y+48;
    c.fillStyle='#0c0b28';c.fillRect(ex,ey,energyW,13);
    c.strokeStyle=f.energy>=100?'#ffdc92':'#966bd7';c.lineWidth=1.3;c.strokeRect(ex,ey,energyW,13);
    const energ=energyW*clamp(f.energy/100),gradient=c.createLinearGradient(ex,ey,ex+energyW,ey);
    gradient.addColorStop(0,'#7756ec');gradient.addColorStop(1,f.energy>=100?'#ffeaa3':'#e2a0ff');
    c.fillStyle=gradient;c.fillRect(right?ex+energyW-energ:ex,ey,energ,13);
    c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(ex,ey,energyW,2);c.globalAlpha=1;
    c.font='900 9px system-ui';c.fillStyle=pale;c.textAlign=right?'left':'right';
    c.fillText(f.energy>=100?'¡ULTI LISTA!':`ENERGÍA ${Math.floor(f.energy)}%`,right?ex-12:ex+energyW+12,ey+10);
    for(let j=0;j<4;j++){
      const piX=right?x+w-24-j*29:x+j*29;
      const values=[f.cd?.[1]||0,f.cd?.[2]||0,f.dashCd||0,f.energy>=100?0:1];
      const ready=values[j]<=0;
      c.fillStyle=ready?'#39325f':'#17182b';c.strokeStyle=ready?accent:'#5f5a83';c.lineWidth=1.1;
      c.fillRect(piX,y+69,24,15);c.strokeRect(piX,y+69,24,15);
      c.font='800 9px system-ui';c.textAlign='center';c.fillStyle=ready?'#fff8e5':'#9d8fbb';
      c.fillText(['P1','P2','DS','UL'][j],piX+12,y+80);
    }
    // Smash-style percentage communicates knockback; nameplate avoids generic cards.
    const percentX=right?x+45:x+w-45,percentY=y+103;
    c.save();c.translate(percentX,percentY);
    const pop=1+Math.min(.2,f.pctPop||0)*.2;c.scale(pop,pop);
    c.textAlign='center';c.font='italic 900 33px system-ui';
    c.strokeStyle='#080817';c.lineWidth=5;c.strokeText(Math.round(f.pct||0)+'%',0,0);
    c.fillStyle=typeof pctColor==='function'?pctColor(f.pct):pale;
    c.fillText(Math.round(f.pct||0)+'%',0,0);c.restore();
    if(f.comboTime>0&&f.combo>1){
      const comboX=right?1126:154,comboY=158;
      c.beginPath();c.moveTo(comboX,comboY-32);c.lineTo(comboX+41,comboY);
      c.lineTo(comboX,comboY+32);c.lineTo(comboX-41,comboY);c.closePath();
      c.fillStyle='#110b2ae8';c.fill();c.strokeStyle=accent;c.lineWidth=2;c.stroke();
      c.textAlign='center';c.font='italic 900 30px system-ui';c.fillStyle='#ffe0ab';
      c.fillText(String(f.combo),comboX,comboY+6);
      c.font='900 9px system-ui';c.fillStyle='#fff';c.fillText('HITS',comboX,comboY+19);
    }
    c.restore();
  }
};

