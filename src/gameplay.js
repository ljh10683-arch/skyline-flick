// 90-second Flick Relay gameplay engine: progressive difficulty, forgiving raycast hit detection, combo tiers, and attract demo.

import { GAME_DURATION, getPhaseForElapsed, getComboTier, computeEsportsRating } from './config.js';

const THREE = window.THREE;

export class FlickGame {
  constructor(arena, audio, onPopup, onFinish) {
    this.arena = arena;
    this.audio = audio;
    this.onPopup = onPopup;
    this.onFinish = onFinish;

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.targets = [];
    this.nextId = 1;
    this.attractTimer = 0;

    this.resetState();
  }

  resetState() {
    for (const t of this.targets) {
      this.arena.removeCoreMesh(t.mesh);
    }
    this.targets = [];
    this.arena.clearEffects();

    this.elapsed = 0;
    this.timeLeft = GAME_DURATION;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.hits = 0;
    this.shots = 0;
    this.reactionSamples = [];
    this.lastTickSec = -1;
    this.phase = getPhaseForElapsed(0);
    this.finished = false;
  }

  startRun() {
    this.resetState();
    this.audio.start();
    // Spawn first bright center core immediately so zero-tutorial gameplay is self-evident!
    this.spawnTarget({ x: 0, y: 4.8, z: -2.0, radius: 1.55, life: 4.5, moveSpeed: 0, isOverdrive: false });
    this.spawnTarget({ x: -6.2, y: 5.6, z: -5.5, radius: 1.48, life: 4.0, moveSpeed: 0, isOverdrive: false });
    this.spawnTarget({ x: 6.4, y: 4.2, z: -6.2, radius: 1.48, life: 4.0, moveSpeed: 0, isOverdrive: false });
  }

  spawnTarget(override = null) {
    const ph = this.phase;
    const isOverdrive = override ? Boolean(override.isOverdrive) : (this.combo >= 10 && Math.random() < 0.28);
    const radius = override ? override.radius : ph.radius * (isOverdrive ? 0.92 : 1.0);
    const life = override ? override.life : ph.life;
    const moveSpeed = override ? override.moveSpeed : ph.moveSpeed;

    // Pick a well-spaced position inside the sky-arena target window
    let x = 0, y = 4.5, z = -4;
    if (override) {
      x = override.x;
      y = override.y;
      z = override.z;
    } else {
      for (let attempt = 0; attempt < 12; attempt++) {
        x = (Math.random() - 0.5) * 19.5;
        y = 1.6 + Math.random() * 7.8;
        z = -1.5 - Math.random() * 9.5;
        let ok = true;
        for (const other of this.targets) {
          if (Math.hypot(other.mesh.position.x - x, other.mesh.position.y - y) < 3.8) {
            ok = false;
            break;
          }
        }
        if (ok) break;
      }
    }

    const mesh = this.arena.createCoreMesh(radius, isOverdrive);
    mesh.position.set(x, y, z);
    const dir = Math.random() < 0.5 ? 1 : -1;

    const target = {
      id: this.nextId++,
      mesh,
      baseX: x,
      baseY: y,
      baseZ: z,
      radius,
      life,
      maxLife: life,
      spawnTime: performance.now(),
      moveSpeed,
      movePhase: Math.random() * Math.PI * 2,
      dir,
      isOverdrive,
    };
    this.targets.push(target);
    return target;
  }

  handleShot(clientX, clientY) {
    if (this.finished) return false;
    this.shots++;

    const rect = this.arena.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.arena.camera);

