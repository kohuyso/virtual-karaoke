# 📐 UI / UX Rules for TikTok Stream & Admin

> **System:** Virtual Karaoke World (VKW)  
> **Target:** 9:16 Livestream HUD & Admin Control Surface

---

## 1. TikTok Live 9:16 Safe Zones & Overlay Constraints

```
+─────────────────────────────────────────────+ (0, 0)
| [TOP SAFE MARGIN: 120px - Stream Status]    |
| • Channel Name / Viewer Count / Hype Bar    |
+─────────────────────────────────────────────+
|                                             |
| [INTERACTIVE STAGE 3D VIEWPORT]             |
| • 3D Singer (Center)                        |
| • Giant LED Lyrics Screen (Background)      |
| • VIP Sofas (Left & Right Flanks)           |
|                                             |
|                                 [RIGHT 140px|
|                                 TikTok UI   |
|                                 Share/Like/ |
|                                 Gift icons] |
|                                             |
+─────────────────────────────────────────────+
| [BOTTOM SAFE MARGIN: 380px]                 |
| • Song Banner & Priority Queue Strip        |
| • TikTok Comment Stream overlay area        |
+─────────────────────────────────────────────+ (1080, 1920)
```

1. **Never place critical HUD elements in the rightmost 140px column**: TikTok mobile app displays vertical interaction buttons here.
2. **Never place text in the bottom 380px area**: TikTok transparent live comments cover this region.

---

## 2. Screen States & Feedback Rules

1. **Idle / No Song Playing**:
   - Singer avatar performs gentle `Idle` dance.
   - LED screen displays rotating Cyber KTV logo + instructions: *"Gõ !hat [tên bài] để chọn bài!"*.
2. **Song Playing**:
   - Song banner shows animated equalizer bars, song title, artist, requester avatar.
   - LED screen streams words with neon yellow fill as timestamp hits.
3. **Gift Announcement Popup**:
   - Slides in from top-center with `--transition-bounce`.
   - Auto-dismisses after 4 seconds.
4. **Error & Fallback Handling**:
   - If audio fails to load or decode, HUD shows subtle warning to `/admin` and skips to next song after 5s without crashing the 3D scene.
5. **3D Asset & Avatar Pooling (Reference: `di-chua-online`)**:
   - Dynamic avatar textures fetched from TikTok CDN are cached in memory.
   - Textures of replaced VIP gifters are disposed immediately with `texture.dispose()` to prevent WebGL GPU memory leaks.
   - Confetti and heart particles use static `InstancedMesh` with pre-allocated buffer geometries rather than creating/destroying meshes at runtime.
