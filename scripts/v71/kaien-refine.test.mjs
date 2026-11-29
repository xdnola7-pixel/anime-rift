import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('./kaien-refine.js',import.meta.url),'utf8');

function environment() {
  let fallback=0;
  class Image {
    complete=true;
    naturalWidth=512;
    naturalHeight=256;
    decoding='';
    src='';
  }
  const window={};
  const events=[];
  const ctx={
    save(){},restore(){},translate(){},scale(){},beginPath(){},
    ellipse(){},stroke(){},
    drawImage(...args){events.push(args);}
  };
  const context=vm.createContext({Image,window,v41DrawKaien:()=>{fallback++;},Math});
  vm.runInContext(source,context);
  return {context,window,ctx,events,get fallback(){return fallback;}};
}
function hero(options={}) {
  return {x:300,y:500,face:1,grounded:true,guard:false,stun:0,
    invuln:0,scytheAway:false,transformed:0,animTime:0,move:0,vx:0,
    ...options};
}

test('Kaien new attack and guard art keeps old multi-frame movement',()=>{
  const env=environment();
  env.context.v41DrawKaien(env.ctx,hero(),1,1.34);
  env.context.v41DrawKaien(env.ctx,hero({guard:true}),2,1.34);
  env.context.v41DrawKaien(env.ctx,hero({grounded:false}),2,1.34);
  assert.equal(env.events.length,1);
  assert.equal(env.fallback,2);
  for(const args of env.events){
    assert.equal(args[0].src,'v71/kaien-8frame.webp');
    assert.equal(args[3],128);
    assert.equal(args[4],128);
  }
  assert.equal(env.window.AnimeRiftKaienRefine.loaded,true);
});

test('special moves, transformations and thrown scythe keep original art',()=>{
  const env=environment();
  for(const options of [
    {scytheAway:true},{transformed:2},
    {animTime:.45,animation:'one'},{animTime:.6,animation:'two'},
    {animTime:.8,animation:'ult'},
  ])env.context.v41DrawKaien(env.ctx,hero(options),3,1.34);
  assert.equal(env.fallback,5);
  assert.equal(env.events.length,0);
});
