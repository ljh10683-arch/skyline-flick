// Core constants, 90-second difficulty phases, combo multipliers, and esports rank thresholds.

export const GAME_DURATION = 90; // 90-second booth relay

export const PHASES = [
  { name: 'WARMUP', start: 0, end: 20, radius: 1.48, life: 3.4, moveSpeed: 0.0, maxActive: 3 },
  { name: 'SURGE', start: 20, end: 50, radius: 1.24, life: 2.6, moveSpeed: 1.8, maxActive: 3 },
  { name: 'OVERDRIVE', start: 50, end: 75, radius: 1.05, life: 2.1, moveSpeed: 3.1, maxActive: 4 },
  { name: 'FINAL RUSH', start: 75, end: 90, radius: 0.94, life: 1.75, moveSpeed: 4.0, maxActive: 4 },
];

export const COMBO_TIERS = [
  { min: 0, mult: 1, label: 'x1', color: '#38bdf8' },
  { min: 5, mult: 2, label: 'x2', color: '#00e5ff' },
  { min: 12, mult: 3, label: 'x3', color: '#60f7c8' },
  { min: 22, mult: 5, label: 'x5', color: '#ffd166' },
];

export const CROSSHAIR_STYLES = ['cross', 'dot', 'ring', 'dynamic'];

export function getPhaseForElapsed(elapsed) {
  for (let i = PHASES.length - 1; i >= 0; i--) {
    if (elapsed >= PHASES[i].start) return PHASES[i];
  }
  return PHASES[0];
}

export function getComboTier(combo) {
  for (let i = COMBO_TIERS.length - 1; i >= 0; i--) {
    if (combo >= COMBO_TIERS[i].min) return COMBO_TIERS[i];
  }
  return COMBO_TIERS[0];
}

export function computeEsportsRating({ score, avgReactionMs, accuracy, maxCombo }) {
  // Normalized 0..100 radar axes: Reaction Speed, Precision, Combo Mastery
  const reactionScore = Math.max(15, Math.min(100, Math.round(118 - (avgReactionMs - 220) * 0.14)));
  const precisionScore = Math.max(10, Math.min(100, Math.round(accuracy)));
  const comboScore = Math.max(10, Math.min(100, Math.round(Math.min(100, maxCombo * 3.4))));
  const overall = Math.round(reactionScore * 0.38 + precisionScore * 0.34 + comboScore * 0.28);

  let grade = 'C';
  let title = 'SKYLINE ROOKIE';
  if (overall >= 84 && score >= 14000) {
    grade = 'S';
    title = 'PRO FLICK ACE';
  } else if (overall >= 70 && score >= 9000) {
    grade = 'A';
    title = 'ARENA SHARPSHOOTER';
  } else if (overall >= 52 && score >= 4500) {
    grade = 'B';
    title = 'CLOUD STRIKER';
  }

  return { grade, title, overall, reactionScore, precisionScore, comboScore };
}
