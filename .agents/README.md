# 🤖 Danh Mục AI Agents Chuyên Trách - Virtual Karaoke World (VKW)

Tập hợp các hồ sơ chuyên gia AI (Agent Personas) được tinh chỉnh từ chuẩn [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) dành riêng cho kiến trúc và techstack của dự án **Virtual Karaoke World**.

---

## 📂 Danh Sách Các Agents

| File Agent | Chuyên môn chính | Lĩnh vực phụ trách trong VKW |
| :--- | :--- | :--- |
| **[`3d-graphics-specialist.md`](./3d-graphics-specialist.md)** | 3D Graphics & Spatial WebGL | Three.js, React Three Fiber, VRM Avatar, Lighting PBR, Particles, Camera Director, 60 FPS trên OBS. |
| **[`backend-realtime-architect.md`](./backend-realtime-architect.md)** | Realtime Systems & Queue | Node.js, Socket.IO, BullMQ + Redis (Hàng chờ ưu tiên), Ingestion TikTok LIVE, Rate Limiter. |
| **[`audio-lipsync-engineer.md`](./audio-lipsync-engineer.md)** | Audio Processing & AI Lip-sync | Web Audio API (FFT Analyser, Beat/BPM), Howler.js, Edge-TTS (MC Ảo Tiếng Việt), VRM Viseme Morphing. |
| **[`frontend-hud-specialist.md`](./frontend-hud-specialist.md)** | Frontend & Stream HUD | React + Vite, Zustand Store tách biệt Canvas, Lyrics LED screen, UI tương tác TikTok và Admin Dashboard. |
| **[`sre-performance-guardian.md`](./sre-performance-guardian.md)** | SRE & Stream Stability | Tối ưu OBS Browser Source, chống rò rỉ bộ nhớ WebGL/AudioContext trong phiên stream dài 4 tiếng. |

---

## 🚀 Cách Sử Dụng Trong Phiên Làm Việc

Khi bắt đầu một đầu việc (task), bạn chỉ cần ra lệnh cho AI đọc file tương ứng để kích hoạt đúng persona chuyên sâu:

### Ví dụ 1: Khi cần dựng phòng hát 3D hoặc tối ưu animation ca sĩ
> *"Hãy đọc file `.agents/3d-graphics-specialist.md` và đóng vai trò này để giúp tôi thiết lập camera 9:16 và load model VRM ca sĩ."*

### Ví dụ 2: Khi lập trình hàng đợi bài hát hoặc xử lý quà TikTok
> *"Hãy đọc file `.agents/backend-realtime-architect.md` và đóng vai trò này để viết module BullMQ ưu tiên bài hát khi viewer tặng quà Tier 2."*

### Ví dụ 3: Khi lập trình đồng bộ nhạc, lời bài hát và khẩu hình môi
> *"Hãy đọc file `.agents/audio-lipsync-engineer.md` và đóng vai trò này để viết logic FFT phân tích tần số beat và điều khiển BlendShapes môi."*

