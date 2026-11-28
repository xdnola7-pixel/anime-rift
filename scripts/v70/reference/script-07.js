
/* Anime Rift V54 — genuinely different Z and X techniques.
   One collision/animation engine, character-authored ability loadouts.
   Uses existing atlas actions and procedural VFX: no image generation needed. */
(function animeRiftV54(){
  'use strict';
  const presets={
    starVolley:{mode:'volley',damage:7,sp:570,cd:4.4,color:'#ffc0e1',desc:'Dos estrellas y una estela que cubren tres trayectorias.'},
    candyShield:{mode:'shield',damage:7,cd:7.5,heal:4,color:'#ffb1da',desc:'Protección de caramelo y pequeño contraataque.'},
    iceLance:{mode:'shot',damage:16,sp:725,cd:4.3,trait:'frost',color:'#85eaff',desc:'Lanza de hielo veloz que ralentiza al impactar.'},
    flailRush:{mode:'rush',damage:18,sp:520,cd:5.5,range:185,color:'#b5dfff',desc:'Embestida con el arma encadenada.'},
    sparkTrap:{mode:'trap',damage:12,cd:5.4,delay:.7,radius:100,trait:'shock',color:'#e8b8ff',desc:'Carga una zona eléctrica y la detona tras una advertencia.'},
    meteorKick:{mode:'leap',damage:18,cd:5.9,range:145,trait:'shock',color:'#ffe5a3',desc:'Salto ofensivo con descarga al conectar.'},
    pull:{mode:'pull',damage:8,cd:6.2,range:440,color:'#8fcfff',desc:'Atrae al adversario hacia un punto gravitatorio.'},
    push:{mode:'push',damage:20,cd:7.4,range:300,color:'#f798b6',desc:'Onda de repulsión que separa a los luchadores.'},
    cutVolley:{mode:'volley',damage:9,sp:810,cd:4.6,trait:'slash',color:'#ff8a95',desc:'Cortes paralelos que recorren varias alturas.'},
    fireBurst:{mode:'burst',damage:21,cd:7.3,radius:165,trait:'burn',color:'#ff8a66',desc:'Explosión ardiente alrededor del objetivo.'},
    stagger:{mode:'strike',damage:15,cd:3.5,range:142,trait:'stagger',color:'#ffd5ac',desc:'Puñetazo cercano que desequilibra al rival.'},
    blackFlash:{mode:'strike',damage:25,cd:8.5,range:140,trait:'shock',color:'#ba7cff',desc:'Impacto concentrado con fuerte aturdimiento.'},
    pierce:{mode:'beam',damage:16,cd:5.3,range:430,trait:'pierce',color:'#dfecff',desc:'Ataque perforante estrecho de gran alcance.'},
    flurry:{mode:'flurry',damage:8,cd:6.1,range:163,hits:3,color:'#f6c1e7',desc:'Cadena de tres golpes con desplazamiento corto.'},
    sawRush:{mode:'rush',damage:19,sp:575,cd:5.2,range:205,trait:'slash',color:'#ff987a',desc:'Avanza cortando con la motosierra.'},
    sawSpin:{mode:'spin',damage:18,cd:7.2,radius:185,trait:'slash',color:'#ffa47b',desc:'Giro de sierras que cubre ambos lados.'},
    anti:{mode:'strike',damage:18,cd:5.6,range:185,trait:'break',color:'#d0c2ff',desc:'Corte antimagia que castiga las defensas.'},
    spin:{mode:'spin',damage:16,cd:6.0,radius:170,color:'#d3baff',desc:'Golpe circular en todas las direcciones.'},
    counter:{mode:'counter',damage:12,cd:6.3,range:130,color:'#90e6ed',desc:'Postura defensiva y respuesta al ataque enemigo.'},
    shadowGrip:{mode:'bind',damage:12,cd:7.4,range:300,trait:'shadow',color:'#9b82df',desc:'Mano de sombras que inmoviliza brevemente.'},
    bolt:{mode:'shot',damage:14,sp:710,cd:4.1,color:'#cda1ff',desc:'Descarga mágica concentrada.'},
    shield:{mode:'shield',damage:6,cd:6.7,heal:2,color:'#cfbdff',desc:'Barrera que absorbe daño y responde de cerca.'},
    volley:{mode:'volley',damage:8,sp:660,cd:5.4,color:'#c9aeff',desc:'Tres disparos escalonados para cubrir más espacio.'},
    beam:{mode:'beam',damage:20,cd:7.2,range:660,color:'#9ceaff',desc:'Rayo recto de largo alcance con preparación.'},
    iceWall:{mode:'wall',damage:9,cd:7.8,range:230,trait:'frost',color:'#9beafa',desc:'Muro de escarcha que frena y protege.'},
    timeShot:{mode:'homing',damage:11,cd:5.7,sp:370,trait:'stasis',color:'#f7aad1',desc:'Proyectil temporal que persigue y ralentiza.'},
    blink:{mode:'blink',damage:12,cd:6.8,range:170,color:'#c5b0ff',desc:'Desaparición rápida y ataque desde otro ángulo.'},
    frostCloud:{mode:'trap',damage:9,cd:6.0,delay:.65,radius:140,trait:'frost',color:'#b0eefa',desc:'Nube de escarcha que altera el movimiento.'},
    hail:{mode:'storm',damage:14,cd:7.3,radius:178,trait:'frost',color:'#99dfff',desc:'Granizo sobre una zona señalada del escenario.'},
    leap:{mode:'leap',damage:17,cd:5.2,range:150,color:'#ffd6a3',desc:'Salto ofensivo con impulso aéreo.'},
    rush:{mode:'rush',damage:16,sp:505,cd:5.0,range:170,color:'#ffb49b',desc:'Aproximación a gran velocidad con golpe al llegar.'},
    fireShot:{mode:'shot',damage:15,cd:4.6,sp:625,trait:'burn',color:'#ff9a6a',desc:'Proyectil incendiario con daño residual.'},
    blastLeap:{mode:'leap',damage:20,cd:7.1,range:176,trait:'burn',color:'#ffb47b',desc:'Propulsión explosiva con daño al contacto.'},
    slash:{mode:'strike',damage:18,cd:4.2,range:198,trait:'slash',color:'#a8cfff',desc:'Tajo de espada con alcance frontal.'},
    divineShield:{mode:'shield',damage:9,cd:8.2,heal:6,color:'#ffe5a2',desc:'Resguardo luminoso y recuperación moderada.'},
    sonic:{mode:'wave',damage:11,cd:5.1,range:310,color:'#99e8ff',desc:'Onda sonora que empuja al enemigo.'},
    panic:{mode:'blink',damage:8,cd:4.7,range:95,color:'#faa7d3',desc:'Retirada evasiva con golpe improvisado.'},
    explosiveTrap:{mode:'trap',damage:22,cd:9.2,delay:1.0,radius:166,trait:'burn',color:'#ffb67a',desc:'Sello explosivo con aviso visible antes de detonar.'},
    rhythm:{mode:'buff',damage:10,cd:9.0,color:'#88f3f0',desc:'Ritmo que acelera y fortalece el siguiente golpe.'},
    echo:{mode:'wave',damage:14,cd:6.7,range:360,trait:'shock',color:'#eaa5ef',desc:'Eco expansivo con vibraciones eléctricas.'},
    flash:{mode:'flash',damage:7,cd:5.6,range:195,color:'#ffbadc',desc:'Destello que confunde y abre espacio.'},
    spiralShot:{mode:'homing',damage:16,cd:5.0,sp:550,color:'#ffce89',desc:'Espiral de energía que corrige su trayectoria.'},
    clone:{mode:'clone',damage:8,cd:6.2,color:'#ffdd8f',desc:'Dos copias atacan desde alturas distintas.'},
    shockRush:{mode:'rush',damage:19,cd:6.5,sp:585,range:198,trait:'shock',color:'#a4eaff',desc:'Embate relámpago con descarga al conectar.'},
    heal:{mode:'heal',damage:0,cd:10.5,heal:14,color:'#a7efc8',desc:'Recupera una pequeña cantidad de vida.'},
    summon:{mode:'summon',damage:12,cd:8.3,sp:355,color:'#ada2f2',desc:'Invocación que persigue al adversario.'},
    illusion:{mode:'blink',damage:9,cd:7.5,range:135,trait:'shadow',color:'#b2a1ef',desc:'Finta ilusoria que cambia de posición.'},
    fireTrap:{mode:'trap',damage:16,cd:8.5,delay:.8,radius:128,trait:'burn',color:'#ff8882',desc:'Llamas que se activan donde se anunció el sello.'},
    fireWave:{mode:'wave',damage:17,cd:7.4,range:370,trait:'burn',color:'#ffae71',desc:'Oleada de fuego en la dirección del golpe.'},
    meteor:{mode:'storm',damage:25,cd:10.5,radius:155,trait:'burn',color:'#ffc27b',desc:'Meteoro anunciado que cae sobre un área.'},
    uppercut:{mode:'strike',damage:18,cd:5.5,range:133,trait:'launch',color:'#ffd397',desc:'Golpe ascendente que eleva al enemigo.'},
    stretch:{mode:'strike',damage:13,cd:4.7,range:350,color:'#edbc96',desc:'Golpe elástico que alcanza más lejos.'},
    tripleSlash:{mode:'flurry',damage:8,cd:5.9,range:205,hits:3,trait:'slash',color:'#a4f7d2',desc:'Tres cortes de espada encadenados.'},
    fireRush:{mode:'rush',damage:17,cd:5.7,sp:520,range:183,trait:'burn',color:'#ffb170',desc:'Patada o espada incendiaria con avance.'},
    shockShot:{mode:'shot',damage:12,cd:4.4,sp:700,trait:'shock',color:'#9beaff',desc:'Rayo eléctrico con breve interrupción.'},
    storm:{mode:'storm',damage:17,cd:8.7,radius:200,trait:'shock',color:'#b4ebff',desc:'Nube de tormenta que descarga tras la señal.'},
    grasp:{mode:'pull',damage:12,cd:6.3,range:295,color:'#d5b7fa',desc:'Extiende manos o fuerza invisible para atraer.'},
    bind:{mode:'bind',damage:9,cd:7.5,range:310,color:'#d2abdf',desc:'Retiene al adversario durante un instante.'},
    wave:{mode:'wave',damage:16,cd:6.2,range:430,color:'#a2cfff',desc:'Hoja de energía proyectada hacia delante.'},
    iceStorm:{mode:'storm',damage:16,cd:8.8,radius:180,trait:'frost',color:'#c0f7ff',desc:'Campo helado que estalla después de señalarse.'},
    lightShot:{mode:'shot',damage:14,cd:5.0,sp:770,color:'#fff1ae',desc:'Ráfaga luminosa precisa.'},
    waterSlash:{mode:'wave',damage:14,cd:5.6,range:330,color:'#7fdaf4',desc:'Corte fluido que sigue el arco de la espada.'},
    poison:{mode:'shot',damage:8,cd:5.8,sp:660,trait:'poison',color:'#c6a6ef',desc:'Ataque tóxico con daño gradual limitado.'},
    shadowLeap:{mode:'leap',damage:14,cd:6.2,range:180,trait:'shadow',color:'#b6a0ef',desc:'Salto maldito desde la penumbra.'},
    snipe:{mode:'shot',damage:19,cd:6.6,sp:1050,color:'#ffedba',desc:'Disparo único de enorme velocidad.'},
    mindGame:{mode:'trap',damage:13,cd:7.1,delay:.55,radius:115,trait:'stasis',color:'#ccb7ff',desc:'Jugada de control que castiga la posición enemiga.'},
    resonate:{mode:'bind',damage:17,cd:7.8,range:375,trait:'shock',color:'#ffb3bd',desc:'Resonancia que aturde al rival brevemente.'},
    phase:{mode:'phase',damage:7,cd:9.4,color:'#b9a6ff',desc:'Breve intangibilidad sin impedir contraataques posteriores.'},
    whip:{mode:'flurry',damage:6,cd:5.7,range:270,hits:3,trait:'poison',color:'#fd9d9f',desc:'Látigos que golpean a distancia media.'},
    waterShot:{mode:'shot',damage:12,cd:4.8,sp:630,color:'#9be9ff',desc:'Lanza acuática que desplaza al enemigo.'},
    claw:{mode:'strike',damage:17,cd:5.2,range:152,trait:'poison',color:'#bbabf3',desc:'Garra que deja daño residual.'},
    decayTrap:{mode:'trap',damage:14,cd:8.0,delay:.5,radius:133,trait:'poison',color:'#a19ac5',desc:'Área de desintegración señalada en el terreno.'},
    steal:{mode:'drain',damage:7,cd:7.2,range:198,color:'#e9c9a5',desc:'Roba energía Rift con contacto cercano.'},
    windWave:{mode:'wave',damage:14,cd:5.5,range:400,color:'#a4f8cb',desc:'Ráfaga de aire que arrastra al rival.'},
    shadowShot:{mode:'homing',damage:12,cd:6.5,sp:440,trait:'shadow',color:'#a38add',desc:'Orbe oscuro con seguimiento limitado.'},
    fly:{mode:'leap',damage:11,cd:5.6,range:155,color:'#b7d6fc',desc:'Despegue evasivo seguido de un golpe aéreo.'}
  };
  // The exact shipped roster order is intentional; tests reject missing names.
  const loadouts=[
    ['Waguri','starVolley','candyShield'],['Rem','iceLance','flailRush'],
    ['Agnes Tachyon','sparkTrap','meteorKick'],['Gojo Satoru','pull','push'],
    ['Sukuna','cutVolley','fireBurst'],['Yuji Itadori','stagger','blackFlash'],
    ['Maki Zenin','pierce','flurry'],['Denji','sawRush','sawSpin'],
    ['Asta','anti','spin'],['Subaru Natsuki','counter','shadowGrip'],
    ['Frieren','bolt','shield'],['Fern','volley','beam'],
    ['Emilia','iceLance','iceWall'],['Kurumi Tokisaki','timeShot','blink'],
    ['Alya Kujou','frostCloud','hail'],['Saitama','stagger','leap'],
    ['Deku','pull','rush'],['Bakugo','fireShot','blastLeap'],
    ['Reinhard','slash','divineShield'],['Bocchi','sonic','panic'],
    ['Megumin','fireShot','explosiveTrap'],['Hatsune Miku','sonic','rhythm'],
    ['Miku Nakano','sonic','shield'],['Kasane Teto','spin','echo'],
    ['Marin Kitagawa','flash','leap'],
    ['Naruto Uzumaki','spiralShot','clone'],['Sasuke Uchiha','shockRush','fireShot'],
    ['Sakura Haruno','stagger','heal'],['Kakashi Hatake','shockRush','summon'],
    ['Itachi Uchiha','illusion','fireTrap'],['Madara Uchiha','fireWave','meteor'],
    ['Goku','beam','blink'],['Vegeta','beam','volley'],
    ['Gohan','beam','uppercut'],['Trunks del Futuro','slash','beam'],
    ['Broly','stagger','meteor'],['Monkey D. Luffy','stretch','rush'],
    ['Roronoa Zoro','tripleSlash','spin'],['Sanji','fireRush','leap'],
    ['Nami','shockShot','storm'],['Nico Robin','grasp','bind'],
    ['Ichigo Kurosaki','wave','blink'],['Rukia Kuchiki','iceLance','iceStorm'],
    ['Sosuke Aizen','illusion','bind'],['Orihime Inoue','shield','lightShot'],
    ['Tanjiro Kamado','waterSlash','fireWave'],['Nezuko Kamado','rush','fireBurst'],
    ['Zenitsu Agatsuma','shockRush','blink'],['Shinobu Kocho','poison','flurry'],
    ['Kyojuro Rengoku','fireRush','fireWave'],['Momo Ayase','grasp','push'],
    ['Okarun','rush','blink'],['Aira Shiratori','spin','leap'],
    ['Jiji Enjoji','bind','shadowLeap'],['Shigeo Kageyama','pull','shield'],
    ['Arataka Reigen','sparkTrap','stagger'],['Teruki Hanazawa','shield','fly'],
    ['Sung Jinwoo','slash','summon'],['Cha Hae-in','slash','flurry'],
    ['Light Yagami','mindGame','bind'],['L Lawliet','counter','sparkTrap'],
    ['Misa Amane','flash','shadowShot'],['Ryuk','poison','fly'],
    ['Kiyotaka Ayanokoji','counter','stagger'],['Suzune Horikita','uppercut','shield'],
    ['Kakeru Ryuen','stagger','shadowGrip'],['Arisu Sakayanagi','sparkTrap','mindGame'],
    ['Megumi Fushiguro','summon','shadowGrip'],['Nobara Kugisaki','shot','resonate'],
    ['Yuta Okkotsu','anti','summon'],['Toji Fushiguro','pierce','rush'],
    ['Ram','windWave','shield'],['Beatrice','sparkTrap','shadowShot'],
    ['Echidna','mindGame','frostCloud'],['Obito Uchiha','blink','phase'],
    ['Giyu Tomioka','waterSlash','counter'],['Akaza','counter','flurry'],
    ['Muzan Kibutsuji','whip','heal'],['Reze','fireBurst','blastLeap'],
    ['Makima','bind','push'],['Aki Hayakawa','pierce','summon'],
    ['Yuno','windWave','summon'],['Noelle Silva','waterShot','shield'],
    ['Yami Sukehiro','pierce','shadowShot'],['Shoto Todoroki','iceWall','fireWave'],
    ['Tomura Shigaraki','decayTrap','claw'],['Stain','slash','bind'],
    ['Genos','beam','blastLeap'],['Garou','waterSlash','flurry'],
    ['Stark','stagger','shield'],['Übel','pierce','slash'],
    ['Himmel','slash','lightShot'],['Kazuma Sato','steal','snipe'],
    ['Aqua','waterShot','heal'],['Darkness','rush','shield'],
    ['Evil Eye','shadowShot','sparkTrap'],['Igris','slash','grasp'],
    ['Beru','claw','shadowLeap'],['Ritsu Kageyama','pull','shield'],
    ['Sho Suzuki','fireShot','blastLeap'],['Tohka Yatogami','slash','wave'],
    ['Origami Tobichi','beam','volley'],['Oguri Cap','rush','rhythm'],
    ['T.M. Opera O','flash','rush'],['Meisho Doto','panic','leap'],
    ['Rokusuke Koenji','counter','flurry'],['Near','mindGame','pull'],
    ['Mello','explosiveTrap','shadowGrip'],['Nijika Ijichi','sonic','rhythm'],
    ['Ryo Yamada','echo','mindGame'],['Ikuyo Kita','sonic','flash'],
    ['Taro Sakamoto','counter','stagger'],['Shin Asakura','mindGame','blink'],
    ['Nagumo','illusion','tripleSlash'],['Rudo','claw','rush'],
    ['Enjin','windWave','spin'],['Zanka','pierce','tripleSlash'],
    ['Riyo','tripleSlash','spin']
  ];
  // Alias for non-standard nail projectile: it is a straight, piercing shot.
  presets.shot={mode:'shot',damage:13,cd:4.7,sp:760,trait:'pierce',color:'#e8bfc6',desc:'Clavos proyectados con precisión.'};
  const registry=new Map(),missiles=[],fields=[],streaks=[],combos=[];
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const rng=(name)=>{let h=2166136261;for(const x of name){h=Math.imul(h^x.charCodeAt(0),16777619);}return h>>>0;};
  const tint=(a,sk)=>sk.color||a.r.col||'#c8a2ff';
  const unitOk=(f)=>!!f&&Number.isFinite(f.x)&&Number.isFinite(f.y)&&f.hp>0;
  const faceTo=(a,b)=>Math.sign(b.x-a.x)||a.face||1;
  const near=(a,b,dist=180)=>unitOk(b)&&Math.abs(a.x-b.x)<=dist&&Math.abs(a.y-b.y)<=180;
  const sizeFactor=(a)=>1+((rng(a.r.name||'Rift')%7)-3)*.015;
  const bounded=(n)=>clamp(n,38,WORLD_WIDTH-38);
  function skill(name,k){const pair=registry.get(name);return pair?.[k-1]||null;}
  function register(name,z,x){
    const za=typeof z==='string'?presets[z]:z;
    const xa=typeof x==='string'?presets[x]:x;
    if(!name||!za||!xa)throw Error('Habilidades de '+name+' incompletas');
    registry.set(name,[{...za,type:za.type||z},{...xa,type:xa.type||x}]);return true;
  }
  for(const [name,z,x] of loadouts)register(name,z,x);
  for(const fighter of roster){
    const pair=registry.get(fighter.name);if(!pair)continue;
    for(let i=0;i<2;i++)if(fighter.moveDescs?.[i+1]){
      fighter.moveDescs[i+1][1]=pair[i].desc+' Recarga: '+pair[i].cd.toFixed(1)+' s.';
    }
  }
  let timeline=-1,performed=0,landed=0,casts=[0,0],activeNames=[];
  function mark(a,k,sk){
    const name=a.r.moves?.[k-1]||sk.type;
    addPopup(a.x,a.y-136,name.toUpperCase(),tint(a,sk),15);
    a.v54Last={name,type:sk.type,at:performance.now()};
    performed++;casts[k-1]++;
    try{playSfx(sk.trait==='frost'?'ice':sk.mode==='shield'?'shield':sk.mode==='rush'?'dash':'rift')}catch(_){}
  }
  function applyTrait(a,b,sk,wasGuarding){
    if(!unitOk(b)||wasGuarding||b.invuln>0)return;
    switch(sk.trait){
      case 'frost': case 'stasis':b.slow=Math.max(b.slow||0,1.5);b.v54Slow=Math.max(b.v54Slow||0,.8);break;
      case 'poison':b.v54Poison={left:3,tick:.6,color:'#b6efb5'};break;
      case 'burn':b.v54Poison={left:2,tick:.6,color:'#ffae77'};break;
      case 'shock':b.stun=Math.max(b.stun||0,.38);break;
      case 'shadow':b.stun=Math.max(b.stun||0,.3);break;
      case 'break':b.guardHp=Math.max(0,(b.guardHp||100)-18);break;
      case 'launch':b.vy=Math.min(b.vy||0,-520);break;
    }
  }
  function contact(a,b,sk,damage=sk.damage,opts={}){
    if(!unitOk(a)||!unitOk(b)||b.invuln>0)return false;
    const parry=b.guard&&(performance.now()-(b.guardStart||0)<145);
    const guarded=b.guard||b.shield>0||parry;
    const before=b.hp;
    const boost=a.v54Buff>0?1.13:1;
    hit(a,b,damage*sizeFactor(a)*boost,!!opts.fin,{aim:opts.aim||null,frost:sk.trait==='frost'});
    if(b.hp<before){landed++;applyTrait(a,b,sk,guarded);if(a.v54Buff>0)a.v54Buff=0;}
    return b.hp<before;
  }
  function projectile(a,b,sk,dx=0,dy=0,opts={}){
    const aim=a.aim||{x:a.face,y:0},turn=opts.turn||0;
    const cs=Math.cos(turn),sn=Math.sin(turn),x=aim.x*cs-aim.y*sn,y=aim.x*sn+aim.y*cs;
    const speed=sk.sp||640,col=tint(a,sk);
    missiles.push({a,b,x:a.x+x*42+dx,y:a.y-68+y*28+dy,
      vx:x*speed,vy:y*speed,life:opts.life||1.7,maxLife:opts.life||1.7,
      r:opts.radius||19,damage:(opts.damage??sk.damage),color:col,type:sk.type,
      homing:!!opts.homing,returning:!!opts.returning,trait:sk.trait,hit:false});
    if(missiles.length>80)missiles.splice(0,missiles.length-80);
  }
  function zone(a,b,sk,x,y,delay=.65,radius=130){
    fields.push({a,b,x:bounded(x),y,delay,life:delay+.56,radius,
      damage:sk.damage,color:tint(a,sk),type:sk.type,trait:sk.trait,triggered:false});
    if(fields.length>24)fields.shift();
  }
  function streak(a,b,sk,x2,y2,thickness=8){
    if(window.AnimeRiftV60Combat&&['strike','flurry','spin','rush','leap'].includes(sk.mode))return;
    streaks.push({x:a.x,y:a.y-68,x2,y2,color:tint(a,sk),life:.27,maxLife:.27,thickness,type:sk.type});
    if(streaks.length>32)streaks.shift();
  }
  function execute(a,b,k,sk){
    if(!unitOk(a)||!unitOk(b))return;
    const col=tint(a,sk),aim=a.aim||{x:faceTo(a,b),y:0};
    const range=sk.range||175,dir=faceTo(a,b),above=a.y-68;
    mark(a,k,sk);
    switch(sk.mode){
      case 'shot':projectile(a,b,sk);break;
      case 'homing':projectile(a,b,sk,0,0,{homing:true,life:2.2});break;
      case 'volley':for(const angle of [-.19,0,.19])projectile(a,b,sk,0,0,{turn:angle});break;
      case 'clone':for(const angle of [-.23,.23])projectile(a,b,{...sk,sp:475,damage:8},0,0,{turn:angle});
        addRing(a.x,above,col,25,85,.4);break;
      case 'summon':projectile(a,b,{...sk,sp:350},0,-23,{homing:true,life:2.9,radius:29});
        addRing(a.x,above,col,35,105,.48);break;
      case 'beam':{
        const d=Math.hypot(b.x-a.x,(b.y-62)-above);
        streak(a,b,sk,a.x+aim.x*range,above+aim.y*range,20);
        if(d<=range&&((b.x-a.x)*aim.x+(b.y-62-above)*aim.y)/Math.max(1,d)>.82)
          contact(a,b,sk,sk.damage,{aim,fin:true});
        addShake(3);break;
      }
      case 'strike':case 'flurry':case 'spin':case 'rush':case 'leap':{
        const isSpin=sk.mode==='spin',isFlurry=sk.mode==='flurry';
        const inReach=near(a,b,isSpin?sk.radius:range)&&
          (isSpin||Math.sign(b.x-a.x)===a.face||Math.abs(b.x-a.x)<35);
        streak(a,b,sk,a.x+a.face*(isSpin?60:range),above-(sk.trait==='launch'?35:0),
          isSpin?23:sk.trait==='slash'?13:8);
        if(inReach){contact(a,b,sk,sk.damage*(isFlurry?.75:1),{aim,fin:true});
          if(isFlurry&&unitOk(b)&&!b.guard){
            combos.push({a,b,sk,next:.11,left:(sk.hits||3)-1,range,aim});
            if(combos.length>12)combos.shift();
          }
        }
        if(sk.mode==='spin')addRing(a.x,above,col,25,sk.radius||165,.38);
        if(sk.mode==='leap'){a.vy=Math.min(a.vy||0,-540);a.grounded=false;a.vx+=a.face*245;}
        break;
      }
      case 'wave':{
        const d=Math.abs(b.x-a.x),dy=Math.abs(b.y-a.y);
        streak(a,b,sk,a.x+a.face*range,above,15);
        if(d<range&&dy<133&&Math.sign(b.x-a.x)===a.face)contact(a,b,sk,sk.damage,{aim,fin:true});
        addRing(a.x+a.face*100,above,col,15,145,.28);break;
      }
      case 'pull':{
        if(near(a,b,range)){
          const guarded=b.guard||b.shield>0;
          contact(a,b,sk,sk.damage);
          if(!guarded){b.vx=clamp((a.x-b.x)*2.5,-550,550);b.vy=Math.min(b.vy||0,-135);}
        }
        addRing(b.x,b.y-65,col,28,range*.42,.55);break;
      }
      case 'push':{
        if(near(a,b,range)){
          const guarded=b.guard||b.shield>0;
          contact(a,b,sk,sk.damage,{aim,fin:true});
          if(!guarded)b.vx=faceTo(a,b)*clamp(480+Math.abs(b.x-a.x)*.5,480,740);
        }
        addRing(a.x,above,col,40,range,.43);addShake(5);break;
      }
      case 'bind':{
        if(near(a,b,range)){
          const guarded=b.guard||b.shield>0;
          contact(a,b,sk,sk.damage);
          if(!guarded&&b.invuln<=0){b.stun=Math.max(b.stun||0,.43);b.vx*=.2;}
        }
        addRing(b.x,b.y-75,col,35,110,.43);break;
      }
      case 'trap':case 'storm':{
        const isStorm=sk.mode==='storm';
        const targetX=clamp(b.x+(b.vx||0)*.20,130,WORLD_WIDTH-130);
        zone(a,b,sk,targetX,b.y-60,sk.delay??(isStorm?1.0:.68),sk.radius||150);
        addPopup(targetX,b.y-145,'⚠ '+(a.r.moves?.[k-1]||'TRAMPA'),col,14);break;
      }
      case 'burst':{
        zone(a,b,sk,a.x+a.face*72,above,.24,sk.radius||162);
        addRing(a.x,above,col,40,sk.radius||162,.4);break;
      }
      case 'wall':{
        a.shield=Math.max(a.shield||0,1.25);
        a.guardHp=Math.min(100,(a.guardHp||0)+15);
        zone(a,b,sk,a.x+a.face*110,above,.25,120);
        streak(a,b,sk,a.x+a.face*110,a.y-192,25);break;
      }
      case 'shield':case 'counter':{
        a.shield=Math.max(a.shield||0,sk.mode==='counter'?1.15:1.7);
        a.guardHp=Math.min(100,(a.guardHp||0)+22);
        a.hp=Math.min(MAX_HP,a.hp+(sk.heal||0));
        addRing(a.x,above,col,22,135,.6);
        if(sk.mode==='counter'&&near(a,b,range)&&b.anim>.07)contact(a,b,sk,sk.damage,{fin:true});
        else if(sk.mode==='shield'&&near(a,b,95))contact(a,b,sk,sk.damage);
        break;
      }
      case 'heal':{
        const amount=sk.heal||10;const restored=Math.max(0,Math.min(MAX_HP-a.hp,amount));
        a.hp+=restored;addRing(a.x,above,col,20,145,.65);
        addPopup(a.x,a.y-174,'+'+Math.round(restored)+' HP',col,17);break;
      }
      case 'blink':case 'phase':{
        const oldX=a.x,oldY=a.y;
        if(sk.mode==='blink')a.x=bounded(b.x-(b.face||-dir)*112);
        else a.x=bounded(a.x-a.face*150);
        a.invuln=Math.max(a.invuln||0,sk.mode==='phase'?.35:.16);
        a.vx=0;streaks.push({x:oldX,y:oldY-65,x2:a.x,y2:a.y-65,
          color:col,life:.3,maxLife:.3,thickness:15,type:sk.type});
        if(near(a,b,range))contact(a,b,sk,sk.damage,{fin:false});
        break;
      }
      case 'flash':{
        if(near(a,b,range)){contact(a,b,sk,sk.damage);b.stun=Math.max(b.stun||0,.28);}
        addFlash(.10);addRing(a.x,above,col,22,210,.3);break;
      }
      case 'buff':{
        a.v54Buff=5;a.energy=Math.min(100,(a.energy||0)+13);
        addRing(a.x,above,col,30,155,.7);break;
      }
      case 'drain':{
        if(near(a,b,range)&&contact(a,b,sk,sk.damage)){
          const stolen=Math.min(24,b.energy||0);b.energy-=stolen;
          a.energy=Math.min(100,(a.energy||0)+stolen);
          addPopup(a.x,a.y-155,'ENERGÍA +'+Math.round(stolen),col,14);
        }break;
      }
    }
    try{burst(a.x+a.face*20,a.y-76,col,cfg.quality==='low'?5:12,155,sk.trait==='frost'?'sq':'star')}catch(_){}
  }
  const originalAttack=attack,originalResolve=resolve;
  attack=function(a,b,k){
    if(k!==1&&k!==2)return originalAttack(a,b,k);
    const sk=skill(a?.r?.name,k);
    if(!sk)return originalAttack(a,b,k);
    const beforeX=a.vx,beforeY=a.vy;
    const ok=originalAttack(a,b,k);if(!ok)return ok;
    a.cd[k]=sk.cd;
    // Undo the old one-size-fits-all X dash unless the selected move uses it.
    if(k===2&&a.r.variant==='rush'&&!['rush','leap'].includes(sk.mode)){
      a.vx=beforeX;a.vy=beforeY;
    }
    if(sk.mode==='rush'){
      a.vx=(a.aim?.x||a.face)*(sk.sp||500);
      if(Math.abs(a.aim?.y||0)>.25){a.vy=(a.aim?.y||0)*395;a.grounded=false;}
    }
    return true;
  };
  resolve=function(a,b,k){
    if(k!==1&&k!==2)return originalResolve(a,b,k);
    const sk=skill(a?.r?.name,k);
    if(!sk)return originalResolve(a,b,k);
    return execute(a,b,k,sk);
  };
  function collideSegment(s,ox,oy){
    const tx=s.b.x,ty=s.b.y-61;
    const dx=s.x-ox,dy=s.y-oy,den=dx*dx+dy*dy;
    const q=den>0?clamp(((tx-ox)*dx+(ty-oy)*dy)/den,0,1):0;
    return Math.hypot(ox+dx*q-tx,oy+dy*q-ty)<(s.r+29);
  }
  function updateEffects(dt){
    if(!active||ko){missiles.length=0;fields.length=0;streaks.length=0;combos.length=0;return;}
    if(timeline!==matchStartMs){timeline=matchStartMs;missiles.length=0;fields.length=0;streaks.length=0;combos.length=0;}
    const step=clamp(dt,0,.075);
    for(const f of [p,e]){
      if(!f)continue;
      if(f.v54Slow>0){f.v54Slow=Math.max(0,f.v54Slow-step);f.vx*=.88;}
      if(f.v54Buff>0){f.v54Buff=Math.max(0,f.v54Buff-step);f.vx*=1.025;}
      if(f.v54Poison){
        const poison=f.v54Poison;poison.tick-=step;
        if(poison.tick<=0){poison.tick=.6;poison.left--;
          if(f.hp>1&&f.shield<=0){f.hp=Math.max(1,f.hp-1.8);addPopup(f.x,f.y-137,'-2',poison.color,13);}
          if(poison.left<=0)f.v54Poison=null;
        }
      }
    }
    for(const s of missiles){
      const oldX=s.x,oldY=s.y;s.life-=step;
      if(s.homing&&unitOk(s.b)){
        const angle=Math.atan2(s.b.y-60-s.y,s.b.x-s.x),speed=Math.hypot(s.vx,s.vy)||450;
        s.vx=s.vx*.92+Math.cos(angle)*speed*.08;
        s.vy=s.vy*.92+Math.sin(angle)*speed*.08;
      }
      if(s.returning&&s.life<s.maxLife*.44){
        const angle=Math.atan2(s.a.y-67-s.y,s.a.x-s.x);
        s.vx=Math.cos(angle)*650;s.vy=Math.sin(angle)*650;
      }
      s.x+=s.vx*step;s.y+=s.vy*step;
      if(unitOk(s.b)&&collideSegment(s,oldX,oldY)){
        contact(s.a,s.b,s,s.damage,{fin:s.trait==='pierce'});
        s.life=0;addRing(s.x,s.y,s.color,14,77,.31);
      }
    }
    for(let i=missiles.length-1;i>=0;i--)if(missiles[i].life<=0||
      missiles[i].x<0||missiles[i].x>WORLD_WIDTH||missiles[i].y<0||missiles[i].y>WORLD_HEIGHT)
      missiles.splice(i,1);
    for(const z of fields){
      z.life-=step;z.delay-=step;
      if(z.delay<=0&&!z.triggered){
        z.triggered=true;
        if(unitOk(z.b)&&Math.hypot(z.b.x-z.x,(z.b.y-60)-z.y)<z.radius){
          contact(z.a,z.b,z,z.damage,{fin:true});
          if(z.trait==='frost')z.b.v54Slow=Math.max(z.b.v54Slow||0,1.2);
        }
        addRing(z.x,z.y,z.color,z.radius*.3,z.radius,.4);
        try{playSfx('heavy')}catch(_){}
      }
    }
    for(let i=fields.length-1;i>=0;i--)if(fields[i].life<=0)fields.splice(i,1);
    for(const seq of combos){
      seq.next-=step;
      if(seq.next<=0&&seq.left>0){
        if(near(seq.a,seq.b,seq.range+24)){
          contact(seq.a,seq.b,seq.sk,seq.sk.damage*.43,{aim:seq.aim});
          streak(seq.a,seq.b,seq.sk,seq.b.x,seq.b.y-55,8);
        }
        seq.left--;seq.next+=.11;
      }
    }
    for(let i=combos.length-1;i>=0;i--)if(combos[i].left<=0||!unitOk(combos[i].a))combos.splice(i,1);
    for(const s of streaks)s.life-=step;
    for(let i=streaks.length-1;i>=0;i--)if(streaks[i].life<=0)streaks.splice(i,1);
  }
  function paintEffects(){
    if(!active)return;
    const t=performance.now()/1000;
    c.save();
    for(const z of fields){
      const pulse=.93+Math.sin(t*12)*.07;
      c.globalAlpha=z.triggered?.44:.8;c.lineWidth=z.triggered?7:3;
      c.strokeStyle=z.color;c.shadowColor=z.color;c.shadowBlur=12;
      c.beginPath();c.ellipse(z.x,z.y+52,z.radius*pulse,z.radius*.20,0,0,Math.PI*2);c.stroke();
      if(!z.triggered){c.lineWidth=1.5;c.setLineDash([8,8]);c.beginPath();
        c.moveTo(z.x,z.y-85);c.lineTo(z.x,z.y+55);c.stroke();c.setLineDash([]);}
    }
    for(const m of missiles){
      c.globalAlpha=1;c.shadowColor=m.color;c.shadowBlur=16;
      c.save();c.translate(m.x,m.y);c.rotate(Math.atan2(m.vy,m.vx));
      c.fillStyle=m.color;c.strokeStyle='#fef8ff';c.lineWidth=2;
      if(m.trait==='frost'||m.trait==='pierce'){
        c.beginPath();c.moveTo(27,0);c.lineTo(-12,-11);c.lineTo(-20,0);c.lineTo(-12,11);c.closePath();
      }else if(m.trait==='slash'){
        c.beginPath();c.moveTo(23,-9);c.lineTo(-24,11);c.lineTo(-8,-5);c.closePath();
      }else{
        c.beginPath();c.ellipse(0,0,m.r*1.2,m.r*.68,0,0,Math.PI*2);
      }
      c.fill();c.stroke();c.restore();
    }
    for(const s of streaks){
      c.globalAlpha=clamp(s.life/s.maxLife,0,1);
      c.strokeStyle=s.color;c.shadowColor=s.color;c.shadowBlur=19;
      c.lineCap='round';c.lineWidth=s.thickness;
      c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x2,s.y2);c.stroke();
      c.lineWidth=Math.max(2,s.thickness*.22);c.strokeStyle='#fffdf3';c.stroke();
    }
    c.restore();
  }
  const oldPhysics=v28AfterPhysics,oldEffects=v28WorldEffects;
  v28AfterPhysics=function(dt){oldPhysics(dt);updateEffects(dt)};
  v28WorldEffects=function(t){oldEffects(t);paintEffects()};
  // The existing CPU still controls movement, defense and ultimates. This
  // layer chooses Z/X intelligently using the actual range of each skill.
  const oldAI=updateAI;
  updateAI=function(dt){
    oldAI(dt);
    if(gameMode==='training'||!active||ko||!unitOk(e)||!unitOk(p)||e.stun>0||e.anim>.08)return;
    e.v54Decision=Math.max(0,(e.v54Decision||0)-dt);
    if(e.v54Decision>0)return;
    e.v54Decision=1.25+Math.random()*.95;
    const dist=Math.hypot(p.x-e.x,(p.y-60)-(e.y-60));
    const options=registry.get(e.r.name);if(!options)return;
    const wants=(s)=>{
      if(['heal','shield','counter','phase','buff'].includes(s.mode))
        return s.mode==='heal'?e.hp<MAX_HP*.72:s.mode==='buff'?e.energy<72:p.anim>.08||e.hp<MAX_HP*.5;
      if(['shot','volley','homing','clone','summon','beam','wave','trap','storm'].includes(s.mode))return dist<850;
      return dist<(s.range||220)+85;
    };
    for(const k of (Math.random()<.5?[1,2]:[2,1])){
      const s=options[k-1];
      if(e.cd[k]<=0&&wants(s)&&Math.random()<(.50+Number(difficulty)*.12)){
        if(attack(e,p,k))break;
      }
    }
  };
  window.AnimeRiftSkills=Object.freeze({
    get(name){const pair=registry.get(name);return pair?pair.map(p=>({...p})):null},
    register(name,{z,x}){return register(name,z,x)},
    types:Object.keys(presets),
    report(){return{fighters:roster.length,configured:roster.filter(r=>registry.has(r.name)).length,
      loadouts:registry.size,mechanics:Object.keys(presets).length,performed,landed,
      playerSkills:casts.slice(),pendingProjectiles:missiles.length,
      pendingZones:fields.length,pendingComboHits:combos.length};}
  });
  window.v54Debug=()=>window.AnimeRiftSkills.report();
})();

