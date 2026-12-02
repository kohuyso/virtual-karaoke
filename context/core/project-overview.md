# 🎯 Project Overview & MVP Scope

> **System:** Virtual Karaoke World (VKW)  
> **Status:** Active Planning & Foundation Setup

---

## 1. Problem Statement & Core Value Proposition

Livestreamers on TikTok face severe audience drop-off due to repetitive, non-interactive streaming formats. Traditional karaoke live streams rely on static overlays with manual song searching, offering zero visual gratification for gifters and chat participants.

**Virtual Karaoke World (VKW)** solves this by providing an **interactive 3D Cyber KTV Stage** broadcasted via OBS Studio (9:16 vertical ratio). It automatically converts viewer chat commands (`!hat [tên bài]`) into a queue and dynamically reacts to gifts with escalating visual privileges—from confetti and neon light pulses, up to VIP sofa seating and stage takeovers with custom 3D avatars.

---

## 2. Target User Personas

1. **Livestreamer / Host**:
   - Wants an automated, hands-free stage that keeps audiences engaged for hours.
   - Requires an `/admin` control dashboard to skip spam songs, regulate volume, and trigger test events.
2. **TikTok Audience (Viewers & Gifters)**:
   - Viewer: Can order songs for free using `!hat` and vote in PK Battles.
   - Gifter: Gets immediate visual recognition (VIP badge, spotlight, sofa seat, or stage duet with the 3D singer).
3. **Stream Operator / Technical Admin**:
   - Manages the song catalog, beat tracks, LRC synchronized lyrics, and blacklist keyword configurations.

---

## 3. MVP Scope vs. Future Roadmap

### In Scope (MVP)
- **3D Vertical Stage (1080x1920 @ 60 FPS)**: Cyber KTV room, reflective floor, dynamic lighting, LED lyrics screen.
- **VRM 3D Singer**: Animated avatar with Web Audio FFT procedural lip-sync (`viseme_aa`, `viseme_oh`, `viseme_ih`).
- **TikTok Realtime Ingestion**: Chat commands (`!hat`, `!vote`, `!huy`) and Gift detection via `tiktok-live-connector`.
- **Offline Mock Simulator**: Web and API controls to simulate chats, likes, and gift tiers without a live stream.
- **Priority Queue System (BullMQ + Redis)**: Normal (FIFO) vs. VIP Jump-the-Queue on gift donations.
- **Top 4 VIP Sofas**: Display TikTok avatars of top gifters on 3D VIP seats beside the stage.
- **Streamer Admin Dashboard**: `/admin` web interface for queue moderation and manual overrides.

### Out of Scope (Post-MVP)
- Realtime AI stem separation (vocal remover).
- Ready Player Me custom avatar uploads from viewers.
- Full multi-room public matchmaking.
