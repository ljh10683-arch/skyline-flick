// Main entrypoint: wires SkylineArena, FlickGame, BoothUI, Audio, input bindings, URL routing, and animation loop.

import { SkylineArena } from './arena.js';
import { createAudio } from './audio.js';
import { FlickGame } from './gameplay.js';
import { createBoothUI } from './ui.js';
import { recordCompletedRun } from './storage.js';
import { getUrlMode, applyShot } from './shots.js';

const canvas = document.getElementById('arena-canvas');
const arena = new SkylineArena(canvas);
const audio = createAudio();

let mode = 'attract';
let frozen = false;
let timeSec = 0;

const ui = createBoothUI({
  onStart() {
    frozen = false;
    mode = 'play';
    ui.clearPopups();
    game.startRun();
    ui.setMode('play');
    ui.updatePlayHud(game);
  },
  onAttract() {
    frozen = false;
    mode = 'attract';
    game.resetState();
    ui.clearPopups();
    ui.setMode('attract');
  },
  onOpenBoard() {
    frozen = false;
    mode = 'board';
    ui.setMode('board');
  },
});

const game = new FlickGame(
  arena,
  audio,
  (x, y, text, color) => ui.spawnPopup(x, y, text, color),
  (summary) => {
    recordCompletedRun(summary);
    mode = 'result';
    ui.showResultCard(summary);
    ui.setMode('result');
  }
);

// Route URL parameters (?shot=..., ?board=1, ?ops=1, or default Attract)
const route = getUrlMode();
if (route.type === 'shot') {
  const cfg = applyShot(route.value, arena, game, ui);
  mode = cfg.mode;
  timeSec = cfg.frozenTime;
  frozen = true;
} else {
  mode = route.type;
  ui.setMode(mode);
}

// Mouse aiming & flick clicking
window.addEventListener('mousemove', (e) => {
  if (mode === 'play' && !frozen) {
    ui.moveCrosshair(e.clientX, e.clientY);
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || frozen) return;
  if (mode === 'play') {
    ui.pulseCrosshair();
    game.handleShot(e.clientX, e.clientY);
    ui.updatePlayHud(game);
  }
});

// Keyboard shortcuts: Space/Enter start & restart, Esc back to Attract, C crosshair, M mute
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') {
    if (e.code === 'Enter') {
      document.getElementById('btn-submit-score').click();
    }
    return;
  }

  if (e.code === 'Space' || e.code === 'Enter') {
    if (mode === 'attract' || mode === 'result') {
      e.preventDefault();
      frozen = false;
      mode = 'play';
      ui.clearPopups();
      game.startRun();
      ui.setMode('play');
    }
  } else if (e.code === 'Escape') {
    if (mode !== 'attract') {
      frozen = false;
      mode = 'attract';
      game.resetState();
      ui.clearPopups();
      ui.setMode('attract');
    }
  } else if (e.code === 'KeyC' && mode === 'play') {
    ui.cycleCrosshair();
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
  }
});

window.addEventListener('resize', () => {
  arena.resize();
  if (frozen) arena.update(0, timeSec, mode);
});

// Periodic live refresh for second-screen ?board=1 and ?ops=1
setInterval(() => {
  if (mode === 'board') ui.renderBigBoard();
  if (mode === 'ops') ui.renderOpsPanel();
}, 2000);

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (!frozen) {
    timeSec += dt;
    game.update(dt, timeSec, mode);
    arena.update(dt, timeSec, mode);
    if (mode === 'play') {
      ui.updatePlayHud(game);
    }
    requestAnimationFrame(loop);
  }
}

if (!frozen) {
  requestAnimationFrame(loop);
}
