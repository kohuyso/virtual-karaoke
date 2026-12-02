# 📋 Build Plan — Vertical Slices & Milestones

> **System:** Virtual Karaoke World (VKW)  
> **Rule:** Vertical Slices (FE + BE) with unambiguous Definition of Done (DoD).

---

## Phase 0: Project Foundations & Infrastructure Scaffolding
- **Objective:** Establish Prisma ORM schemas, shared TypeScript contracts, dependencies, and verification pipeline.
- **Scope (BE + FE):**
  - Install runtime dependencies (`bullmq`, `ioredis`).
  - Configure `prisma/schema.prisma` for `Song`, `QueueItem`, `GiftLog`.
  - Create shared type definitions (`src/shared/types/`) with Zod schemas for all Socket.IO payloads.
  - Setup unified check command (`npm run check`) passing with clean baseline.
- **Definition of Done (DoD):**
  - [ ] `npx prisma validate` passes with zero errors.
  - [ ] Shared Zod contracts export clean types with 100% typecheck pass.
  - [ ] `npm run check` runs clean (0 errors, 0 warnings).

---

## Phase 1: Realtime Core Engine & Mock Event Simulator
- **Objective:** Build Express + Socket.IO server with BullMQ Priority Queue and Mock Simulator.
- **Scope (BE + FE):**
  - Backend: `SongService`, `QueueService` with BullMQ priority ranking, `RateLimiterService`.
  - Realtime: Socket.IO Gateway broadcasting `queue:updated`, `song:start`, `gift:triggered`.
  - Frontend: Minimal `/admin` interface with buttons to simulate comments (`!hat`), likes, and gifts (Tier 1-4).
- **Definition of Done (DoD):**
  - [ ] Unit tests for Queue priority algorithm pass (Tier 4 jumps to top, Tier 2 jumps above free).
  - [ ] Simulator triggers event -> Socket.IO emits -> Client receives payload < 50ms.
  - [ ] Rate-limit stops spam user (< 30s cooldown).

---

## Phase 2: 3D Cyber Stage & VRM Avatar Pipeline
- **Objective:** Build vertical 9:16 Three.js/R3F stage with lighting, materials, and loaded VRM model.
- **Scope (BE + FE):**
  - Frontend: Route `/stage` (1080x1920 viewport), Cyber KTV room mesh, reflective stage floor, neon light accents.
  - 3D Model: Load VRM singer avatar using `@pixiv/three-vrm`.
  - Camera: Fixed 9:16 perspective camera optimized for OBS Studio Browser Source.
- **Definition of Done (DoD):**
  - [x] `/stage` renders at 60 FPS in Chrome and OBS Browser Source (1080x1920 viewport with dynamic client loader).
  - [x] VRM avatar renders properly with procedural Idle animation (spine breathing, lateral sway, eye blinking, and Cyber Mannequin fallback).
  - [x] WebGL memory disposal is tested on scene unmount without leaks (`disposeSceneResources`).

---

## Phase 3: Web Audio Pipeline & Audio-Driven Lip-Sync
- **Objective:** Integrate Web Audio API for beat playback, FFT analyser, and procedural VRM lip-sync.
- **Scope (BE + FE):**
  - Frontend: `AudioPlayer` module managing `AudioContext` and `AnalyserNode` (FFT Size 512).
  - Visualizer: Neon lights modulate brightness/hue with low-frequency Bass energy.
  - Procedural Lip-sync: Vocal frequency amplitude (200Hz-2000Hz) mapped to VRM BlendShapes (`viseme_aa`, `viseme_oh`).
- **Definition of Done (DoD):**
  - [x] Audio plays synchronously with zero latency drift.
  - [x] VRM avatar mouth opens proportionally to audio vocal amplitude (`viseme_aa`, `viseme_oh` + Cyber Mannequin glow).
  - [x] Room lights react visually to music bass beats (floor uplight + neon rim spotlights).

---

## Phase 4: Synchronized LED Lyrics Screen & 2D Stream HUD
- **Objective:** Giant LED lyrics display in 3D room and 2D overlay HUD for TikTok live broadcast.
- **Scope (BE + FE):**
  - Frontend 3D: LED mesh displaying karaoke lyrics parsed from `.lrc` files with word-by-word gold highlight.
  - Frontend HUD: 2D Overlay layer for current song title, requester TikTok avatar, and queue strip.
  - Safe Zones: HUD designed strictly within safe regions (unblocked by TikTok comment and gift UI).
- **Definition of Done (DoD):**
  - [x] Lyrics highlight aligns within ±100ms of audio playback timecode (`findActiveLyric` binary search & lerped progress bar).
  - [x] HUD displays cleanly over 3D Canvas without triggering Three.js re-renders (ADR-001 decoupled Zustand selectors & hardware-accelerated CSS).
  - [x] HUD strictly adheres to TikTok 9:16 safe zones (>= 120px top, >= 380px bottom, >= 140px right).

---

## Phase 5: Gift Visual Reactions, VIP Sofas & Stage Takeover
- **Objective:** Implement complete gift tier reactions and VIP spectator mechanics.
- **Scope (BE + FE):**
  - Tier 1: Particle confetti and floating neon hearts.
  - Tier 2: Room neon color pulse + song priority jump.
  - Tier 3: Top 4 gifters seated on 3D VIP sofas with TikTok profile avatars and spotlights.
  - Tier 4: Stage Takeover — 360 camera orbit, gold pyro sparks, co-singer avatar on stage.
- **Definition of Done (DoD):**
  - [x] Tier 1-4 gift triggers trigger exact visual effects in under 50ms (Tier 1 hearts/confetti, Tier 2 room pulse, Tier 3 VIP seating, Tier 4 Takeover).
  - [x] Top 4 VIP gifters update on sofas reactively via Socket.IO with dynamic rank rings (#1-#4) and spatial flank positioning.
  - [x] 360° camera orbit executes smoothly and returns seamlessly to the OBS portrait camera anchor without stutter.
