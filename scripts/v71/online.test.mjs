import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('./online.js',import.meta.url),'utf8');

function setup({host=true,count=5,android=false,quality='high'}={}) {
  const handlers=new Map(),sent=[],graphics=[],effects=[];
  let nextFrame=()=>{};
  const canvas=new Proxy({}, {get(obj,key){return obj[key]||(()=>{});}});
  const elements=[];
  const element=()=>{
    const nodes=new Map(),listeners=new Map();
    const el={hidden:false,dataset:{},textContent:'',
      addEventListener:(name,fn)=>listeners.set(name,fn),
      setAttribute(){},appendChild(child){this.child=child;},
      remove(){this.removed=true;},focus(){},
      click(){listeners.get('click')?.({});},
      querySelector(name){
        if(!nodes.has(name))nodes.set(name,element());
        return nodes.get(name);
      },
    };
    elements.push(el);
    return el;
  };
  const room={phase:'playing',matchId:'test-match',hostId:'player-0',mapId:'neo_tokio',
    players:Array.from({length:count},(_,i)=>({id:'player-'+i,name:'Jugador '+i,fighter:i}))};
  const self=host?'player-0':'player-1';
  const window={
    addEventListener:(name,fn)=>handlers.set(name,fn),
    AnimeRiftV71:{
      getRoom:()=>room,getPlayerId:()=>self,
      sendInput:p=>sent.push({type:'input',payload:p}),
      sendState:p=>sent.push({type:'state',payload:p}),
      sendFinish:(m,w)=>sent.push({type:'finish',matchId:m,winnerId:w}),
      returnToRoom:()=>sent.push({type:'return'}),
      close(){},leave:()=>sent.push({type:'leave'}),open(){},
    },
    AnimeRiftV71Impact:{
      showRiftBreak:f=>effects.push({type:'rift',x:f.x}),
      showKnockout:f=>effects.push({type:'ko',x:f.x}),
    },
  };
  const ctx=vm.createContext({
    window,document:{addEventListener(){},createElement:element,getElementById:element,
      body:{appendChild(){}}},navigator:{userAgent:android?'Android':'Windows'},
    performance:{now:()=>1000},Math,c:canvas,
    requestAnimationFrame:fn=>{nextFrame=fn;return 1;},cancelAnimationFrame(){},
    console,
  });
  vm.runInContext(`
    const keys={},pulse=new Set();let stickX=0,stickY=0;
    let stage=0,choice=0,rivalChoice=1,gameMode='cpu',raf=0;
    let camX=640,camY=390,camZoom=1;
    let screenFlash=.5,fightBanner=1.05,shake=10,parryBanner=null;
    let WORLD_WIDTH=4800,WORLD_HEIGHT=930,MAX_HP=360;
    const cfg={quality:${JSON.stringify(quality)}};
    const prof={v71RescueDashes:0,v71TripleRescues:0};
    function saveProf(){}
    const roster=Array.from({length:118},(_,id)=>({id,col:'#aa66ff',name:'Actor '+id,
      speed:290,jumpV:-540,weight:1}));
    const stages=[{plats:[[80,570,4640]],trim:'#aa66ff'}];
    const v28BasePlats=[stages[0].plats.map(x=>x.slice())];
    const v28PlatformDelta=[[{dx:0,dy:0}]];const v28Motions=[{}];
    let shots=[],particles=[],rings=[],popups=[],pillars=[];
    let p=null,e=null;
    function makeFighter(id,x){return {id,x,y:570,hp:360,pct:0,vx:0,vy:0,
      face:1,grounded:true,anim:0,kind:0,stun:0,dash:0,dashCd:0,
      energy:100,launch:0,move:0,guard:false,guardHp:100,guardLock:0,
      speed:0,cd:[0,0,0],r:roster[id]};}
    function startCombat(){p=makeFighter(choice,420);e=makeFighter(rivalChoice,860);}
    function exitToMenu(){graphics.push('exit');}
    function tryDropPlatform(){}
    function jump(){return true;}
    function dash(){return true;}
    function attack(){return true;}
    function stepFighter(f,dt){f.x+=f.vx*dt;}
    function hit(){}
    function updateButtons(){}
    function drawGroundShadow(){}
    function drawSprite(){graphics.push('sprite');}
    function drawElementFX(){}
    function playSfx(){}
    function addRing(){}
    function burst(){}
    let drawHUD=()=>{};
    function draw(now){graphics.push('draw');drawHUD(now);}
  `,vm.createContext(Object.assign(ctx,{graphics})));
  vm.runInContext(source,ctx);
  const fire=(name,detail)=>handlers.get(name)?.({detail});
  const tick=now=>nextFrame(now);
  return {ctx,room,self,sent,graphics,effects,elements,fire,tick};
}

