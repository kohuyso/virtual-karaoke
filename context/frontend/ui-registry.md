# 🧩 UI & 3D Component Registry

> **System:** Virtual Karaoke World (VKW)  
> **Source of Truth:** React / R3F Component Tree

---

## 1. 3D Scene Components (`src/features/stage/`)

| Component | Path | Props Interface | Subscribed State / Purpose |
| :--- | :--- | :--- | :--- |
| `StageCanvas` | [`src/features/stage/components/StageCanvas.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/StageCanvas.tsx) | `{ vrmUrl?: string; defaultShowSafeZones?: boolean }` | 9:16 Canvas container (1080x1920) with tone-mapping & safe zones overlay |
| `StageScene` | [`src/features/stage/components/StageScene.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/StageScene.tsx) | `{ vrmUrl?: string; bassIntensity?: number }` | Root 3D scene assembly orchestrating room, lights, and avatar |
| `CyberRoom` | [`src/features/stage/components/CyberRoom.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/CyberRoom.tsx) | `{ theme?: 'cyber' \| 'club' }` | Octagonal podium, reflective floor, neon cyan/magenta tubes, rear frame |
| `LightingRig` | [`src/features/stage/components/LightingRig.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/LightingRig.tsx) | `{ bassIntensity?: number }` | Warm key light, fill light, dual neon rim spotlights, dynamic floor uplight |
| `SingerAvatar` | [`src/features/stage/components/SingerAvatar.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/SingerAvatar.tsx) | `{ vrmUrl?: string; isPlaying?: boolean; position?: [number, number, number]; externalVisemeAa?: number; externalVisemeOh?: number }` | VRM avatar pipeline, procedural breathing/sway, eye blinking, procedural lip-sync (`viseme_aa`, `viseme_oh`) |
| `AvatarPlaceholder` | [`src/features/stage/components/AvatarPlaceholder.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/AvatarPlaceholder.tsx) | `{ position?: [number, number, number]; audioGlow?: number }` | Chrome cyber mannequin fallback with animated torso, reactive glowing visor and cyber mouth slit |
| `LedLyricsScreen` | [`src/features/stage/components/LedLyricsScreen.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/LedLyricsScreen.tsx) | `{ position?: [number, number, number] }` | 3D LED screen on rear backdrop, bold gold active lyric, preview line, animated progress bar, and idle cyber marquee |
| `VipSofas` | [`src/features/stage/components/VipSofas.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/VipSofas.tsx) | `{ guests?: VipGuest[] }` | 4 Sofa meshes with TikTok avatar billboards and rank badges |
| `VipSofaSeat` | [`src/features/stage/components/VipSofaSeat.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/VipSofaSeat.tsx) | `{ guest: VipGuest }` | Cyber metallic armchair, glowing neon rank ring (#1 Gold, #2 Silver, #3 Bronze, #4 Cyan), guest name, and point light |
| `ParticleEffects` | [`src/features/stage/components/ParticleEffects.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/ParticleEffects.tsx) | `{ maxParticles?: number }` | Confetti, floating neon hearts, and dual gold pyro spark fountains |
| `StageTakeover` | [`src/features/stage/components/StageTakeover.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/components/StageTakeover.tsx) | None | 360° camera orbit director, gold holographic co-performer mannequin, and VIP title |

### 1.1. 3D Stage Hooks & Utilities (`src/features/stage/`)

| Module | Path | Exports / Purpose |
| :--- | :--- | :--- |
| `useVrmLoader` | [`src/features/stage/hooks/useVrmLoader.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/hooks/useVrmLoader.ts) | Custom hook managing `GLTFLoader` + `VRMLoaderPlugin`, vertex normalization, forward rotation, and unmount disposal |
| `useStageSocket` | [`src/features/stage/hooks/useStageSocket.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/hooks/useStageSocket.ts) | Subscribes `/stage` to `gift:triggered`, `audience:vip_update`, `queue:updated`, and `song:start` |
| `disposal` | [`src/features/stage/utils/disposal.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/disposal.ts) | `disposeSceneResources`: Recursively disposes geometries, materials, and attached textures across Object3D hierarchy |
| `camera` | [`src/features/stage/utils/camera.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/camera.ts) | `calculateStageAspect`, `getSafeZoneBounds` (TikTok safe zone rects), `getRecommendedCameraFov` |
| `procedural-animation` | [`src/features/stage/utils/procedural-animation.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/procedural-animation.ts) | `calculateBreathingRotation`, `calculateSpineSway`, `BlinkController` (state machine for natural blinking) |
| `particle-pool` | [`src/features/stage/utils/particle-pool.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/particle-pool.ts) | `ParticlePool`: Pre-allocated `Float32Array` buffers for hearts, confetti, and pyro sparks without GC allocation spikes |
| `vip-sofas` | [`src/features/stage/utils/vip-sofas.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/vip-sofas.ts) | `calculateVipSeating`, `getVipSofaTransform`, `getVipRankColor` |
| `stage-takeover` | [`src/features/stage/utils/stage-takeover.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/utils/stage-takeover.ts) | `StageTakeoverController`: 360° sinusoidal camera orbit trajectory and corner pyro fountain positioning |
| `useGiftStore` | [`src/features/stage/store/useGiftStore.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/store/useGiftStore.ts) | Decoupled Zustand store for active gift alerts, VIP guests, takeover state, and transient neon color pulse |
| `StagePage` | [`src/app/stage/page.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/app/stage/page.tsx) | Dedicated OBS Browser Source route with client-side dynamic import (`ssr: false`) |


---

## 2. 2D Stream HUD Components (`src/features/hud/`)

| Component | Path | Props Interface | Subscribed State |
| :--- | :--- | :--- | :--- |
| `StreamHud` | [`src/features/hud/components/StreamHud.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/components/StreamHud.tsx) | `{ className?: string }` | Master 2D stream HUD overlay layer (absolute positioned, pointer-events-none, z-40) |
| `NowPlayingBanner` | [`src/features/hud/components/NowPlayingBanner.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/components/NowPlayingBanner.tsx) | None | `useSongStore((s) => s.currentSong)`, `useSongStore((s) => s.isPlaying)` |
| `QueueStrip` | [`src/features/hud/components/QueueStrip.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/components/QueueStrip.tsx) | None | `useSongStore((s) => s.queue)` |
| `HypeProgressBar` | [`src/features/hud/components/HypeProgressBar.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/components/HypeProgressBar.tsx) | `{ hypeLevel?: number; streamTitle?: string }` | Top safe zone stream status & hype indicator |
| `GiftAlertPopup` | [`src/features/hud/components/GiftAlertPopup.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/components/GiftAlertPopup.tsx) | None | `useGiftStore((s) => s.activeAlert)` (Tier 1–4 banner in top safe zone) |

