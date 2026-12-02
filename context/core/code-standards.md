# 📏 Code Standards & Engineering Disciplines

> **System:** Virtual Karaoke World (VKW)  
> **Rule:** Strict Type-Safety & Zero Tech Debt

---

## 1. Type Safety Standards (100% Strict)

- **Prohibition of `any`:** Under no circumstances should `any` be used. Use `unknown` with type guards or Zod validation schemas.
- **No Type Assertions Without Guard:** Avoid `as unknown as Type`. Prefer custom type guards:
  ```typescript
  export function isSongQueueItem(item: unknown): item is SongQueueItem {
    return songQueueItemSchema.safeParse(item).success;
  }
  ```
- **Strict TypeScript Compiler:**
  - `noImplicitAny: true`
  - `strictNullChecks: true`
  - `noUncheckedIndexedAccess: true`
  - `exactOptionalPropertyTypes: true`

---

## 2. Backend 3-Layer Architecture

All backend business logic must follow the standard 3-layer architecture:

```
[Controller / Socket Handler / Router]
                │
                ▼
      [Service Layer (Business Logic)]
                │
                ▼
   [Repository / DAO / Database Client]
```

1. **Layer 1: Controller / Socket Handler**:
   - Accepts raw input from HTTP requests or Socket.IO events.
   - Validates payloads using Zod schemas.
   - Delegates to Service layer. No business logic or direct DB calls here.
2. **Layer 2: Service**:
   - Contains pure business logic, calculations, queue dispatch, and orchestrations.
   - Independent of Express `req/res` or Socket instances.
3. **Layer 3: Repository / Storage**:
   - Encapsulates Prisma queries and Redis commands.
   - Handles data mapping to domain types.

---

## 3. Frontend Architecture (Feature-Based Structure)

- **Directory Layout:**
  - `src/features/stage/`: 3D Scene components, Lighting, Avatar rig, Camera director.
  - `src/features/hud/`: 2D overlay components (Song queue banner, VIP podium, Hype bar).
  - `src/features/audio/`: Web Audio pipeline, FFT analyser, audio player hooks.
  - `src/features/admin/`: Streamer dashboard controls and simulator injectors.
  - `src/shared/`: Reusable primitives, UI tokens, socket hooks, utilities.

- **Component Guidelines:**
  - Hardware-accelerated CSS: Only animate `transform: translate3d()` and `opacity`.
  - Selective Zustand Subscriptions: Always use atomic selectors:
    ```typescript
    // ✅ Correct
    const currentSong = useSongStore((state) => state.currentSong);
    // ❌ Disallowed: causes full component re-render on any store change
    const { currentSong } = useSongStore();
    ```

---

## 4. Unified Quality Check Script

All code verification MUST pass before code is committed:
```bash
npm run check
```
*(Runs: `npm run typecheck && npm run lint && npm run test`)*
