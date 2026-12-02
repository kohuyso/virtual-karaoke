# 🗺️ Lộ Trình Phát Triển Dự Án (Project Roadmap)

Lộ trình triển khai hệ thống **Virtual Karaoke World** từ phiên bản Proof of Concept (PoC) đầu tiên cho đến bản Production thương mại hoàn chỉnh.

---

## 📅 TỔNG QUAN CÁC GIAI ĐOẠN

```mermaid
flowchart LR
    Phase1[Phase 1: 3D Scene & Audio Engine] --> Phase2[Phase 2: TikTok Integration & Queue]
    Phase2 --> Phase3[Phase 3: Gamification & PK Battle]
    Phase3 --> Phase4[Phase 4: AI Voice MC & LipSync]
    Phase4 --> Phase5[Phase 5: Production & Scale]
```

---

## 🚩 CHI TIẾT TỪNG GIAI ĐOẠN

### 🔹 Giai đoạn 1: Dựng Khung 3D & Bộ Máy Âm Nhạc (Tuần 1 - 2)
> **Mục tiêu**: Xây dựng phòng KTV 3D hoàn chỉnh chạy trên WebGL và OBS, phát nhạc kèm visualizer và lyrics đồng bộ.

- [ ] **Môi trường 3D cơ bản**:
  - Dựng phòng hát phong cách Cyber Neon (sàn phản chiếu, dải đèn LED, ghế sofa, bục sân khấu).
  - Tích hợp Three.js / React Three Fiber và setup camera cố định tỉ lệ 9:16 (1080x1920).
- [ ] **Nhân vật 3D & Animation**:
  - Load model nhân vật nữ ca sĩ ảo chuẩn VRM (`@pixiv/three-vrm`).
  - Áp dụng các animation cơ bản: Cầm mic đứng hát, đung đưa người theo nhạc (Idle/Singing).
- [ ] **Audio & Lyrics Engine**:
  - Xây dựng Web Audio Pipeline với `AudioContext` và `AnalyserNode`.
  - Phân tích tần số âm thanh (FFT) để đổi màu dải đèn LED theo nhịp Bass.
  - Tích hợp bộ đọc file `.lrc` hiển thị karaoke chạy từng từ trên màn hình LED trong phòng.

---

### 🔹 Giai đoạn 2: Tích Hợp TikTok LIVE & Hàng Chờ (Tuần 3 - 4)
> **Mục tiêu**: Bắt trọn vẹn sự kiện livestream TikTok và kích hoạt các phản ứng tương tác trực quan trong thế giới 3D.

- [ ] **Backend Event Ingestion**:
  - Tích hợp `tiktok-live-connector` kết nối WebSocket tới kênh TikTok LIVE.
  - Xây dựng module giả lập sự kiện (Mock Simulator) phục vụ phát triển khi chưa bật live.
- [ ] **Hệ thống Hàng Chờ (Queue Management)**:
  - Bắt lệnh `!hat [tên bài]` và thêm vào danh sách bài chờ.
  - Hiển thị danh sách hàng chờ và Avatar người yêu cầu lên màn hình HUD livestream.
- [ ] **Phản ứng Quà Tặng (Gift Reactions)**:
  - Tích hợp bộ phát hạt (Particle System) pháo giấy confetti và tim neon.
  - Tự động gán Avatar TikTok của Top 4 Gifter lên 4 ghế Sofa VIP hai bên sân khấu.
  - Cơ chế **Priority Queue**: Tặng quà để nhảy lên đầu danh sách bài hát.

---

### 🔹 Giai đoạn 3: Gamification, PK Battle & Camera Động (Tuần 5 - 6)
> **Mục tiêu**: Tăng thời gian xem (Watch Time) và thúc đẩy người xem tặng quà đua top.

- [ ] **Chế độ Đối Kháng (Karaoke PK Battle)**:
  - Sân khấu xuất hiện 2 nhân vật đại diện cho 2 đội (Đội Đỏ vs Đội Xanh).
  - Khán giả vote bằng comment `!1` hoặc `!2`.
  - Quà tặng quy đổi thành điểm Decibel nạp vào cột năng lượng của đội tương ứng.
  - Hiệu ứng pháo hoa và spotlight chiến thắng khi hết bài hát.
- [ ] **Minigame Đoán Tên Bài Hát (Music Trivia)**:
  - Tự động phát 5 giây dạo đầu của một bài hát ngẫu nhiên.
  - Quét comment để vinh danh 3 người đoán trúng đầu tiên kèm phần thưởng ưu tiên bài.
- [ ] **Hệ thống Camera Điện Ảnh (Cinematic Auto-Director)**:
  - Tự động chuyển đổi giữa 4 góc camera: Toàn cảnh phòng, Cận mặt ca sĩ, Góc nhìn từ ghế khán giả, và Góc xoay 360 độ khi có quà lớn.

---

### 🔹 Giai đoạn 4: MC Ảo Bằng AI & Khẩu Hình Nâng Cao (Tuần 7 - 8)
> **Mục tiêu**: Tự động hóa hoàn toàn luồng dẫn dắt livestream mà không cần người thật can thiệp.

- [ ] **AI Host Voice (Giọng đọc tiếng Việt)**:
  - Tích hợp Edge-TTS hoặc VietTTS tạo giọng MC dẫn chương trình tự nhiên.
  - MC tự động: Chào người xem mới vào phòng, đọc to tên bài hát sắp biểu diễn, hô hào cảm ơn khi có người tặng quà.
- [ ] **Khẩu Hình Môi Âm Thanh (Audio-driven Lip-sync)**:
  - Áp dụng kỹ thuật ánh xạ biên độ âm thanh dải tần giọng hát (200Hz - 2500Hz) trực tiếp vào Morph Targets (`viseme_aa`, `viseme_oh`, `viseme_ih`).
- [ ] **Bảng Điều Khiển Streamer (Admin Dashboard)**:
  - Giao diện Web (Next.js / Tailwind) cho streamer: Nút Bỏ qua bài (Skip), Xóa bài spam, Chỉnh âm lượng, Test nhanh các hiệu ứng quà tặng.

---

### 🔹 Giai đoạn 5: Vận Hành Quy Mô Lớn & Thương Mại Hóa (Sau Tuần 8)
- [ ] Tích hợp công cụ tách beat tự động (Vocal Remover / Spleeter) để import nhanh bài hát mới theo trend TikTok.
- [ ] Hỗ trợ nhiều chủ đề phòng hát khác nhau: Phòng Bar Pub EDM, Phòng Trà Acoustic, Sân vận động Concert.
- [ ] Cho phép khán giả tùy biến Avatar cá nhân hóa (kết nối Ready Player Me).

