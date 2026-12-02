# 🎯 Hướng Dẫn Tương Tác & Bản Đồ Sự Kiện TikTok LIVE

Tài liệu này định nghĩa chi tiết cách chuyển đổi các hành động của người xem trên TikTok LIVE thành các hiệu ứng hình ảnh, âm thanh và sự kiện tương tác trong thế giới 3D của **Virtual Karaoke World**.

---

## 1. HỆ THỐNG LỆNH CHAT (CHAT COMMANDS)

Hệ thống phân tích cú pháp comment của người xem theo thời gian thực:

| Lệnh Chat | Ý Nghĩa | Điều Kiện & Giới Hạn | Phản Xạ Trong Phòng Hát 3D |
| :--- | :--- | :--- | :--- |
| `!hat [tên bài]`<br>`!song [tên bài]` | Đăng ký bài hát vào hàng chờ | - Mỗi người tối đa 1 bài trong hàng đợi.<br>- Cooldown: 30s giữa các lần gõ.<br>- Bài hát phải có trong kho catalog hoặc được AI tìm kiếm. | - Tên bài xuất hiện ở thanh HUD bên dưới.<br>- Avatar người yêu cầu hiển thị kế bên tên bài.<br>- MC Ảo đọc lời cảm ơn. |
| `!vote 1`<br>`!vote 2` | Bình chọn bài tiếp theo hoặc chọn phe PK | - Chỉ hợp lệ khi đang mở phiên bình chọn.<br>- Mỗi tài khoản được 1 lượt vote. | - Cột năng lượng trên màn hình LED nhảy số realtime.<br>- Khán giả Chibi giơ cờ/lightstick theo màu đã chọn. |
| `!huy` | Hủy bài hát của chính mình khỏi hàng chờ | - Chỉ người yêu cầu bài đó mới được hủy. | - Xóa bài khỏi danh sách, dồn bài phía sau lên. |
| `!ds` | Xem vị trí bài hát của mình | - Gửi lệnh qua chat. | - Bot hiển thị badge: *"Bài của bạn đang ở vị trí #3"*. |

---

## 2. PHÂN CẤP QUÀ TẶNG & HIỆU ỨNG 3D (GIFT TIERS)

Quà tặng TikTok được phân làm 4 cấp độ để kích thích lòng tự hào của người xem:

```
+------------------------------------------------------------------------+
| TIER 4: MEGA SUPREME (> 500 Xu)                                        |
| -> Stage Takeover: Lên sân khấu song ca, Camera 360, Pháo hoa cực đại  |
+------------------------------------------------------------------------+
| TIER 3: VIP HIGHLIGHT (100 - 499 Xu)                                   |
| -> Ngồi ghế Sofa VIP, Spotlight riêng, Ghim bài lên vị trí kế tiếp     |
+------------------------------------------------------------------------+
| TIER 2: SPECIAL EFFECT (10 - 99 Xu)                                    |
| -> Đẩy bài lên Priority Queue, Bắn pháo giấy Confetti, Đổi màu LED    |
+------------------------------------------------------------------------+
| TIER 1: CHEER SPARKS (< 10 Xu)                                         |
| -> Bắn bong bóng tim Neon, Khán giả vẫy lightstick nhiệt tình         |
+------------------------------------------------------------------------+
```

### Chi tiết từng cấp độ:

### Tier 1: Cheer Sparks (< 10 xu - Hoa hồng, Cây kem, Ngón tay cái...)
- **Hiệu ứng 3D**:
  - Xuất hiện chùm 5-10 bong bóng neon bay từ sàn lên trần.
  - Toàn bộ khán giả 3D giơ cao gậy lightstick lắc lư mạnh trong 3 giây.
- **HUD**: Góc phải hiện thông báo nhỏ: `@[Tên] vừa gửi 🌹 x1`.

### Tier 2: Special Effect (10 - 99 xu - Nước hoa, Vương miện nhỏ, Trái tim...)
- **Hiệu ứng 3D**:
  - Dải đèn LED ziczac viền phòng đổi sang màu tím/vàng neon trong 5 giây.
  - Pháo giấy kim tuyến (Confetti Particle) nổ 2 bên bục sân khấu.
  - Ca sĩ chính tạm dừng 1 nhịp cúi đầu chào cảm ơn.
