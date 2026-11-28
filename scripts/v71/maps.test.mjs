import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const mapCode = readFileSync(new URL('./maps.js', import.meta.url), 'utf8');

function fakeEngine() {
  const ctx = vm.createContext({
    performance: { now: () => 10_000 },
    document: { addEventListener() {} },
    window: { addEventListener() {} },
    Math,
  });
  vm.runInContext(`
    const stages = [
      { name: 'Neo Tokio', tags:['9 RUTAS · 3600 M'], desc:'Tokio', plats:[[80,570,3440],[300,440,220]] },
      { name: 'Templo Sakura', tags:['9 RUTAS · 3600 M'], desc:'Sakura', plats:[[80,570,3440],[300,440,220]] },
      { name: 'El Vacío', tags:['9 RUTAS · 3600 M'], desc:'Vacío', plats:[[80,570,3440],[300,440,220]] },
      { name: 'Jardines', tags:['9 RUTAS · 3600 M'], desc:'Jardines', plats:[[80,570,3440],[300,440,220]] }
    ];
    const v28BasePlats = stages.map(s => s.plats.map(p => p.slice()));
    const v28PlatformDelta = stages.map(s => s.plats.map(() => ({dx:0,dy:0})));
    const v28Motions = stages.map(() => ({}));
    let stage = 1;
    let camX = 4000;
    const c = new Proxy({}, {get(target, prop) {
      return target[prop] || (() => undefined);
    }});
    let v28PlatformOn = () => true;
    let drawPlatforms = () => undefined;
    let drawArena = () => undefined;
    function v34Boot() {
      const added = {name:'Nueva región',tags:['14 RUTAS'],desc:'Mundo',plats:[[72,570,3456]]};
      stages.push(added);
      v28BasePlats.push(added.plats.map(x=>x.slice()));
      v28PlatformDelta.push([{dx:0,dy:0}]);
      v28Motions.push({});
    }
  `, ctx);
  vm.runInContext(mapCode, ctx);
  return ctx;
}

test('all four open worlds gain 1200m, synchronized collidable tiers', () => {
  const ctx = fakeEngine();
  const result = vm.runInContext(`stages.slice(0,4).map((s,i) => ({
    width:s.plats[0][2], base:v28BasePlats[i][0][2],
    count:s.plats.length, bases:v28BasePlats[i].length,
    deltas:v28PlatformDelta[i].length, tags:s.tags,
    last:s.plats.at(-1), motions:Object.keys(v28Motions[i]).length
  }))`, ctx);
  for (const world of result) {
    assert.equal(world.width, 4640);
    assert.equal(world.base, world.width);
    assert.equal(world.count, 11);
    assert.equal(world.count, world.bases);
    assert.equal(world.count, world.deltas);
    assert.equal(world.tags.some(t => t.includes('4800 M')), true);
    assert.ok(world.last[0] + world.last[2] <= 4800);
    assert.ok(world.motions >= 2, 'real moving platforms');
  }
});

test('collapsing bridges affect physics and recover automatically', () => {
  const ctx = fakeEngine();
  const index = vm.runInContext('stages[1].plats.length-5', ctx);
  // Relative ledge 4 is appended after the two original platforms.
  const actualIndex = 2+4;
  assert.ok(index > 0);
  const check = (seconds) => vm.runInContext(`v28PlatformOn(${actualIndex},${seconds})`, ctx);
  // Offset=(2+4)*1.31 = 7.86; phase 8.86 is safe, 9.86 has collapsed.
  assert.equal(check(1), true);
  assert.equal(check(2), false);
  assert.equal(check(6), true);
  vm.runInContext('drawPlatforms();drawArena();', ctx);
});

test('later open worlds get expanded after boot without duplicate patches', () => {
  const ctx = fakeEngine();
  vm.runInContext('v34Boot()', ctx);
  const after = vm.runInContext(`({size:stages.length,width:stages[4].plats[0][2],
    count:stages[4].plats.length,base:v28BasePlats[4].length})`, ctx);
  assert.equal(after.size, 5);
  assert.equal(after.width, 4656);
  assert.equal(after.count, 9);
  assert.equal(after.base, after.count);
  vm.runInContext('document.addEventListener;window.addEventListener', ctx);
});

test('compact classic arenas keep their 1280px camera width', () => {
  const ctx = fakeEngine();
  vm.runInContext(`
    const compact={name:'Arena clásica',tags:[],desc:'',plats:[[60,570,1160],[250,410,120]]};
    stages.push(compact);v28BasePlats.push(compact.plats.map(p=>p.slice()));
    v28PlatformDelta.push(compact.plats.map(()=>({dx:0,dy:0})));
    v28Motions.push({});v34Boot();
  `, ctx);
  const result = vm.runInContext(`({width:stages[4].plats[0][2],count:stages[4].plats.length,
    last:stages[4].plats.at(-1)})`, ctx);
  assert.equal(result.width, 1160);
  assert.ok(result.count >= 3);
  assert.ok(result.last[0] + result.last[2] < 1280);
});
