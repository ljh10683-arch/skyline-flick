// Booth System UI controller: compact play HUD, custom crosshair, S/A/B/C radar rating card, big-screen board (?board=1), and ops panel (?ops=1).

import { CROSSHAIR_STYLES, getComboTier } from './config.js';
import { getLeaderboard, getOpsStats, submitLeaderboardScore, resetLeaderboard } from './storage.js';

export function createBoothUI(handlers) {
  const els = {
    hud: document.getElementById('play-hud'),
    timer: document.getElementById('hud-timer'),
    phase: document.getElementById('hud-phase'),
    score: document.getElementById('hud-score'),
    combo: document.getElementById('hud-combo'),
    acc: document.getElementById('hud-acc'),
    react: document.getElementById('hud-react'),
    crosshairBtn: document.getElementById('btn-crosshair'),
    crosshairEl: document.getElementById('crosshair'),
    popupLayer: document.getElementById('popup-layer'),

    attract: document.getElementById('attract-overlay'),
    attractLeaders: document.getElementById('attract-leaders'),

    result: document.getElementById('result-overlay'),
    resGrade: document.getElementById('res-grade'),
    resTitle: document.getElementById('res-title'),
    resScore: document.getElementById('res-score'),
    resReact: document.getElementById('res-react'),
    resAcc: document.getElementById('res-acc'),
    resCombo: document.getElementById('res-combo'),
    resRadar: document.getElementById('res-radar'),
    resName: document.getElementById('res-name'),
    resSubmit: document.getElementById('btn-submit-score'),
    resStatus: document.getElementById('res-submit-status'),

    board: document.getElementById('board-overlay'),
    boardList: document.getElementById('board-list'),
    boardMeta: document.getElementById('board-meta'),

    ops: document.getElementById('ops-overlay'),
    opsRuns: document.getElementById('ops-runs'),
    opsHigh: document.getElementById('ops-high'),
    opsAvg: document.getElementById('ops-avg'),
    opsReact: document.getElementById('ops-react'),
    opsAcc: document.getElementById('ops-acc'),
    opsMsg: document.getElementById('ops-msg'),
  };

  let crosshairIndex = 0;
  let lastSummary = null;
  let submittedThisRun = false;

  function setCrosshairStyle(idx) {
    crosshairIndex = ((idx % CROSSHAIR_STYLES.length) + CROSSHAIR_STYLES.length) % CROSSHAIR_STYLES.length;
    const style = CROSSHAIR_STYLES[crosshairIndex];
    els.crosshairEl.dataset.style = style;
    if (els.crosshairBtn) els.crosshairBtn.textContent = `Crosshair: ${style.toUpperCase()} [C]`;
  }
  setCrosshairStyle(0);

  function moveCrosshair(x, y) {
    els.crosshairEl.style.transform = `translate(${x}px, ${y}px)`;
  }

  function pulseCrosshair() {
    els.crosshairEl.classList.add('kick');
    setTimeout(() => els.crosshairEl.classList.remove('kick'), 90);
  }

  function spawnPopup(x, y, text, color = '#00e5ff', persist = false) {
    const el = document.createElement('div');
    el.className = persist ? 'hit-popup static' : 'hit-popup';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    els.popupLayer.appendChild(el);
    if (!persist) {
      setTimeout(() => el.remove(), 620);
    }
  }

  function clearPopups() {
    els.popupLayer.innerHTML = '';
  }

  function buildRadarSvg(reactionScore, precisionScore, comboScore) {
    // High-contrast, thumbnail-readable 3-axis esports performance bars (Reaction / Precision / Combo)
    const bars = [
      { label: 'REACTION SPEED', val: reactionScore, grad: 'linear-gradient(90deg, #ff9f1c, #ffd166)', color: '#ffd166' },
      { label: 'PRECISION', val: precisionScore, grad: 'linear-gradient(90deg, #0ea5e9, #00e5ff)', color: '#00e5ff' },
      { label: 'COMBO MASTERY', val: comboScore, grad: 'linear-gradient(90deg, #10b981, #60f7c8)', color: '#60f7c8' },
    ];
    return `
      <div class="skill-bars">
        ${bars.map(b => `
          <div class="skill-row">
            <div class="skill-head">
              <span class="skill-lbl">${b.label}</span>
              <span class="skill-val" style="color:${b.color}">${b.val}<span>/100</span></span>
            </div>
            <div class="skill-track">
              <div class="skill-fill" style="width:${b.val}%;background:${b.grad}"></div>
            </div>
          </div>
        `).join('')}
      </div>`;
  }

  function renderAttractLeaders() {
    const top3 = getLeaderboard().slice(0, 3);
    els.attractLeaders.innerHTML = top3.map((r, i) => `
      <div class="mini-row">
        <span class="mini-rank">#${i + 1}</span>
        <span class="mini-name">${r.name}</span>
        <span class="mini-grade grade-${r.grade}">${r.grade}</span>
        <span class="mini-score">${r.score.toLocaleString()}</span>
      </div>
    `).join('');
  }

  function renderBigBoard() {
    const rows = getLeaderboard().slice(0, 8);
    const ops = getOpsStats();
    els.boardMeta.textContent = `LIVE OFFLINE BOOTH SYNC · ${ops.todayRuns} RUNS TODAY · HIGH ${ops.highScore.toLocaleString()}`;
    if (rows.length === 0) {
      els.boardList.innerHTML = '<div class="board-empty">No scores recorded yet. Step up and set the first record!</div>';
      return;
    }
    els.boardList.innerHTML = rows.map((r, i) => `
      <div class="board-row ${i === 0 ? 'top-one' : ''}">
        <span class="b-rank">#${i + 1}</span>
        <span class="b-name">${r.name}</span>
        <span class="b-grade grade-${r.grade}">${r.grade}</span>
        <span class="b-score">${r.score.toLocaleString()}</span>
        <span class="b-meta">${r.avgReactionMs} ms</span>
        <span class="b-meta">${r.accuracy}%</span>
      </div>
    `).join('');
  }

  function renderOpsPanel() {
    const ops = getOpsStats();
    const avgScore = ops.todayRuns > 0 ? Math.round(ops.totalScore / ops.todayRuns) : 0;
    const avgReact = ops.todayRuns > 0 ? Math.round(ops.totalReactionMs / ops.todayRuns) : 0;
    const avgAcc = ops.todayRuns > 0 ? Math.round(ops.totalAccuracy / ops.todayRuns) : 0;
    els.opsRuns.textContent = String(ops.todayRuns);
    els.opsHigh.textContent = ops.highScore.toLocaleString();
    els.opsAvg.textContent = avgScore.toLocaleString();
    els.opsReact.textContent = `${avgReact} ms`;
    els.opsAcc.textContent = `${avgAcc}%`;
  }

  function showResultCard(summary) {
    lastSummary = summary;
    submittedThisRun = false;
    els.resGrade.textContent = summary.grade;
    els.resGrade.className = `grade-badge grade-${summary.grade}`;
    els.resTitle.textContent = summary.title;
    els.resScore.textContent = summary.score.toLocaleString();
    els.resReact.textContent = `${summary.avgReactionMs} ms`;
    els.resAcc.textContent = `${summary.accuracy}%`;
    els.resCombo.textContent = `x${summary.maxCombo}`;
    els.resRadar.innerHTML = buildRadarSvg(summary.reactionScore, summary.precisionScore, summary.comboScore);
    els.resName.value = '';
    els.resStatus.textContent = 'Enter your 3–12 char callsign to join the live booth leaderboard.';
    els.resSubmit.disabled = false;
  }

  function setMode(mode) {
    els.hud.classList.toggle('hidden', mode !== 'play');
    els.crosshairEl.classList.toggle('hidden', mode !== 'play');
    els.attract.classList.toggle('visible', mode === 'attract');
    els.result.classList.toggle('visible', mode === 'result');
    els.board.classList.toggle('visible', mode === 'board');
    els.ops.classList.toggle('visible', mode === 'ops');

    if (mode === 'attract') renderAttractLeaders();
    if (mode === 'board') renderBigBoard();
    if (mode === 'ops') renderOpsPanel();
  }

  function updatePlayHud(game) {
    const mins = Math.floor(game.timeLeft / 60);
    const secs = (game.timeLeft % 60).toFixed(1).padStart(4, '0');
    els.timer.textContent = `${String(mins).padStart(2, '0')}:${secs}`;
    els.phase.textContent = game.phase.name;
    els.score.textContent = game.score.toLocaleString();

    const tier = getComboTier(game.combo);
    els.combo.textContent = `${game.combo} HIT · ${tier.label}`;
    els.combo.style.color = tier.color;

    const acc = game.shots > 0 ? Math.round((game.hits / game.shots) * 100) : 100;
    const avgR = game.reactionSamples.length > 0
      ? Math.round(game.reactionSamples.reduce((a, b) => a + b, 0) / game.reactionSamples.length)
      : 0;
    els.acc.textContent = `${acc}%`;
    els.react.textContent = avgR > 0 ? `${avgR} ms` : '-- ms';
  }

  // Button wiring
  document.getElementById('btn-attract-play').addEventListener('click', () => handlers.onStart());
  document.getElementById('btn-play-again').addEventListener('click', () => handlers.onStart());
  document.getElementById('btn-back-attract').addEventListener('click', () => handlers.onAttract());
  document.getElementById('btn-open-board').addEventListener('click', () => handlers.onOpenBoard());
  document.getElementById('btn-ops-play').addEventListener('click', () => handlers.onStart());
  document.getElementById('btn-ops-board').addEventListener('click', () => handlers.onOpenBoard());

  if (els.crosshairBtn) {
    els.crosshairBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setCrosshairStyle(crosshairIndex + 1);
    });
  }

  els.resSubmit.addEventListener('click', () => {
    if (!lastSummary || submittedThisRun) return;
    const { rank, row } = submitLeaderboardScore({
      ...lastSummary,
      name: els.resName.value.trim() || 'SKY_ACE',
    });
    submittedThisRun = true;
    els.resSubmit.disabled = true;
    els.resStatus.textContent = `LOCKED IN! ${row.name} ranked #${rank} on the live booth leaderboard.`;
    renderAttractLeaders();
    renderBigBoard();
  });

  // Two-step confirmation for booth leaderboard reset (prevents accidental tap during live events)
  const resetBtn = document.getElementById('btn-ops-reset');
  let resetArmed = false;
  let resetTimer = null;

  resetBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = 'Confirm Clear? Click Again (5s)';
      resetBtn.classList.add('armed');
      els.opsMsg.textContent = 'Warning: click Confirm Clear within 5 seconds to wipe today\'s leaderboard.';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetArmed = false;
        resetBtn.textContent = 'Reset Session Data...';
        resetBtn.classList.remove('armed');
      }, 5000);
      return;
    }
    clearTimeout(resetTimer);
    resetArmed = false;
    resetBtn.textContent = 'Reset Session Data...';
    resetBtn.classList.remove('armed');
    resetLeaderboard(false);
    renderOpsPanel();
    renderBigBoard();
    renderAttractLeaders();
    els.opsMsg.textContent = 'Leaderboard & today counters cleared for new event session.';
  });

  document.getElementById('btn-ops-seed').addEventListener('click', () => {
    resetLeaderboard(true);
    renderOpsPanel();
    renderBigBoard();
    renderAttractLeaders();
    els.opsMsg.textContent = 'Demo booth records restored.';
  });

  // Live cross-tab sync for ?board=1 second screen!
  window.addEventListener('storage', () => {
    renderBigBoard();
    renderOpsPanel();
    renderAttractLeaders();
  });

  return {
    setMode,
    updatePlayHud,
    showResultCard,
    spawnPopup,
    clearPopups,
    moveCrosshair,
    pulseCrosshair,
    cycleCrosshair: () => setCrosshairStyle(crosshairIndex + 1),
    renderBigBoard,
    renderOpsPanel,
  };
}
