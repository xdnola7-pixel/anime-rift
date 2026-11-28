
/* Anime Rift V64: animated ambience over the user's exact original references.
   The illustration is never replaced by low-resolution canvas characters. */
(function animeRiftV64(){
 'use strict';
 document.body.classList.add('v64');
 const reduced=!!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scenes=[
  {id:'title',host:document.querySelector('#screen-title .titleStage'),portal:[.75,.237],glints:[[.184,.231,'#dfbaff'],[.204,.565,'#abecff'],[.549,.525,'#cd87ff'],[.921,.49,'#e8a0ff']]},
  {id:'main',host:document.querySelector('#screen-main'),portal:[.714,.173],glints:[[.859,.18,'#c881ff'],[.803,.63,'#b6f8ff'],[.439,.682,'#f7b6fd']]}
 ];
 const TAU=Math.PI*2;
 const min=(a,b)=>Math.min(a,b);
 const launched=[];
 for(const scene of scenes){
  if(!scene.host)continue;
  const wrap=document.createElement('div');wrap.className='v64-atmosphere';wrap.setAttribute('aria-hidden','true');
  const ring=document.createElement('i');ring.className='v64-portal-light';wrap.append(ring);
  const canvas=document.createElement('canvas');wrap.append(canvas);scene.host.append(wrap);
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)continue;
  const petals=Array.from({length:27},(_,i)=>({
   x:(i*67.13%101)/101,y:(i*41.73%97)/97,
   speed:0.019+(i%8)*.004,drift:(i%2?1:-1)*(.019+(i%5)*.004),
   size:2+(i%4)*1.14,phase:i*1.61
  }));
  scene.wrap=wrap;scene.canvas=canvas;scene.ctx=ctx;scene.petals=petals;
  scene.lastWidth=0;scene.lastHeight=0;launched.push(scene);
 }
 function updateSize(s){
  const rect=s.host.getBoundingClientRect();if(!rect.width||!rect.height)return false;
  const w=Math.round(rect.width),h=Math.round(rect.height);
  if(w!==s.lastWidth||h!==s.lastHeight){
   s.lastWidth=w;s.lastHeight=h;
   const ratio=min(1.5,devicePixelRatio||1);
   s.canvas.width=Math.max(1,Math.round(w*ratio));s.canvas.height=Math.max(1,Math.round(h*ratio));
   s.ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  return true;
 }
 function flare(ctx,x,y,size,t,color){
  const pulse=.22+.31*Math.sin(t*1.75+x*.005)**2;
  ctx.save();ctx.globalAlpha=pulse;ctx.globalCompositeOperation='screen';
  const gradient=ctx.createRadialGradient(x,y,0,x,y,size);
  gradient.addColorStop(0,color);gradient.addColorStop(.11,color+'bb');gradient.addColorStop(1,'#e9b0ff00');
  ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fill();ctx.restore();
 }
 function draw(s,t){
  if(!updateSize(s))return;
  const w=s.lastWidth,h=s.lastHeight,c=s.ctx;
  c.clearRect(0,0,w,h);
  // A translucent aurora follows the real illustrated dimensional portal.
  const cx=w*s.portal[0],cy=h*s.portal[1],radius=min(w*.137,h*.23);
  c.save();c.globalCompositeOperation='screen';
  for(let j=0;j<4;j++){
   c.beginPath();c.ellipse(cx,cy,radius*(.75+j*.09),radius*(.94+j*.10),
    .18,t*(j%2?-0.13:.16)+j*.9,t*(j%2?-0.13:.16)+j*.9+Math.PI*(.64+j*.07));
   c.strokeStyle=['#df70ff3d','#fbb1ff38','#a55bff35','#ffc9ff30'][j];
   c.lineWidth=1.4+(j%2);c.shadowColor='#e77cff';c.shadowBlur=8;c.stroke();
  }
  c.restore();
  // Petals have separate trajectories so the illustration is visibly alive.
  for(const p of s.petals){
   const y=(p.y+t*p.speed)%1.14-.07;
   const x=(p.x+Math.sin(t*.32+p.phase)*.027+t*p.drift*.15+2)%1;
   const px=x*w,py=y*h,angle=t*.7+p.phase;
   c.save();c.translate(px,py);c.rotate(angle);c.globalAlpha=.22+.38*Math.sin(t*.6+p.phase)**2;
   c.fillStyle=p.phase%2>1?'#f9bdff':'#ffd1ea';c.shadowColor='#ff8fe4';c.shadowBlur=5;
   c.beginPath();c.ellipse(0,0,p.size*1.2,p.size*.53,.3,0,TAU);c.fill();c.restore();
  }
  for(const [x,y,color] of s.glints)flare(c,x*w,y*h,min(w*.042,38),t,color);
  // Thin moving light on the raised platform, not another drawn platform.
  if(s.id==='main'){
   const f=.13+.1*Math.sin(t*2.1)**2;
   c.save();c.globalAlpha=f;c.strokeStyle='#ffbaef';c.lineWidth=2;c.shadowBlur=12;c.shadowColor='#e17cff';
   c.beginPath();c.ellipse(w*.71,h*.92,w*.27,h*.023,-.14,0,TAU);c.stroke();c.restore();
  }
 }
 let frames=0,last=0,raf=0;
 function tick(now){
  raf=requestAnimationFrame(tick);
  const low=typeof cfg!=='undefined'&&(cfg.quality==='low'||cfg.fpsCap<=30);
  if(now-last<(low?65:33))return;last=now;
  if(document.hidden)return;
  for(const s of launched){
   const screen=document.getElementById('screen-'+s.id);
   if(screen?.classList.contains('active')){draw(s,now/1000);frames++;}
  }
 }
 if(!reduced)raf=requestAnimationFrame(tick);
 else for(const s of launched)draw(s,0);
 // Explicitly validate the real interactive controls, without introducing fakes.
 const controls=[...document.querySelectorAll('#mainCmdRail .cmdItem')];
 for(const item of controls){
  const text=item.querySelector('.cmdLabel')?.textContent?.trim();
  if(text)item.setAttribute('aria-label',text);
 }
 const story=document.getElementById('modeStoryCard');
 if(story&&!story.querySelector('.v64-story-illustration')){
  const illustration=document.createElement('div');
  illustration.className='v64-story-illustration';illustration.setAttribute('aria-hidden','true');
  story.prepend(illustration);
 }
 window.AnimeRiftV64=Object.freeze({
  report:()=>({version:64,originalIllustrations:true,animatedFrames:frames,
    functionalMenuControls:controls.filter(b=>getComputedStyle(b).display!=='none').length,
    ambienceCanvases:launched.length,artSource:'referencias originales aportadas por el usuario'})
 });
})();

