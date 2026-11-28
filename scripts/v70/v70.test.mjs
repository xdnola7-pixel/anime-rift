import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {installV70, V70_MARKER} from './install.mjs';

test('V70 instala los mismos recursos y etiqueta experto en PC y Android, una sola vez', () => {
  for (const platform of ['pc', 'cel']) {
    const temp = mkdtempSync(path.join(os.tmpdir(), 'rift-v70-'));
    try {
      const index = path.join(temp, 'index.html');
      writeFileSync(index, '<head><!-- ANIME-RIFT-V69-ACCESS --></head><body>\n'+
        "['FÁCIL', 'NORMAL', 'DIFÍCIL']\n"+
        "['FÁCIL','NORMAL','DIFÍCIL']\n</body>");
      assert.equal(installV70({index,platform}), true);
      assert.equal(installV70({index,platform}), false);
      const html = readFileSync(index,'utf8');
      assert.equal(html.split(V70_MARKER).length - 1, 1);
      assert.equal(html.match(/'EXPERTO'/g).length, 2);
      assert.match(html, /v70\/combat\.js/);
      assert.match(html, /v70\/progression\.js/);
      for(const name of ['combat.js','progression.js','v70.css']) {
        assert.equal(existsSync(path.join(temp,'v70',name)), true);
      }
    } finally { rmSync(temp, {recursive:true,force:true}); }
  }
});

function sandbox() {
  const baseEnemy = () => ({hp:600,maxHp:600,stun:0,anim:0,skillCds:[0,1,2],cd:[0,0,0],
    guardHp:50,energy:20,aiThink:.3,dashCd:1,move:1,vx:80,launch:0,v67Phase:1,v67Boss:true,
    x:400,y:200});
  const ctx = {
    window:{}, document:{getElementById:()=>null,addEventListener:()=>{},body:{appendChild:()=>{}},createElement:()=>({setAttribute(){},addEventListener(){}})},
    diffCfg:[{},{},{}], difficulty:2, gameMode:'cpu', active:false, paused:false,
    e:null,p:null, updateAI:()=>{}, recordMatchToProfile:()=>25,
    prof:{matches:5,wins:3,mastery:{},totalParries:7,totalRifts:2,bestCombo:8,totalDmg:10000},
    v41Save:{progress:40,finale:false}, roster:[{id:0},{id:1}],
    getMasteryInfo:()=>({level:5}),
    TITLES_CATALOG:[{id:'novato',check:()=>true}],v31AURAS:[{id:'none',ok:()=>true}],
    V41_CHAPTERS:[{fighters:['A','B']}],
    v41Fight:null,
    v41NewBattle:(_stage,_hp,enemies,item)=>({enemies,item,shake:0,flash:0}),
    v41CreateEnemy:()=>baseEnemy(),
    v41CpuThink:(enemy)=>{enemy.vx=100;},
    v41HitHero:(raw)=>raw,
    v41HitEnemy:(enemy,raw)=>{enemy.hp-=raw;if(enemy.v67Phase===1&&enemy.hp<=300)enemy.v67Phase=2;},
    v41PreDialogue:()=>[['RIVAL','Desafío'],['KAIEN','Vamos']],
    v41PostDialogue:()=>[['KAIEN','Victoria']],
    v41ShowDialogue:()=>{},
    saveProf:()=>{}, playSfx:()=>{}, v31Toast:()=>{},
    v31ApplyImportedSave:()=>{},
    Date, Math, Object, Number, Array, setTimeout:()=>{},
    curScreen:'main', curCollTab:'auras',renderProfileScreen:()=>{},renderCollectionTab:()=>{},
  };
  vm.createContext(ctx);
  return {ctx,baseEnemy};
}

test('VS CPU incorpora Experto y el perfil registra sus victorias', () => {
  const {ctx} = sandbox();
  vm.runInContext(readFileSync(new URL('./combat.js',import.meta.url),'utf8'),ctx);
  assert.equal(ctx.diffCfg.length,4);
  assert.equal(ctx.diffCfg[3].speedMul,1.24);
  ctx.gameMode='cpu';ctx.difficulty=3;
  ctx.recordMatchToProfile('VICTORIA');
  assert.equal(ctx.prof.v70ExpertWins,1);
  ctx.recordMatchToProfile('DERROTA');
  assert.equal(ctx.prof.v70ExpertWins,1);
});

test('Historia más exigente: jefes con vida reforzada y segunda fase real', () => {
  const {ctx,baseEnemy} = sandbox();
  vm.runInContext(readFileSync(new URL('./combat.js',import.meta.url),'utf8'),ctx);
  const enemy = baseEnemy();
  const fight = ctx.v41NewBattle(0,500,[enemy],{chapterIndex:0,fighterIndex:1});
  ctx.v41Fight=fight;
  assert.ok(enemy.maxHp > 700);
  const firstMax=enemy.maxHp;
  enemy.hp=301;
  ctx.v41HitEnemy(enemy,2);
  assert.equal(enemy.v67Phase,2);
  assert.ok(enemy.maxHp >= firstMax*1.38);
  assert.ok(enemy.hp > 300);
  assert.equal(enemy.energy,100);
  assert.ok(ctx.v41HitHero(10,enemy) > 18);
  assert.equal(enemy.v70PhaseBoosted,true);
});

test('Progresión añade títulos y auras con desafíos y secretos', () => {
  const {ctx} = sandbox();
  vm.runInContext(readFileSync(new URL('./progression.js',import.meta.url),'utf8'),ctx);
  assert.ok(ctx.TITLES_CATALOG.length>=35);
  assert.ok(ctx.v31AURAS.length>=15);
  assert.equal(ctx.TITLES_CATALOG.find(t=>t.id==='v70_saga30').check(),true);
  assert.equal(ctx.TITLES_CATALOG.find(t=>t.id==='v70_expert5').check(),false);
  assert.equal(ctx.v31AURAS.find(a=>a.id==='v70_soul').ok(),true);
  assert.equal(ctx.v31AURAS.find(a=>a.id==='v70_finale').ok(),false);
  ctx.v41Save.finale=true;
  assert.equal(ctx.v31AURAS.find(a=>a.id==='v70_finale').ok(),true);
});
