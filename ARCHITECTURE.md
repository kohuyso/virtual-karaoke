# 🏛️ Virtual Karaoke World - Kiến Trúc Kỹ Thuật (System Architecture)

Tài liệu này mô tả chi tiết kiến trúc kỹ thuật của hệ thống **Virtual Karaoke World (VKW)**, bao gồm cấu trúc module, luồng dữ liệu thời gian thực, bảng techstack hoàn chỉnh, pipeline đồ họa 3D, hàng đợi ưu tiên và hệ thống phân tích âm thanh đồng bộ.

---

## 1. BẢNG ĐẶC TẢ TECHSTACK TOÀN DIỆN (TECHSTACK SPECIFICATION)

| Tầng (Layer) | Công nghệ / Thư viện | Mục đích & Vai trò |
| :--- | :--- | :--- |
| **Ingestion Layer** | `tiktok-live-connector` (Node.js) | Lắng nghe trực tiếp các sự kiện từ TikTok LIVE (Chat, Gift, Like, Share, Follow) qua WebSocket ngầm. |
| **In-Memory & Queue** | **Redis** + **BullMQ** | • **Priority Queue**: Quản lý hàng chờ bài hát (đôn bài ưu tiên khi tặng quà lớn).<br>• **Rate Limiting**: Sliding window / Token bucket chống spam chat `!hat`.<br>• **Cache**: Lưu tạm phiên khán giả, danh sách ghế VIP, Pub/Sub events giữa các worker. |
| **Database & ORM** | **PostgreSQL** + **Prisma ORM** | • Lưu danh mục bài hát (Song catalog, file beat, lyrics LRC).<br>• Lịch sử tặng quà, doanh thu xu quà, bảng vàng Gifter.<br>• Danh sách từ cấm (Profanity blacklist), cấu hình phòng KTV. |
| **Backend Runtime** | **Node.js** + **TypeScript** + **Express** | API Server xử lý logic nghiệp vụ, xác thực Admin, điều phối sự kiện và quản lý trạng thái luồng. |
| **Realtime Sync** | **Socket.IO** | Kênh WebSocket song phương đồng bộ trạng thái thế giới ảo xuống Client render (OBS Browser Source) với độ trễ < 50ms. |
| **AI Voice / MC** | **Microsoft Edge-TTS** (`edge-tts`) | Tổng hợp giọng nói MC ảo tiếng Việt (Hoài My / Nam Minh) để chào mừng viewer, đọc tên người tặng quà và xướng tên bài hát mới. |
| **Frontend 3D Framework** | **React** + **Vite** + **TypeScript** | Xây dựng khung ứng dụng Client và giao diện Admin Dashboard. |
| **3D Graphics Engine** | **Three.js** + **React Three Fiber (R3F)** + **@react-three/drei** | Render không gian phòng hát Cyber KTV 3D, hệ thống chiếu sáng PBR, hạt pháo hoa (Particle Systems) và camera đạo diễn. |
| **3D Avatar & Rigging** | **@pixiv/three-vrm** | Đọc và điều khiển avatar 3D chuẩn VRM: cử động cơ thể (Mixer Animations), biểu cảm và khẩu hình tự động (Morph Targets/BlendShapes). |
| **State Management** | **Zustand** | Quản lý Global State bên trong React Three Fiber với hiệu năng cao, tránh re-render thừa canvas 3D khi có hàng trăm event chat/giây. |
| **Audio Processing** | **Web Audio API** + **Howler.js** | Phát beat nhạc đồng bộ, điều khiển Fade/Crossfade, trích xuất dải tần số FFT (Fast Fourier Transform) để bắt nhịp beat và điều khiển khẩu hình Lip-sync. |
| **Broadcast Output** | **OBS Studio** (Browser Source) | Nhúng Canvas 3D (1080x1920 @ 60FPS), loopback âm thanh và truyền tín hiệu RTMP lên TikTok LIVE Studio. |

---

## 2. TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)

