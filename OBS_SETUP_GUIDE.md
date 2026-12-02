# 🎬 Hướng Dẫn Cấu Hình OBS Studio & Phát Sóng TikTok LIVE

Tài liệu này hướng dẫn cách kết nối giao diện 3D của **Virtual Karaoke World** vào **OBS Studio** hoặc **TikTok LIVE Studio**, cấu hình luồng âm thanh hai chiều và tối ưu hóa hiệu năng đạt chuẩn 60 FPS ổn định.

---

## 1. THIẾT LẬP ĐỘ PHÂN GIẢI LIVESTREAM DỌC (9:16)

Để nội dung hiển thị tràn màn hình điện thoại mà không bị 2 dải đen hai bên:

1. Mở **OBS Studio** -> Vào menu **Settings (Cài đặt)** -> Chọn tab **Video**.
2. Thiết lập các thông số sau:
   - **Base (Canvas) Resolution**: `1080x1920` (nhập tay vào ô trống).
   - **Output (Scaled) Resolution**: `1080x1920`.
   - **Downscale Filter**: `Bicubic` hoặc `Lanczos`.
   - **Common FPS Values**: `60` (hoặc `30` nếu máy tính cấu hình văn phòng).
3. Nhấn **Apply** -> **OK**.

---

## 2. THÊM NGUỒN PHÒNG HÁT 3D (BROWSER SOURCE)

1. Trong bảng **Sources (Nguồn)** ở giao diện chính của OBS, nhấn dấu `+` -> Chọn **Browser (Trình duyệt)**.
2. Đặt tên nguồn: `Virtual_Karaoke_Stage`.
3. Điền các thuộc tính như sau:
   - **URL**: `http://localhost:3000/stage` (hoặc domain nếu chạy trên máy chủ VPS).
   - **Width**: `1080`
   - **Height**: `1920`
   - **FPS**: `60`
   - **Custom CSS**: Xóa toàn bộ nội dung hoặc để trống.
   - **Tích chọn**: 
     - ✅ *Control audio via OBS (Kiểm soát âm thanh qua OBS)*.
     - ✅ *Shutdown source when not visible*.
     - ✅ *Refresh browser when scene becomes active*.
4. Nhấn **OK**.

> 💡 **Mẹo Tối Ưu Tốc Độ:**
> Vào **Settings -> Advanced -> Sources**: Tích chọn **Enable Browser Source Hardware Acceleration (Kích hoạt tăng tốc phần cứng cho trình duyệt)** và khởi động lại OBS. Điều này giúp card đồ họa (GPU) gánh tải render 3D cho Three.js thay vì làm nghẽn CPU.

---

## 3. CẤU HÌNH ĐƯỜNG TIẾNG (AUDIO PIPELINE)

Livestream Karaoke yêu cầu âm thanh beat nhạc và giọng MC ảo phải truyền trực tiếp vào live rõ ràng mà không bị dội âm (Echo):

```
[Virtual Karaoke Web Engine]
           │
           ▼ (Web Audio API)
[OBS Browser Source: Virtual_Karaoke_Stage]
           │
           ├──> Audio Mixer trong OBS (Âm lượng chuẩn: -3dB đến -6dB)
           │
           └──> Monitor & Output (Nghe kiểm âm qua tai nghe streamer)
```

### Các bước kiểm tra âm thanh trong OBS:
1. Trong mục **Audio Mixer**, bạn sẽ thấy thanh âm thanh `Virtual_Karaoke_Stage`.
2. Bấm vào biểu tượng **bánh răng cài đặt (⚙️)** của nguồn này -> Chọn **Advanced Audio Properties**.
3. Tại dòng `Virtual_Karaoke_Stage`, cột **Audio Monitoring**:
   - Chọn **Monitor and Output** (để vừa nghe được tiếng nhạc qua tai nghe, vừa phát ra luồng livestream).

---

## 4. KẾT NỐI VÀO TIKTOK LIVE

Có 2 cách phát luồng từ OBS lên TikTok:

### Cách 1: Sử dụng Khóa Luồng RTMP (Khuyên Dùng)
Nếu tài khoản TikTok của bạn đã được mở quyền cấp **Server URL & Stream Key**:
1. Trên TikTok Live Studio / TikTok Web, nhấn **Go LIVE** -> Chọn lấy **Server URL** và **Stream Key**.
2. Trong OBS -> **Settings** -> **Stream**:
   - **Service**: Chọn `Custom...`
   - **Server**: Dán URL từ TikTok cung cấp.
   - **Stream Key**: Dán khóa luồng từ TikTok.
3. Nhấn **Start Streaming**.

### Cách 2: Sử dụng OBS Virtual Camera sang TikTok LIVE Studio
Nếu bạn dùng phần mềm chính thức **TikTok LIVE Studio**:
1. Trong OBS, nhấn nút **Start Virtual Camera (Bắt đầu Máy ảo Camera)**.
2. Mở ứng dụng **TikTok LIVE Studio**.
3. Thêm nguồn: Chọn **Camera** -> Chọn thiết bị là **OBS Virtual Camera**.
4. Thêm nguồn âm thanh: Sử dụng **VB-Audio Virtual Cable** để truyền tiếng từ OBS sang TikTok Live Studio.

---

## 5. BẢNG THÔNG SỐ ENCODER ĐỀ XUẤT (BITRATE & CODEC)

Vào **Settings -> Output** (chế độ **Advanced**):

| Thuộc tính | Card NVIDIA (NVENC) | Card AMD (AMF) | CPU (x264) |
| :--- | :--- | :--- | :--- |
| **Video Encoder** | `NVIDIA NVENC H.264` | `AMD HW H.264` | `x264` |
| **Rate Control** | `CBR` | `CBR` | `CBR` |
| **Bitrate** | `4500 - 6000 Kbps` | `4500 - 6000 Kbps` | `3500 - 4500 Kbps` |
| **Keyframe Interval** | `2 s` | `2 s` | `2 s` |
| **Preset** | `P5: Slow (Good Quality)` | `Quality` | `veryfast` |
| **Audio Bitrate** | `192 Kbps` | `192 Kbps` | `192 Kbps` |

---

## 6. XỬ LÝ SỰ CỐ THƯỜNG GẶP (TROUBLESHOOTING)

- **Trang 3D bị màn hình đen khi mở Browser Source**:
  - Kiểm tra xem server Node.js & Frontend đã chạy chưa (`npm run dev`).
  - Mở trình duyệt Chrome gõ `http://localhost:3000/stage` xem có hiển thị được không.
- **Nhạc bị giật hoặc đứt quãng**:
  - Giảm bitrate video xuống 3500 Kbps.
  - Tắt bớt các tab Chrome và ứng dụng nặng đang chạy ngầm.
- **Khẩu hình nhân vật không cử động theo nhạc**:
  - Đảm bảo nguồn nhạc đang phát qua AudioContext đã khởi tạo (click chuột vào màn hình ít nhất 1 lần để vượt qua chính sách Autoplay Policy của trình duyệt).

