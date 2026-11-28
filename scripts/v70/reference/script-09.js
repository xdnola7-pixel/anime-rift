
/* Anime Rift V58: character-specific, weapon-readable Z/X motion accents. */
(function animeRiftV58Signatures(){
  'use strict';
  // These named signatures sit on top of each character's own atlas frames.
  // All other roster members receive a deterministic, individual signature
  // based on their element, palette, skill and name. No mechanics are cloned.
  const bespoke={
    'Riyo':'scissors','Beru':'claw','Ritsu Kageyama':'psycho',
    'Sho Suzuki':'flame','Tohka Yatogami':'blade','Origami Tobichi':'beam',
    'Oguri Cap':'dash','T.M. Opera O':'crown','Meisho Doto':'petal',
    'Rokusuke Koenji':'mirror','Near':'puzzle','Mello':'bomb',
    'Nijika Ijichi':'drum','Ryo Yamada':'bass','Ikuyo Kita':'guitar',
    'Taro Sakamoto':'pan','Shin Asakura':'radar','Nagumo':'mask',
    'Rudo':'gauntlet','Enjin':'umbrella','Zanka':'staff',
    'Genos':'beam','Garou':'martial','Rem':'ice','Gojo Satoru':'orbit',
    'Sukuna':'claw','Denji':'saw','Asta':'blade','Saitama':'gauntlet',
    'Naruto Uzumaki':'orbit','Sasuke Uchiha':'lightning',
    'Kakashi Hatake':'lightning','Monkey D. Luffy':'stretch',
    'Roronoa Zoro':'blade','Tanjiro Kamado':'water',
    'Zenitsu Agatsuma':'lightning','Hatsune Miku':'music',
    'Bocchi':'guitar','Frieren':'magic','Fern':'magic',
    'Megumin':'meteor','Kurumi Tokisaki':'clock',
    'Goku':'beam','Vegeta':'beam','Nami':'lightning',
    'Arataka Reigen':'puzzle','Sung Jinwoo':'shadow'
  };
  function hash(value){let s=2166136261;for(const letter of value)s=Math.imul((s^letter.charCodeAt(0)),16777619);return s>>>0;}
  function motif(r){
    if(bespoke[r.name])return bespoke[r.name];
    const el=String(r.element||'').toLowerCase(),style=String(r.style||'').toLowerCase();
    if(/ice|frost|hielo|criog/.test(el))return 'ice';
    if(/fire|fuego|flame|burn/.test(el))return 'flame';
    if(/bolt|shock|electric|rayo/.test(el))return 'lightning';
    if(/shadow|sombra|dark/.test(el))return 'shadow';
    if(/water|agua/.test(el))return 'water';
    if(/wind|viento/.test(el))return 'wind';
    if(/sound|music|ritmo/.test(el))return 'music';
    if(/sword|blade|espad|corte/.test(style))return 'blade';
    return ['star','blade','orbit','mirror','wave','gauntlet','magic'][hash(r.name)%7];
  }
  const profiles=new Map();
  for(const r of roster){
    const n=hash(r.name),kind=motif(r),color=r.col||'#caa2ff';
    profiles.set(r.name,{name:r.name,motif:kind,color,seed:n,
      rays:3+n%5,skew:(n%43-21)/150,tempo:.86+(n%11)*.045,
      id:r.id+':'+kind+':'+n});
  }

  function path(ctx,points,close=false){
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    if(close)ctx.closePath();
  }
  function sparks(ctx,profile,u,radius=52){
    const count=profile.rays;
    ctx.lineWidth=2.8;
    for(let i=0;i<count;i++){
      const angle=(i/count)*Math.PI*2+u*3.2*profile.tempo+profile.skew*5;
      const r=radius+(i%3)*8+u*21;
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r*.57;
      ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);
      ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke();
    }
  }
  function scissorCut(ctx,u,attack,profile){
    const spin=attack===2?u*Math.PI*1.8:u*.28;
    ctx.rotate(spin);
    const opening=(1-u)*(attack===1?.64:1.03)+.06;
    ctx.lineWidth=2;
    // Two articulated silver blades close on the rival; they are not a
    // generic glowing projectile. The circular finger holes rotate too.
    for(const side of [-1,1]){
      ctx.save();ctx.rotate(side*opening);
      ctx.fillStyle='#d7f4fb';ctx.strokeStyle='#263047';
      path(ctx,[[0,0],[105,-8],[135,0],[104,7]],true);ctx.fill();ctx.stroke();
      ctx.strokeStyle=profile.color;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(101,0);ctx.stroke();
      ctx.strokeStyle='#e5edf8';ctx.lineWidth=5;
      ctx.beginPath();ctx.ellipse(-23,side*14,13,10,0,0,Math.PI*2);ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle='#ffb19b';ctx.strokeStyle='#2e2643';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(u>.43)sparks(ctx,profile,u,80);
  }
  function music(ctx,u,profile,instrument){
    const notes=instrument==='drum'?2:instrument==='guitar'?4:instrument==='bass'?3:5;
    ctx.lineWidth=3;
    for(let i=0;i<notes;i++){
      const x=-22+i*23+u*40,y=-24-Math.sin(u*5+i*1.7)*28-(i%2)*13;
      ctx.beginPath();ctx.ellipse(x,y,8,5,-.34,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.moveTo(x+7,y-3);ctx.lineTo(x+7,y-29);
      if(i%2===0)ctx.quadraticCurveTo(x+19,y-31,x+22,y-22);
      ctx.stroke();
    }
    if(instrument==='guitar'||instrument==='bass'){
      for(let k=-1;k<=1;k++){
        ctx.globalAlpha=.33+.22*Math.sin(u*10+k*2);
        ctx.beginPath();ctx.moveTo(-32,13+k*12);ctx.quadraticCurveTo(55,13+k*13+u*37,112,13+k*12);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }else if(instrument==='drum'){
      ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(-40,-37);ctx.lineTo(42,29);
      ctx.moveTo(44,-37);ctx.lineTo(-38,30);ctx.stroke();
    }
  }
  function emblem(ctx,profile,u,attack){
    const kind=profile.motif,rad=40+u*(attack===2?65:37),count=profile.rays;
    ctx.lineWidth=4.3;ctx.lineJoin='round';ctx.lineCap='round';
    switch(kind){
      case 'scissors':scissorCut(ctx,u,attack,profile);break;
      case 'guitar':case 'bass':case 'drum':case 'music':music(ctx,u,profile,kind);break;
      case 'pan':{
        ctx.rotate(u*(attack===2?7:2.3));
        ctx.fillStyle='#b4c1d0';ctx.strokeStyle='#f7f0e7';ctx.lineWidth=5;
        ctx.beginPath();ctx.ellipse(18,0,43,31,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='#273449';ctx.beginPath();ctx.ellipse(18,0,27,20,0,0,Math.PI*2);ctx.fill();
        ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-23,0);ctx.lineTo(-94,0);ctx.stroke();
        break;
      }
      case 'umbrella':{
        ctx.rotate(u*5.5);ctx.fillStyle=profile.color;ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(-79,0);ctx.quadraticCurveTo(0,-110,79,0);
        ctx.quadraticCurveTo(50,-22,26,0);ctx.quadraticCurveTo(0,-25,-26,0);
        ctx.quadraticCurveTo(-50,-22,-79,0);ctx.fill();ctx.stroke();
        for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(i*26,0);ctx.stroke();}
        ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(0,82);ctx.stroke();break;
      }
      case 'staff':{
        ctx.rotate(-.65+u*2.5);ctx.lineWidth=9;ctx.strokeStyle='#efdcaf';
        ctx.beginPath();ctx.moveTo(-96,0);ctx.lineTo(115,0);ctx.stroke();
        ctx.strokeStyle=profile.color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(54,-9);ctx.lineTo(118,0);ctx.lineTo(54,9);ctx.stroke();break;
      }
      case 'saw':{
        ctx.rotate(u*13);ctx.fillStyle=profile.color;ctx.lineWidth=3;
        const pts=[];for(let i=0;i<24;i++){const ang=i*Math.PI/12,r=i%2?51:68;pts.push([Math.cos(ang)*r,Math.sin(ang)*r]);}
        path(ctx,pts,true);ctx.fill();ctx.stroke();
        ctx.fillStyle='#172234';ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();break;
      }
      case 'crown':{
        ctx.rotate(profile.skew);ctx.fillStyle='#ffdf8a';ctx.strokeStyle='#fff2c8';ctx.lineWidth=3;
        path(ctx,[[-72,22],[-62,-24],[-26,0],[0,-53],[25,0],[63,-25],[72,22]],true);ctx.fill();ctx.stroke();
        ctx.fillStyle='#8b5fee';for(const x of [-33,0,33]){ctx.beginPath();ctx.arc(x,15,7,0,Math.PI*2);ctx.fill();}break;
      }
      case 'petal':{
        // Meisho Doto gets a moving shower of flower petals, rather than
        // the default faceted projectile used by other characters.
        for(let i=0;i<count+4;i++){
          const phase=u*7+i*2.5,travel=22+i*13;
          ctx.save();ctx.translate(Math.sin(phase)*travel,-42+u*145-(i%4)*24);
          ctx.rotate(phase);ctx.fillStyle=i%2?'#fff0f4':profile.color;
          ctx.beginPath();ctx.ellipse(0,0,6+i%4,13+i%6,.4,0,Math.PI*2);ctx.fill();ctx.restore();
        }
        break;
      }
      case 'gauntlet':{
        // A punch burst with four distinct knuckles for Rudo/Saitama.
        for(let n=0;n<4;n++){
          const y=(n-1.5)*18;
          ctx.lineWidth=7;ctx.beginPath();ctx.arc(43+u*67,y,14,0,Math.PI*2);ctx.stroke();
        }
        ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-25,0);ctx.lineTo(45+u*67,0);ctx.stroke();
        sparks(ctx,profile,u,45);break;
      }
      case 'dash':{
        for(let n=0;n<7;n++){
          ctx.lineWidth=2+n%3;ctx.beginPath();
          ctx.moveTo(-95-(n%3)*27,-43+n*13);
          ctx.lineTo(48+u*(90+n*8),-43+n*13);ctx.stroke();
        }
        // Oguri's fast footwork reads as racing hoofstep rings.
        for(let n=0;n<3;n++){ctx.beginPath();ctx.ellipse(-50+n*70+u*35,40,15,6,0,0,Math.PI*2);ctx.stroke();}
        break;
      }
      case 'psycho':case 'orbit':case 'radar':case 'clock':case 'magic':{
        ctx.rotate(u*(attack===2?-3:3));
        for(let n=0;n<3;n++){ctx.lineWidth=2+n;ctx.beginPath();ctx.ellipse(0,0,rad-n*12,(rad-n*12)*.72,n*1.1,0,Math.PI*2);ctx.stroke();}
        if(kind==='clock'){ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(22,-35);ctx.moveTo(0,0);ctx.lineTo(-28,3);ctx.stroke();}
        else if(kind==='psycho'||kind==='radar')sparks(ctx,profile,u,rad*.8);
        break;
      }
      case 'puzzle':case 'mirror':case 'mask':{
        ctx.rotate(u*4);
        for(let i=0;i<count;i++){
          const ang=i*Math.PI*2/count,x=Math.cos(ang)*rad,y=Math.sin(ang)*rad*.75;
          ctx.save();ctx.translate(x,y);ctx.rotate(ang+u*2);
          ctx.strokeRect(-13,-13,26,26);
          ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(11,0);ctx.moveTo(0,-11);ctx.lineTo(0,11);ctx.stroke();ctx.restore();
        }break;
      }
      case 'claw':case 'shadow':case 'blade':case 'martial':case 'water':case 'wind':case 'stretch':case 'wave':{
        ctx.lineWidth=kind==='claw'?7:kind==='blade'?9:5;
        for(let i=0;i<(kind==='claw'?3:count);i++){
          const y=(i-(count-1)/2)*17-profile.skew*13;
          ctx.beginPath();ctx.moveTo(-77,y+39);
          ctx.quadraticCurveTo(21+u*16,y-74,104+u*28,y+14);ctx.stroke();
        }
        if(kind==='wind'||kind==='water')sparks(ctx,profile,u,rad);break;
      }
      case 'ice':case 'lightning':case 'flame':case 'meteor':case 'beam':case 'bomb':
      default:{
        for(let i=0;i<count;i++){
          const ang=i*Math.PI*2/count+u*(attack===2?4:2),long=rad+(i%3)*14;
          ctx.save();ctx.rotate(ang);
          if(kind==='ice')path(ctx,[[0,-7],[long*.9,-17],[long+20,0],[long*.9,17],[0,7]],true);
          else if(kind==='lightning')path(ctx,[[0,-4],[long*.35,-16],[long*.6,4],[long*.8,-13],[long+12,0]],false);
          else if(kind==='flame'||kind==='meteor')path(ctx,[[0,0],[long*.45,-18],[long+16,-8],[long*.78,10],[long*.22,15]],true);
          else if(kind==='beam'||kind==='dash')path(ctx,[[0,-2],[long+30,-3],[long+30,3],[0,2]],true);
          else path(ctx,[[0,0],[long-8,-9],[long+14,0],[long-8,9]],true);
          if(i%2===0){ctx.fillStyle=profile.color;ctx.fill();}ctx.stroke();ctx.restore();
        }break;
      }
    }
  }
  function paint(ctx,f,x,y){
    if(!active||ko)return;
    if(window.AnimeRiftV60Combat){const cast=f?.v58Cast;
      if(cast&&cast.remaining>0)window.AnimeRiftV60Combat.paint(ctx,f,x,y,cast);return;}
    const cast=f?.v58Cast;
    if(!cast||cast.remaining<=0)return;
    const profile=profiles.get(f.r?.name);
    if(!profile)return;
    const u=Math.min(1,1-cast.remaining/cast.life);
    const opacity=Math.min(1,u*4,(1-u)*3);
    ctx.save();
    ctx.globalAlpha=opacity*(cfg.quality==='low'?.72:.91);
    ctx.translate(x+f.face*(54+u*(cast.skill===1?39:18)),y-78+(cast.skill===2?Math.sin(u*6)*11:0));
    ctx.scale(f.face,1);
    ctx.strokeStyle=profile.color;ctx.fillStyle=profile.color;
    ctx.shadowColor=profile.color;ctx.shadowBlur=cfg.quality==='low'?0:12;
    ctx.rotate(profile.skew+u*profile.tempo*.35);
    emblem(ctx,profile,u,cast.skill);
    ctx.restore();
  }

  const oldAttack=attack;
  attack=function(a,b,k){
    const succeeded=oldAttack(a,b,k);
    if(succeeded&&(k===1||k===2)&&a?.r&&profiles.has(a.r.name)){
      a.v58Cast={skill:k,life:k===1?.63:.79,remaining:k===1?.63:.79};
    }
    return succeeded;
  };
  const oldPhysics=v28AfterPhysics;
  v28AfterPhysics=function(dt){
    oldPhysics(dt);
    for(const actor of [p,e])if(actor?.v58Cast){
      actor.v58Cast.remaining=Math.max(0,actor.v58Cast.remaining-Math.min(.10,Math.max(0,dt)));
    }
  };
  const oldDraw=drawSprite;
  drawSprite=function(ctx,f,x,y,scale,t){oldDraw(ctx,f,x,y,scale,t);paint(ctx,f,x,y);};

  window.AnimeRiftSignatures=Object.freeze({
    get(name){const p=profiles.get(name);return p?{...p}:null},
    count:profiles.size,
    unique:new Set([...profiles.values()].map(p=>p.id)).size,
    active(){return [p,e].filter(f=>f?.v58Cast?.remaining>0).map(f=>f.r.name)}
  });
})();