```
+-------------------------------------------------------------------------+
|                              TIKTOK LAYER                               |
|   TikTok LIVE Webhook / WebSocket Scraper (tiktok-live-connector)       |
+-------------------------------------------------------------------------+
                                    │ Events (chat, gift, like, share)
                                    ▼
+-------------------------------------------------------------------------+
|                        BACKEND ENGINE & DATA LAYER                      |
|                                                                         |
|   +─────────────────────────────────────────────────────────────────+   |
|   |                  Redis (In-Memory & BullMQ)                     |   |
|   |   • Sliding Window Rate Limiter (Chống spam comment/lệnh)       |   |
|   |   • BullMQ Karaoke Priority Queue (Thường vs VIP Skip-the-line) |   |
|   |   • VIP Seating State Cache (Top 4 Gifter trên ghế Sofa)        |   |
|   +─────────────────────────────────────────────────────────────────+   |
|                                    ▲                                    |
|                                    │ State & Job Ingestion              |
|   Node.js / Express Server ────────┼──────────────────────────────┐     |
|   ├── PK Battle & Voting Engine    │                              │     |
|   ├── AI MC Voice (Edge-TTS)       │                              │     |
|   └── Socket.IO Gateway ───────────┘                              │     |
|                                                                   ▼     |
|   +─────────────────────────────────────────────────────────────────+   |
|   |              PostgreSQL Database (via Prisma ORM)               |   |
|   |   • songs (title, artist, beat_url, lrc_url, duration, bpm)     |   |
|   |   • gift_logs (user_id, gift_id, coins, timestamp)              |   |
|   |   • banned_users & profanity_keywords                           |   |
|   +─────────────────────────────────────────────────────────────────+   |
+-------------------------------------------------------------------------+
                                    │ WebSocket State Broadcast (JSON)
                                    ▼
+-------------------------------------------------------------------------+
|                    FRONTEND 3D CLIENT (Zustand + R3F)                   |
|   React + Three.js / React Three Fiber (@react-three/fiber, drei)       |
|   ├── Zustand Store (Realtime state: queue, gifts, VIPs, battle score)  |
|   ├── 3D Scene Graph (Room, Lights, Particles, LED Screen)              |
|   ├── Character Rig & Animation Controller (VRM / GLTF)                 |
|   ├── Web Audio API + Howler (FFT Analyser, Lip-sync Morpher)           |
|   └── 2D Overlay HUD (Song info, Leaderboard, Instructions)             |
+-------------------------------------------------------------------------+
                                    │ Render Output (1080x1920 @ 60FPS)
                                    ▼
+-------------------------------------------------------------------------+
|                              OBS STUDIO                                 |
|   Browser Source -> Audio Loopback -> TikTok Live Studio Stream         |
+-------------------------------------------------------------------------+
```

---

## 3. THIẾT KẾ CƠ SỞ DỮ LIỆU & HÀNG ĐỢI (DATA & QUEUE DESIGN)

### 3.1. Sơ đồ Thực thể PostgreSQL (Prisma Schema tóm tắt)
```prisma
model Song {
  id          String      @id @default(uuid())
  title       String
  artist      String
  beatUrl     String      // Đường dẫn file nhạc beat/instrumental (.mp3/.wav)
  lrcUrl      String      // Đường dẫn file lời chạy karaoke (.lrc hoặc .json)
  duration    Int         // Thời lượng tính bằng giây
  genre       String?     // Pop, Ballad, Remix
  playCount   Int         @default(0)
  createdAt   DateTime    @default(now())
  queueItems  QueueItem[]
}

model QueueItem {
  id          String      @id @default(uuid())
  songId      String
  song        Song        @relation(fields: [songId], references: [id])
  userId      String      // TikTok Unique ID
  userName    String      // TikTok Nickname
  userAvatar  String?     // URL Avatar TikTok
  priority    Int         @default(0) // 0: Normal, 1-10: VIP/Gift Tier
  giftCoins   Int         @default(0)
  status      String      @default("PENDING") // PENDING, PLAYING, COMPLETED, SKIPPED
  createdAt   DateTime    @default(now())
}

model GiftLog {
  id          String      @id @default(uuid())
  userId      String
  userName    String
  userAvatar  String?
  giftId      String
  giftName    String
  coinValue   Int
  actionType  String      // PRIORITY_SONG, VIP_SEAT, STAGE_TAKEOVER, EFFECT
  createdAt   DateTime    @default(now())
}
```

