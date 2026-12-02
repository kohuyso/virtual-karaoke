# 🖥️ Virtual Karaoke World — Frontend

> **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (Strict)  
> **3D Engine:** Three.js 0.174+ / React Three Fiber v9 / Drei v10 / @pixiv/three-vrm 2.1+  
> **State Management:** Zustand (Decoupled selectors)  
> **Styling:** Tailwind CSS + Lucide Icons  

---

## 📁 Cấu Trúc Thư Mục (Dự Kiến)

```
frontend/
├── app/                  # Next.js App Router
│   ├── stage/            # Route 3D Stage (OBS Studio 1080x1920 @ 60 FPS)
│   ├── admin/            # Route Admin Dashboard & Mock Simulator
│   ├── layout.tsx
│   └── page.tsx
├── components/           # UI & 3D Components
│   ├── stage/            # R3F Canvas, Room Mesh, Lights, Camera
│   ├── avatar/           # VRM Character Loader, Lip-Sync, Animations
│   ├── hud/              # 2D Stream HUD (Queue banner, VIP podium, Safe zone overlay)
│   └── ui/               # Cyber neon design primitives
├── hooks/                # Web Audio FFT analyser, Socket.IO client hooks
├── stores/               # Zustand state stores (useSongStore, useAudioStore)
└── types/                # Frontend local type definitions
```

