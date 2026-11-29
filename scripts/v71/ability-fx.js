/* Anime Rift V72.1 — effects keyed to each fighter's existing moveset.
 * No health, cooldown, hitbox or network state is changed. */
(() => {
  'use strict';
  if (window.AnimeRiftAbilityFX) return;
  const themes=[
    {hint:/gojo|infinito|vacío ilimitado/i,kind:'void',col:'#9bf1ff'},
    {hint:/subaru|satella|sombras/i,kind:'shadow',col:'#bf80f3'},
    {hint:/rem|hielo|escarcha|crio|ice/i,kind:'ice',col:'#9dd9ff'},
    {hint:/sukuna|maldici|corte negro/i,kind:'curse',col:'#e06c9d'},
    {hint:/naruto|rasengan|chakra/i,kind:'wind',col:'#ffbb70'},
    {hint:/rayo|electric|lightning|trueno|volt/i,kind:'bolt',col:'#ffd66d'},
    {hint:/flor|sakura|petalo|pastel|dulce/i,kind:'flower',col:'#f8a7d0'},
    {hint:/fuego|llama|flama|inferno|fire/i,kind:'flame',col:'#ffa26d'},
  ];
  const counts={ability:0,ultimate:0,passiveReady:0};
  function identity(f){
    const r=f?.r||roster[f?.id]||{};
    const subject=[r.name,r.style,...(r.moves||[])].join(' ');
    const theme=themes.find(row=>row.hint.test(subject));
    return theme || {kind:['arc','diamond','star','wave','nova'][Math.abs(f?.id||0)%5],col:r.col||'#be91fa'};
  }
  function line(ctx,x1,y1,x2,y2) {
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function runes(ctx,kind,t,low) {
    const n=low?4:8;
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n+t*.6;
      const rx=Math.cos(a)*66,ry=Math.sin(a)*78;
      ctx.save();ctx.translate(rx,ry);ctx.rotate(a);
      if(kind==='ice'||kind==='star'){
        line(ctx,-7,0,7,0);line(ctx,0,-7,0,7);
        if(!low){line(ctx,-5,-5,5,5);line(ctx,-5,5,5,-5);}
      }else if(kind==='flower'){
        ctx.beginPath();ctx.ellipse(0,0,5,10,a,0,Math.PI*2);ctx.stroke();
      }else if(kind==='bolt'){
        line(ctx,-4,-9,3,-1);line(ctx,3,-1,-2,7);line(ctx,-2,7,7,0);
      }else if(kind==='shadow'||kind==='curse'){
        line(ctx,-7,-4,0,8);line(ctx,0,8,7,-4);
      }else{
        ctx.strokeRect(-3,-3,6,6);
      }
      ctx.restore();
    }
  }
  const original=drawSprite;
  drawSprite=function v72AbilityEffects(ctx,f,x,y,scale,t) {
    const ready=f&&f.hp>0&&f.energy>=99.9&&!f.guard&&f.anim<=0;
    const casting=f&&f.hp>0&&f.anim>0&&f.kind>=1;
    if(!ready&&!casting)return original(ctx,f,x,y,scale,t);
    const low=cfg.quality==='low',theme=identity(f);
    const progress=casting?Math.max(0,Math.min(1,1-f.anim/[.3,.6,.68,1.02][f.kind])):0;
    const ultimate=casting&&f.kind===3,centerY=y-75;
    ctx.save();ctx.translate(x,centerY);
    ctx.strokeStyle=theme.col;
    ctx.fillStyle=theme.col;
    if(ready){
      counts.passiveReady++;
      ctx.globalAlpha=.34;
      ctx.lineWidth=2;
      for(let i=0;i<3;i++){
        const a=t*.9+i*2*Math.PI/3;
        ctx.fillRect(Math.cos(a)*35-2,Math.sin(a)*55-2,4,4);
      }
    }
    if(casting){
      counts.ability++;
      const pulse=Math.sin(progress*Math.PI),radius=ultimate?66+28*pulse:47+12*pulse;
      ctx.globalAlpha=(ultimate?.38:.22)*pulse*(cfg.reduceFlash?.65:1);
      ctx.lineWidth=ultimate?4:2.5;
      ctx.beginPath();ctx.ellipse(0,0,radius,radius*1.13,0,0,Math.PI*2);ctx.stroke();
      if(ultimate){
        counts.ultimate++;
        ctx.globalAlpha=.30*pulse;
        ctx.lineWidth=2.3;
        runes(ctx,theme.kind,t,low);
        ctx.beginPath();ctx.ellipse(0,0,radius*.6,radius*1.3,t*.23,0,Math.PI*2);ctx.stroke();
      }else if(!low){
        // Power 1 & 2 anticipate in the fighter's facing direction.
        ctx.globalAlpha=.32*pulse;ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(f.face*31,-7,24,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
      }
    }
    ctx.restore();
    return original(ctx,f,x,y,scale,t);
  };
  window.AnimeRiftAbilityFX=Object.freeze({
    version:'72.1',kindFor:f=>identity(f).kind,
    counters:()=>({...counts}),
  });
})();