### 3.2. Thiết Kế Hàng Đợi Ưu Tiên (BullMQ on Redis)
Hàng đợi bài hát sử dụng tính năng **Priority Job** của BullMQ:
- **Normal Job (priority = 10)**: Yêu cầu bài bằng chat thông thường `!hat [tên bài]`. Xếp theo nguyên tắc FIFO (vào trước hát trước).
- **VIP Job (priority = 5)**: Quà tặng 10 - 100 xu (Hoa hồng, Nước hoa). Được chen lên trên các bài thường.
- **Super VIP Job (priority = 1)**: Quà tặng > 500 xu (Du thuyền, Sư tử). Đẩy lên bài tiếp theo ngay lập tức (`Skip-the-line`).
- **Khóa Spam per-user**: Sử dụng Redis key `rate:user:{userId}` TTL 30s để đảm bảo 1 viewer không gửi liên tục.

---

## 4. PIPELINE ĐỒ HỌA 3D & SCENE GRAPH

Khung cảnh 3D được dựng trên canvas WebGL tỉ lệ dọc 9:16 (1080 x 1920 px):

### 4.1. Cấu trúc Scene Graph
```
Scene Root
├── Camera System
│   ├── PerspectiveCamera (FOV 45, Aspect 9/16)
│   └── CameraDirector (Quản lý chuyển đổi camera theo nhịp nhạc)
├── Environment & Lighting
│   ├── AmbientLight (Ánh sáng nền dịu)
│   ├── DirectionalLight (Key light chiếu ca sĩ chính)
│   ├── Spotlights (4 x Đèn sân khấu chuyển màu theo beat)
│   └── PointLights (Đèn Neon LED viền phòng & gầm bàn)
├── Room Geometry
│   ├── Walls & Floor (PBR Materials: Roughness 0.2, Metalness 0.8)
│   ├── Stage Platform (Bục sân khấu phản chiếu)
│   ├── Sofas & VIP Tables (Khu vực ghế ngồi VIP trái & phải)
│   └── LED Screen Mesh (Màn hình cong khổng lồ hiển thị Lyrics)
├── Characters
│   ├── MainSinger (VRM Model - Cầm mic, hát, nhảy)
│   ├── DuetPartner (VRM Model - Ẩn mặc định, xuất hiện khi có Mega Gift)
│   └── AudienceInstances (InstancedMesh - Khán giả Chibi vẫy lightstick)
└── Particle Systems
    ├── Confetti Emitter (Pháo kim tuyến khi nhận quà)
    ├── Neon Hearts Emitter (Tim bay khi viewer like)
    └── Stage Fog / Haze (Khói sân khấu làm nổi bật vệt sáng đèn)
```

### 4.2. Xử lý Nhân vật 3D (VRM & Blendshapes)
- Sử dụng thư viện `@pixiv/three-vrm` để đọc định dạng avatar tiêu chuẩn `.vrm`.
- Quản lý biểu cảm và cử động qua Morph Targets / BlendShapes:
  - Khẩu hình: `viseme_aa`, `viseme_ih`, `viseme_ou`, `viseme_ee`, `viseme_oh`.
  - Cảm xúc: `joy`, `blink`, `surprised`.
  - Cử chỉ cơ thể: Animation Clip mixer (`Idle`, `Singing_Energetic`, `Singing_Ballad`, `Clapping`, `Wave_Hand`).

---

## 5. PIPELINE ÂM THANH & TỰ ĐỘNG KHẨU HÌNH (AUDIO & LIP-SYNC)

Để không phụ thuộc vào dữ liệu Motion Capture phức tạp, hệ thống áp dụng kỹ thuật **Audio-Driven Procedural Animation**:

```
[Audio Source (Beat / Vocal)]
             │
             ▼
     [AudioContext]
             │
             ├───> [Destination (Loa / OBS Audio)]
             │
             ▼
      [AnalyserNode] (FFT Size: 512, Smoothing: 0.8)
             │
             ▼
   +---------+---------+
   │                   │
   ▼ (Low Frequencies) ▼ (Mid & High Frequencies)
[Bass / Beat Energy] [Vocal Energy (300Hz - 3400Hz)]
   │                   │
   ▼                   ▼
- Nhấp nháy đèn LED   - Cường độ mở miệng (Weight MorphTarget `viseme_aa`)
- Nảy nhẹ cơ thể      - Chuyển đổi ngẫu nhiên giữa `aa`, `oh`, `ih` theo biên độ
- Rung camera nhẹ     - Cử động tay cầm micro lắc theo nhịp
```