    // 1. Primary 3D raycast against forgiving hit-spheres
    const hitSpheres = this.targets.map(t => t.mesh.userData.hitSphere);
    const hits = this.raycaster.intersectObjects(hitSpheres, false);
    let hitTarget = null;

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      hitTarget = this.targets.find(t => t.mesh.userData.hitSphere === hitObj) || null;
    } else {
      // 2. Secondary generous screen-space flick magnetism (22px buffer for fast booth mouse swipes!)
      let bestDist = 42;
      for (const t of this.targets) {
        const scr = this.arena.projectToScreen(t.mesh.position);
        const d = Math.hypot(scr.x - clientX, scr.y - clientY);
        if (d < bestDist) {
          bestDist = d;
          hitTarget = t;
        }
      }
    }

    if (hitTarget) {
      this._scoreHit(hitTarget);
      return true;
    }

    // Missed click resets combo cleanly
    this.combo = 0;
    this.audio.miss();
    if (this.onPopup) this.onPopup(clientX, clientY, 'MISS', '#ff6b6b');
    return false;
  }

  _scoreHit(target) {
    const now = performance.now();
    const reactionMs = Math.max(140, Math.min(1800, Math.round(now - target.spawnTime)));
    this.reactionSamples.push(reactionMs);

    this.hits++;
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    const tier = getComboTier(this.combo);
    const basePts = target.isOverdrive ? 150 : 100;
    const speedBonus = reactionMs < 420 ? 50 : 0;
    const pts = (basePts + speedBonus) * tier.mult;
    this.score += pts;

    const pos = target.mesh.position.clone();
    const scr = this.arena.projectToScreen(pos);
    this.arena.spawnExplosion(pos, target.isOverdrive, target.isOverdrive ? 22 : 16);
    this.arena.triggerShake(target.isOverdrive ? 0.34 : 0.22);
    this.audio.hit(this.combo);

    if (this.onPopup) {
      const label = tier.mult > 1 ? `+${pts} · ${tier.label}` : `+${pts}`;
      this.onPopup(scr.x, scr.y, label, target.isOverdrive ? '#ffd166' : tier.color);
    }

    this.arena.removeCoreMesh(target.mesh);
    this.targets = this.targets.filter(t => t.id !== target.id);
    this.spawnTarget();
  }

  getSummary() {
    const accuracy = this.shots > 0 ? Math.round((this.hits / this.shots) * 100) : 0;
    const avgReactionMs = this.reactionSamples.length > 0
      ? Math.round(this.reactionSamples.reduce((a, b) => a + b, 0) / this.reactionSamples.length)
      : 480;
    const rating = computeEsportsRating({
      score: this.score,
      avgReactionMs,
      accuracy,
      maxCombo: this.maxCombo,
    });
    return {
      score: this.score,
      hits: this.hits,
      shots: this.shots,
      accuracy,
      avgReactionMs,
      maxCombo: this.maxCombo,
      ...rating,
    };
  }

  update(dt, timeSec, mode) {
    if (mode === 'attract' || mode === 'board' || mode === 'ops') {
      // Live background showcase: keep cores cleanly in the mid-band (y = 2.8..5.4) so they never overlap Attract title/CTA!
      while (this.targets.length < 4) {
        this.spawnTarget({
          x: (Math.random() - 0.5) * 18,
          y: 2.8 + Math.random() * 2.6,
          z: -2 - Math.random() * 7,
          radius: 1.32,
          life: 6.0,
          moveSpeed: 1.3,
          isOverdrive: Math.random() < 0.3,
        });
      }
      this.attractTimer += dt;
      if (this.attractTimer >= 1.35 && this.targets.length > 0) {
        this.attractTimer = 0;
        const t = this.targets.shift();
        this.arena.spawnExplosion(t.mesh.position.clone(), t.isOverdrive, 16);
        this.arena.removeCoreMesh(t.mesh);
      }
      this._animateTargets(dt, timeSec, false);
      return;
    }

    if (mode !== 'play' || this.finished) {
      this._animateTargets(dt, timeSec, false);
      return;
    }

    this.elapsed += dt;
    this.timeLeft = Math.max(0, GAME_DURATION - this.elapsed);
    this.phase = getPhaseForElapsed(this.elapsed);

    // Final 5-second countdown ticks
    const secCeil = Math.ceil(this.timeLeft);
    if (secCeil <= 5 && secCeil > 0 && secCeil !== this.lastTickSec) {
      this.lastTickSec = secCeil;
      this.audio.tick();
    }

    if (this.timeLeft <= 0) {
      this.finished = true;
      this.audio.finish();
      if (this.onFinish) this.onFinish(this.getSummary());
      return;
    }

    while (this.targets.length < this.phase.maxActive) {
      this.spawnTarget();
    }

    this._animateTargets(dt, timeSec, true);
  }

  _animateTargets(dt, timeSec, expireEnabled) {
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (expireEnabled) {
        t.life -= dt;
        if (t.life <= 0) {
          this.combo = 0;
          this.audio.expire();
          this.arena.removeCoreMesh(t.mesh);
          this.targets.splice(i, 1);
          continue;
        }
      }

      if (t.moveSpeed > 0) {
        t.movePhase += dt * t.moveSpeed;
        t.mesh.position.x = t.baseX + Math.sin(t.movePhase) * 2.6 * t.dir;
        t.mesh.position.y = t.baseY + Math.cos(t.movePhase * 0.8) * 1.1;
      }

      const ud = t.mesh.userData;
      ud.crystal.rotation.y = timeSec * 1.9 + t.id;
      ud.crystal.rotation.x = timeSec * 1.2;
      ud.gyro.rotation.x = timeSec * 2.4 + t.id;
      ud.gyro.rotation.y = timeSec * 1.6;
      ud.timerRing.lookAt(this.arena.camera.position);

      const lifeRatio = Math.max(0.15, t.life / t.maxLife);
      ud.timerRing.scale.setScalar(0.55 + lifeRatio * 0.65);
    }
  }
}