- **Đặc quyền Hàng chờ**: Bài hát của người tặng (nếu có) được gắn huy hiệu ⭐ **ƯU TIÊN (Priority)** và tự động nhảy lên trước các bài hát thường.

### Tier 3: VIP Highlight (100 - 499 xu - Thiên nga, Tàu ngầm, Hộp nhạc...)
- **Hiệu ứng 3D**:
  - **Cấp ghế Sofa VIP**: Avatar TikTok của người tặng được tự động gán vào 1 trong 4 ghế Sofa VIP hai bên sân khấu (thay thế người có điểm thấp nhất).
  - Một đèn Spotlight riêng biệt chiếu thẳng vào vị trí ngồi của nhân vật này.
  - Nhân vật VIP có hoạt ảnh nâng ly chúc mừng.
- **Đặc quyền Hàng chờ**: Bài hát được ghim vào vị trí **Kế Tiếp (Next Song)** ngay sau bài đang phát.

### Tier 4: Mega Supreme (> 500 xu - Lâu đài, Sư tử, Vũ trụ, Xe thể thao...)
- **Hiệu ứng 3D - Stage Takeover**:
  - Âm nhạc chuyển sang hiệu ứng bass-drop, hệ thống đèn toàn phòng vụt tắt rồi bùng nổ hiệu ứng Strobe Light hoàng kim.
  - Avatar 3D của người tặng xuất hiện trực tiếp trên sân khấu trung tâm, cầm micro đứng cạnh ca sĩ chính.
  - Camera kích hoạt chế độ **Cinematic 360 Orbit**: Xoay vòng quanh sân khấu quay cận cảnh 2 nhân vật song ca.
  - Pháo sáng (Pyro Sparks) phun trào từ sàn sân khấu kéo dài 10 giây.
- **Âm thanh & AI Host**:
  - MC Ảo ngắt lời giới thiệu trang trọng: *"Chào mừng ĐẠI GIA [Tên] đã thống trị sân khấu đêm nay!"*
  - Tên người tặng được vinh danh bằng chữ 3D khổng lồ treo lơ lửng trên trần phòng.

---

## 3. THAO TÁC THẢ TIM (LIKE / TAP MÀN HÌNH)

- **Cơ chế gom luồng (Throttling & Batching)**:
  - Khi có hàng trăm người tap màn hình cùng lúc, hệ thống không tạo hạt riêng lẻ cho từng like (tránh lag giật).
  - Cứ mỗi **50 lượt like được gom lại**, hệ thống sẽ kích hoạt một làn sóng hiệu ứng:
    1. Đèn sàn nhảy chớp sáng theo chu kỳ.
    2. Cụm hạt tim neon bay lên từ khán đài.
    3. Thanh **Hype Bar** ở góc trên màn hình tăng dần. Khi Hype Bar đầy 100%, một cơn mưa quà ảo (Virtual Drop) tự động nổ ra.

---

## 4. QUY TẮC BẢO VỆ & CHỐNG PHÁ HOẠI (SAFETY & MODERATION)

1. **Bộ lọc từ khóa tiêu cực**:
   - Mọi comment chứa từ ngữ thô tục, phản cảm, xúc phạm hoặc vi phạm tiêu chuẩn cộng đồng TikTok sẽ bị loại bỏ ngay tại tầng Ingestion của Backend.
2. **Blacklist User**:
   - Nếu một tài khoản cố tình spam lệnh lỗi liên tục quá 5 lần trong 1 phút, hệ thống sẽ tạm khóa lệnh của tài khoản đó trong 10 phút.
3. **Giới hạn độ dài hàng chờ (Queue Cap)**:
   - Hàng chờ thường nhận tối đa **15 bài hát**. Khi hàng chờ đầy, MC Ảo sẽ thông báo: *"Hàng chờ đang kín chỗ, mọi người hãy chờ lượt tiếp theo nhé!"*.
   - Chỉ có người tặng quà Tier 2 trở lên mới có thể gửi bài vào hàng chờ khi đã đầy.

