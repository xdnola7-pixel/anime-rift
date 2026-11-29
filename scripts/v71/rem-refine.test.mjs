import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('./rem-refine.js',import.meta.url),'utf8');
function harness() {
  const frames=[];let original=0,story=0;
  const ctx={save(){},restore(){},translate(){},scale(){},
    drawImage(...args){frames.push(args);}};
  class Image {complete=true;naturalWidth=512;naturalHeight=256;decoding='';src='';}
  const vars=vm.createContext({
    Image,window:{},Math,ko:null,
    drawSprite:()=>{original++;},v41DrawEnemy:()=>{story++;},
  });
  vm.runInContext(source,vars);
  return {vars,ctx,frames,get original(){return original;},get story(){return story;}};
}
const rem=(extra={})=>({id:1,hp:360,face:1,grounded:true,move:0,
  vx:0,stun:0,anim:0,kind:0,guard:false,sqX:1,sqY:1,...extra});

test('Rem gets new strike and ice guard without losing original run cycles',()=>{
  const h=harness();
  for(const f of [rem(),rem({move:1}),rem({anim:.28}),rem({guard:true})]){
    h.vars.drawSprite(h.ctx,f,250,300,3.15,1);
  }
  assert.equal(h.frames.length,2);
  assert.equal(h.original,2);
  assert.equal(h.frames[1][1],2*128,'guard frame is bottom row, third column');
  assert.equal(h.vars.window.AnimeRiftRemRefine.loaded,true);
});
test('unique specials and expert story enemies keep original choreographies',()=>{
  const h=harness();
  h.vars.drawSprite(h.ctx,rem({anim:.55,kind:1}),250,300,3.15,1);
  h.vars.drawSprite(h.ctx,rem({anim:.7,kind:3}),250,300,3.15,1);
  h.vars.v41DrawEnemy(h.ctx,rem({expert:true}),1);
  assert.equal(h.original,2);
  assert.equal(h.story,1);
  assert.equal(h.frames.length,0);
});
