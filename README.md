# HappyNewYear 2027 — Website Chúc Tết Đinh Mùi

Website chúc Tết phong cách **tranh dân gian nét to kết hợp sơn thủy giấy dó**, chạy trực tiếp tại máy Windows và tự mở đường link HTTPS gửi cho bạn bè qua Cloudflare Tunnel.

## Tính năng chính
1. **Chạy server ngay tại máy & treo trực tiếp**: Node.js + Express nhẹ máy, tự phục hồi khi treo lâu (`start-tet.bat`).
2. **Gửi link HTTPS + QR cho bạn bè**: Tích hợp sẵn Cloudflare Quick Tunnel (`cloudflared`), hỗ trợ gọi tên riêng theo link (`/?to=TenBan`).
3. **Random 1 trong 13 lời chúc**: Dùng cơ chế chia bài công bằng (*Deck Shuffle*) trên server, dễ chỉnh toàn bộ 13 câu trong `data/wishes.json` hoặc trực tiếp tại `/admin`.
4. **Đếm ngược chuẩn giờ Việt Nam (`UTC+7`)**: Đồng bộ đồng hồ trực tiếp từ server + tương tác chạm bầu trời thả đèn ước nguyện trong lúc chờ.
5. **Đúng `00:00:00` giờ VN — Cây Hoa Gạo mọc & nở rộ**: Hoạt cảnh vẽ nét mực to, hoa gạo đỏ rực, chim én, cánh hoa rơi tạo sóng ao sen, linh vật bé Dê Đinh Mùi 2027 & hai em bé áo dài -> tự mở thiệp lời chúc riêng.
6. **Dòng 20–50 ảnh kỷ niệm chạy liên tục**: Chỉ cần copy ảnh vào thư mục `public/photos/` (đã có sẵn 5 ảnh mẫu minh họa), server tự quét và chạy mượt mà 2 tầng parallax, chạm vào ảnh để phóng to.
7. **Gieo quẻ 32 quẻ đa dạng & Rút Lì Xì chuẩn xác suất**:
   - Lắc ống xăm (hỗ trợ bấm nút & lắc điện thoại) với **32 quẻ** kèm thơ và giải quẻ chi tiết 4 mảng.
   - Rút thăm lì xì chuẩn tỷ lệ server-side (`crypto.randomInt`): **5k (15%) · 10k (35%) · 20k (35%) · 50k (15%)**, khóa F5 chống gian lận và cấp **Mã Đối Chiếu** (`LIXI-2027-XXXXXX`).
8. **Pháo hoa sơn mài & Chúc Mừng Năm Mới 2027**: Pháo hoa phản chiếu mặt ao sen, chạm bầu trời để tự bắn thêm, kèm nút **Lưu Thiệp Kỷ Niệm (PNG)** và âm thanh Tết tích hợp sẵn.
9. **Bảng Chủ Nhà nội bộ (`/admin`)**: Khóa chỉ cho mở tại máy chủ `localhost`, theo dõi bạn bè, kiểm tra mã đối chiếu lì xì chống photoshop và sửa nhanh cấu hình/lời chúc.

## Cách chạy nhanh (1-Click)

Double-click file **[start-tet.bat](start-tet.bat)** (hoặc chạy trong PowerShell):

```powershell
.\start-tet.ps1
```

Script sẽ tự khởi chạy server tại `http://localhost:3000`, mở Cloudflare Tunnel và in ra link `https://xxxx.trycloudflare.com` kèm mã QR để gửi ngay cho bạn bè.

## Tùy chỉnh nhanh cho chủ nhà
- **Thêm 20–50 ảnh kỷ niệm**: Thả các file `.jpg`, `.png`, `.webp` vào thư mục `public/photos/` (không cần sửa code, có thể xóa 5 ảnh mẫu đi nếu muốn). *Mẹo mượt cho 20–50 ảnh qua mạng gia đình: nên nén/resize ảnh chiều ngang tầm 1080–1280px (~150–300KB/ảnh) để điện thoại bạn bè mở siêu nhanh.* Tùy chọn đặt chú thích riêng trong `public/photos/captions.json`.
- **Sửa 13 lời chúc**: Mở `http://localhost:3000/admin` hoặc sửa trực tiếp file `data/wishes.json`.
- **Đổi mốc đếm ngược**: Mở `http://localhost:3000/admin` hoặc sửa `targetIso` trong `data/config.json`:
  - Tết Nguyên Đán Đinh Mùi 2027: `2027-02-06T00:00:00+07:00`
  - Tết Dương Lịch 2027: `2027-01-01T00:00:00+07:00`
- **Thêm nhạc Tết riêng (tùy chọn)**: Thả file `music.mp3` vào `public/assets/music.mp3`.
- **Xem thử luồng `00:00:00` ngay lập tức**: Truy cập `http://localhost:3000/?demo=1` trên máy bạn (hoặc dùng link `/?preview=<mã-ngẫu-nhiên>` in ra trong cửa sổ `start-tet.bat` / `/admin` để test trên điện thoại — chế độ xem thử cấp mã `DEMO-2027-XXXXXX` riêng, không làm ảnh hưởng bộ 13 lời chúc thật!).
- **Tắt server sạch sẽ**: Nhấn `Ctrl + C` trong cửa sổ terminal `start-tet.bat`.

## Chạy kiểm thử tự động

```powershell
npm test
```
