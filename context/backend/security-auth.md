# 🛡️ Security, Moderation & Stream Protection

> **System:** Virtual Karaoke World (VKW)  
> **Objective:** Zero stream disruption, anti-spam, and profanity defense

---

## 1. Input Sanitization & Profanity Filtering

- **TikTok Comment Blacklist:**
  - Ingestion pipeline scans all `!hat [tên bài]` inputs against a regex dictionary of vulgar, political, or offensive keywords (Vietnamese and English).
  - Matches are dropped silently at the boundary before reaching the queue or stream screen.
- **HTML/XSS Neutralization:**
  - Requester nicknames and song titles are stripped of HTML tags (`sanitize-html` / Zod `z.string().trim()`) before rendering into React or Three.js Canvas textures.

---

## 2. Rate Limiting & Anti-Flood Policies

- **Per-User Cooldown:**
  - Redis key `rate:user:{userId}` with TTL of `30 seconds`.
  - Violating requests are rejected with a socket notice or logged to admin.
- **Queue Cap:**
  - Maximum 15 pending songs in the normal queue.
  - When capped, requests are blocked unless accompanied by a Tier 2+ Gift (>10 coins).
- **User Concurrency Cap:**
  - A single TikTok user cannot hold more than 1 active pending song in the queue.

---

## 3. Streamer Admin Authentication & Environment Isolation

- **Admin Route Guard:**
  - `/admin` commands require an `X-Admin-Secret` header or authenticated socket handshake token (`ADMIN_AUTH_KEY`).
- **Secrets Management:**
  - Zero hardcoded credentials in the repository.
  - All environment variables loaded via `.env` with strict runtime Zod validation (`src/shared/env.ts`).
