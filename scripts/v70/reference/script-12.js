
/* Anime Rift V60 — individual Z/X directions and sprite-attached combat art. */
(function animeRiftV60Combat(){
  'use strict';
  const api=window.AnimeRiftSkills, m1=window.AnimeRiftM1;
  if(!api||!m1)throw Error('Anime Rift V60 requires the V54 skills and V59 M1 registries');

  // Deliberately authored skill pairs: not generated from "has sword".
  // Moves reuse the established, tested collision engine but differ in
  // mobility, positioning, range, secondary effects and actual damage.
  const signatures=[
    ['Waguri','volley','shield'],
    ['Rem','flurry','rush'],
    ['Agnes Tachyon','trap','blink'],
    ['Gojo Satoru','pull','push'],
    ['Sukuna','flurry','storm'],
    ['Yuji Itadori','strike','rush'],
    ['Maki Zenin','strike','spin'],
    ['Denji','rush','flurry'],
    ['Asta','strike','counter'],
    ['Subaru Natsuki','counter','phase'],
    ['Frieren','homing','wall'],
    ['Fern','beam','volley'],
    ['Emilia','trap','storm'],
    ['Kurumi Tokisaki','shot','phase'],
    ['Alya Kujou','storm','shield'],
    ['Saitama','strike','leap'],
    ['Deku','rush','leap'],
    ['Bakugo','burst','leap'],
    ['Reinhard','strike','shield'],
    ['Bocchi','bind','phase'],
    ['Megumin','shot','storm'],
    ['Hatsune Miku','volley','buff'],
    ['Miku Nakano','bind','shield'],
    ['Kasane Teto','spin','beam'],
    ['Marin Kitagawa','flash','blink'],
    ['Naruto Uzumaki','clone','rush'],
    ['Sasuke Uchiha','rush','shot'],
    ['Sakura Haruno','strike','heal'],
    ['Kakashi Hatake','blink','summon'],
    ['Itachi Uchiha','trap','phase'],
    ['Madara Uchiha','storm','wall'],
    ['Goku','beam','blink'],
    ['Vegeta','volley','beam'],
    ['Gohan','beam','strike'],
    ['Trunks del Futuro','rush','strike'],
    ['Broly','push','burst'],
    ['Monkey D. Luffy','strike','rush'],
    ['Roronoa Zoro','flurry','spin'],
    ['Sanji','rush','leap'],
    ['Nami','shot','storm'],
    ['Nico Robin','pull','bind'],
    ['Ichigo Kurosaki','rush','burst'],
    ['Rukia Kuchiki','strike','storm'],
    ['Sosuke Aizen','trap','phase'],
    ['Orihime Inoue','shield','heal'],
    ['Tanjiro Kamado','flurry','leap'],
    ['Nezuko Kamado','rush','burst'],
    ['Zenitsu Agatsuma','blink','rush'],
    ['Shinobu Kocho','strike','flurry'],
    ['Kyojuro Rengoku','rush','burst'],
    ['Momo Ayase','pull','push'],
    ['Okarun','rush','blink'],
    ['Aira Shiratori','flurry','leap'],
    ['Jiji Enjoji','bind','burst'],
    ['Shigeo Kageyama','push','shield'],
    ['Arataka Reigen','trap','flash'],
    ['Teruki Hanazawa','shield','leap'],
    ['Sung Jinwoo','blink','summon'],
    ['Cha Hae-in','strike','flurry'],
    ['Light Yagami','trap','bind'],
    ['L Lawliet','counter','trap'],
    ['Misa Amane','flash','homing'],
    ['Ryuk','shot','leap'],
    ['Kiyotaka Ayanokoji','counter','strike'],
    ['Suzune Horikita','strike','shield'],
    ['Kakeru Ryuen','flurry','push'],
    ['Arisu Sakayanagi','trap','bind'],
    ['Megumi Fushiguro','summon','pull'],
    ['Nobara Kugisaki','shot','bind'],
    ['Yuta Okkotsu','strike','summon'],
    ['Toji Fushiguro','blink','flurry'],
    ['Ram','push','shield'],
    ['Beatrice','trap','homing'],
    ['Echidna','bind','storm'],
    ['Obito Uchiha','phase','blink'],
    ['Giyu Tomioka','counter','flurry'],
    ['Akaza','counter','flurry'],
    ['Muzan Kibutsuji','flurry','heal'],
    ['Reze','burst','leap'],
    ['Makima','bind','push'],
    ['Aki Hayakawa','strike','summon'],
    ['Yuno','rush','summon'],
    ['Noelle Silva','shot','shield'],
    ['Yami Sukehiro','rush','pull'],
    ['Shoto Todoroki','wall','storm'],
    ['Tomura Shigaraki','trap','strike'],
    ['Stain','rush','bind'],
    ['Genos','beam','leap'],
    ['Garou','counter','flurry'],
    ['Stark','strike','shield'],
    ['Übel','blink','strike'],
    ['Himmel','rush','shield'],
    ['Kazuma Sato','drain','shot'],
    ['Aqua','shot','heal'],
    ['Darkness','counter','shield'],
    ['Evil Eye','homing','trap'],
    ['Igris','strike','pull'],
    ['Beru','flurry','leap'],
    ['Ritsu Kageyama','pull','shield'],
    ['Sho Suzuki','shot','rush'],
    ['Tohka Yatogami','strike','burst'],
    ['Origami Tobichi','beam','volley'],
    ['Oguri Cap','rush','buff'],
    ['T.M. Opera O','flash','rush'],
    ['Meisho Doto','shield','leap'],
    ['Rokusuke Koenji','counter','flurry'],
    ['Near','trap','pull'],
    ['Mello','storm','rush'],
    ['Nijika Ijichi','spin','buff'],
    ['Ryo Yamada','bind','burst'],
    ['Ikuyo Kita','volley','flash'],
    ['Taro Sakamoto','counter','strike'],
    ['Shin Asakura','trap','blink'],
    ['Nagumo','phase','flurry'],
    ['Rudo','strike','rush'],
    ['Enjin','push','spin'],
    ['Zanka','strike','flurry'],
    ['Riyo','strike','flurry']
  ];
  const names=new Set(), visualTypes={
    shot:'puntero',homing:'rastreo',volley:'ráfaga',clone:'doble',summon:'invocación',
    beam:'haz',strike:'impacto',flurry:'combinación',spin:'giro',rush:'embestida',
    leap:'salto',wave:'onda',pull:'atracción',push:'empuje',bind:'atadura',
    trap:'sello',storm:'tormenta',burst:'explosión',wall:'barrera',shield:'escudo',
    counter:'contraataque',heal:'recuperación',blink:'paso instantáneo',
    phase:'evasión',flash:'destello',buff:'impulso',drain:'absorción'
  };
  const modes=new Set(Object.keys(visualTypes));
  const melee=new Set(['strike','flurry','spin','rush','leap','counter']);
  const distance=new Set(['shot','volley','homing','summon','beam']);
  const swordish=new Set(['sword','greatsword','frostsword','watersword',
    'lightningblade','flamesword','windblade','shadowblade','needle','daggers']);
  const weaponNames={
    candy:'dulces',flail:'mayal',science:'ciencia',spatial:'espacio',claws:'garras',
    fists:'puños',polearm:'alabarda',saw:'motosierra',greatsword:'espadón',
    magic:'magia',frost:'hielo',clock:'tiempo',gauntlet:'guanteletes',
    explosion:'explosiones',sword:'espada',guitar:'guitarra',staff:'báculo',
    music:'música',chakra:'chakra',lightning:'rayos',kunai:'kunai',fan:'abanico',
    stretch:'elasticidad',kicks:'patadas',hands:'manos',frostsword:'espada de hielo',
    watersword:'espada de agua',lightningblade:'hoja eléctrica',needle:'aguja',
    flamesword:'espada en llamas',psychic:'energía psíquica',hair:'cabello',
    shadow:'sombras',salt:'sal',daggers:'dagas',notebook:'libreta',martial:'artes marciales',
    cane:'bastón',hammer:'martillo',whips:'látigos',windblade:'espada de viento',
    water:'agua',shadowblade:'hoja oscura',icefire:'hielo y fuego',
    cannon:'cañones',axe:'hacha',bow:'arco',umbrella:'paraguas',
    crown:'corona',flowers:'flores',puzzle:'rompecabezas',grenade:'granadas',
    drums:'batería',bass:'bajo',pan:'sartén',scissors:'tijeras',fire:'llamas',
    shield:'escudo'
  };
  const loaded=new Map();
  const hash=s=>{let v=2166136261;for(const c of s)v=Math.imul(v^c.charCodeAt(0),16777619);return v>>>0};
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const waveOriginal=[];
  for(const [name,zMode,xMode] of signatures){
    if(names.has(name)||!modes.has(zMode)||!modes.has(xMode))throw Error('V60 invalid signature '+name);
    names.add(name);
    const profile=m1.get(name),original=api.get(name);
    if(!profile||!original?.[0]||!original?.[1])throw Error('V60 fighter missing: '+name);
    const weapon=profile.weapon,row=roster.find(r=>r.name===name);
    if(!weaponNames[weapon])throw Error('Untranslated fighter weapon: '+weapon);
    if(swordish.has(weapon)&&(zMode==='wave'||xMode==='wave'))waveOriginal.push(name);
    const make=(mode,index)=>{
      const legacy=original[index],seed=hash(name+':'+index),close=melee.has(mode);
      const altered={...legacy,mode,type:'v60_'+seed.toString(36),
        damage:clamp(Math.round((legacy.damage||15)*(.86+(seed%12)*.019)),5,24),
        cd:Math.round(clamp((legacy.cd||5.2)+((seed>>8)%7-3)*.15,3.7,10)*10)/10,
        range:close?clamp(145+(seed%95),145,240):distance.has(mode)?clamp(310+(seed%210),310,520):clamp(180+(seed%140),180,320),
        radius:clamp(105+(seed%93),105,198),sp:480+(seed%330),
        hits:mode==='flurry'?2+(seed%2):legacy.hits,
        delay:mode==='storm'?(.65+(seed%4)*.11):mode==='trap'?(.4+(seed%4)*.08):legacy.delay,
        trait:legacy.trait||(['frost','frostsword'].includes(weapon)?'frost':
          ['flamesword','explosion','saw'].includes(weapon)?'burn':
          ['lightning','lightningblade'].includes(weapon)?'shock':
          ['claws','needle'].includes(weapon)?'poison':
          ['greatsword','axe'].includes(weapon)?'break':
          ['shadow','shadowblade'].includes(weapon)?'shadow':
          mode==='strike'&&seed%3===0?'launch':undefined),
        desc:`${row?.moves?.[index]||name}: ${visualTypes[mode]} con ${weaponNames[weapon]}; `+
          (mode==='flurry'?'varios impactos enlazados.':
           mode==='counter'?'debes anticipar el golpe rival.':
           mode==='blink'||mode==='phase'?'cambia la posición del luchador.':
           mode==='storm'||mode==='trap'?'controla una zona del escenario.':
           mode==='shield'||mode==='wall'?'protege durante un instante.':
           mode==='heal'?'recupera parte de su salud.':
           mode==='rush'||mode==='leap'?'combina desplazamiento y golpe.':
           mode==='shot'||mode==='volley'?'ataca desde lejos.':
           'aprovecha su rango y su ritmo de combate.')};
      return altered;
    };
    const z=make(zMode,0),x=make(xMode,1);
    api.register(name,{z,x});loaded.set(name,[z,x]);
    for(let i=0;i<2;i++)if(row?.moveDescs?.[i+1])
      row.moveDescs[i+1][1]=loaded.get(name)[i].desc+' Recarga: '+loaded.get(name)[i].cd.toFixed(1)+' s.';
  }
  if(loaded.size!==roster.length)throw Error('V60 skills not registered for all '+roster.length+' fighters');
  if(waveOriginal.length)throw Error('Sword wave techniques remain: '+waveOriginal.join(', '));

  // V58 already gives each fighter exact live cast timing. Paint with the
  // compact V59 sprite atlas instead of the oversized 135px shared effects.
  function paint(c,f,x,y,cast){
    if(!f?.r||!cast||!m1.get(f.r.name)||!f.hp)return;
    const sk=loaded.get(f.r.name)?.[cast.skill-1];if(!sk)return;
    const u=clamp(1-cast.remaining/cast.life,0,1);
    const energy=Math.sin(Math.PI*u),facing=f.face||1;
    c.save();c.globalAlpha=clamp(energy*2.0,0,.85);
    c.lineJoin='round';c.lineCap='round';c.strokeStyle=sk.color||f.r.col||'#be9cff';
    c.fillStyle=c.strokeStyle;c.lineWidth=3.2;
    const x0=x+facing*17,y0=y-77;
    const seed=hash(f.r.name+(cast.skill===1?'Z':'X'));
    const glyph=sk.mode;
    c.translate(x0,y0);c.scale(facing,1);
    // Different geometry by mechanic and fighter seed; no universal sword wave.
    if(melee.has(glyph)){
      c.translate(18+35*energy,-7*energy);
      if(glyph==='spin'){
        c.beginPath();c.ellipse(0,0,24+u*36,13+u*19,-.22,-1.9,1.7);c.stroke();
      }else if(glyph==='flurry'){
        for(let n=0;n<3;n++){const dx=n*13,dy=(n%2?-19:19)*energy;
          c.beginPath();c.moveTo(dx-6,dy-12);c.lineTo(dx+15,dy+11);c.stroke()}
      }else if(glyph==='rush'||glyph==='leap'){
        for(let n=0;n<3;n++){c.globalAlpha=(.65-n*.18)*energy;c.beginPath();
          c.moveTo(-n*24,-13+n*8);c.lineTo(22-n*12,-17+n*8);c.stroke()}
      }else if(glyph==='counter'){
        c.beginPath();c.arc(-10,2,15+energy*28,-.55,1.4);c.stroke();
      }else{
        c.beginPath();c.moveTo(-7,-15);c.lineTo(22+energy*37,-12+energy*8);c.stroke()}
    }else if(distance.has(glyph)){
      const step=glyph==='volley'?3:glyph==='summon'?2:1;
      for(let n=0;n<step;n++){
        const a=(n-(step-1)/2)*.62+u*.2;
        c.save();c.rotate(a);c.translate(24+80*u,0);
        c.beginPath();c.moveTo(0,-6);c.lineTo(14+(seed%9),0);c.lineTo(0,6);c.closePath();c.fill();
        c.restore();
      }
    }else if(glyph==='trap'||glyph==='storm'||glyph==='bind'||glyph==='pull'){
      c.beginPath();c.arc(27,-11,18+energy*33,0,Math.PI*2);c.stroke();
      for(let n=0;n<3+seed%4;n++){const a=n*Math.PI*2/(3+seed%4)+u*2;
        c.beginPath();c.moveTo(27+Math.cos(a)*11,-11+Math.sin(a)*11);
        c.lineTo(27+Math.cos(a)*(32+energy*16),-11+Math.sin(a)*(32+energy*16));c.stroke()}
    }else{
      for(let n=0;n<5;n++){const a=(n*.7+seed%13)*1.1;
        c.beginPath();c.arc(Math.cos(a)*15+33,Math.sin(a)*19,n%2?2:4,0,Math.PI*2);c.fill()}
    }
    // A character's own tiny combat crest (shape, count, orbit and phase),
    // not merely a color swap. It also separates fighters sharing fists or
    // kicks, such as Saitama/Sakura and Okarun/Oguri Cap.
    const crestCount=2+(seed%4),startAngle=((seed>>>5)%91)*.073;
    c.globalAlpha=Math.max(.15,energy*.8);
    for(let n=0;n<crestCount;n++){
      const a=startAngle+n*Math.PI*2/crestCount+u*(.4+(seed%5)*.11),
        radius=17+((seed>>>9)%19)+(n%2)*9,
        px=18+Math.cos(a)*radius,py=Math.sin(a)*radius*.73,
        size=2+(seed%3);
      c.beginPath();c.moveTo(px,py-size);c.lineTo(px+size*.76,py);
      c.lineTo(px,py+size);c.lineTo(px-size*.76,py);c.closePath();c.fill();
    }
    c.restore();
    m1.renderSkill(c,f,u,cast.skill);
  }

  // Story opponents now use their actual assigned Z/X categories too. The
  // campaign uses a different physics engine, so translate the descriptors
  // to its existing collision, guard and projectile primitives.
  const storedStoryResolve=typeof v41CpuResolve==='function'?v41CpuResolve:null;
  if(storedStoryResolve){
    v41CpuResolve=function(e,k,aim){
      if(k!==1&&k!==2)return storedStoryResolve(e,k,aim);
      const sk=loaded.get(e?.r?.name)?.[k-1],h=v41Fight?.hero;
      if(!sk||!h||h.hp<=0)return storedStoryResolve(e,k,aim);
      const dir=e.face||1,x=h.x-e.x,y=h.y-e.y,
        near=Math.abs(x)<sk.range&&Math.abs(y)<125,
        angle=aim||{x:dir,y:0},col=sk.color||e.r?.col||'#ffb4d5';
      const damage=clamp(sk.damage,6,21);
      const strike=(amount=damage)=>{if(near)v41HitHero(amount,e,{fin:k===2,frost:sk.trait==='frost'});};
      const flare=(r=115,x0=e.x)=>v41FxPush({kind:'enemySkill',x:x0,y:e.y-70,
        r,face:dir,life:.39,maxLife:.39,color:col,element:e.r?.element||'aura'});
      const bolt=(turn=0,scale=1)=>{
        const cs=Math.cos(turn),sn=Math.sin(turn),vx=angle.x*cs-angle.y*sn,
          vy=angle.x*sn+angle.y*cs,speed=sk.sp||650;
        v41FxPush({kind:'enemyBolt',x:e.x+vx*38,y:e.y-68+vy*32,
          vx:vx*speed,vy:vy*speed,life:1.5,maxLife:1.5,
          damage:damage*scale,color:col,frost:sk.trait==='frost',
          attacker:e,element:e.r?.element||'aura'});
      };
      switch(sk.mode){
        case 'shot':case 'homing':case 'summon':bolt();break;
        case 'volley':case 'clone':for(const a of [-.17,0,.17])bolt(a,.55);break;
        case 'beam':bolt(0,1.12);flare(70);break;
        case 'rush':case 'leap':
          e.vx=dir*(sk.sp||500);if(sk.mode==='leap'){
            e.vy=-520;e.grounded=false;
          }strike();flare(90);break;
        case 'strike':case 'flurry':case 'spin':case 'counter':
          if(sk.mode==='counter')e.shield=Math.max(e.shield||0,.65);
          strike(sk.mode==='flurry'?damage*.92:damage);
          flare(sk.mode==='spin'?160:104);break;
        case 'trap':case 'storm':case 'burst':
          if(near)v41HitHero(damage*.82,e,{fin:k===2,frost:sk.trait==='frost'});
          flare(sk.radius||155,sk.mode==='storm'?h.x:e.x+dir*55);break;
        case 'pull':case 'push':case 'bind':
          if(near){strike();if(sk.mode==='pull')h.vx-=Math.sign(x)*235;
            if(sk.mode==='push')h.vx+=Math.sign(x)*285;
            if(sk.mode==='bind')h.stun=Math.max(h.stun||0,.22);}
          flare(115);break;
        case 'shield':case 'wall':case 'heal':case 'buff':
          if(sk.mode==='heal')e.hp=Math.min(e.maxHp||e.hp,e.hp+11);
          else e.shield=Math.max(e.shield||0,sk.mode==='buff'?.7:1.35);
          flare(95);break;
        case 'blink':case 'phase':
          e.x=clamp(sk.mode==='blink'?h.x+dir*-80:e.x-dir*135,40,3560);
          e.invuln=Math.max(e.invuln||0,.19);strike(damage*.75);flare(83);break;
        case 'drain':
          if(near){strike();e.energy=Math.min(100,(e.energy||0)+12);}
          flare(75);break;
        default:strike();flare(100);
      }
      return undefined;
    };
  }
  const storedStoryAttack=typeof v41CpuAttack==='function'?v41CpuAttack:null;
  if(storedStoryAttack){
    v41CpuAttack=function(e,k){
      const accepted=storedStoryAttack(e,k);
      if(accepted&&(k===1||k===2)){
        const sk=loaded.get(e?.r?.name)?.[k-1];
        if(sk&&e.skillCds)e.skillCds[k]=sk.cd;
      }
      return accepted;
    };
  }
  const storedStoryDraw=typeof v41DrawEnemy==='function'?v41DrawEnemy:null;
  if(storedStoryDraw){
    v41DrawEnemy=function(c,e,t){
      const result=storedStoryDraw(c,e,t);
      if(e?.hp>0&&(e.kind===1||e.kind===2)&&e.anim>0&&m1.get(e.r?.name)){
        const u=clamp(1-e.anim/(e.kind===1?.6:.68),0,1);
        m1.renderSkill(c,e,u,e.kind);
      }
      return result;
    };
  }

  window.AnimeRiftV60Combat=Object.freeze({paint,
    get(name){const pair=loaded.get(name);return pair?pair.map(s=>({...s})):null},
    report(){return{fighters:roster.length,configured:loaded.size,
      individuallyNamed:loaded.size*2,swordWaveRegressions:waveOriginal.length,
      mechanicVariants:new Set([...loaded.values()].flatMap(pair=>pair.map(x=>x.mode))).size,
      distinctSkillPairs:new Set([...loaded.values()].map(x=>x.map(s=>s.mode+'-'+s.type).join('/'))).size}}
  });
})();

