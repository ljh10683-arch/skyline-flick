// Procedural WebAudio synthesizer for tactile flick hits, combo pitch climbs, miss thuds, and countdown horns.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.09, endFreq = null) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    hit(combo = 1) {
      const pitch = Math.min(1180, 440 + combo * 24);
      tone(pitch, 0.08, 'triangle', 0.11, pitch * 1.45);
      tone(pitch * 1.5, 0.05, 'sine', 0.06, pitch * 1.9);
    },
    miss() {
      tone(150, 0.12, 'sawtooth', 0.055, 80);
    },
    expire() {
      tone(220, 0.14, 'triangle', 0.045, 110);
    },
    start() {
      tone(440, 0.09, 'triangle', 0.08, 660);
      setTimeout(() => tone(660, 0.14, 'triangle', 0.09, 880), 80);
    },
    tick() {
      tone(760, 0.045, 'square', 0.04, 720);
    },
    finish() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        setTimeout(() => tone(n, 0.24, 'triangle', 0.09), i * 90);
      });
    },
  };
}