---

## 3. Streamer Admin Components (`src/features/admin/` & `src/app/admin/`)

| Component | Path | Props Interface | Purpose / Subscriptions |
| :--- | :--- | :--- | :--- |
| `AdminPage` | [`src/app/admin/page.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/app/admin/page.tsx) | None | Root streamer dashboard & simulator layout |
| `MockEventSimulator` | [`src/features/admin/components/MockEventSimulator.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/admin/components/MockEventSimulator.tsx) | `{ onInjectEvent?: (event: unknown) => void, serverUrl?: string }` | Injects mock comments (`!hat`), likes (+50), and gift Tiers 1–4 to REST / WebSocket |
| `QueueManager` | [`src/features/admin/components/QueueManager.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/admin/components/QueueManager.tsx) | `{ serverUrl?: string }` | Subscribes to `queue:updated`, displays priority badges, handles skip and remove actions |
| `AudioControlPanel` | [`src/features/admin/components/AudioControlPanel.tsx`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/admin/components/AudioControlPanel.tsx) | `{ serverUrl?: string }` | Master volume slider, test beat toggle (65Hz kick), AI Host ducking simulator (-6dB), and real-time VU meters |

---

## 4. Web Audio & Procedural Lip-Sync Modules (`src/features/audio/`)

| Module | Path | Exports / Purpose |
| :--- | :--- | :--- |
| `AudioEngine` | [`src/features/audio/services/AudioEngine.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/services/AudioEngine.ts) | Web Audio graph singleton, `AudioContext`, `AnalyserNode` (FFT 512), dual gain paths, test generator, and 60 FPS `sampleFrame(delta)` |
| `useAudioAnalyser` | [`src/features/audio/hooks/useAudioAnalyser.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/hooks/useAudioAnalyser.ts) | ADR-001 decoupled frame hook for Three.js render loops (zero VDOM diffing) |
| `useAudioStore` | [`src/features/audio/store/useAudioStore.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/store/useAudioStore.ts) | Zustand store for UI controls and audio telemetry |
| `frequency-analyser` | [`src/features/audio/utils/frequency-analyser.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/utils/frequency-analyser.ts) | FFT bin index math, Bass band extractor (20Hz–150Hz), Vocal formant extractor (200Hz–2000Hz) |
| `lip-sync-processor` | [`src/features/audio/utils/lip-sync-processor.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/utils/lip-sync-processor.ts) | Asymmetric temporal filter (40ms attack / 120ms decay), noise gating (`< 0.08`), and `viseme_aa`/`viseme_oh` mapping |
| `ducking-controller` | [`src/features/audio/utils/ducking-controller.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/audio/utils/ducking-controller.ts) | ADR-004 dual-track ducking controller with 150ms attack and 300ms release curves |

---

## 5. Lyrics & HUD Safe Zone Modules (`src/features/lyrics/` & `src/features/hud/`)

| Module | Path | Exports / Purpose |
| :--- | :--- | :--- |
| `lrc-parser` | [`src/features/lyrics/utils/lrc-parser.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/lyrics/utils/lrc-parser.ts) | `parseLrc` (.lrc timestamp parsing & span calculation), `findActiveLyric` ($O(\log N)$ binary search with $\pm 100\text{ms}$ accuracy) |
| `safe-zones` | [`src/features/hud/utils/safe-zones.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/hud/utils/safe-zones.ts) | `HUD_SAFE_ZONES` constants, `getHudSafeZoneBounds`, `validateHudElementPlacement` verifying no TikTok UI overlap |
| `useSongStore` | [`src/features/stage/store/useSongStore.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/features/stage/store/useSongStore.ts) | Decoupled Zustand store for song playback state, active lyrics, timecodes, and priority queue |
