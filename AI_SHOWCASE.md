# AI-Powered Workflow Showcase — SKYLINE FLICK

## 1. Concept & Why We Designed a Booth Operating System
Most hackathon mini-games stop at a bare playable loop. For **Cloud9 x JetBrains: Sky's The Limit (Category 3: Event Mini Game)**, we designed **SKYLINE FLICK** from the perspective of an actual live esports booth operator managing a 200-person queue:

- **Zero-Friction 90-Second Relay**: Fans step up to an animated **Attract Mode** screen, click once to launch with zero tutorial walls, and immediately understand the mechanic from the glowing 3D energy cores floating in front of them.
- **Real Esports Aim Skill**: Instead of gimmicky minigame inputs, players train genuine flick-aiming and reaction speed across four escalating phases (`WARMUP → SURGE → OVERDRIVE → FINAL RUSH`), with forgiving booth-tuned hit detection so casual fans feel awesome while competitive players chase `S`-rank sub-350ms reaction times and `x5` combos.
- **End-to-End Offline Booth Architecture**: Convention halls have notoriously unreliable Wi-Fi. Every asset is self-contained (local vendored Three.js, procedural WebAudio synthesis, zero external CDN/font/image calls), with `localStorage` cross-tab syncing powering a dedicated **Second-Screen TV Leaderboard (`?board=1`)** and a **Booth Operator Dashboard (`?ops=1`)**.

## 2. Multi-Agent Collaboration: Lux (Director/QA) + Antigravity (3D Engineering)
We built and iterated **SKYLINE FLICK** using a structured two-agent workflow connected through a file-based inbox/outbox handoff protocol (`lux-inbox/` ↔ `lux-outbox/`):

- **Role Split**:
  - **Lux (Product Director & Visual QA)**: Defined the Category 3 booth-system positioning, verified real rendered screenshots across all modes, and issued prioritized visual/UX critique briefs.
  - **Antigravity (3D Systems Engineer)**: Architected the modular Three.js ES codebase (`config.js`, `arena.js`, `gameplay.js`, `ui.js`, `audio.js`, `storage.js`, `shots.js`, `main.js`), built deterministic `?shot=` screenshot staging, ran automated headless Chrome WebGL captures, and executed rapid polish rounds.
- **Verification-Driven Iteration Log**:
  - **Round 1 (Full Playable 3D Build & Initial Self-Audit)**: Delivered the complete 3D cloud-sea arena, 90-second flick loop, Attract/Result/Board/Ops four-piece booth system, and deterministic `?shot=` modes. During headless 1280×720 screenshot self-audit, caught and immediately fixed two text defects: right-edge clipping on the SVG radar label (`PRECISION 94`) and line wrapping on the leaderboard header metadata.
  - **Round 2 (Lux Visual & Booth-UX Polish)**: Based on Lux's screenshot review of all 5 modes, executed six targeted upgrades:
    1. Replaced the flat cyan foreground slab with a procedural calibrated esports arena floor texture (concentric rings, degree ticks, chevrons) and sleek side energy rails.
    2. Constrained Attract-mode core spawning to the open middle band so cores never overlap title or CTA text.
    3. Upgraded the small Result radar chart to bold, thumbnail-readable 3-axis performance bars (`REACTION SPEED`, `PRECISION`, `COMBO MASTERY`).
    4. Converted the `?board=1` second-screen action button into a clear read-only `READ-ONLY TV DISPLAY · AUTO-SYNCING` live badge.
    5. Enlarged and centered the `?ops=1` Operator Dashboard and downgraded session reset into a subtle two-step confirmation control to prevent accidental wipes at live events.
    6. Deepened sky-dome blue saturation, added dark navy text strokes to floating hit popups, and shifted Overdrive cores to vivid coral-amber so cores and `+750 · x5` popups separate cleanly.

## 3. JetBrains IDE & Junie Integration (Pending License — To Be Completed)
> *[Placeholder — To be completed once JetBrains hackathon license is activated and WebStorm / Junie have been genuinely used on this repository. No fabricated tool usage will be written here.]*

## 4. Takeaways on AI-Accelerated Delivery
- **Deterministic `?shot=` staging** turned visual QA into a fast, repeatable engineering loop: every change to 3D lighting, camera framing, or HUD typography could be rendered at 1280×720 and inspected pixel-by-pixel in under a minute.
- **Strict module separation** (8 single-responsibility ES modules) allowed UI polish, 3D arena art direction, and gameplay tuning to evolve independently without regressions.
