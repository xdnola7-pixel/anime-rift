import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('./impact.js',import.meta.url),'utf8');
const methods=['save','restore','beginPath','ellipse','arc','stroke','fill','fillRect',
  'moveTo','lineTo','closePath','translate','setTransform','strokeRect','fillText'];
function fakeCanvas() {
  const text=[];
  const c={text,createRadialGradient:()=>({addColorStop(){}})};
  for(const method of methods)c[method]=(...args)=>{
    if(method==='fillText')text.push(String(args[0]));
  };
  return c;
}
function harness() {
  const drawContext=fakeCanvas(),popups=[],announcements=[];
  const roster=Array.from({length:118},(_,id)=>({
    id,name:['Gojo','Subaru','Rem','Sukuna','Naruto','Kaien'][id]||'Luchador '+id,
    col:'#be91e5',accent:'#ffffff'}));
  const vars={
    window:{},performance:{now:()=>5000},Math,roster,
    cfg:{quality:'high',reduceFlash:false},c:drawContext,
    p:{hp:100,grounded:true},e:{hp:100,grounded:true},
    gameMode:'cpu',curScreen:'game',camX:640,camY:360,camZoom:1,
    WORLD_WIDTH:4800,WORLD_HEIGHT:720,
    hit:()=>{},dash:()=>{},stepFighter:()=>{},updateAI:()=>{},draw:()=>{},
    drawSprite:()=>{},v41DrawKaien:()=>{},v41DrawEnemy:()=>{},
    v41HitHero:()=>{},v41HitEnemy:()=>{},v41Dash:()=>{},v41Physics:()=>{},
    addPopup:(...args)=>popups.push(args),v41Announce:message=>announcements.push(message),
    addRing:()=>{},burst:()=>{},addShake:()=>{},addFlash:()=>{},
    playSfx:()=>{},v41FxPush:()=>{},v41Fight:null,prof:null,
  };
  vm.createContext(vars);
  vm.runInContext(source,vars);
  return {vars,drawContext,popups,announcements,roster};
}

test('118 fighters render a defensive signature without sprite/image downloads',()=>{
  const {vars,drawContext,roster}=harness();
  for(const r of roster){
    const fighter={id:r.id,r,hp:100,guard:true,guardLock:0,stun:0};
    assert.doesNotThrow(()=>vars.drawSprite(drawContext,fighter,240,320,3,4.3),r.name);
  }
  assert.ok(drawContext.text.includes('∞'),'Gojo uses Infinity');
  assert.ok(drawContext.text.includes('☽'),'Subaru uses Satella protection');
  assert.ok(drawContext.text.length>=90,'roster-specific archetype sigils appear');
});

test('low graphics retains guards and never adds expensive gradients',()=>{
  const {vars,drawContext,roster}=harness();
  vars.cfg.quality='low';
  drawContext.createRadialGradient=()=>{throw Error('unexpected gradient in low mode')};
  for(const r of roster){
    assert.doesNotThrow(()=>vars.drawSprite(drawContext,{
      id:r.id,r,hp:100,guard:true,guardLock:0,stun:0,
    },200,260,2,1.5));
  }
});

test('damage callouts are smaller, limited and keep actual hit values untouched',()=>{
  const {vars,popups,announcements}=harness();
  vars.addPopup(80,100,'-99','#ffffff',26);
  vars.addPopup(80,100,'-99','#ffffff',26);
  vars.addPopup(80,100,'¡PARRY!','#fff7d9',40);
  assert.equal(popups.length,2);
  assert.equal(popups[0][4],14);
  assert.equal(popups[1][4],22);
  vars.v41Announce('✦ ¡CORTE CRÍTICO! · 100 HP ✦');
  assert.equal(announcements[0],'✦ ¡CORTE CRÍTICO! ✦');
});
