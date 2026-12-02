# 🗄️ Database Schema & Storage Specifications

> **System:** Virtual Karaoke World (VKW)  
> **ORM:** Prisma 6.4+  
> **Database:** PostgreSQL 15+  
> **Source of Truth:** `prisma/schema.prisma`

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    SONG ||--o{ QUEUE_ITEM : "contains"
    USER ||--o{ QUEUE_ITEM : "requests"
    USER ||--o{ GIFT_LOG : "sends"
    
    SONG {
        string id PK
        string title
        string artist
        string beatUrl
        string lrcUrl
        int duration
        string genre
        int playCount
        datetime createdAt
    }

    QUEUE_ITEM {
        string id PK
        string songId FK
        string userId
        string userName
        string userAvatar
        int priority
        int giftCoins
        string status
        datetime createdAt
    }

    GIFT_LOG {
        string id PK
        string userId
        string userName
        string userAvatar
        string giftId
        string giftName
        int coinValue
        string tier
        string actionType
        datetime createdAt
    }
```

---

## 2. Table Specifications & Indexes

### 2.1. `Song` Table
- Stores song catalog with beat audio link and LRC synced lyrics link.
- Indexes:
  - `idx_song_title_artist` on `(title, artist)` for fast search queries.

### 2.2. `QueueItem` Table
- Tracks active and completed song requests.
- Status values: `PENDING`, `PLAYING`, `COMPLETED`, `SKIPPED`.
- Priority values:
  - `0`: Normal FIFO request (`!hat`).
  - `1-10`: Priority boost from gifts (Higher number = higher queue priority).
- Indexes:
  - `idx_queue_status_priority` on `(status, priority DESC, createdAt ASC)`.

### 2.3. `GiftLog` Table
- Immutable audit log of all gift transactions captured from TikTok LIVE.
- Fields: `id`, `userId`, `userName`, `userAvatar`, `giftId`, `giftName`, `coinValue`, `tier` (`TIER_1`..`TIER_4`), `actionType`, `createdAt`.
- Indexes:
  - `idx_gift_user_coins` on `(userId, coinValue)`.
  - `idx_gift_created_at` on `(createdAt DESC)`.

---

## 3. Schema Source File Reference

The live schema is defined and maintained in [`prisma/schema.prisma`](file:///c:/Users/JustHuy/Personal/virtual-karaoke/prisma/schema.prisma).
