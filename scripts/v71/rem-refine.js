/* V72.1 — Rem: eight crisp pixel poses + an actual ice-wall guard silhouette.
 * Rendering-only. Classic damage, special attacks and story stats are untouched. */
(() => {
  'use strict';
  if(window.AnimeRiftRemRefine)return;
  const image=new Image();
  image.decoding='async';
  image.src='v71/rem-8frame.webp';
  const originalClassic=drawSprite;
  const originalStory=v41DrawEnemy;
  let replaced=0,fallbacks=0;
  const available=()=>image.complete && !!image.naturalWidth && !!image.naturalHeight;

  function choose(f,t,story=false){
    if(f.stun>0)return 7;
    if(f.anim>0){
      if(f.kind===0)return f.anim>.16?4:5;
      return -1; // keep original unique H1/H2/ult sprite choreography
    }
    if(f.guard)return 6;
    if(!f.grounded)return 3;
    const velocity=story?Math.abs(f.vx||0)>65:
      (Math.abs(f.move||0)>.12 || Math.abs(f.vx||0)>90);
    if(velocity)return 2;
    return Math.floor(t*2.4)%2;
  }

  function paint(ctx,f,x,y,scale,t,frame) {
    const fw=image.naturalWidth/4,fh=image.naturalHeight/2;
    const size=scale*.39;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale((f.face||1)*(f.sqX||1),f.sqY||1);
    ctx.imageSmoothingEnabled=false;
    if(f.invuln>0 && Math.floor(t*20)%3===0)ctx.globalAlpha=.76;
    else if(f.flash>0)ctx.filter='brightness(1.65)';
    if(f.dash>0){
      ctx.save();ctx.globalAlpha=.19;
      ctx.drawImage(image,(frame%4)*fw,Math.floor(frame/4)*fh,fw,fh,
        -fw*size*.47-(f.face||1)*24,-fh*size*.95,fw*size,fh*size);
      ctx.restore();
    }
    ctx.drawImage(image,(frame%4)*fw,Math.floor(frame/4)*fh,fw,fh,
      -fw*size*.47,-fh*size*.95,fw*size,fh*size);
    ctx.restore();
  }

  drawSprite=function v72RemClassic(ctx,f,x,y,scale,t){
    if(!f || f.id!==1 || f.hp<=0 || !available() ||
       (typeof ko!=='undefined' && ko?.loser===f)) {
      fallbacks++;return originalClassic(ctx,f,x,y,scale,t);
    }
    const frame=choose(f,t);
    if(frame<0){fallbacks++;return originalClassic(ctx,f,x,y,scale,t);}
    replaced++;
    return paint(ctx,f,x,y,scale,t,frame);
  };
  v41DrawEnemy=function v72RemStory(ctx,f,t){
    if(!f||f.id!==1||f.hp<=0||!available()||f.expert){
      return originalStory(ctx,f,t);
    }
    const frame=choose(f,t,true);
    if(frame<0)return originalStory(ctx,f,t);
    replaced++;
    return paint(ctx,f,f.x,f.y,3.54,t,frame);
  };
  window.AnimeRiftRemRefine=Object.freeze({
    version:'72.1',sheet:'v71/rem-8frame.webp',
    get loaded(){return available();},
    stats:()=>({newFrames:replaced,originalFrames:fallbacks}),
  });
})();
