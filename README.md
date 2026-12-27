# SKYLINE FLICK — 90-Second Booth Aim Relay

A zero-install, offline-ready **3D esports booth mini-game** built with Three.js for high-throughput event queues. Fans step up, click to launch immediately with zero tutorial friction, shatter glowing energy cores across a 90-second cloud-sea arena relay, and walk away with a shareable **S/A/B/C Esports Rating Card** synced live to a second-screen booth leaderboard.

## Core Gameplay
- **90-Second Escalating Relay**: Four live intensity phases (`WARMUP` → `SURGE` → `OVERDRIVE` → `FINAL RUSH`) where cores shrink, begin strafing, and decay faster.
- **Tactile Flick-Aim Training**: Generous booth-tuned 3D raycast + screen-space magnetism, combo multipliers (`x1 / x2 / x3 / x5`), golden Overdrive cores, 3D shard explosions, shockwave rings, camera micro-shake, and procedural WebAudio pitch-climbing hit synthesis.
- **Zero-Tutorial Controls**: Mouse aim & click to shatter cores; `Space` / `Enter` to start or replay; `C` to cycle 4 custom crosshairs; `M` to mute; `Esc` to return to Attract mode.

## Booth Deployment System (Built for Real Events)
1. **Attract Mode (`index.html`)**: Continuous live 3D arena showcase with auto-shattering demo cores, bold `CLICK TO PLAY` CTA, and Top-3 live booth leaders.
2. **One-Click Play & Clean Reset**: Instant transition into 90-second play with clean state reset between attendees.
3. **Shareable Esports Rating Card**: Post-run poster card with `S / A / B / C` rank badge, **3-axis SVG Radar Chart** (Reaction Speed, Precision, Combo Mastery), and instant callsign leaderboard posting.
4. **Second-Screen Leaderboard (`?board=1`)**: High-contrast TV display mode that auto-refreshes offline via `localStorage` and cross-tab `storage` events — no Wi-Fi required.
5. **Booth Operator Dashboard (`?ops=1`)**: Live event telemetry (Today's Runs, High Score, Average Score, Avg Reaction ms, Avg Accuracy %) plus one-click leaderboard reset between event days.

## Offline & Zero-Dependency Local Run
Every script and asset is self-contained (vendored `vendor/three.min.js`, procedural WebAudio, SVG radar, zero external CDN/font/image requests).

```bash
# Serve from the project root with any static HTTP server:
npx serve .
# or Python:
python -m http.server 8080
```

Then open:
- Play Station: `http://localhost:8080/`
- Second-Screen Leaderboard: `http://localhost:8080/?board=1`
- Booth Ops Dashboard: `http://localhost:8080/?ops=1`
- Deterministic Showcase Shots: `?shot=play`, `?shot=result`, `?shot=board`, `?shot=attract`

## Tech Stack & Modular Architecture
- **Engine**: Three.js (r147 minified, vendored locally under `vendor/three.min.js`)
- **Audio**: Pure WebAudio API procedural synthesizer (`src/audio.js`)
- **Persistence**: Offline `localStorage` + cross-tab sync (`src/storage.js`)
- **Modules**: `src/config.js`, `src/arena.js`, `src/gameplay.js`, `src/ui.js`, `src/audio.js`, `src/storage.js`, `src/shots.js`, `src/main.js`

## License
MIT License — see [LICENSE](./LICENSE).
