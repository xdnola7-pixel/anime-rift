import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('./rewards.js',import.meta.url),'utf8');
function makeEngine(){
  const listeners=new Map();
  const ctx=vm.createContext({window:{},document:{
    addEventListener:(event,cb)=>listeners.set(event,cb),querySelector:()=>null,
  },Math});
  vm.runInContext(`
    const prof={wins:0,matches:0,totalRifts:0,totalParries:0,bestCombo:0,v71RescueDashes:0};
    const roster=Array.from({length:14},(_,id)=>({id}));
    const TITLES_CATALOG=[],v31AURAS=[];
    const v41Save={progress:0};
    let curScreen='main';
    const calls=[];
    function getMasteryInfo(id){return {level:10};}
    function saveProf(){calls.push('save');}
    function v31Toast(text){calls.push(text);}
    function playSfx(){calls.push('sfx');}
    function renderProfileScreen(){}
    function renderCollectionTab(){}
    let recordMatchToProfile=()=>100;
    let v31ApplyImportedSave=payload=>{Object.assign(prof,payload.profile);return true;};
    let v41PreDialogue=()=>[['KAIEN','Entrada original'],['RIVAL','Respuesta original']];
    let v41PostDialogue=()=>[['NARRADOR','Cierre original']];
  `,ctx);
  vm.runInContext(source,ctx);
  return {ctx,listeners};
}

test('new title and aura catalog is deterministic and has distinct ids',()=>{
  const {ctx}=makeEngine();
  const data=vm.runInContext(`({meta:window.AnimeRiftV71Rewards,
    titles:TITLES_CATALOG.map(x=>x.id),auras:v31AURAS.map(x=>x.id)})`,ctx);
  assert.equal(data.meta.titles,21);
  assert.equal(data.meta.auras,11);
  assert.equal(new Set([...data.titles]).size,data.titles.length);
  assert.equal(new Set([...data.auras]).size,data.auras.length);
});

test('achievement from first rescue and seven triples unlocks its secret',()=>{
  const {ctx}=makeEngine();
  const result=vm.runInContext(`
    prof.v71RescueDashes=1;prof.v71TripleRescues=7;
    const unlocked=TITLES_CATALOG.find(x=>x.id==='v71_first_rescue').check();
    recordMatchToProfile('VICTORIA');
    ({unlocked,secret:prof.v71Secrets?.seven,
      secretTitle:TITLES_CATALOG.find(x=>x.id==='v71_seven').check()});
  `,ctx);
  assert.deepEqual({...result},{unlocked:true,secret:true,secretTitle:true});
});

test('keyboard secrets ignore input fields and avoid duplicate saves',()=>{
  const {ctx,listeners}=makeEngine();
  const cb=listeners.get('keydown');
  assert.equal(typeof cb,'function');
  for(const key of 'nexo')cb({key,repeat:false,target:{closest:()=>true}});
  assert.equal(vm.runInContext('prof.v71Secrets?.nexo',ctx),undefined);
  for(const key of 'nexo')cb({key,repeat:false,target:{closest:()=>false}});
  assert.equal(vm.runInContext('prof.v71Secrets?.nexo',ctx),true);
  const saved=vm.runInContext('calls.filter(x=>x===\'save\').length',ctx);
  for(const key of 'nexo')cb({key,repeat:false,target:{closest:()=>false}});
  assert.equal(vm.runInContext('calls.filter(x=>x===\'save\').length',ctx),saved);
});

test('importing a save restores bounded counters and equippable rewards',()=>{
  const {ctx}=makeEngine();
  const result=vm.runInContext(`
    v31ApplyImportedSave({profile:{v71RescueDashes:999999999,
      v71TripleRescues:9,v71Secrets:{nexo:true},
      equippedTitle:'v71_nexus',riftAura:'v71_quiet'}});
    ({count:prof.v71RescueDashes,triples:prof.v71TripleRescues,
      title:prof.equippedTitle,aura:prof.riftAura});
  `,ctx);
  assert.equal(result.count,1000000);
  assert.equal(result.triples,9);
  assert.equal(result.title,'v71_nexus');
  assert.equal(result.aura,'v71_quiet');
});

test('story dialogue grows without erasing base text',()=>{
  const {ctx}=makeEngine();
  const result=vm.runInContext(`({intro:v41PreDialogue({chapterIndex:0,fighterIndex:0}),
    outro:v41PostDialogue({chapterIndex:0,fighterIndex:0})})`,ctx);
  assert.equal(result.intro[0][1],'Entrada original');
  assert.ok(result.intro.length>=3);
  assert.equal(result.outro[0][1],'Cierre original');
  assert.equal(result.outro.length,2);
});
