// Offline localStorage leaderboard & booth operations telemetry with cross-tab live sync.

const BOARD_KEY = 'skyline_flick_leaderboard_v1';
const OPS_KEY = 'skyline_flick_ops_v1';

const DEMO_SEED = [
  { id: 'd1', name: 'KAI_VEX', score: 21850, grade: 'S', avgReactionMs: 312, accuracy: 96, maxCombo: 34, ts: Date.now() - 3600000 },
  { id: 'd2', name: 'NOVA9', score: 18400, grade: 'S', avgReactionMs: 348, accuracy: 92, maxCombo: 28, ts: Date.now() - 3000000 },
  { id: 'd3', name: 'AERO_PULSE', score: 15950, grade: 'S', avgReactionMs: 374, accuracy: 89, maxCombo: 24, ts: Date.now() - 2400000 },
  { id: 'd4', name: 'JET_MIRA', score: 13200, grade: 'A', avgReactionMs: 412, accuracy: 86, maxCombo: 19, ts: Date.now() - 1800000 },
  { id: 'd5', name: 'ZED_FLICK', score: 11450, grade: 'A', avgReactionMs: 438, accuracy: 83, maxCombo: 16, ts: Date.now() - 1200000 },
  { id: 'd6', name: 'SKY_RIN', score: 9600, grade: 'A', avgReactionMs: 465, accuracy: 79, maxCombo: 13, ts: Date.now() - 600000 },
];

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function getLeaderboard() {
  const rows = safeRead(BOARD_KEY, null);
  if (!rows || !Array.isArray(rows)) {
    safeWrite(BOARD_KEY, DEMO_SEED);
    return [...DEMO_SEED];
  }
  return rows.sort((a, b) => b.score - a.score);
}

export function getOpsStats() {
  const defaultOps = {
    todayRuns: DEMO_SEED.length,
    totalScore: DEMO_SEED.reduce((s, r) => s + r.score, 0),
    highScore: DEMO_SEED[0].score,
    totalReactionMs: DEMO_SEED.reduce((s, r) => s + r.avgReactionMs, 0),
    totalAccuracy: DEMO_SEED.reduce((s, r) => s + r.accuracy, 0),
    lastUpdated: Date.now(),
  };
  return safeRead(OPS_KEY, defaultOps);
}

export function recordCompletedRun(entry) {
  const ops = getOpsStats();
  ops.todayRuns += 1;
  ops.totalScore += entry.score;
  ops.highScore = Math.max(ops.highScore, entry.score);
  ops.totalReactionMs += entry.avgReactionMs;
  ops.totalAccuracy += entry.accuracy;
  ops.lastUpdated = Date.now();
  safeWrite(OPS_KEY, ops);
  return ops;
}

export function submitLeaderboardScore(entry) {
  const board = getLeaderboard();
  const cleanName = (entry.name || 'PLAYER').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12) || 'PLAYER';
  const row = {
    id: `run-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    name: cleanName,
    score: Math.round(entry.score),
    grade: entry.grade,
    avgReactionMs: Math.round(entry.avgReactionMs),
    accuracy: Math.round(entry.accuracy),
    maxCombo: entry.maxCombo,
    ts: Date.now(),
  };
  board.push(row);
  board.sort((a, b) => b.score - a.score);
  const trimmed = board.slice(0, 30);
  safeWrite(BOARD_KEY, trimmed);
  const rank = trimmed.findIndex(r => r.id === row.id) + 1;
  return { rank, board: trimmed, row };
}

export function resetLeaderboard(keepDemo = false) {
  const next = keepDemo ? [...DEMO_SEED] : [];
  safeWrite(BOARD_KEY, next);
  const ops = {
    todayRuns: next.length,
    totalScore: next.reduce((s, r) => s + r.score, 0),
    highScore: next.length ? next[0].score : 0,
    totalReactionMs: next.reduce((s, r) => s + r.avgReactionMs, 0),
    totalAccuracy: next.reduce((s, r) => s + r.accuracy, 0),
    lastUpdated: Date.now(),
  };
  safeWrite(OPS_KEY, ops);
  return { board: next, ops };
}
