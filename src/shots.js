// Deterministic showcase screenshot modes (?shot=play, ?shot=result, ?shot=board, ?shot=attract).

import { getPhaseForElapsed, computeEsportsRating } from './config.js';

const THREE = window.THREE;

export function getUrlMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = (params.get('shot') || '').toLowerCase();
  if (['play', 'result', 'board', 'attract', 'ops'].includes(shot)) return { type: 'shot', value: shot };
  if (params.get('board') === '1') return { type: 'board' };
  if (params.get('ops') === '1') return { type: 'ops' };
  return { type: 'attract' };
}

export function applyShot(shot, arena, game, ui) {
  game.resetState();
  ui.clearPopups();

  if (shot === 'play') {
    // Poster-grade action frame: 4 glowing 3D energy cores + mid-explosion shard burst + shockwave + x5 combo HUD!
    game.elapsed = 47.2;
    game.timeLeft = 42.8;
    game.phase = getPhaseForElapsed(47.2);
    game.score = 14850;
    game.combo = 24;
    game.maxCombo = 24;
    game.hits = 44;
    game.shots = 47;
    game.reactionSamples = [310, 325, 340, 338];

    game.spawnTarget({ x: -5.8, y: 5.5, z: -2.2, radius: 1.38, life: 2.2, moveSpeed: 0, isOverdrive: false });
    game.spawnTarget({ x: 5.6, y: 4.9, z: -3.4, radius: 1.32, life: 1.9, moveSpeed: 0, isOverdrive: true });
    game.spawnTarget({ x: -1.4, y: 7.4, z: -7.2, radius: 1.25, life: 2.4, moveSpeed: 0, isOverdrive: false });
    game.spawnTarget({ x: 3.1, y: 2.4, z: -6.0, radius: 1.22, life: 1.6, moveSpeed: 0, isOverdrive: false });

    // Freeze a dramatic mid-air shatter explosion right at center focal point!
    const burstPos = new THREE.Vector3(0.4, 4.7, -2.5);
    arena.spawnExplosion(burstPos, true, 24);
    arena.update(0.08, 4.2, 'play');

    ui.setMode('play');
    ui.updatePlayHud(game);
    const scr = arena.projectToScreen(burstPos);
    ui.moveCrosshair(scr.x + 4, scr.y - 4);
    ui.spawnPopup(scr.x + 26, scr.y - 36, '+750 · x5', '#fff4a3', true);
    return { mode: 'play', frozenTime: 4.2 };
  }

  if (shot === 'result') {
    game.spawnTarget({ x: -6.5, y: 5.4, z: -4.0, radius: 1.35, life: 3.0, moveSpeed: 0, isOverdrive: false });
    game.spawnTarget({ x: 6.5, y: 4.8, z: -4.5, radius: 1.35, life: 3.0, moveSpeed: 0, isOverdrive: true });
    arena.update(0.05, 6.0, 'result');

    const summary = {
      score: 19450,
      hits: 62,
      shots: 66,
      accuracy: 94,
      avgReactionMs: 326,
      maxCombo: 29,
      ...computeEsportsRating({ score: 19450, avgReactionMs: 326, accuracy: 94, maxCombo: 29 }),
    };
    ui.showResultCard(summary);
    ui.setMode('result');
    return { mode: 'result', frozenTime: 6.0 };
  }

  if (shot === 'board') {
    game.spawnTarget({ x: -7.2, y: 5.0, z: -4.0, radius: 1.35, life: 3.0, moveSpeed: 0, isOverdrive: false });
    game.spawnTarget({ x: 7.4, y: 5.6, z: -5.0, radius: 1.35, life: 3.0, moveSpeed: 0, isOverdrive: true });
    arena.update(0.05, 2.8, 'board');
    ui.setMode('board');
    return { mode: 'board', frozenTime: 2.8 };
  }

  if (shot === 'ops') {
    game.spawnTarget({ x: -7.0, y: 4.4, z: -4.2, radius: 1.32, life: 3.0, moveSpeed: 0, isOverdrive: false });
    game.spawnTarget({ x: 7.2, y: 4.6, z: -4.6, radius: 1.32, life: 3.0, moveSpeed: 0, isOverdrive: true });
    arena.update(0.05, 3.4, 'ops');
    ui.setMode('ops');
    return { mode: 'ops', frozenTime: 3.4 };
  }

  // Attract showcase screen: cores framed cleanly in open middle band (ZERO overlap with title or CTA!)
  game.spawnTarget({ x: -6.8, y: 4.2, z: -3.2, radius: 1.38, life: 3.0, moveSpeed: 0, isOverdrive: false });
  game.spawnTarget({ x: 6.8, y: 4.4, z: -3.6, radius: 1.38, life: 3.0, moveSpeed: 0, isOverdrive: true });
  game.spawnTarget({ x: -1.6, y: 3.6, z: -6.4, radius: 1.28, life: 3.0, moveSpeed: 0, isOverdrive: false });
  arena.spawnExplosion(new THREE.Vector3(2.4, 3.8, -2.8), false, 18);
  arena.update(0.09, 1.8, 'attract');
  ui.setMode('attract');
  return { mode: 'attract', frozenTime: 1.8 };
}