test('a five-player Firebase room enters actual free-for-all simulation',()=>{
  const env=setup();
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  const started=vm.runInContext('window.AnimeRiftV71Online',env.ctx);
  assert.equal(started.active,true);
  assert.equal(started.players,5);
  env.tick(1100);
  const states=env.sent.filter(x=>x.type==='state');
  assert.ok(states.length>=1);
  assert.equal(states[0].payload.f.length,5);
  assert.equal(states[0].payload.f[0].length,19);
  assert.ok(JSON.stringify(states[0].payload).length<2048);
  assert.ok(env.graphics.filter(x=>x==='sprite').length>=3);
  assert.ok(vm.runInContext('screenFlash',env.ctx)<.5,
    'visual flashes must fade rather than stay on screen all match');
});

test('a peer sends only bounded control input and receives host snapshots',()=>{
  const env=setup({host:false,count:3});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  env.tick(1100);
  assert.equal(env.sent.filter(x=>x.type==='input').length,1);
  assert.equal(env.sent.filter(x=>x.type==='state').length,0);
  const codec=vm.runInContext('window.AnimeRiftV71Online',env.ctx);
  const packed=codec.pack({x:2300,y:420,vx:30,vy:0,hp:190,pct:90,face:-1,
    grounded:false,anim:.3,kind:2,stun:.4,dash:0,guard:false,energy:88,
    launch:.2,move:.7,v71Recoveries:2,v71RecoveryUsed:2,v71TripleUsed:0});
  env.fire('animerift:multiplayer-relay',{from:'player-0',kind:'state',
    payload:{m:'test-match',s:0,f:[packed,packed,packed],w:null}});
  const coord=vm.runInContext('p.v71NetX',env.ctx);
  assert.equal(coord,2300);
  assert.equal(codec.pack(codec.unpack?{x:0,y:0,hp:0,face:1}:{}).length,19);
});

test('server room reset tears down online battle cleanly',()=>{
  const env=setup({count:2});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  assert.equal(vm.runInContext('window.AnimeRiftV71Online.active',env.ctx),true);
  env.fire('animerift:multiplayer-room',{phase:'lobby'});
  assert.equal(vm.runInContext('window.AnimeRiftV71Online.active',env.ctx),false);
  assert.ok(env.graphics.includes('exit'));
});

test('a departing non-host becomes eliminated without stopping the whole FFA',()=>{
  const env=setup({count:3});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  env.fire('animerift:multiplayer-room',{...env.room,players:env.room.players.slice(0,2)});
  assert.equal(vm.runInContext('window.AnimeRiftV71Online.active',env.ctx),true);
  env.tick(1100);
  const state=env.sent.find(x=>x.type==='state')?.payload;
  assert.ok(state);
  assert.equal(state.f[2][4],0,'the leaving fighter must be eliminated');
});

test('one KO eliminates a fighter and the last survivor wins immediately',()=>{
  const env=setup({count:2});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  vm.runInContext('e.hp=0',env.ctx);
  env.tick(1100);
  const final=env.sent.find(x=>x.type==='state'&&x.payload.w);
  assert.ok(final,'the host must publish the final round state');
  assert.equal(final.payload.w,'player-0');
  assert.equal(final.payload.f[1][4],0);
  const finish=env.sent.find(x=>x.type==='finish');
  assert.equal(finish.matchId,'test-match');
  assert.equal(finish.winnerId,'player-0');
  assert.ok(env.elements.find(e=>e.id==='rift71-finale'),
    'a cinematic result must replace the formerly frozen combat');
});

