/* Anime Rift V71 — extended arenas, true collision ledges and readable hazards.
 * Runs after the original game script, whose top-level stage arrays are shared
 * by classic scripts. No separate / fake platform renderer is involved. */
(() => {
  'use strict';

  const EXTENDED_WIDTH = 4800;
  const upgraded = new WeakSet();
  const collapseByStage = new Map();
  const addedByStage = new Map();

  // The first four open worlds receive individually designed routes. The
  // original numbered ledges are untouched, preserving existing stage events.
  const openWorldRoutes = [
    // Neo Tokio — rooftop ascent, middle skybridge, construction district.
    [[470,290,205],[1490,215,215],[2870,270,210],
      [3430,420,225],[3700,345,225],[3980,465,245],
      [4250,375,230],[4530,300,210],[4560,490,160]],
    // Templo Sakura — pagoda roofs, torii steps, two crumbling bridges.
    [[440,275,190],[1560,250,215],[2930,245,195],
      [3420,445,225],[3690,370,245],[3980,300,215],
      [4250,430,235],[4530,355,200],[4545,490,165]],
    // El Vacío — floating island staircase, unstable upper Rift path.
    [[400,270,200],[1510,225,185],[2740,260,225],
      [3445,470,195],[3700,390,215],[3970,310,195],
      [4250,410,225],[4530,330,210],[4540,500,175]],
    // Jardines de Lugunica — arched walkway, greenhouse and observatory.
    [[460,270,200],[1550,225,205],[2830,250,195],
      [3440,450,225],[3700,370,225],[3980,285,205],
      [4250,415,225],[4510,345,220],[4550,495,155]],
  ];

  const openWorldMovement = [
    {1:[38,0,.54],4:[50,13,.63],7:[0,27,.82]},
    {2:[32,10,.48],5:[42,17,.60]},
    {1:[44,20,.57],4:[55,18,.68],6:[36,29,.52]},
    {2:[27,12,.43],5:[40,8,.61]},
  ];

  function addLedge(index, ledge, motion, collapses = false) {
    const stageData = stages[index];
    const start = stageData.plats.length;
    stageData.plats.push(ledge.slice());
    v28BasePlats[index].push(ledge.slice());
    v28PlatformDelta[index].push({ dx: 0, dy: 0 });
    if (!addedByStage.has(index)) addedByStage.set(index, []);
    addedByStage.get(index).push(start);
    if (motion) v28Motions[index][start] = motion.slice();
    if (collapses) {
      if (!collapseByStage.has(index)) collapseByStage.set(index, new Map());
      collapseByStage.get(index).set(start, {
        period: 12.6, active: 9.6, offset: start * 1.31,
      });
    }
  }

  function growWorld(index, world) {
    const floor = world.plats[0];
    // All large-world floors end 72–80 units before the right blast zone.
    // Mutating both arrays keeps physics and the moving-platform baseline in sync.
    floor[2] = EXTENDED_WIDTH - floor[0] * 2;
    v28BasePlats[index][0][2] = floor[2];
    const firstFour = index < 4;
    const routes = firstFour ? openWorldRoutes[index] : [
      [1040,240,210],[2520,240,215],
      [3510,435,215],[3780,365,220],[4055,290,205],
      [4330,430,220],[4550,355,175],[4545,495,165],
    ];
    const movement = firstFour ? openWorldMovement[index] : {
      1:[25,14,.50], 3:[40,16,.60], 5:[25,10,.47],
    };
    routes.forEach((p, relative) => {
      const collapsing = (index === 1 && (relative === 4 || relative === 7)) ||
        (index === 2 && relative === 5);
      addLedge(index, p, movement[relative], collapsing);
    });
    world.tags = (world.tags || []).map((tag) =>
      tag.replace(/\b3600\s*M\b/i, `${EXTENDED_WIDTH} M`));
    if (!world.tags.some((tag) => /4800\s*M/i.test(tag))) {
      world.tags.push(`${EXTENDED_WIDTH} M · RUTAS AMPLIADAS`);
    }
    world.desc = `${world.desc} Sector exterior ampliado: plataformas físicas, rutas ` +
      'verticales y obstáculos que exigen controlar los saltos.';
  }

  function growCompactArena(index, world) {
    // The V46 classics use a hard 1280px camera by design. Their boundary must
    // stay at 1280, but add more reachable tiers inside the visible arena.
    const geometry = [
      [145,300,155], [415,240,150], [700,315,175], [965,255,150],
    ];
    const existing = world.plats.slice(1);
    for (const ledge of geometry) {
      const crowded = existing.some(([x,y,w]) =>
        Math.abs(x + w/2 - (ledge[0] + ledge[2]/2)) < 95 &&
        Math.abs(y - ledge[1]) < 72);
      if (!crowded) addLedge(index, ledge, null);
    }
    world.tags = [...world.tags, 'RUTAS VERTICALES NUEVAS'];
  }

  function patchAvailableStages() {
    if (typeof stages === 'undefined' || !Array.isArray(stages)) return;
    for (let index = 0; index < stages.length; index++) {
      const world = stages[index];
      if (!world || upgraded.has(world) || !Array.isArray(world.plats) ||
          !Array.isArray(v28BasePlats[index]) ||
          !Array.isArray(v28PlatformDelta[index]) ||
          !v28Motions[index] || !world.plats[0]) continue;
      if (world.plats[0][2] > 2400) growWorld(index, world);
      else growCompactArena(index, world);
      upgraded.add(world);
    }
  }

  // New unstable bridges use the same landing / rendering predicate as the
  // original Sakura bridges. Their warning light is painted separately below.
  const previousPlatformOn = v28PlatformOn;
  v28PlatformOn = function expandedPlatformOn(index, time = performance.now()/1000) {
    if (!previousPlatformOn(index, time)) return false;
    const item = collapseByStage.get(stage)?.get(index);
    if (!item) return true;
    return (time + item.offset) % item.period < item.active;
  };

  const previousDrawPlatforms = drawPlatforms;
  drawPlatforms = function expandedPlatformRendering(...args) {
    previousDrawPlatforms.apply(this, args);
    const collapsing = collapseByStage.get(stage);
    const additions = addedByStage.get(stage);
    if (!additions?.length && !collapsing?.size) return;
    const time = performance.now()/1000;
    c.save();
    // Explicitly highlight the collision surface even when a newer biome's
    // own renderer only knows how to paint its original numbered platforms.
    for (const index of additions || []) {
      if (!v28PlatformOn(index, time)) continue;
      const [x,y,width] = stages[stage].plats[index];
      if (x + width < camX - 870 || x > camX + 870) continue;
      c.globalAlpha = .66;
      c.fillStyle = stages[stage].trim;
      c.fillRect(x + 8, y - 3, Math.max(12, width - 16), 3);
      c.globalAlpha = .20;
      c.fillRect(x + 12, y + 2, Math.max(12, width - 24), 9);
    }
    for (const [index, item] of collapsing || []) {
      const [x, y, width] = stages[stage].plats[index];
      if (x + width < camX - 870 || x > camX + 870) continue;
      const phase = (time + item.offset) % item.period;
      const warning = phase > item.active - 2.1;
      c.globalAlpha = phase >= item.active ? 0.42 : warning ? 0.85 : 0.18;
      c.fillStyle = phase >= item.active ? '#ec83ff' : '#ffce73';
      c.fillRect(x + 7, y - 6, Math.max(12, width - 14), 4);
      if (warning || phase >= item.active) {
        c.strokeStyle = '#ffd17a';
        c.lineWidth = 2;
        for (let dx = 20; dx < width - 10; dx += 43) {
          c.beginPath();c.moveTo(x + dx, y - 10);
          c.lineTo(x + dx + 8, y + 3);c.stroke();
        }
      }
    }
    c.restore();
  };

  // Paint new landmarks in the extension (3400–4800), including the later
  // long-form V45 biomes. Keep the original paintings dominant.
  const previousDrawArena = drawArena;
  drawArena = function expandedWorldScenery(...args) {
    previousDrawArena.apply(this, args);
    if (camX < 2520 || stages[stage]?.plats?.[0]?.[2] < 2400) return;
    const motif = stage % 4;
    const palette = stage < 4 ? [
      ['#11172a', '#58bbf0'], ['#442a47', '#f8d6a9'],
      ['#18112c', '#ae83fa'], ['#153b40', '#b8e6d4'],
    ][stage] : [stages[stage].c0, stages[stage].trim];
    c.save();
    for (let k = 0; k < 6; k++) {
      const x = 3420 + k * 244;
      if (x < camX - 1000 || x > camX + 1000) continue;
      const height = 85 + (k * 39 + stage * 27) % 125;
      c.globalAlpha = 0.48;
      c.fillStyle = palette[0];
      if (motif === 0) {
        c.fillRect(x, 565 - height, 100, height);
        c.fillStyle = palette[1];
        for (let y = 575 - height; y < 530; y += 22)
          c.fillRect(x + 14, y, 8, 4);
      } else if (motif === 1) {
        c.fillRect(x + 24, 465 - height / 3, 9, height);
        c.fillRect(x + 105, 465 - height / 3, 9, height);
        c.fillStyle = palette[1];
        c.fillRect(x + 15, 465 - height / 3, 110, 11);
        c.fillRect(x + 30, 495 - height / 3, 80, 7);
      } else if (motif === 2) {
        c.beginPath();c.moveTo(x + 55, 565 - height);
        c.lineTo(x + 118, 565);c.lineTo(x - 8, 565);c.closePath();c.fill();
        c.strokeStyle = palette[1]; c.lineWidth = 3;c.stroke();
      } else {
        c.fillRect(x + 22, 520 - height / 2, 11, 85);
        c.fillRect(x + 101, 520 - height / 2, 11, 85);
        c.fillStyle = palette[1];
        c.fillRect(x + 13, 520 - height / 2, 110, 8);
      }
    }
    c.restore();
  };

  // Some later arenas are added inside v34Boot. Patch immediately as well as
  // after boot, regardless of whether boot already ran before this script.
  if (typeof v34Boot === 'function') {
    const previousBoot = v34Boot;
    v34Boot = function expandedStageBoot(...args) {
      const result = previousBoot.apply(this, args);
      patchAvailableStages();
      return result;
    };
  }
  patchAvailableStages();
  document.addEventListener('DOMContentLoaded', patchAvailableStages, {once:true});
  window.addEventListener('load', patchAvailableStages, {once:true});
})();
