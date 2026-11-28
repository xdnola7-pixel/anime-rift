import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('./impact.js',import.meta.url),'utf8');

function makeEngine() {
  const canvas=new Proxy({}, {get(target,name) {return target[name] || (()=>{});}});
  const ctx=vm.createContext({window:{},performance:{now:()=>1000},c:canvas,Math});
  vm.runInContext(`
    let WORLD_WIDTH=4800,WORLD_HEIGHT=930,gameMode='cpu',curScreen='game';
    const cfg={quality:'high',reduceFlash:false};
    const prof={v71RescueDashes:0,v71TripleRescues:0};
    function saveProf(){}
    const fighter=()=>({hp:360,pct:110,launch:0,stun:0,grounded:false,dash:0,
      dashCd:0,guard:false,airDash:false,face:1,move:0,invuln:0,jumps:2,
      x:300,y:250,vx:0,vy:0,r:{col:'#aabbff'}});
    let p=fighter(),e=fighter();
    const events=[];
    function burst(){events.push('burst');}
    function addRing(){events.push('ring');}
    function addPopup(){events.push('popup');}
    function addShake(){events.push('shake');}
    function addFlash(){events.push('flash');}
    function playSfx(){events.push('sound');}
    let hit=(a,b)=>{b.launch=.42;b.vy=-900;b.stun=.22;};
    let dash=(f)=>{if(f.airDash)return false;f.airDash=true;return true;};
    let stepFighter=(f)=>{if(f.y>=570)f.grounded=true;if(f.x>WORLD_WIDTH+160||f.x< -160)f.hp=0;};
    let updateAI=()=>{};
    let draw=()=>{events.push('draw');};
    let v41Fight={hero:fighter(),enemies:[fighter()],shake:0,flash:0,fx:[],sparks:[]};
    const v41Held={right:false,left:false};
    function v41FxPush(f){v41Fight.fx.push(f);}
    let v41HitHero=(damage,a)=>{const h=v41Fight.hero;h.launch=.42;h.vy=-850;h.stun=.23;};
    let v41HitEnemy=(en,damage)=>{en.launch=.42;en.vy=-850;en.stun=.23;};
    let v41Dash=()=>false;
    let v41Physics=(unit)=>{if(unit.y>=570)unit.grounded=true;};
  `,ctx);
  vm.runInContext(source,ctx);
  return ctx;
}

test('Rift Break gives exactly three air rescue dashes, then restores original cap',()=>{
  const ctx=makeEngine();
  const state=vm.runInContext(`
    hit(e,p,100,true,{});
    const initial=p.v71Recoveries;
    const attempts=[];
    for(let i=0;i<4;i++){
      p.dash=0;p.dashCd=0;p.stun=0;
      attempts.push(dash(p,-1));
    }
    ({initial,attempts,remaining:p.v71Recoveries,velocity:p.vx,
      recovery:p.vy,fxCount:events.filter(e=>e==='ring').length,
      count:prof.v71RescueDashes,triples:prof.v71TripleRescues});
  `,ctx);
  assert.equal(state.initial,3);
  assert.deepEqual([...state.attempts],[true,true,true,false]);
  assert.equal(state.remaining,0);
  assert.equal(state.velocity,-920);
  assert.ok(state.recovery<=-225);
  assert.ok(state.fxCount>=2);
  assert.equal(state.count,3);
  assert.equal(state.triples,1);
});

test('landing resets recovery so next jump uses regular dash rules',()=>{
  const ctx=makeEngine();
  const state=vm.runInContext(`
    hit(e,p,100,true,{});
    p.y=570;stepFighter(p,.016);
    ({grounded:p.grounded,remaining:p.v71Recoveries});
  `,ctx);
  assert.equal(state.grounded,true);
  assert.equal(state.remaining,0);
});

test('strong story knockback grants rescue dashes and produces collision-linked visuals',()=>{
  const ctx=makeEngine();
  const state=vm.runInContext(`
    v41HitHero(50,v41Fight.enemies[0],{});
    const start=v41Fight.hero.v71Recoveries;
    const effects=v41Fight.fx.length,sparks=v41Fight.sparks.length;
    v41Fight.hero.stun=0;const used=v41Dash();
    v41HitEnemy(v41Fight.enemies[0],100,{});
    ({start,effects,sparks,used,left:v41Fight.hero.v71Recoveries,
      enemyCharges:v41Fight.enemies[0].v71Recoveries});
  `,ctx);
  assert.equal(state.start,3);
  assert.ok(state.effects>=3);
  assert.ok(state.sparks>=14);
  assert.equal(state.used,true);
  assert.equal(state.left,2);
  assert.equal(state.enemyCharges,3);
});

test('knockout VFX does not change damage, only plays outside the blast zone',()=>{
  const ctx=makeEngine();
  const state=vm.runInContext(`
    p.x=100;p.hp=1;
    const normal=events.length;p.hp=0;stepFighter(p,.016);
    const noRingout=events.filter(e=>e==='popup').length;
    e.x=5000;e.hp=360;
    stepFighter(e,.016);
    ({noRingout,ringout:events.filter(e=>e==='popup').length,
      health:e.hp});
  `,ctx);
  assert.equal(state.noRingout,0);
  assert.equal(state.ringout,1);
  assert.equal(state.health,0);
});