test('winner screen returns to the same private room instead of leaving',()=>{
  const env=setup({count:2});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  vm.runInContext('e.hp=0',env.ctx);
  env.tick(1100);
  env.fire('animerift:multiplayer-room',{...env.room,phase:'results',winnerId:'player-0'});
  env.fire('animerift:multiplayer-room',{...env.room,phase:'lobby',matchId:null});
  assert.equal(vm.runInContext('window.AnimeRiftV71Online.active',env.ctx),true,
    'other people returning must not prematurely dismiss my cinematic');
  const scene=env.elements.find(e=>e.id==='rift71-finale');
  assert.equal(scene.dataset.result,'win');
  assert.equal(scene.querySelector('[data-cine-title]').textContent,'VICTORIA');
  scene.querySelector('[data-cine-return]').click();
  assert.equal(env.sent.filter(x=>x.type==='return').length,1);
  assert.equal(env.sent.filter(x=>x.type==='leave').length,0,
    'return must not remove the user from their existing lobby');
  assert.ok(scene.removed);
  assert.ok(env.graphics.includes('exit'));
});

test('non-host receives the same result scene but cannot fake the finish',()=>{
  const env=setup({host:false,count:3});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  env.fire('animerift:multiplayer-result',{matchId:'test-match',winnerId:'player-2'});
  const scene=env.elements.find(e=>e.id==='rift71-finale');
  assert.equal(scene.dataset.result,'loss');
  assert.equal(scene.querySelector('[data-cine-title]').textContent,'DERROTA');
  assert.equal(env.sent.filter(x=>x.type==='finish').length,0);
});

test('non-host snapshots are rejected and cannot overwrite other fighters',()=>{
  const env=setup({host:false,count:3});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  const codec=vm.runInContext('window.AnimeRiftV71Online',env.ctx);
  const packed=codec.pack({x:4250,y:420,hp:12,pct:90,face:1,grounded:true,energy:40});
  env.fire('animerift:multiplayer-relay',{from:'player-2',kind:'state',
    payload:{m:'test-match',s:0,f:[packed,packed,packed]}});
  assert.equal(vm.runInContext('p.x',env.ctx),720);
});

test('peers render the Rift Break and KO explosions from host state',()=>{
  const env=setup({host:false,count:2});
  env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
  const codec=vm.runInContext('window.AnimeRiftV71Online',env.ctx);
  const one=codec.pack({x:920,y:400,vx:0,vy:0,hp:0,pct:130,face:1,grounded:false,launch:.7,energy:0});
  const two=codec.pack({x:1150,y:500,vx:0,vy:0,hp:360,pct:0,face:-1,grounded:true,energy:30});
  env.fire('animerift:multiplayer-relay',{from:'player-0',kind:'state',
    payload:{m:'test-match',s:1,f:[one,two]}});
  assert.deepEqual(env.effects.map(x=>x.type),['ko','rift']);
});

test('incoming network positions are finite and bad packets are rejected',()=>{
  const env=setup({count:2});
  const codec=vm.runInContext('window.AnimeRiftV71Online',env.ctx);
  const fighter={x:10,y:20,vx:0,vy:0};
  assert.equal(codec.unpack(fighter,[Infinity],1),false);
  assert.equal(fighter.x,10);
  const values=Array.from({length:19},()=>0);
  values[0]=9999999;values[1]=-9999999;
  assert.equal(codec.unpack(fighter,values,1),true);
  assert.equal(fighter.x,5000);
  assert.equal(fighter.y,-400);
});

test('Android performance mode reduces only paints, not combat/input ticks',()=>{
  const low=setup({count:2,android:true,quality:'performance'});
  const high=setup({count:2,android:true,quality:'high'});
  for(const env of [low,high]){
    env.fire('animerift:multiplayer-match',{matchId:'test-match',hostId:'player-0',mapId:'neo_tokio'});
    for(const time of [1016,1032,1048,1064])env.tick(time);
  }
  assert.equal(high.graphics.filter(x=>x==='draw').length,4);
  assert.equal(low.graphics.filter(x=>x==='draw').length,2);
  assert.equal(low.sent.filter(x=>x.type==='state').length,
    high.sent.filter(x=>x.type==='state').length,
    'the physics and network cadence must remain identical');
});