### 5.1. Thuật toán Lip-sync thời gian thực:
```javascript
// Trích xuất biên độ âm thanh dải giọng hát
function updateLipSync(analyser, vrmModel) {
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);

  // Lấy dải tần số vocal phổ biến (bin 10 đến bin 80 ứng với ~200Hz - 2000Hz)
  let vocalSum = 0;
  for (let i = 10; i < 80; i++) {
    vocalSum += dataArray[i];
  }
  const vocalAmplitude = (vocalSum / 70) / 255.0; // Chuẩn hóa về [0, 1]

  // Gán trọng số mở miệng
  const mouthOpen = Math.min(1.0, vocalAmplitude * 1.6);
  vrmModel.expressionManager.setValue('aa', mouthOpen);
}
```

---

## 6. HỆ THỐNG ĐỒNG BỘ LỜI BÀI HÁT (LYRICS SYNC ENGINE)

- Lời bài hát được lưu dưới chuẩn **LRC định dạng Enhanced** (hoặc JSON timecode từng từ).
- Ví dụ cấu trúc dữ liệu JSON:
  ```json
  {
    "id": "song_001",
    "title": "Nơi Này Có Anh",
    "artist": "Sơn Tùng M-TP",
    "duration": 260,
    "lyrics": [
      {
        "time": 12.5,
        "text": "Em là ai từ đâu bước đến nơi đây",
        "words": [
          {"w": "Em", "t": 12.5},
          {"w": "là", "t": 12.8},
          {"w": "ai", "t": 13.2},
          {"w": "từ", "t": 13.6},
          {"w": "đâu", "t": 14.0}
        ]
      }
    ]
  }
  ```
- **Renderer trên màn hình 3D**:
  - Dùng **CanvasTexture** hoặc **Drei `<Html transform>` / `<Text>`** để vẽ lời trực tiếp vào texture của mesh màn hình LED.
  - Từ đã hát qua: Tô màu vàng Neon kèm hiệu ứng phát sáng (Glow Bloom).
  - Từ sắp hát: Màu trắng mờ.

---

## 7. GIAO THỨC SOCKET.IO (REALTIME COMMUNICATION)

Giao tiếp giữa Backend và Frontend 3D Client thông qua Socket.IO với các kênh sau:

### 7.1. Server phát tới Client (`Server -> Client`)
- `queue:updated`: Gửi toàn bộ danh sách hàng chờ hiện tại (bài đang hát, các bài tiếp theo).
- `song:start`: Bắt đầu phát bài mới (gồm ID, tên bài hát, URL beat, URL file lyrics, thông tin người yêu cầu).
- `gift:triggered`: Kích hoạt hiệu ứng quà tặng trong phòng 3D (loại quà, người tặng, cấp độ hiệu ứng).
- `audience:vip_update`: Danh sách 4 khán giả ngồi ghế Sofa VIP kèm link ảnh đại diện TikTok.
- `camera:command`: Lệnh chuyển góc quay camera (ví dụ: `ZOOM_SINGER`, `PAN_CROWD`, `STAGE_TAKEOVER`).
- `battle:score_update`: Cập nhật điểm đối kháng PK giữa 2 đội.

### 7.2. Client hoặc Admin gửi tới Server (`Client/Admin -> Server`)
- `admin:skip_song`: Streamer bỏ qua bài hát hiện tại.
- `admin:add_priority`: Đẩy thủ công một bài lên đầu.
- `admin:set_mode`: Chuyển chế độ hoạt động (`CHILL`, `BATTLE`, `MINIGAME`).
- `simulate:event`: Giả lập comment/gift khi đang phát triển mà không cần bật live.

---

## 8. BẢO MẬT & ĐỘ ỔN ĐỊNH TRÊN TIKTOK LIVE

1. **Chống Spam hàng chờ (Queue Flooding Prevention)**:
   - Mỗi người dùng chỉ được yêu cầu tối đa **1 bài** trong hàng chờ tại cùng một thời điểm.
   - Khoảng cách giữa 2 lần gõ lệnh của một user tối thiểu là 30 giây.
   - Lọc từ khóa tục tĩu (Profanity Filter) trước khi đưa tên bài hát lên màn hình livestream.
2. **Quản lý bộ nhớ WebGL (Memory Leak Prevention)**:
   - Tự động Dispose Textures, Geometries và Materials cũ khi chuyển đổi bài hát hoặc tắt hiệu ứng pháo hoa.
   - Giới hạn số lượng particle tối đa (Max 500 hạt cùng lúc) để giữ FPS luôn đạt 60 trên OBS.

