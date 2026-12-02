# ⚙️ Virtual Karaoke World — Backend

> **Runtime:** Node.js 22+ / Express 4.21+ / TypeScript via `tsx`  
> **Realtime Gateway:** Socket.IO 4.8+  
> **Queue & Caching:** Redis 7+ / BullMQ (Priority Queue)  
> **Database & ORM:** PostgreSQL 15+ / Prisma 6.4+  
> **Live Ingestion:** `tiktok-live-connector` + Mock Event Simulator  

---

## 📁 Cấu Trúc Thư Mục (3-Layer Architecture)

```
backend/
├── src/
│   ├── controllers/      # Layer 1: HTTP & Socket Event Handlers (Zod validation edge)
│   ├── services/         # Layer 2: Business Logic (SongService, QueueService, RateLimiterService)
│   ├── repositories/     # Layer 3: Prisma ORM & Redis BullMQ Access
│   ├── realtime/         # Socket.IO Gateway & Event Broadcasters
│   ├── ingestion/        # TikTok Live Connector & Mock Event Engine
│   └── index.ts          # Server Entrypoint
└── tests/                # Vitest & Supertest Integration Tests
```

