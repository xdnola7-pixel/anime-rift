import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('./ability-fx.js',import.meta.url),'utf8');
function setup() {
  const paints=[];
  const ctx={};
  for(const name of ['save','restore','translate','rotate','beginPath',
    'moveTo','lineTo','stroke','fill','ellipse','strokeRect','fillRect','arc']){
    ctx[name]=()=>paints.push(name);
  }
  let originalCalls=0;
  const roster=[{name:'Gojo',moves:['Infinito'],col:'#abcfff'},
    {name:'Rem',moves:['Escarcha'],col:'#92c8ff'},
    {name:'Naruto',moves:['Rasengan'],col:'#ffaa11'}];
  const context=vm.createContext({
    window:{},Math,cfg:{quality:'high',reduceFlash:false},roster,
    drawSprite:()=>{originalCalls++;},
  });
  vm.runInContext(src,context);
  return {context,ctx,paints,get originals(){return originalCalls;}};
}
function fighter(id,extra={}) {
  return {id,r:{name:['Gojo','Rem','Naruto'][id],col:'#ffffff',moves:[]},
    hp:200,energy:0,guard:false,anim:0,kind:0,face:1,...extra};
}
test('special moves add thematic visuals but never skip base sprite rendering',()=>{
  const s=setup();
  for(let id=0;id<3;id++)s.context.drawSprite(s.ctx,fighter(id,{anim:.5,kind:3}),100,200,3,1);
  assert.equal(s.originals,3);
  assert.ok(s.paints.includes('ellipse'));
  assert.equal(s.context.window.AnimeRiftAbilityFX.counters().ultimate,3);
  assert.equal(s.context.window.AnimeRiftAbilityFX.kindFor(fighter(0)),'void');
  assert.equal(s.context.window.AnimeRiftAbilityFX.kindFor(fighter(1)),'ice');
});
test('low quality remains non-mutating and does not paint idle combatants',()=>{
  const s=setup();
  s.context.cfg.quality='low';
  const idle=fighter(1),snap=JSON.stringify(idle);
  s.context.drawSprite(s.ctx,idle,100,200,3,1);
  assert.equal(s.paints.length,0);
  s.context.drawSprite(s.ctx,fighter(2,{energy:100}),100,200,3,1);
  assert.equal(s.context.window.AnimeRiftAbilityFX.counters().passiveReady,1);
  assert.equal(JSON.stringify(idle),snap);
  assert.equal(s.originals,2);
});
