# 📡 API Contracts & Realtime Protocols

> **System:** Virtual Karaoke World (VKW)  
> **Transports:** HTTP REST (Express) + WebSocket (Socket.IO 4.8+)  
> **Source of Truth:** Zod Schemas (`src/shared/contracts/`)

---

## 1. Socket.IO Realtime Events

### 1.1. Server to Client Broadcasts (`Server -> Client`)

| Event Name | Direction | Payload Schema | Description |
| :--- | :--- | :--- | :--- |
| `queue:updated` | Server -> All | `QueueStatePayload` | Emits full active queue when modified |
| `song:start` | Server -> All | `SongStartPayload` | Emitted when next song starts playing |
| `gift:triggered` | Server -> All | `GiftTriggeredPayload` | Dispatches 3D visual particle and lighting reactions |
| `audience:vip_update` | Server -> All | `VipUpdatePayload` | Updates top 4 gifters on 3D VIP sofas |
| `camera:command` | Server -> Stage | `CameraCommandPayload` | Triggers cinematic camera angles |

### 1.2. Client/Admin to Server Ingestions (`Client -> Server`)

| Event Name | Direction | Payload Schema | Description |
| :--- | :--- | :--- | :--- |
| `admin:skip_song` | Admin -> Server | `{ reason?: string }` | Streamer skips currently playing song |
| `admin:remove_queue` | Admin -> Server | `{ queueItemId: string }` | Remove specific song from queue |
| `admin:bump_priority`| Admin -> Server | `{ queueItemId: string }` | Manually boost song to front of queue |
| `simulate:event` | Admin -> Server | `SimulateEventPayload` | Mock TikTok comment, gift, or like |

---

## 2. REST API Endpoints

### `GET /api/health`
- **Response:** `{ status: "ok", timestamp: string, version: string }`
- **Status:** `200 OK`

### `GET /api/songs`
- **Query:** `?search=string&limit=number`
- **Response:** `Array<SongItem>`
- **Status:** `200 OK`

### `POST /api/simulator/inject`
- **Body:** `SimulateEventPayload`
- **Response:** `{ success: boolean, eventId: string }`
- **Status:** `200 OK` / `400 Bad Request`

---

## 3. Contract Implementation Registry

All payload schemas, TypeScript types, and custom type-guard functions are located in `src/shared/contracts/`:

| Module | Source Path | Main Schemas & Types |
| :--- | :--- | :--- |
| **Enums** | [`src/shared/contracts/enums.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/shared/contracts/enums.ts) | `QueueStatusEnum`, `QueueStatus`, `GiftTierEnum`, `GiftTier` |
| **Song & Queue** | [`src/shared/contracts/song.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/shared/contracts/song.ts) | `songSchema`, `createSongSchema`, `queueItemSchema`, `isSongItem`, `isQueueItem` |
| **Realtime Events** | [`src/shared/contracts/events.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/shared/contracts/events.ts) | `queueStatePayloadSchema`, `songStartPayloadSchema`, `giftTriggeredPayloadSchema`, `vipUpdatePayloadSchema`, `simulateEventPayloadSchema`, `VipGuest`, `VipGuestItem` |
| **Barrel Export** | [`src/shared/contracts/index.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/shared/contracts/index.ts) | Re-exports all schemas and inferred TypeScript types |
| **Environment** | [`src/shared/env.ts`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/src/shared/env.ts) | `envSchema`, `validateEnv` (validates runtime environment against `.env`) |
