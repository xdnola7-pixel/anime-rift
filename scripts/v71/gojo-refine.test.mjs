import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('./gojo-refine.js',import.meta.url),'utf8');
test('Gojo shows true Infinity guard pose; other fighters stay untouched',()=>{
  const calls=[];let old=0;
  class Image{complete=true;naturalWidth=512;naturalHeight=256;src='';}
  const ctx={save(){},restore(){},translate(){},scale(){},
    drawImage(...args){calls.push(args);}};
  const vars=vm.createContext({window:{},Image,Math,roster:[
    {name:'Waguri'},{name:'Gojo Satoru'}],
    drawSprite:()=>{old++;},v41DrawEnemy:()=>{}});
  vm.runInContext(code,vars);
  const unit={id:1,hp:300,grounded:true,guard:true,anim:0,kind:0,
    face:1,sqX:1,sqY:1,r:{name:'Gojo Satoru'}};
  vars.drawSprite(ctx,unit,200,200,3.15,1);
  assert.equal(calls.length,1);
  assert.equal(calls[0][1],256);
  assert.equal(calls[0][2],128);
  vars.drawSprite(ctx,{...unit,id:0,r:{name:'Waguri'}},200,200,3.15,1);
  assert.equal(old,1);
  vars.drawSprite(ctx,{...unit,guard:false,anim:.7,kind:3},200,200,3.15,1);
  assert.equal(old,2,'original ultimate sprites remain available');
  assert.equal(vars.window.AnimeRiftGojoRefine.loaded,true);
});
