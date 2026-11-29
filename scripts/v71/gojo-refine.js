/* V72.1 — Gojo's Infinity visually replaces the generic circular block sprite.
 * All gameplay maths and original special/ultimate choreography remain intact. */
(() => {
  'use strict';
  if(window.AnimeRiftGojoRefine)return;
  const image=new Image();
  image.decoding='async';
  image.src='v71/gojo-8frame.webp';
  const oldClassic=drawSprite,oldStory=v41DrawEnemy;
  let drawn=0;
  const ready=()=>image.complete&&!!image.naturalWidth&&!!image.naturalHeight;
  const isGojo=f=>/\b(gojo|satoru)\b/i.test(String(f?.r?.name||roster[f?.id]?.name||''));
  function frameOf(f,t) {
    if(f.stun>0)return 7;
    if(f.anim>0){
      if(f.kind!==0)return -1;
      return f.anim>.15?4:5;
    }
    if(f.guard)return 6;
    if(!f.grounded)return 3;
    if(Math.abs(f.move||0)>.12 || Math.abs(f.vx||0)>90)return 2;
    return Math.floor(t*2.4)%2;
  }
  function paint(ctx,f,x,y,scale,t,n){
    const w=image.naturalWidth/4,h=image.naturalHeight/2,k=scale*.39;
    ctx.save();ctx.translate(x,y);
    ctx.scale((f.face||1)*(f.sqX||1),f.sqY||1);
    ctx.imageSmoothingEnabled=false;
    if(f.invuln>0&&Math.floor(t*20)%3===0)ctx.globalAlpha=.75;
    else if(f.flash>0)ctx.filter='brightness(1.6)';
    ctx.drawImage(image,(n%4)*w,Math.floor(n/4)*h,w,h,
      -w*k*.48,-h*k*.96,w*k,h*k);
    ctx.restore();
    drawn++;
  }
  drawSprite=function v72GojoClassic(ctx,f,x,y,scale,t){
    if(!isGojo(f)||!ready()||f.hp<=0||
      (typeof ko!=='undefined'&&ko?.loser===f))return oldClassic(ctx,f,x,y,scale,t);
    const frame=frameOf(f,t);
    if(frame<0)return oldClassic(ctx,f,x,y,scale,t);
    return paint(ctx,f,x,y,scale,t,frame);
  };
  v41DrawEnemy=function v72GojoStory(ctx,f,t) {
    if(!isGojo(f)||!ready()||f.hp<=0||f.expert)return oldStory(ctx,f,t);
    const frame=frameOf(f,t);
    if(frame<0)return oldStory(ctx,f,t);
    return paint(ctx,f,f.x,f.y,3.54,t,frame);
  };
  window.AnimeRiftGojoRefine=Object.freeze({
    version:'72.1',sheet:'v71/gojo-8frame.webp',
    get loaded(){return ready();},
    stats:()=>({newFrames:drawn}),
  });
})();
