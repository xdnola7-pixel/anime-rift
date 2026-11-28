/* Anime Rift V70 · IA experta y Crónicas de la Grieta.
 * Se carga después del motor V68 y sus extensiones V69. No toca la autenticación.
 */
(() => {
  'use strict';
  if (window.AnimeRiftV70Combat) return;

  const EXPERT = 3;
  const expertConfig = Object.freeze({
    thinkMin: .055, thinkMax: .145, speedMul: 1.24,
    blockChance: .76, reactShot: .96
  });
  const expertWon = () => (Number(prof.v70ExpertWins) || 0);

  // El motor lee diffCfg[difficulty] en cada tick de VS CPU.
  diffCfg[EXPERT] = { ...expertConfig };
  const cpuCard = document.getElementById('modeCpuCard');
  const hardButton = cpuCard?.querySelector('[data-diff="2"]');
  if (hardButton && !cpuCard.querySelector('[data-diff="3"]')) {
    const expertButton = hardButton.cloneNode(true);
    expertButton.dataset.diff = String(EXPERT);
    expertButton.classList.remove('sel');
    expertButton.textContent = '✦ EXPERTO';
    expertButton.title = 'La CPU lee fintas, protege su guardia y alterna técnicas.';
    hardButton.after(expertButton);
    expertButton.addEventListener('click', event => {
      event.stopPropagation();
      difficulty = EXPERT;
      cpuCard.querySelectorAll('[data-diff]').forEach(button => {
        button.classList.toggle('sel', Number(button.dataset.diff) === EXPERT);
      });
      try { playSfx('uiMove'); } catch (_) {}
    });
  }
  document.getElementById('goCpuBtn')?.addEventListener('click', () => {
    if (difficulty === EXPERT) {
      const label = document.getElementById('charModeLabel');
      if (label) label.textContent = 'COMBATE VS CPU · ✦ EXPERTO';
    }
  });

  const oldClassicAI = updateAI;
  let expertTactics = 0;
  updateAI = function v70ClassicAI(dt) {
    if (difficulty === EXPERT && gameMode === 'cpu' && active && !paused && e && p && e.hp > 0 && p.hp > 0) {
      expertTactics += dt;
      e.energy = Math.min(100, e.energy + dt * 4.8);
      if (Array.isArray(e.cd)) {
        e.cd[1] = Math.max(0, e.cd[1] - dt * .34);
        e.cd[2] = Math.max(0, e.cd[2] - dt * .27);
      }
      e.dashCd = Math.max(0, e.dashCd - dt * .20);
      const dist = Math.abs(p.x - e.x);
      const vertical = Math.abs(p.y - e.y);
      // El experto alterna ataques lejanos, agarre de distancia y defensa.
      if (expertTactics > .7 && e.stun <= 0 && e.anim <= .08 && !e.guard) {
        let used = false;
        if (e.energy >= 100 && dist < 345 && vertical < 150) used = attack(e, p, 3);
        else if (e.cd[2] <= 0 && dist < 215 && vertical < 115 && Math.random() < .74) used = attack(e, p, 2);
        else if (e.cd[1] <= 0 && dist > 65 && dist < 635 && vertical < 150 && Math.random() < .65) used = attack(e, p, 1);
        if (used) {
          expertTactics = 0;
          e.move = 0;
          return;
        }
      }
    } else expertTactics = 0;
    return oldClassicAI(dt);
  };

  const oldRecord = recordMatchToProfile;
  recordMatchToProfile = function v70RecordMatch(result) {
    const xp = oldRecord(result);
    if (gameMode === 'cpu' && difficulty === EXPERT && result === 'VICTORIA') {
      prof.v70ExpertWins = expertWon() + 1;
      saveProf();
      try { v31Toast('✦ Victoria experta: ¡nuevo desafío superado!'); } catch (_) {}
    }
    return xp;
  };

  // La campaña ya dispone de capítulos, habilidades y progresión: potenciamos
  // a los rivales existentes, con escalado moderado para los primeros mundos.
  const oldCreateEnemy = v41CreateEnemy;
  v41CreateEnemy = function v70Enemy(name, x, hp, expert, stageId) {
    const enemy = oldCreateEnemy(name, x, hp, expert, stageId);
    // Las oleadas finales se crean también entre rondas, no solo al inicio.
    if (expert && enemy) {
      enemy.maxHp = Math.round(enemy.maxHp * 1.28);
      enemy.hp = enemy.maxHp;
      enemy.v70Power = 1.27;
      enemy.v70Tempo = 1.20;
      enemy.energy = 34;
      enemy.aiThink = .10;
      enemy.skillCds[1] = Math.min(enemy.skillCds[1], .7);
      enemy.skillCds[2] = Math.min(enemy.skillCds[2], 1.1);
    }
    return enemy;
  };
  const oldBattle = v41NewBattle;
  v41NewBattle = function v70StoryBattle(stageId, maxHp, enemies, item) {
    const fight = oldBattle(stageId, maxHp, enemies, item);
    if (!fight || !Array.isArray(fight.enemies)) return fight;
    if (!item) {
      fight.v70Challenge = true;
      return fight;
    }
    const chapter = Math.max(0, Number(item.chapterIndex) || 0);
    const bossIndex = V41_CHAPTERS[item.chapterIndex]?.fighters?.length - 1;
    fight.v70Challenge = true;
    fight.enemies.forEach(enemy => {
      if (!enemy || enemy.hp <= 0) return;
      const boss = !!enemy.v67Boss || item.fighterIndex === bossIndex;
      const hpMultiplier = boss ? 1.22 + Math.min(.20, chapter * .009) : 1.08 + Math.min(.17, chapter * .006);
      enemy.maxHp = Math.round(enemy.maxHp * hpMultiplier);
      enemy.hp = enemy.maxHp;
      enemy.v70Boss = boss;
      enemy.v70PhaseBoosted = false;
      enemy.v70Power = 1.09 + Math.min(.26, chapter * .009);
      enemy.v70Tempo = boss ? 1.22 : 1.11;
      enemy.aiThink = Math.min(enemy.aiThink || .3, boss ? .12 : .16);
      if (boss) {
        enemy.energy = Math.max(enemy.energy || 0, 38);
        enemy.guardHp = 100;
        if (Array.isArray(enemy.skillCds)) {
          enemy.skillCds[1] = Math.min(enemy.skillCds[1], .55);
          enemy.skillCds[2] = Math.min(enemy.skillCds[2], 1.0);
        }
      }
    });
    return fight;
  };

  const oldThink = v41CpuThink;
  v41CpuThink = function v70StoryThink(enemy, dt) {
    if (enemy?.hp > 0 && v41Fight?.v70Challenge && enemy.stun <= 0) {
      const second = enemy.v67Phase === 2;
      const tempo = second ? 2.25 : (enemy.v70Tempo || 1);
      enemy.aiThink = Math.max(0, enemy.aiThink - dt * (tempo - 1));
      enemy.energy = Math.min(100, enemy.energy + dt * (second ? 6.8 : enemy.v70Boss ? 1.8 : .7));
      if (Array.isArray(enemy.skillCds)) {
        enemy.skillCds[1] = Math.max(0, enemy.skillCds[1] - dt * (second ? 1.15 : .16));
        enemy.skillCds[2] = Math.max(0, enemy.skillCds[2] - dt * (second ? .83 : .12));
      }
      enemy.dashCd = Math.max(0, enemy.dashCd - dt * (second ? .45 : .07));
      if (enemy.v70Boss && enemy.guardHp < 50 && !enemy.guard) {
        enemy.guardHp = Math.min(70, enemy.guardHp + dt * (second ? 12 : 4));
      }
    }
    const previousVelocity = enemy?.vx || 0;
    const result = oldThink(enemy, dt);
    if (enemy?.hp > 0 && enemy.stun <= 0 && enemy.launch <= 0 && enemy.v70Tempo) {
      // Solo incrementa la velocidad de desplazamiento deliberado, sin tocar
      // retrocesos o lanzamientos de los combos del jugador.
      if (enemy.move && Math.abs(enemy.vx) > Math.abs(previousVelocity) * .55) {
        const pace = enemy.v67Phase === 2 ? 1.33 : enemy.v70Tempo;
        enemy.vx = Math.max(-640, Math.min(640, enemy.vx * pace));
      }
    }
    return result;
  };

  const oldHitHero = v41HitHero;
  v41HitHero = function v70EnemyDamage(raw, attacker, options = {}) {
    const power = attacker?.v70Power || 1;
    const phase = attacker?.v67Phase === 2 ? 1.52 : 1;
    return oldHitHero(raw * power * phase, attacker, options);
  };

  const oldHitEnemy = v41HitEnemy;
  v41HitEnemy = function v70EnemyDefense(enemy, raw, options = {}) {
    if (!enemy) return oldHitEnemy(enemy, raw, options);
    const before = enemy.v67Phase;
    const phaseDamage = before === 2 ? raw * .81 : raw;
    const result = oldHitEnemy(enemy, phaseDamage, options);
    // V67 activa la cinemática de la segunda fase cuando llega al 50 %.
    // V70 la convierte en un cambio real de estadísticas y resistencia.
    if (before === 1 && enemy.v67Phase === 2 && !enemy.v70PhaseBoosted && enemy.hp > 0) {
      enemy.v70PhaseBoosted = true;
      enemy.maxHp = Math.round(enemy.maxHp * 1.39);
      enemy.hp = Math.max(enemy.hp, Math.round(enemy.maxHp * .56));
      enemy.v70Power = (enemy.v70Power || 1) * 1.25;
      enemy.v70Tempo = 1.38;
      enemy.guardHp = 100;
      enemy.energy = 100;
      enemy.dashCd = 0;
      enemy.aiThink = .03;
      if (Array.isArray(enemy.skillCds)) enemy.skillCds = enemy.skillCds.map(() => 0);
      if (v41Fight) {
        v41Fight.shake = Math.max(v41Fight.shake, 17);
        v41Fight.flash = Math.max(v41Fight.flash, .25);
      }
    }
    return result;
  };

  const oldDialogue = v41ShowDialogue;
  v41ShowDialogue = function v70PhaseDialogue(lines, done) {
    const fight = v41Fight;
    const phaseBoss = fight?.enemies?.find(enemy => enemy.v67Boss && enemy.v67Phase === 2);
    if (fight?.v67PhaseSeen && phaseBoss && !fight.v70PhaseWords && Array.isArray(lines)) {
      fight.v70PhaseWords = true;
      const world = Math.max(0, Number(fight.item?.chapterIndex) || 0);
      const kaien = [
        '¿Eso era solo la mitad de tu poder? Entonces ahora empieza el verdadero combate.',
        'Esa presión... ¡hasta el suelo está temblando! No voy a bajar la guardia.',
        'Lo sabía. Estabas ocultando algo. Aún me queda una última respuesta.',
        'La grieta cambió contigo. Bien, ¡voy a adaptarme a tu nueva velocidad!'
      ];
      lines = [...lines,
        ['NARRADOR', 'La segunda fase libera un poder que deforma el aire. Su velocidad, resistencia y daño aumentan.'],
        ['KAIEN', kaien[world % kaien.length]],
        [phaseBoss.name, 'Ya no hay margen para errores. ¡Resiste si puedes!']
      ];
    }
    return oldDialogue(lines,done);
  };

  // Diálogos de combate adicionales: dependen del mundo, del rival y de la
  // progresión, manteniendo las líneas originales de cada personaje.
  const linesFor = [
    ['KAIEN', 'Cada portal me cambia un poco. Esta vez no pienso retroceder.'],
    ['KAIEN', 'Tu técnica es distinta a la de los anteriores... bien, tendré que aprenderla.'],
    ['NARRADOR', 'La grieta vibró. Por un instante, ambos escucharon el mismo latido.'],
    ['KAIEN', 'No vine hasta aquí para ganar fácilmente. Vine a descubrir la verdad.'],
    ['NARRADOR', 'El aire se volvió denso; una nueva voluntad respondió desde el otro lado.'],
    ['KAIEN', 'Si el mundo se rompe, nos tocará encontrar cómo sostenerlo.']
  ];
  const oldIntro = v41PreDialogue;
  v41PreDialogue = function v70Intro(item) {
    const base = oldIntro(item);
    if (!item || !Array.isArray(base)) return base;
    const ix = (item.chapterIndex * 7 + item.fighterIndex * 3) % linesFor.length;
    const boss = item.fighterIndex === V41_CHAPTERS[item.chapterIndex]?.fighters?.length - 1;
    const addition = boss
      ? [[item.name, 'Has llegado a mi límite. Ahora verás lo que escondía esta grieta.'],
         ['KAIEN', 'Entonces dejemos de guardar fuerzas. Los dos sabemos qué está en juego.']]
      : [[...linesFor[ix]]];
    base.splice(Math.max(1, base.length - 1), 0, ...addition);
    return base;
  };
  const oldOutro = v41PostDialogue;
  v41PostDialogue = function v70Outro(item) {
    const base = oldOutro(item);
    if (!item || !Array.isArray(base)) return base;
    const ix = (item.chapterIndex * 3 + item.fighterIndex) % linesFor.length;
    if ((item.chapterIndex + item.fighterIndex) % 2 === 0) base.push([...linesFor[ix]]);
    return base;
  };

  window.AnimeRiftV70Combat = Object.freeze({version: 70, expert: EXPERT});
})();
