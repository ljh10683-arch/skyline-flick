// Three.js 3D Cloud-Sea & Floating Sky-Island Esports Arena: layered environment, glowing energy cores, shard explosions, and camera shake.

const THREE = window.THREE;

export class SkylineArena {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x8ecdf6, 0.0042);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 900);
    this.baseCamPos = new THREE.Vector3(0, 5.1, 20.6);
    this.baseLookAt = new THREE.Vector3(0, 5.1, -5);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    this.shakeTime = 0;
    this.shakeStrength = 0;
    this.targetGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.targetGroup, this.fxGroup);

    this.particles = [];
    this.shockwaves = [];

    this._initLights();
    this._initSkyDome();
    this._initCloudSea();
    this._initFloatingArena();
    this.resize();
  }

  _initLights() {
    const hemi = new THREE.HemisphereLight(0xd8f3ff, 0x1e3f6e, 0.92);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffffff, 1.35);
    sun.position.set(36, 54, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 160;
    const d = 36;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rim.position.set(-30, 14, -36);
    this.scene.add(rim);
  }

  _initSkyDome() {
    const geo = new THREE.SphereGeometry(520, 28, 18);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const top = new THREE.Color(0x063da8);
    const mid = new THREE.Color(0x1f82e6);
    const hor = new THREE.Color(0xa8deff);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const ny = Math.max(0, Math.min(1, (pos.getY(i) + 60) / 560));
      if (ny < 0.38) tmp.copy(hor).lerp(mid, ny / 0.38);
      else tmp.copy(mid).lerp(top, (ny - 0.38) / 0.62);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const dome = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })
    );
    this.scene.add(dome);

    // Distant glowing sun disc
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(18, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc, fog: false })
    );
    sunDisc.position.set(145, 118, -260);
    this.scene.add(sunDisc);
  }

  _initCloudSea() {
    this.cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.9,
    });
    const puffGeo = new THREE.SphereGeometry(1, 10, 8);
    const offsets = [
      [-10, 0, 0, 11, 6.2, 8.5],
      [-2, 3.2, 2, 13, 7.8, 10],
      [7, 2.2, -1.5, 11.5, 6.8, 9],
      [14, -0.5, 1, 9.5, 5.4, 7.5],
    ];

    for (let i = 0; i < 32; i++) {
      const cg = new THREE.Group();
      const ang = (i / 32) * Math.PI * 2 + (i % 3) * 0.2;
      const rad = 36 + (i % 5) * 32;
      const y = i < 20 ? (-11 - (i % 4) * 5.5) : (28 + (i % 4) * 11);
      cg.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad - 28);
      const sc = 0.7 + (i % 4) * 0.35;
      for (const [px, py, pz, sx, sy, sz] of offsets) {
        const m = new THREE.Mesh(puffGeo, cloudMat);
        m.position.set(px * sc, py * sc, pz * sc);
        m.scale.set(sx * sc, sy * sc, sz * sc);
        cg.add(m);
      }
      cg.userData = { baseX: cg.position.x, speed: 0.35 + (i % 4) * 0.18, phase: i * 0.9 };
      this.cloudGroup.add(cg);
    }
    this.scene.add(this.cloudGroup);
  }

  _createArenaFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const cx = 256, cy = 256;

    // Deep sleek slate-white radial surface
    const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 256);
    bg.addColorStop(0, '#eef7ff');
    bg.addColorStop(0.65, '#d5eafc');
    bg.addColorStop(1, '#9fc7ea');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle geometric tech grid
    ctx.strokeStyle = 'rgba(15, 37, 68, 0.1)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }

    // Concentric calibration rings & glowing cyan outer track
    const rings = [
      { r: 236, w: 7, col: '#0f2544' },
      { r: 222, w: 4, col: '#00c8f0' },
      { r: 168, w: 3, col: 'rgba(15, 37, 68, 0.35)' },
      { r: 112, w: 3, col: 'rgba(0, 200, 240, 0.5)' },
      { r: 58, w: 2.5, col: 'rgba(15, 37, 68, 0.3)' },
    ];
    for (const rg of rings) {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.w;
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radial degree tick marks around the perimeter
    for (let a = 0; a < 36; a++) {
      const rad = (a / 36) * Math.PI * 2;
      const inner = a % 3 === 0 ? 196 : 208;
      ctx.strokeStyle = a % 3 === 0 ? '#0f2544' : 'rgba(15, 37, 68, 0.45)';
      ctx.lineWidth = a % 3 === 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * 218, cy + Math.sin(rad) * 218);
      ctx.stroke();
    }

    // Forward-pointing esports arena chevrons
    ctx.strokeStyle = 'rgba(0, 190, 235, 0.65)';
    ctx.lineWidth = 6;
    for (const yOff of [110, 140, 170]) {
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy + yOff);
      ctx.lineTo(cx, cy + yOff - 24);
      ctx.lineTo(cx + 46, cy + yOff);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  _initFloatingArena() {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.38, metalness: 0.12, flatShading: true });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f2544, roughness: 0.45, metalness: 0.32, flatShading: true });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const azureGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62 });

    // NEAR: Sleek twin angled side-rails + lower cloud wisps (eliminates flat cyan bottom slab!)
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 9.5), navyMat);
      rail.position.set(side * 8.6, 0.25, 11.5);
      rail.rotation.y = side * 0.28;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 9.6), cyanGlow);
      strip.position.set(side * 8.35, 0.42, 11.5);
      strip.rotation.y = side * 0.28;
      this.scene.add(rail, strip);
    }

    // MID: Main floating esports arena ring with calibrated floor texture & glowing perimeter rings
    const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 9.5, 4.2, 12), navyMat);
    stageBase.position.set(0, -4.5, -5);
    stageBase.receiveShadow = true;

    const floorMat = new THREE.MeshStandardMaterial({
      map: this._createArenaFloorTexture(),
      roughness: 0.42,
      metalness: 0.12,
    });
    const stageTop = new THREE.Mesh(new THREE.CylinderGeometry(15.8, 16.3, 0.85, 24), [navyMat, floorMat, navyMat]);
    stageTop.position.set(0, -2.0, -5);
    stageTop.receiveShadow = true;

    const stageRing = new THREE.Mesh(new THREE.TorusGeometry(15.9, 0.22, 8, 48), cyanGlow);
    stageRing.rotation.x = Math.PI * 0.5;
    stageRing.position.set(0, -1.52, -5);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.12, 8, 48), azureGlow);
    innerRing.rotation.x = Math.PI * 0.5;
    innerRing.position.set(0, -1.5, -5);
    this.scene.add(stageBase, stageTop, stageRing, innerRing);

    // 6 Angled Esports Pylons framing the target zone
    this.pylonBeacons = [];
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
      const px = Math.cos(ang) * 16.4;
      const pz = -5 + Math.sin(ang) * 14.5;
      const pg = new THREE.Group();
      pg.position.set(px, -1.6, pz);
      pg.lookAt(0, 4, 15);

      const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.5, 1.6), whiteMat);
      body.position.y = 4.75;
      body.castShadow = true;
      const accent = new THREE.Mesh(new THREE.BoxGeometry(1.55, 6.2, 0.5), navyMat);
      accent.position.set(0, 3.8, 0.65);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 7.6, 0.25), cyanGlow);
      strip.position.set(0, 4.8, 0.92);
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.72), cyanGlow);
      tip.position.y = 10.6;
      pg.add(body, accent, strip, tip);
      this.scene.add(pg);
      this.pylonBeacons.push(tip);
    }

    // Overhead Halo Sky-Arch framing the upper horizon
    this.skyArch = new THREE.Mesh(new THREE.TorusGeometry(15.2, 0.36, 10, 48, Math.PI), whiteMat);
    this.skyArch.position.set(0, 3.8, -15);
    const archGlow = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.14, 8, 48, Math.PI), azureGlow);
    archGlow.position.set(0, 3.8, -15);
    this.scene.add(this.skyArch, archGlow);

    // FAR: 5 Distant Floating Sky-Islands with stylized azure/white spires
    const farIslands = [
      { x: -48, y: 2, z: -64, s: 1.3 },
      { x: 52, y: 5, z: -72, s: 1.45 },
      { x: -28, y: 12, z: -96, s: 1.1 },
      { x: 26, y: 10, z: -102, s: 1.2 },
      { x: 0, y: 14, z: -125, s: 1.55 },
    ];
    for (const isl of farIslands) {
      const ig = new THREE.Group();
      ig.position.set(isl.x, isl.y, isl.z);
      ig.scale.setScalar(isl.s);
      const rock = new THREE.Mesh(new THREE.ConeGeometry(8.5, 14, 6), navyMat);
      rock.rotation.x = Math.PI;
      rock.position.y = -7;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.2, 1.4, 6), whiteMat);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 5), whiteMat);
      spire.position.y = 7.2;
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.1), cyanGlow);
      beacon.position.y = 15.8;
      ig.add(rock, cap, spire, beacon);
      this.scene.add(ig);
    }
  }

  createCoreMesh(radius, isOverdrive = false) {
    const g = new THREE.Group();
    // Vivid coral-orange for Overdrive cores so they separate sharply from bright lemon-white combo popups!
    const coreColor = isOverdrive ? 0xff7b29 : 0x00e5ff;
    const emissiveColor = isOverdrive ? 0xe84a0c : 0x0284c7;

    // Glowing crystalline center core
    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius * 0.72, 1),
      new THREE.MeshStandardMaterial({
        color: coreColor,
        emissive: emissiveColor,
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.2,
        flatShading: true,
      })
    );
    crystal.castShadow = true;

    // Bright white inner heart
    const heart = new THREE.Mesh(
      new THREE.OctahedronGeometry(radius * 0.36),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );

    // Spinning outer mechanical gyro ring (deep navy + cyan trim)
    const gyro = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.05, radius * 0.11, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f2544, roughness: 0.35, metalness: 0.45 })
    );

    // Outer translucent timeout halo ring (scales down as target expires)
    const timerRing = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.22, radius * 1.36, 28),
      new THREE.MeshBasicMaterial({
        color: coreColor,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );

    // Generous invisible hitbox (1.42x visual radius for forgiving esports booth feel!)
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.42, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );

    g.add(crystal, heart, gyro, timerRing, hitSphere);
    g.userData = { crystal, gyro, timerRing, hitSphere, radius };
    this.targetGroup.add(g);
    return g;
  }

  removeCoreMesh(mesh) {
    this.targetGroup.remove(mesh);
  }

  spawnExplosion(pos, isOverdrive = false, count = 18) {
    const color = isOverdrive ? 0xff8c38 : 0x00e5ff;
    const shardGeo = new THREE.OctahedronGeometry(0.24);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffffff : color,
        transparent: true,
        opacity: 1,
      });
      const m = new THREE.Mesh(shardGeo, mat);
      m.position.copy(pos);
      const theta = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const phi = (Math.random() - 0.5) * Math.PI;
      const spd = 7 + Math.random() * 11;
      const vx = Math.cos(theta) * Math.cos(phi) * spd;
      const vy = Math.sin(phi) * spd + 1.5;
      const vz = Math.sin(theta) * Math.cos(phi) * spd;
      this.fxGroup.add(m);
      this.particles.push({ mesh: m, vx, vy, vz, life: 0.52, maxLife: 0.52 });
    }

    // Expanding luminous shockwave ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.05, 28),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.position.copy(pos);
    ring.lookAt(this.camera.position);
    this.fxGroup.add(ring);
    this.shockwaves.push({ mesh: ring, life: 0.34, maxLife: 0.34 });
  }

  triggerShake(strength = 0.28) {
    this.shakeTime = 0.16;
    this.shakeStrength = Math.max(this.shakeStrength, strength);
  }

  projectToScreen(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
    };
  }

  clearEffects() {
    for (const p of this.particles) this.fxGroup.remove(p.mesh);
    for (const s of this.shockwaves) this.fxGroup.remove(s.mesh);
    this.particles.length = 0;
    this.shockwaves.length = 0;
  }

  resize() {
    const w = Math.max(640, window.innerWidth);
    const h = Math.max(480, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  update(dt, timeSec, mode) {
    // Drift cloud sea smoothly
    for (const cg of this.cloudGroup.children) {
      cg.position.x = cg.userData.baseX + Math.sin(timeSec * 0.08 * cg.userData.speed + cg.userData.phase) * 7;
    }

    // Rotate pylon crystals
    this.pylonBeacons.forEach((b, i) => {
      b.rotation.y = timeSec * 1.8 + i;
      b.position.y = 10.6 + Math.sin(timeSec * 2.5 + i) * 0.3;
    });

    // Update particle bursts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.fxGroup.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 14 * dt;
      p.mesh.rotation.x += 7 * dt;
      p.mesh.rotation.y += 6 * dt;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(ratio * 1.25);
      p.mesh.material.opacity = ratio;
    }

    // Update expanding shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.fxGroup.remove(s.mesh);
        this.shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.mesh.scale.setScalar(1 + prog * 3.8);
      s.mesh.material.opacity = (1 - prog) * 0.85;
      s.mesh.lookAt(this.camera.position);
    }

    // Camera framing: gentle scenic orbit in attract/board/result; crisp locked aim + micro-shake in play!
    if (mode === 'attract' || mode === 'board' || mode === 'ops') {
      const orbit = Math.sin(timeSec * 0.28) * 5.2;
      this.camera.position.set(orbit, 5.2 + Math.sin(timeSec * 0.4) * 0.6, 22.5);
      this.camera.lookAt(0, 4.5, -5);
    } else {
      let sx = 0, sy = 0;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        const mag = this.shakeStrength * (this.shakeTime / 0.16);
        sx = (Math.random() - 0.5) * mag * 2;
        sy = (Math.random() - 0.5) * mag * 2;
      }
      this.camera.position.set(this.baseCamPos.x + sx, this.baseCamPos.y + sy, this.baseCamPos.z);
      this.camera.lookAt(this.baseLookAt);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
