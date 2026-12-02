# ⚙️ Backend Service Patterns & Implementation Blueprint

> **System:** Virtual Karaoke World (VKW)  
> **Pattern:** 3-Tier Layered Architecture with BullMQ Priority Queue

---

## 1. 3-Tier Service Pattern

```typescript
// 1. Repository Pattern (Data Access)
export interface ISongRepository {
  findById(id: string): Promise<Song | null>;
  search(keyword: string): Promise<Song[]>;
  incrementPlayCount(id: string): Promise<void>;
}

// 2. Service Pattern (Business Logic)
export class QueueService {
  constructor(
    private readonly queue: BullMQ.Queue,
    private readonly songRepo: ISongRepository,
    private readonly rateLimiter: RateLimiterService
  ) {}

  async enqueueRequest(userId: string, userName: string, songQuery: string, giftCoins: number) {
    // 1. Rate limit check
    // 2. Search song
    // 3. Compute priority weight
    // 4. Add to BullMQ with priority options
  }
}

// 3. Socket / Controller Handler
export function registerQueueHandlers(io: Server, queueService: QueueService) {
  // Bind events and map to service methods with validation
}
```

---

## 2. BullMQ Priority Queue Configuration

- **Job Priority Scale:**
  - Lower numerical value in BullMQ indicates higher priority.
  - Tier 4 (>500 coins): `priority: 1` (Plays next immediately).
  - Tier 3 (100-499 coins): `priority: 2` (Placed at position 2 in queue).
  - Tier 2 (10-99 coins): `priority: 5` (Boosted ahead of free songs).
  - Normal free request: `priority: 10` (Strict FIFO).

---

## 3. Concrete Service Implementations

All core backend services are implemented under `src/server/services/`:

| Service | File Path | Core Responsibilities |
| :--- | :--- | :--- |
| `QueueService` | [`src/server/services/QueueService.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/services/QueueService.ts) | Computes priority score (1, 2, 5, 10), enforces 15-song queue cap, restricts concurrent pending songs (1 per user), manages playback advancement (`nextSong`, `skipCurrent`). |
| `RateLimiterService` | [`src/server/services/RateLimiterService.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/services/RateLimiterService.ts) | 30s TTL sliding cooldown per `userId` to throttle chat spam; returns `remainingCooldownMs`. |
| `SongService` | [`src/server/services/SongService.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/services/SongService.ts) | In-memory & DB song catalog queries, fuzzy case-insensitive title/artist search, pre-seeded catalog. |
| `GiftService` | [`src/server/services/GiftService.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/services/GiftService.ts) | Maps gift coins to Tier 1–4, maps visual triggers (`particle_hearts`, `neon_pulse`, `vip_sofas`, `stage_takeover`), maintains Top 4 VIP gifters leaderboard (`VipGuest[]`). |
| `ModerationService` | [`src/server/services/ModerationService.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/services/ModerationService.ts) | Parses `!hat [song]` commands, flags Vietnamese and English toxic/vulgar profanity keywords, sanitizes HTML/XSS. |
| `ServerApp` | [`src/server/app.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/server/app.ts) | Express REST endpoints (`/api/health`, `/api/songs`, `/api/simulator/inject`) + Socket.IO realtime broadcasts (`queue:updated`, `gift:triggered`, `audience:vip_update`). |

---

## 4. TTS Voice Queue & Audio Ducking Pattern (from `di-chua-online` reference)

- **Sequential TTS Playback:**
  - AI Host MC voice events (welcome viewer, gift shout-out, next song announcement) are processed through a sequential FIFO queue.
  - Multiple simultaneous gifts do not trigger overlapping speech audio.
- **Audio Ducking:**
  - When MC starts speaking: Beat music channel volume is automatically reduced (ducked) by `-6dB` over a 200ms ramp.
  - When MC finishes speaking: Beat music smoothly ramps back to nominal 100% volume over 300ms.

---

## 5. Event Batching & Throttling Pattern

- **Like Batching:**
  - Likes received via `tiktok-live-connector` are buffered in an in-memory accumulator and flushed to clients every 1,000ms or when reaching a count of 50.
  - Reduces Socket.IO frame overhead by > 90% during viral like floods.
