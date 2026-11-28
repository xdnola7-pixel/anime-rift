
/* Anime Rift V66 — weapon-led M1 motion sheets, grounded impact trails and Kaien scythe choreography. */
(function animeRiftPersonalM1(){
  'use strict';
  // Each entry: character, combat silhouette, first strike, follow-up, finisher.
  // The three motions alter real attack timing, hit range, impact pose and art.
  const performances=[
    ['Waguri','candy','tap','sweep','burst'],
    ['Rem','flail','sweep','reverse','spin'],
    ['Agnes Tachyon','science','mark','tap','burst'],
    ['Gojo Satoru','spatial','pulse','thrust','burst'],
    ['Sukuna','claws','swipe','cross','slam'],
    ['Yuji Itadori','fists','tap','hook','crush'],
    ['Maki Zenin','polearm','thrust','reverse','spin'],
    ['Denji','saw','sweep','dash','spin'],
    ['Asta','greatsword','slam','reverse','cross'],
    ['Subaru Natsuki','fists','tap','reverse','dash'],
    ['Frieren','magic','mark','pulse','burst'],
    ['Fern','magic','thrust','mark','rain'],
    ['Emilia','frost','tap','sweep','rain'],
    ['Kurumi Tokisaki','clock','snipe','reverse','spin'],
    ['Alya Kujou','frost','tap','cross','burst'],
    ['Saitama','fists','tap','thrust','crush'],
    ['Deku','gauntlet','tap','rise','dash'],
    ['Bakugo','explosion','hook','burst','slam'],
    ['Reinhard','sword','thrust','sweep','rise'],
    ['Bocchi','guitar','tap','reverse','pulse'],
    ['Megumin','staff','mark','slam','burst'],
    ['Hatsune Miku','music','tap','pulse','rain'],
    ['Miku Nakano','music','tap','sweep','pulse'],
    ['Kasane Teto','music','reverse','spin','burst'],
    ['Marin Kitagawa','fists','tap','dash','spin'],
    ['Naruto Uzumaki','chakra','tap','rise','spin'],
    ['Sasuke Uchiha','lightning','thrust','reverse','dash'],
    ['Sakura Haruno','fists','tap','rise','crush'],
    ['Kakashi Hatake','kunai','thrust','cross','dash'],
    ['Itachi Uchiha','kunai','tap','reverse','mark'],
    ['Madara Uchiha','fan','sweep','spin','slam'],
    ['Goku','fists','tap','reverse','rise'],
    ['Vegeta','gauntlet','tap','cross','burst'],
    ['Gohan','fists','hook','rise','crush'],
    ['Trunks del Futuro','sword','thrust','reverse','cross'],
    ['Broly','gauntlet','slam','hook','crush'],
    ['Monkey D. Luffy','stretch','tap','thrust','spin'],
    ['Roronoa Zoro','sword','sweep','cross','spin'],
    ['Sanji','kicks','tap','rise','spin'],
    ['Nami','staff','thrust','spin','burst'],
    ['Nico Robin','hands','tap','cross','rain'],
    ['Ichigo Kurosaki','greatsword','sweep','reverse','dash'],
    ['Rukia Kuchiki','frostsword','thrust','sweep','spin'],
    ['Sosuke Aizen','sword','mark','reverse','thrust'],
    ['Orihime Inoue','shield','pulse','tap','burst'],
    ['Tanjiro Kamado','watersword','sweep','reverse','spin'],
    ['Nezuko Kamado','claws','swipe','rise','burst'],
    ['Zenitsu Agatsuma','lightningblade','mark','thrust','dash'],
    ['Shinobu Kocho','needle','thrust','dash','cross'],
    ['Kyojuro Rengoku','flamesword','sweep','rise','slam'],
    ['Momo Ayase','psychic','pulse','cross','slam'],
    ['Okarun','kicks','dash','reverse','spin'],
    ['Aira Shiratori','hair','whip','sweep','spin'],
    ['Jiji Enjoji','shadow','tap','pulse','crush'],
    ['Shigeo Kageyama','psychic','mark','pulse','burst'],
    ['Arataka Reigen','salt','tap','mark','burst'],
    ['Teruki Hanazawa','psychic','tap','spin','rain'],
    ['Sung Jinwoo','daggers','swipe','cross','dash'],
    ['Cha Hae-in','sword','thrust','rise','cross'],
    ['Light Yagami','notebook','mark','tap','pulse'],
    ['L Lawliet','notebook','tap','reverse','mark'],
    ['Misa Amane','clock','sweep','mark','pulse'],
    ['Ryuk','claws','swipe','reverse','rain'],
    ['Kiyotaka Ayanokoji','martial','tap','hook','rise'],
    ['Suzune Horikita','martial','tap','reverse','crush'],
    ['Kakeru Ryuen','fists','hook','slam','crush'],
    ['Arisu Sakayanagi','cane','mark','thrust','pulse'],
    ['Megumi Fushiguro','shadow','mark','swipe','burst'],
    ['Nobara Kugisaki','hammer','tap','slam','burst'],
    ['Yuta Okkotsu','sword','sweep','thrust','burst'],
    ['Toji Fushiguro','daggers','thrust','reverse','dash'],
    ['Ram','fan','sweep','reverse','spin'],
    ['Beatrice','magic','mark','pulse','rain'],
    ['Echidna','magic','mark','spin','burst'],
    ['Obito Uchiha','kunai','phase','thrust','dash'],
    ['Giyu Tomioka','watersword','thrust','sweep','rise'],
    ['Akaza','martial','hook','cross','crush'],
    ['Muzan Kibutsuji','whips','whip','cross','rain'],
    ['Reze','explosion','tap','dash','burst'],
    ['Makima','hands','tap','pulse','slam'],
    ['Aki Hayakawa','sword','thrust','reverse','mark'],
    ['Yuno','windblade','sweep','dash','spin'],
    ['Noelle Silva','water','thrust','pulse','rain'],
    ['Yami Sukehiro','shadowblade','sweep','slam','cross'],
    ['Shoto Todoroki','icefire','tap','sweep','burst'],
    ['Tomura Shigaraki','hands','swipe','mark','crush'],
    ['Stain','daggers','thrust','cross','dash'],
    ['Genos','cannon','thrust','burst','slam'],
    ['Garou','martial','reverse','hook','spin'],
    ['Stark','axe','sweep','slam','crush'],
    ['Übel','sword','thrust','cross','reverse'],
    ['Himmel','sword','sweep','rise','thrust'],
    ['Kazuma Sato','bow','tap','snipe','dash'],
    ['Aqua','staff','tap','pulse','rain'],
    ['Darkness','greatsword','slam','reverse','crush'],
    ['Evil Eye','shadow','pulse','swipe','burst'],
    ['Igris','sword','thrust','cross','slam'],
    ['Beru','claws','swipe','rise','dash'],
    ['Ritsu Kageyama','psychic','mark','thrust','burst'],
    ['Sho Suzuki','fire','tap','burst','dash'],
    ['Tohka Yatogami','greatsword','sweep','rise','spin'],
    ['Origami Tobichi','cannon','snipe','rain','burst'],
    ['Oguri Cap','kicks','dash','tap','rise'],
    ['T.M. Opera O','crown','sweep','spin','burst'],
    ['Meisho Doto','flowers','tap','reverse','rain'],
    ['Rokusuke Koenji','martial','tap','spin','crush'],
    ['Near','puzzle','mark','tap','pulse'],
    ['Mello','grenade','tap','sweep','burst'],
    ['Nijika Ijichi','drums','tap','reverse','spin'],
    ['Ryo Yamada','bass','sweep','pulse','slam'],
    ['Ikuyo Kita','guitar','tap','sweep','spin'],
    ['Taro Sakamoto','pan','tap','reverse','crush'],
    ['Shin Asakura','psychic','tap','pulse','dash'],
    ['Nagumo','daggers','thrust','spin','cross'],
    ['Rudo','gauntlet','hook','sweep','crush'],
    ['Enjin','umbrella','sweep','reverse','spin'],
    ['Zanka','staff','thrust','slam','spin'],
    ['Riyo','scissors','sweep','cross','spin']
  ];

  const timings={
    tap:[.245,.065,74,.89],sweep:[.32,.112,91,1.0],reverse:[.285,.097,83,.97],
    thrust:[.29,.095,99,1.01],rise:[.335,.125,100,1.06],slam:[.38,.16,92,1.17],
    cross:[.32,.108,87,1.04],spin:[.365,.143,121,1.12],burst:[.35,.14,65,1.05],
    hook:[.295,.102,105,1.01],dash:[.31,.098,175,1.02],rain:[.365,.145,54,1.02],
    pulse:[.33,.118,47,.94],whip:[.335,.12,72,1],crush:[.39,.172,84,1.19],
    snipe:[.325,.13,31,.95],swipe:[.255,.075,114,.95],mark:[.34,.12,46,.91],
    phase:[.29,.10,125,.92]
  };
  function hash(v){let n=2166136261;for(const c of v)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
  const choices=new Map();
  for(const [name,weapon,...moves] of performances){
    const r=roster.find(x=>x.name===name),seed=hash(name);
    if(!r||choices.has(name)||moves.length!==3||moves.some(x=>!timings[x]))throw Error('M1 registry mismatch: '+name);
    choices.set(name,{name,weapon,moves,seed,color:r.col||'#a1baff',
      // The subtle individualized tuning is stable between sessions.
      bias:(seed%23-11)/110,pattern:3+seed%5,
      signature:[weapon,...moves,seed].join(':')});
  }
  if(choices.size!==roster.length)throw Error('M1 missing roster characters: '+roster.filter(r=>!choices.has(r.name)).map(r=>r.name).join(', '));
  const stepOf=f=>Math.max(0,Math.min(2,f.chainStep||0));
  const get=f=>choices.get(f?.r?.name);
  const moveOf=f=>get(f)?.moves[stepOf(f)]||'tap';
  function timeline(f){
    const p=get(f),move=moveOf(f),[duration,hit,momentum,damage]=timings[move];
    const scale=1+(p?.bias||0)*.28;
    return{move,step:stepOf(f),duration:duration*scale,hit:hit*scale,
      cooldown:(stepOf(f)===2?Math.max(.28,duration*.75):Math.max(.16,duration*.7))*scale,
      momentum:momentum*(1+(p?.bias||0)),damage};
  }
  function reach(f){
    const p=get(f),step=timeline(f),base=f.r.reach||112;
    const extra={polearm:33,staff:30,whips:36,stretch:75,scissors:17,
      sword:16,greatsword:27,watersword:20,flamesword:19,frostsword:18,
      lightningsword:15,cannon:10,bow:23,daggers:0,needle:11,kicks:12};
    return Math.max(80,Math.min(232,base+(extra[p?.weapon]||0)+(step.move==='thrust'?11:0)+(p?.bias||0)*20));
  }
  function damage(f){const d=timeline(f);return Math.max(3,Math.round((f.r.dmg||9)*d.damage))+(d.step===2?3:0);}

  function line(c,points,thickness=4){
    c.lineWidth=thickness;c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.stroke();
  }
  function star(c,x,y,r,points=5){
    c.beginPath();for(let i=0;i<points*2;i++){
      const a=i*Math.PI/points-Math.PI/2,rr=i%2?r*.48:r;
      const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
      if(!i)c.moveTo(px,py);else c.lineTo(px,py);
    }c.closePath();c.fill();
  }
  function blade(c,weapon,u){
    // Actual weapon silhouette: hilt, guard, blade taper and light reflection.
    const long=weapon==='greatsword'?143:weapon==='needle'?99:weapon==='daggers'?80:112;
    const width=weapon==='greatsword'?18:weapon==='needle'?3:10;
    c.fillStyle='#deeaf4';c.strokeStyle='#273952';c.lineWidth=2.5;
    c.beginPath();c.moveTo(-20,-7);c.lineTo(long-22,-width);
    c.lineTo(long+13,0);c.lineTo(long-22,width);c.lineTo(-20,7);c.closePath();c.fill();c.stroke();
    c.strokeStyle='#ffffff';line(c,[[0,-2],[long-16,-2]],2);
    c.strokeStyle='#f1d5b4';line(c,[[-34,0],[-17,0]],8);
    c.strokeStyle='#a77acb';line(c,[[-17,-16],[-17,16]],6);
    if(weapon==='daggers'){
      c.save();c.rotate(-.38+u*.6);c.translate(-21,22);
      c.fillStyle='#c6f4ef';c.beginPath();c.moveTo(0,-3);c.lineTo(70,0);c.lineTo(0,5);c.fill();c.restore();
    }
    if(['watersword','frostsword','flamesword','shadowblade','lightningblade','windblade'].includes(weapon)){
      c.strokeStyle=weapon==='flamesword'?'#ffd078':weapon==='watersword'?'#86eaff':'#daf4ff';
      line(c,[[20,-15],[long*.6,-25],[long+9,0]],4);
    }
  }
  function scissors(c,u,finisher){
    const open=(finisher?.72:1.08)*(1-u)+.10;
    c.strokeStyle='#23314a';c.fillStyle='#dcebf5';
    for(const side of [-1,1]){
      c.save();c.rotate(side*open);
      c.beginPath();c.moveTo(-10,-7);c.lineTo(118,-10);c.lineTo(141,0);
      c.lineTo(118,7);c.lineTo(-10,7);c.closePath();c.fill();c.stroke();
      c.strokeStyle='#fff9fb';line(c,[[12,-3],[110,-3]],2);
      c.strokeStyle='#ed9cc8';c.lineWidth=6;c.beginPath();c.ellipse(-26,side*15,13,10,0,0,Math.PI*2);c.stroke();
      c.restore();
    }
    c.fillStyle='#f7daaa';c.beginPath();c.arc(0,0,6,0,Math.PI*2);c.fill();
  }
  function sound(c,weapon,u,p){
    const howMany=weapon==='bass'?3:weapon==='drums'?2:5;
    if(weapon==='guitar'||weapon==='bass'){
      c.fillStyle=weapon==='bass'?'#496b8f':'#f69bc7';
      c.beginPath();c.ellipse(0,0,22,33,.27,0,Math.PI*2);c.fill();
      c.strokeStyle='#ffe7ad';line(c,[[9,-5],[92,-19]],12);
      c.strokeStyle='#f7f7fe';for(let i=-1;i<=1;i++)line(c,[[-17,i*8],[94,-19+i*3]],1.3);
    }else if(weapon==='drums'){
      c.strokeStyle='#f9ddb9';line(c,[[-25,-38],[73,38]],6);
      line(c,[[84,-35],[-28,32]],6);
      c.strokeStyle=p.color;c.lineWidth=5;c.beginPath();c.ellipse(30,26,42,13,0,0,Math.PI*2);c.stroke();
    }
    c.fillStyle=p.color;c.strokeStyle='#fff4fe';
    for(let i=0;i<howMany;i++){
      const xx=17+i*25+u*46,yy=-23-(i%2)*16-Math.sin(u*11+i)*17;
      c.beginPath();c.ellipse(xx,yy,7,5,-.3,0,Math.PI*2);c.fill();
      line(c,[[xx+6,yy-1],[xx+6,yy-28]],2);
    }
  }
  function hand(c,weapon,u,step,p){
    if(weapon==='claws'||weapon==='hands'||weapon==='hair'||weapon==='whips'){
      c.strokeStyle=p.color;c.lineCap='round';
      const strips=weapon==='whips'?5:weapon==='hair'?6:3;
      for(let i=0;i<strips;i++){
        const dy=(i-(strips-1)/2)*14;
        c.lineWidth=weapon==='whips'?6:weapon==='claws'?9:5;
        c.beginPath();c.moveTo(-48,dy+30);c.quadraticCurveTo(58+u*29,dy-64,117,dy-3);c.stroke();
      }
    }else if(weapon==='kicks'){
      c.fillStyle=p.color;c.beginPath();c.ellipse(90,-8,27,11,u*1.1,0,Math.PI*2);c.fill();
      c.strokeStyle='#faebff';line(c,[[15,33],[52,10],[91,-8]],15);
    }else if(weapon==='stretch'){
      c.strokeStyle=p.color;line(c,[[0,10],[51+u*67,-12],[110+u*68,-12]],20);
      c.fillStyle='#fff3e8';c.beginPath();c.arc(114+u*68,-12,17,0,Math.PI*2);c.fill();
    }else{
      c.fillStyle=weapon==='gauntlet'?'#9abfe2':p.color;
      c.strokeStyle='#fff8ef';c.lineWidth=3.5;
      c.beginPath();c.ellipse(69+u*32,-2,28,24,u*.4,0,Math.PI*2);c.fill();c.stroke();
      for(let n=0;n<4;n++){c.beginPath();c.arc(50+n*13+u*32,-18,7,0,Math.PI*2);c.stroke();}
    }
  }
  function sigil(c,weapon,u,p){
    c.strokeStyle=p.color;c.fillStyle=p.color;c.lineWidth=4;
    const r=26+u*64;
    if(weapon==='clock'){
      c.beginPath();c.arc(49,0,r,0,Math.PI*2);c.stroke();
      line(c,[[49,0],[49+u*36,-r*.66]],5);line(c,[[49,0],[20,14]],3);
    }else if(weapon==='notebook'||weapon==='puzzle'||weapon==='science'){
      c.save();c.translate(38,0);c.rotate(u*1.3-.4);
      c.fillStyle=weapon==='notebook'?'#ebe4d5':'#e6b7fc';c.fillRect(-26,-31,52,62);
      c.strokeStyle='#1c2342';for(let i=0;i<5;i++)line(c,[[-17,-23+i*11],[17,-23+i*11]],2);
      c.restore();
    }else if(weapon==='shield'){
      c.beginPath();c.moveTo(30,-r);c.lineTo(68,-r*.6);c.lineTo(65,r*.6);c.lineTo(30,r);
      c.lineTo(-1,r*.6);c.lineTo(-4,-r*.6);c.closePath();c.stroke();
    }else{
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(45,0,r+j*15,(r+j*15)*.64,u*3+j,0,Math.PI*2);c.stroke();
      }
      const beams=weapon==='psychic'?5:weapon==='spatial'?3:p.pattern;
      for(let j=0;j<beams;j++){
        const a=j*Math.PI*2/beams+u*5;
        star(c,45+Math.cos(a)*r,Math.sin(a)*r*.8,4+j%3,4);
      }
    }
  }
  function prop(c,weapon,u,p,move,step){
    const finisher=step===2;
    if(weapon==='scissors'){scissors(c,u,finisher);return;}
    if(['sword','greatsword','polearm','frostsword','watersword','flamesword','shadowblade','lightningblade','windblade','daggers','needle','kunai','saw','axe'].includes(weapon)){
      if(weapon==='saw'){
        c.strokeStyle='#a0b6c9';c.fillStyle=p.color;
        for(let i=0;i<4;i++)star(c,37+i*26,0,17,8);
        line(c,[[-32,0],[134,0]],9);
      }else if(weapon==='polearm'){
        c.strokeStyle='#e6c8a8';line(c,[[-55,0],[119,0]],7);
        c.fillStyle='#d9f9fc';c.beginPath();c.moveTo(82,-20);c.lineTo(147,0);c.lineTo(82,20);c.closePath();c.fill();
      }else if(weapon==='axe'){
        c.strokeStyle='#d4a472';line(c,[[-30,0],[113,0]],10);
        c.fillStyle='#c8d8e7';c.beginPath();c.moveTo(85,-45);c.lineTo(135,-31);c.lineTo(148,33);c.lineTo(85,45);c.closePath();c.fill();
      }else blade(c,weapon,u);
      return;
    }
    if(['flail','hammer','pan','umbrella','staff','cane','fan'].includes(weapon)){
      c.strokeStyle='#e8d6ae';
      if(weapon==='flail'){
        for(let j=0;j<6;j++){
          const xx=14+j*15,yy=Math.sin(u*9+j*.45)*11;
          c.beginPath();c.arc(xx,yy,5,0,Math.PI*2);c.stroke();
        }
        c.fillStyle=p.color;star(c,116,Math.sin(u*9+2)*12,29,9);
      }else if(weapon==='hammer'||weapon==='pan'){
        line(c,[[-37,0],[103,0]],10);
        c.fillStyle=weapon==='pan'?'#c3d3df':'#b9aaa1';
        c.beginPath();c.ellipse(111,0,weapon==='pan'?35:19,weapon==='pan'?25:40,0,0,Math.PI*2);c.fill();
      }else if(weapon==='umbrella'){
        line(c,[[-37,0],[100,0]],6);
        c.fillStyle=p.color;c.beginPath();c.moveTo(30,0);c.quadraticCurveTo(79,-105,125,0);
        c.quadraticCurveTo(79,-20,30,0);c.fill();
      }else if(weapon==='fan'){
        c.fillStyle=p.color;c.beginPath();c.moveTo(0,0);c.arc(0,0,105,-1.4,.78);c.closePath();c.fill();
        c.strokeStyle='#f0dfae';for(let i=-3;i<=3;i++)line(c,[[0,0],[Math.cos(i*.3)*94,Math.sin(i*.3)*94]],2);
      }else{
        line(c,[[-44,0],[111,0]],7);
        c.fillStyle=p.color;star(c,121,0,21,weapon==='cane'?6:5);
      }
      return;
    }
    if(['guitar','bass','drums','music'].includes(weapon)){sound(c,weapon,u,p);return;}
    if(['fists','martial','gauntlet','kicks','hands','claws','hair','whips','stretch'].includes(weapon)){
      hand(c,weapon,u,step,p);return;
    }
    if(['cannon','bow'].includes(weapon)){
      c.strokeStyle='#f5e3d2';line(c,[[-22,-14],[90,-14]],12);
      c.fillStyle=p.color;c.fillRect(65,-25,53,23);
      if(weapon==='bow'){
        c.beginPath();c.arc(28,-9,68,-1.12,1.12);c.stroke();
      }else{for(let i=0;i<3;i++)star(c,124+i*22,-14,9,4);}
      return;
    }
    if(['candy','flowers','grenade','explosion','fire','frost','icefire','water','lightning','chakra','salt'].includes(weapon)){
      c.fillStyle=p.color;
      for(let j=0;j<p.pattern+2;j++){
        const xx=20+j*19+u*18,yy=Math.sin(j*2+u*8)*32;
        if(weapon==='flowers'){c.beginPath();c.ellipse(xx,yy,8,14,j,0,Math.PI*2);c.fill();}
        else star(c,xx,yy,weapon==='explosion'||weapon==='grenade'?12:7+j%5,weapon==='frost'?6:5);
      }
      return;
    }
    if(['shadow','psychic','spatial','magic','clock','notebook','puzzle','science','shield'].includes(weapon)){
      sigil(c,weapon,u,p);return;
    }
    sigil(c,weapon,u,p);
  }

  // New, individually tinted pixel weapon sprites. The old procedural shape
  // is painted once to a compact 48px atlas, not as a giant floating white
  // geometry overlay every rendered frame. Each fighter gets three variants.
  const weaponSprites=new Map();
  function weaponSprite(p,step){
    if(typeof document==='undefined')return null;
    const key=p.name+':'+step;
    if(weaponSprites.has(key))return weaponSprites.get(key);
    const image=document.createElement('canvas');image.width=48;image.height=48;
    const paint=image.getContext('2d');if(!paint)return null;
    paint.clearRect(0,0,48,48);paint.translate(12,24);paint.scale(.205,.205);
    paint.strokeStyle=p.color;paint.fillStyle=p.color;
    paint.shadowBlur=0;paint.lineJoin='round';paint.lineCap='round';
    prop(paint,p.weapon,.2+step*.28,p,p.moves[step],step);
    // A tiny individualized crest is painted into the sprite, outside the
    // generic weapon geometry, to avoid identical assets for shared classes.
    paint.fillStyle=p.color;
    star(paint,-18,step%2?45:-42,4+(p.seed%4),3+(p.seed%3));
    weaponSprites.set(key,image);
    return image;
  }
  function drawWeapon(c,p,step,u){
    const sprite=weaponSprite(p,step);
    if(sprite){
      const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
      c.drawImage(sprite,-24,-48,96,96);
      c.imageSmoothingEnabled=smooth;
    }else{
      c.save();c.scale(.45,.45);prop(c,p.weapon,u,p,p.moves[step],step);c.restore();
    }
  }

  // Physical strike atlas: four real raster poses per move, three moves per
  // fighter. Only *held props* use this atlas: skin/arm motions are supplied
  // by each character's existing attack / one / two sprite-sheet frames.
  const equippedProps=new Set([
    'sword','greatsword','polearm','frostsword','watersword','flamesword',
    'shadowblade','lightningblade','windblade','daggers','needle','kunai',
    'saw','axe','scissors','flail','hammer','pan','umbrella','staff','cane',
    'fan','guitar','bass','drums','bow','cannon','clock','notebook'
  ]);
  const bodyStyles=new Set(['fists','martial','gauntlet','kicks','hands',
    'claws','hair','whips','stretch']);
  const edgeProps=new Set(['sword','greatsword','polearm','frostsword',
    'watersword','flamesword','shadowblade','lightningblade','windblade',
    'daggers','needle','kunai','saw','axe','scissors']);
  const m1MotionSheets=new Map();
  function motionFrame(p,step,phase){
    if(typeof document==='undefined')return null;
    const key=p.name+':'+step+':'+phase;
    if(m1MotionSheets.has(key))return m1MotionSheets.get(key);
    const sheet=document.createElement('canvas');sheet.width=64;sheet.height=64;
    const paint=sheet.getContext('2d');if(!paint)return null;
    // Per-phase grip, blade extension and weapon pose. Never blur the pixel art.
    paint.translate(18+[-2,0,2,0][phase],32+[2,0,-2,1][phase]);
    paint.rotate([-0.045,0.04,-0.025,0.035][phase]*(step===1?-1:1));
    paint.scale(.255,.255);
    paint.lineJoin='round';paint.lineCap='round';paint.shadowBlur=0;
    const phaseU=[.06,.34,.69,.95][phase];
    prop(paint,p.weapon,phaseU,p,p.moves[step],step);
    m1MotionSheets.set(key,sheet);
    return sheet;
  }
  function heldProp(c,p,step,u,move){
    const sprite=motionFrame(p,step,Math.min(3,Math.floor(u*4)));
    c.save();
    const sweep={tap:-.26,sweep:-1.05+u*2.1,reverse:1.02-u*2.04,
      thrust:-.12,rise:.72-u*1.35,slam:-.85+u*1.5,
      cross:u<.5?-.75+u*1.2:.75-(u-.5)*1.2,
      spin:-1.35+u*5.3,hook:-.67+u*1.35,dash:-.1,
      swipe:-.9+u*1.8,crush:-.75+u*1.38,
      snipe:0,whip:-1.2+u*2.4,mark:-.2+u*.4,
      pulse:-.1,burst:.3,rain:-.5,phase:u*2.1}[move]||0;
    const twist=(p.seed%7-3)*.024;
    c.rotate(sweep+twist);
    if(sprite){
      const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
      c.drawImage(sprite,-20,-34,74,68);c.imageSmoothingEnabled=old;
    }else{
      c.scale(.35,.35);prop(c,p.weapon,u,p,move,step);
    }
    c.restore();
  }

  function v66Stroke(c,points,width){
    c.lineWidth=width;c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
    c.stroke();
  }
  function motionTrail(c,p,move,step,u){
    const w=p.weapon,body=bodyStyles.has(w),edge=edgeProps.has(w);
    const peak=Math.pow(Math.sin(Math.PI*u),1.4);
    if(peak<.07)return;
    c.save();c.globalAlpha*=peak*(body?.43:.64);
    c.lineCap='round';c.lineJoin='round';
    c.strokeStyle=w==='watersword'?'#abebf5':w==='flamesword'?'#ffe3a1':
      w==='shadowblade'?'#d1a1f8':edge?'#f2e9d8':
      w==='kicks'?'#e7e5fc':p.color;
    c.shadowBlur=0;
    if(w==='kicks'){
      // Heel and shin movement: short sideways kicks, low and rising, no orb.
      const lift=step===1?-24:step===2?-12:15;
      for(let i=0;i<3;i++){
        v66Stroke(c,[[22-i*4,lift+4+i*8],[42+u*16-i*5,lift+i*5],
          [58+u*24-i*6,lift-5+i*4]],2.1-i*.35);
      }
    }else if(w==='claws'||w==='hands'||w==='hair'||w==='whips'){
      // Scratches and sweeping hands have distinct slashes, no circles.
      const length=w==='whips'||w==='hair'?64:39;
      for(let i=0;i<3+(step===2?1:0);i++){
        const off=(i-1.5)*11;
        v66Stroke(c,[[13+off*.2,-24+off],
          [28+length*.35+u*12,-13+off*.5],
          [31+length+u*12,7+off]],w==='whips'?1.8:2.8);
      }
    }else if(body){
      // Real character attack frames supply the fist; these are only short
      // speed lines extending from the hand, never detached colored fists.
      const lift=move==='rise'?-24:move==='slam'?18:move==='hook'?-10:0;
      const reach=step===2?68:48;
      for(let i=0;i<3;i++){
        const yy=lift+(i-1)*10;
        v66Stroke(c,[[20-i*5,yy+2],[24+reach*.45+u*18,yy],
          [reach+u*17-i*8,yy-3]],i===1?2.5:1.3);
      }
    }else if(edge){
      const reverse=move==='reverse'||step===1;
      const arcStart=reverse?.8:-1.45,arcEnd=reverse?-1.15:.65;
      const originX=23+(p.seed%9),originY=(move==='rise'?10:move==='slam'?-9:0);
      c.save();c.translate(originX,originY);
      c.rotate((reverse?-.21:.23)*(u-.5));
      c.lineWidth=w==='greatsword'||w==='axe'?5:2.9;
      c.beginPath();c.ellipse(11,0,39+step*5,23+step*3,-.28,
        arcStart+(arcEnd-arcStart)*u-.12,
        arcStart+(arcEnd-arcStart)*u+.48);
      c.stroke();
      if(step===2){c.globalAlpha*=.52;c.lineWidth=1.5;
        c.beginPath();c.ellipse(13,0,47,29,.14,
          arcStart+(arcEnd-arcStart)*u-.28,
          arcStart+(arcEnd-arcStart)*u+.3);c.stroke();}
      c.restore();
    }else if(equippedProps.has(w)){
      const count=w==='flail'||w==='staff'?3:2;
      for(let i=0;i<count;i++){
        const y=(i-(count-1)/2)*12;
        v66Stroke(c,[[16,y-8],[39+u*13,y-4],[61+u*17,y+2]],i===1?2.1:1.4);
      }
    }else{
      // Magic and effects have hand gestures on M1. Projectiles and luminous
      // spheres remain exclusive to the Z/X/ultimate abilities.
      for(let i=0;i<2;i++){
        const y=(i===0?-15:12)+(step===1?-5:0);
        v66Stroke(c,[[17,y],[39+u*10,y-(i===0?5:0)],
          [46+u*13,y+(i===0?5:-5)]],1.6);
      }
    }
    c.restore();
  }

  function spinTrail(c,p,u){
    // The finisher is not the same circular slash for a saw, flail, sword,
    // instrument or pair of scissors. Each weapon traces its own path.
    const w=p.weapon,r=62+u*26;
    if(w==='scissors'){
      for(const side of [-1,1]){
        c.save();c.rotate(side*(.57+u*.8));
        line(c,[[-24,-65],[30,-18],[112,36]],7);c.restore();
      }
    }else if(w==='flail'){
      for(let n=0;n<10;n++){
        const angle=n*.47+u*4.5,x=42+Math.cos(angle)*r,y=Math.sin(angle)*r*.9;
        c.beginPath();c.arc(x,y,n%3===0?6:3,0,Math.PI*2);c.fill();
      }
    }else if(w==='saw'||w==='axe'){
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9+u*3.3;
        const x=42+Math.cos(a)*r,y=Math.sin(a)*r;
        line(c,[[x,y],[x+Math.cos(a)*(w==='saw'?23:14),y+Math.sin(a)*24]],5);
      }
    }else if(['guitar','bass','drums','music'].includes(w)){
      for(let i=0;i<5;i++){
        const x=10+i*32+u*24,y=-44+(i%2)*27;
        c.beginPath();c.arc(x,y,5+i%3,0,Math.PI*2);c.fill();
      }
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(25,0,45+i*19,-.7+u*2,1.1+u*2);c.stroke();
      }
    }else if(['sword','greatsword','watersword','frostsword','flamesword','shadowblade','lightningblade'].includes(w)){
      for(let n=0;n<3;n++){
        const angle=-.6+u*3+n*2.1;
        c.save();c.rotate(angle);
        line(c,[[8,-45-n*7],[60,-11],[119,40+n*9]],5+n*2);c.restore();
      }
    }else if(w==='umbrella'||w==='fan'){
      for(let i=0;i<6;i++){
        const angle=u*3+i*Math.PI/3;
        c.save();c.rotate(angle);
        line(c,[[8,0],[48,-34],[105,0]],3);c.restore();
      }
    }else if(w==='kicks'||w==='martial'||w==='fists'||w==='gauntlet'){
      for(let i=0;i<4;i++){
        const angle=u*5+i*1.4;
        c.beginPath();c.ellipse(40+Math.cos(angle)*r,Math.sin(angle)*r,18,8,angle,0,Math.PI*2);c.stroke();
      }
    }else{
      // Different angular facets for spellcasters and the remaining weapons.
      for(let n=0;n<p.pattern;n++){
        const angle=n*Math.PI*2/p.pattern+u*2.7+p.bias;
        line(c,[[Math.cos(angle)*31,Math.sin(angle)*31],
          [Math.cos(angle+.35)*r,Math.sin(angle+.35)*r]],2+n%4);
      }
    }
  }

  function renderLegacy(c,f,u,t){
    const p=get(f);if(!p)return;
    const move=moveOf(f),step=stepOf(f),peak=Math.sin(Math.PI*u);
    c.save();c.lineJoin='round';c.lineCap='round';
    c.globalAlpha*=Math.max(0,peak);
    if(peak<.06){c.restore();return;}
    // Dynamic attack atlas follows the fighter's animated sprite. No massive
    // duplicate fist, generic white arc, colored ball or finisher star.
    const xx=23+u*(move==='dash'?38:move==='thrust'?26:17);
    const yy=move==='slam'?(-19+u*25):move==='rise'?(20-u*26):0;
    c.translate(xx,yy);
    motionTrail(c,p,move,step,u);
    if(equippedProps.has(p.weapon)){
      c.translate(-7,-5);
      c.globalAlpha*=.78;
      heldProp(c,p,step,u,move);
    }
    c.restore();
  }
  function impact(a,b){
    // Core engine owns HP, stun, knockback, shake and damage popup. Do not
    // spawn secondary spheres or stars on normal M1 connections.
    return !!get(a);
  }
  function renderSkill(c,f,u,k){
    const p=get(f);if(!p)return;
    const n=k===1?0:2,move=p.moves[n];
    c.save();
    c.translate(f.x+f.face*(28+Math.sin(Math.PI*u)*(k===1?23:37)),f.y-88);
    c.scale(f.face,1);c.rotate((k===1?-.45:.46)+u*(k===1?1.1:-1.2));
    c.globalAlpha=Math.min(1,Math.sin(Math.PI*u)*2.1);
    drawWeapon(c,p,n,u);
    c.restore();
  }

  // Retain all combat collision, stun, guards, scoring, input and M1 cooldown
  // authority. Only the individual strike envelope is replaced on success.
  const previousAttack=attack;
  attack=function(a,b,k){
    const okay=previousAttack(a,b,k);
    if(!okay||k!==0||!get(a))return okay;
    const t=timeline(a);
    a.anim=t.duration;
    if(a.attack)a.attack.t=t.hit;
    a.cd[0]=t.cooldown;
    a.vx+=a.face*(t.momentum-(t.step===2?155:90));
    a.v59M1={step:t.step,move:t.move,duration:t.duration};
    return okay;
  };

  // Animate the fighter itself and choose a distinct atlas motion per chain
  // link. This goes beyond merely painting a custom glowing ring.
  const previousDrawSprite=drawSprite;
  drawSprite=function(c,f,x,y,scale,t){
    const p=get(f),act=f?.v59M1;
    if(!p||!act||f.kind!==0||f.anim<=0)return previousDrawSprite(c,f,x,y,scale,t);
    const u=Math.max(0,Math.min(1,1-f.anim/act.duration));
    const energy=Math.sin(Math.PI*u),move=act.move;
    const pose={tap:.048,sweep:.12,reverse:-.12,thrust:.07,rise:-.13,
      slam:.18,cross:.1,spin:.12,burst:-.035,hook:.10,dash:.14,
      rain:-.1,pulse:-.055,whip:.17,crush:.2,snipe:.04,
      swipe:.13,mark:-.04,phase:.09}[move]||0;
    const frameSet=frames[f.id];
    const oldAnim=f.anim,originalFrames=frameSet?.attack;
    const candidates=[frameSet?.attack,frameSet?.one,frameSet?.two];
    const choice=candidates[act.step];
    c.save();c.translate(x,y);
    c.translate(f.face*energy*(move==='dash'?27:move==='thrust'?15:move==='crush'?5:10),
      (move==='rise'?-17:move==='crush'||move==='slam'?11:-4)*energy);
    c.rotate(f.face*(pose+p.bias*.2)*energy);
    c.scale(1+(move==='crush'?.1:.045)*energy,1-(move==='crush'?.08:.03)*energy);
    c.translate(-x,-y);
    try{
      f.anim=.30*f.anim/act.duration;
      if(frameSet&&choice?.length)frameSet.attack=choice;
      return previousDrawSprite(c,f,x,y,scale,t);
    }finally{
      f.anim=oldAnim;
      if(frameSet)frameSet.attack=originalFrames;
      c.restore();
    }
  };

  // Story opponents are the same roster, so they inherit their authored M1
  // rather than falling back to the old universal swing during Kaien's route.
  const previousStoryAttack=v41CpuAttack;
  v41CpuAttack=function(e,k){
    const okay=previousStoryAttack(e,k);
    if(!okay||k!==0||!get(e))return okay;
    const t=timeline(e);
    e.anim=t.duration;e.attackTime=t.duration;e.windup=t.hit;
    e.cd=t.cooldown;
    e.vx+=e.face*(t.momentum-(t.step===2?155:90));
    e.v59M1={step:t.step,move:t.move,duration:t.duration};
    return okay;
  };
  const previousStoryDraw=v41DrawEnemy;
  v41DrawEnemy=function(c,e,t){
    if(!get(e)||!e.v59M1||e.kind!==0||e.anim<=0||e.hp<=0)return previousStoryDraw(c,e,t);
    const act=e.v59M1,u=Math.max(0,Math.min(1,1-e.anim/act.duration)),energy=Math.sin(Math.PI*u);
    const set=frames[e.id],original=set?.attack;
    const replacement=[set?.attack,set?.one,set?.two][act.step];
    c.save();c.translate(e.x,e.y);
    c.translate(e.face*energy*(act.move==='dash'?25:11),act.move==='crush'?energy*9:-energy*7);
    c.rotate(e.face*(act.move==='slam'?.13:act.move==='rise'?-.12:.08)*energy);
    c.translate(-e.x,-e.y);
    try{if(set&&replacement?.length)set.attack=replacement;previousStoryDraw(c,e,t);}
    finally{if(set)set.attack=original;c.restore()}
    c.save();c.translate(e.x,e.y-75);c.scale(e.face,1);
    c.globalAlpha=Math.max(0,Math.sin(Math.PI*u))*.86;
    renderLegacy(c,e,u,t);c.restore();
  };

  // Kaien is a story-only protagonist: his three-hit scythe chain becomes a
  // different set of arm/footwork strikes while the thrown scythe is away.
  function kaienCut(c,h,u,step,withScythe){
    const peak=Math.pow(Math.sin(Math.PI*u),1.45);
    if(peak<.05)return;
    c.save();c.globalAlpha*=peak*(withScythe?.72:.42);
    c.lineJoin='round';c.lineCap='round';c.shadowBlur=0;
    c.strokeStyle=h.transformed>0?'#eac2ff':'#e5d5f7';
    if(withScythe){
      // The actual Kaien frame contains his scythe. Trace only its metal edge,
      // rather than painting a fake huge scythe on top of his body.
      const paths=[
        {x:42,y:-11,from:-1.28,to:.60,rx:57,ry:29,rot:-.35},
        {x:39,y:4,from:.75,to:-1.18,rx:64,ry:34,rot:.32},
        {x:49,y:-5,from:-1.55,to:.95,rx:72,ry:39,rot:.12}
      ];
      const p=paths[step];
      const a=p.from+(p.to-p.from)*u;
      c.translate(p.x,p.y);c.rotate(p.rot);
      c.lineWidth=step===2?4.4:3.0;
      c.beginPath();c.ellipse(0,0,p.rx,p.ry,0,a-.20,a+.48);c.stroke();
      c.globalAlpha*=.55;c.strokeStyle='#fff4ee';c.lineWidth=1.2;
      c.beginPath();c.ellipse(1,-2,p.rx+3,p.ry+3,0,a-.16,a+.32);c.stroke();
      if(step===2){c.globalAlpha*=.6;c.rotate(-.55);
        c.beginPath();c.ellipse(0,0,54,27,0,a-.38,a+.22);c.stroke();}
    }else{
      // Scythe is physically thrown: no blue spellballs from bare-hand M1.
      // Keep close-range defensive punches visible through linear motion cues.
      const ys=step===0?[-4,7]:step===1?[-17,-3]:[-12,0,12];
      for(let i=0;i<ys.length;i++){
        const y=ys[i];
        v66Stroke(c,[[20,y+3],[44+u*11,y],[64+u*13-i*5,y-4]],i===0?2.4:1.5);
      }
    }
    c.restore();
  }
  const previousKaienAttack=v41BasicAttack;
  v41BasicAttack=function(){
    const okay=previousKaienAttack();
    if(!okay||!v41Fight?.hero)return okay;
    const h=v41Fight.hero,step=h.combo,armed=!h.scytheAway;
    const durations=armed?[.29,.34,.40]:[.25,.29,.36];
    const duration=durations[step];
    h.animation=step===0?'attack':step===1?'one':'two';
    h.animTime=duration;h.attackTime=duration*.78;
    h.v59Kaien={step,armed,duration};
    return okay;
  };
  const previousKaienDraw=v41DrawKaien;
  v41DrawKaien=function(c,h,t,scale){
    const cast=h?.v59Kaien;
    if(!cast||h.animTime<=0)return previousKaienDraw(c,h,t,scale);
    const before=h.animTime,u=Math.max(0,Math.min(1,1-before/cast.duration));
    const spriteDuration=h.animation==='one'?.53:h.animation==='two'?.63:.34;
    h.animTime=spriteDuration*before/cast.duration;
    let result;try{result=previousKaienDraw(c,h,t,scale)}finally{h.animTime=before}
    c.save();c.translate(h.x,h.y-90);c.scale(h.face,1);
    kaienCut(c,h,u,cast.step,cast.armed);c.restore();return result;
  };

  window.AnimeRiftM1=Object.freeze({
    reach,damage,renderLegacy,renderSkill,impact,
    duration:f=>f.v59M1?.duration||.3,
    get(name){const p=choices.get(name);return p?{name:p.name,weapon:p.weapon,moves:[...p.moves],signature:p.signature}:null},
    report(){return{roster:roster.length,configured:choices.size,
      distinct:new Set([...choices.values()].map(x=>x.signature)).size,
      weapons:new Set([...choices.values()].map(x=>x.weapon)).size,
      motionTypes:Object.keys(timings).length};}
  });
})();
