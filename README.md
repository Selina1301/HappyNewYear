# HappyNewYear 2027 — Website Chúc Tết Đinh Mùi

Website chúc Tết phong cách **tranh dân gian nét to kết hợp sơn thủy giấy dó**, chạy trực tiếp trên máy Windows (Node.js 20+) và mở đường link HTTPS + mã QR gửi cho bạn bè qua Cloudflare Tunnel.

## Trải nghiệm & tính năng chính

1. **Hành trình 4 nhịp "Từ Đêm Đông Đến Bình Minh Xuân" (4-Beat Dark-to-Dawn)**:
   - **Nhịp 1 — Đêm Đông Đếm Ngược (`UTC+7`)**: Đồng bộ đồng hồ trực tiếp từ server, bầu trời đêm tĩnh lặng cho phép chạm để thả đèn trời ước nguyện và ký tên trước để thiệp xuân gọi đúng tên.
   - **Nhịp 2A — `00:00:00` Cây Hoa Gạo Mọc Trong Đêm**: Gốc Hoa Gạo cổ thụ vươn cành trong ánh trăng mờ, thả **lá thư niêm phong sáp phát sáng** nằm nghiêng dưới gốc cây chờ bạn chạm mở.
   - **Nhịp 2B — Chạm Lá Thư, Bình Minh Xuân Bừng Sáng**: Ngay khi chạm phong thư phát sáng, bầu trời chuyển sang bình minh giấy dó vàng ấm; Hoa Gạo bung nở đỏ rực, 3 cây bên bờ phải nở Hoa Đào hồng & Hoa Mai vàng; mẹ vịt dẫn vịt con & 3 chú ếch xanh xuất hiện trên ao sen; **Bộ Ba Dân Gian (Bé Dê 2027, Áo Tấc, Áo Dài)** hiện ra dưới gốc cây và mở bức thư tay chúc Tết cá nhân hóa.
   - **Nhịp 3 — Đêm Hội Pháo Hoa 2027**: Miếu làng, cổng gỗ, cây nêu bừng sáng bên hoa đăng trôi trên mặt nước và pháo hoa sơn mài phản chiếu ao sen; chạm bầu trời để tự bắn thêm pháo hoa và bấm **Lưu thiệp (PNG)** để giữ kỷ niệm.
2. **13 lời chúc chia bài công bằng (*Deck Shuffle*)**: Server chia hết 13 lời chúc không trùng lặp trước khi xáo bộ mới; chỉnh sửa trực tiếp trong `/admin` (lưu tách biệt tại `storage/`) hoặc sửa bộ mặc định trong `data/wishes.json`.
3. **Dải ảnh kỷ niệm đơn chạy liên tục & đung đưa nhẹ theo gió**: Thả 3–50+ ảnh `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`, `.svg` vào `public/photos/` (đã có sẵn 5 ảnh mẫu minh họa). Server tự quét và chạy mượt trên **1 dải ảnh đơn liên tục từ phải sang trái**, hỗ trợ tạm dừng, chạm ảnh phóng to Lightbox và chú thích tùy chọn trong `public/photos/captions.json`.
4. **Gieo quẻ 32 quẻ đầu xuân & Rút Lì Xì chuẩn xác suất server-side**:
   - Lắc ống xăm (bấm nút hoặc lắc điện thoại) với **32 quẻ** kèm thơ và luận giải 4 phương diện (Công danh · Tài lộc · Tình duyên · Sức khỏe).
   - Chọn 1 trong 6 bao lì xì mộc bản với tỷ lệ sinh ngẫu nhiên an toàn trên server (`crypto.randomInt`): **5k (15%) · 10k (35%) · 20k (35%) · 50k (15%)**, chống F5 gian lận, cấp **Mã Đối Chiếu** (`LIXI-2027-XXXXXX`) và nút liên hệ chủ nhà (`contactUrl`) trực tiếp.
5. **Bảng Chủ Nhà nội bộ (`/admin`)**: Khóa chỉ cho truy cập trực tiếp từ `localhost` trên máy chủ nhà (chặn 100% qua link public). Theo dõi danh sách khách, đối chiếu mã nhận lì xì, tùy chỉnh **`hostName`**, **`contactUrl`**, **`targetIso`**, **`previewSecret`**, `forceUnlocked`, `oneDrawPerIp` và 13 lời chúc mà không làm bẩn file mẫu trong `data/`.
6. **Trình khởi chạy Windows cứng hóa (`start-tet.bat` / `start-tet.ps1`)**:
   - Tự kiểm tra Node.js `>= 20`, cài thư viện theo đúng lockfile bằng `npm ci --ignore-scripts --no-fund` khi thiếu `node_modules/`.
   - Kiểm tra cổng bận trước khi chạy, ép chạy ở `NODE_ENV=production` và bind mặc định `HOST=127.0.0.1`.
   - Chặn Windows tự ngủ đông (`SetThreadExecutionState`) và tắt chế độ Console QuickEdit để bấm chuột vào cửa sổ không làm đứng server.
   - Giám sát `/healthz` định kỳ với cơ chế tự phục hồi exponential backoff & ngắt mạch crash-loop (tối đa 5 lần lỗi liên tiếp khi chưa đạt 60 giây ổn định).
   - Xác thực chữ ký số Authenticode (`Cloudflare, Inc.`) của `cloudflared` trước khi chạy; hỗ trợ **Cloudflare Named Tunnel** (`CLOUDFLARE_TUNNEL_TOKEN`) và tự động lùi về **Quick Tunnel** (`*.trycloudflare.com`) kèm mã QR nếu chưa cấu hình token.
   - Không in raw `previewSecret` ra console — chủ nhà mở `http://localhost:<port>/admin` để xem và sao chép link xem thử trên điện thoại.

## Cách chạy nhanh trên Windows (1-Click)

### Lưu ý nếu bạn tải repo dưới dạng file `.zip`

`start-tet.bat` chạy PowerShell với `-ExecutionPolicy RemoteSigned` (thay vì `Bypass`) để đảm bảo an toàn. Nếu bạn tải mã nguồn bằng file ZIP từ trình duyệt, Windows sẽ gắn cờ tải từ Internet (*Mark-of-the-Web*) khiến PowerShell chặn chạy script chưa ký. Hãy mở PowerShell tại thư mục dự án và gỡ chặn một lần duy nhất:

```powershell
Unblock-File .\start-tet.ps1
```

### Khởi chạy server & tunnel

Double-click **[start-tet.bat](start-tet.bat)** hoặc chạy trong PowerShell:

```powershell
.\start-tet.ps1
```

- `start-tet.bat` gọi tường minh `"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0start-tet.ps1"` và chỉ dừng `pause` khi xảy ra lỗi.
- Khi chưa đặt biến `CLOUDFLARE_TUNNEL_TOKEN`, script sẽ tự mở Cloudflare Quick Tunnel và in link `https://xxxx.trycloudflare.com` kèm mã QR.
- Khi đã đặt `$env:CLOUDFLARE_TUNNEL_TOKEN`, script tự chạy **Cloudflare Named Tunnel** với tên miền cố định của bạn.
- Nhấn `Ctrl + C` trong cửa sổ terminal để tắt gọn tunnel và server (đợi đóng kết nối an toàn trước khi dừng).

## Tùy chỉnh nhanh cho chủ nhà

- **Chỉnh tên chủ nhà (`hostName`), link liên hệ nhận lì xì (`contactUrl`), mốc đếm ngược & lời chúc**:
  - Khuyến nghị chỉnh trực tiếp tại `http://localhost:3000/admin`. Thay đổi được lưu vào `storage/config.override.json` (và `storage/wishes.override.json`), giữ nguyên các file mẫu `data/config.json` và `data/wishes.json` sạch sẽ trong Git.
  - Mốc tham khảo:
    - Tết Nguyên Đán Đinh Mùi 2027: `2027-02-06T00:00:00+07:00`
    - Tết Dương Lịch 2027: `2027-01-01T00:00:00+07:00`
- **Thêm 20–50 ảnh kỷ niệm**: Thả các file ảnh vào `public/photos/` (có thể xóa 5 ảnh mẫu). *Mẹo mượt qua mạng gia đình: resize ảnh bề ngang ~1080–1280px (~150–300KB/ảnh) để điện thoại bạn bè tải nhanh.* Tùy chọn đặt chú thích riêng trong `public/photos/captions.json`.
- **Thêm nhạc Tết riêng (tùy chọn)**: Đặt file `music.mp3` vào `public/assets/music.mp3` (file này đã được `.gitignore` để không vô tình đẩy nhạc bản quyền lên Git).
- **Xem thử luồng `00:00:00` trước Giao Thừa**:
  - Trên máy chủ nhà: mở `http://localhost:3000/?demo=1`.
  - Trên điện thoại qua link public: mở `http://localhost:3000/admin` để xem `previewSecret` và mở `https://<link-public>/?preview=<mã>`. Chế độ xem thử cấp mã `DEMO-2027-XXXXXX` riêng, không ảnh hưởng bộ 13 lời chúc và sổ lì xì thật.

## Biến môi trường

Xem mẫu đầy đủ tại **[.env.example](.env.example)** (không commit file `.env` thật hay token thật lên Git):

| Biến | Mặc định | Mô tả |
| --- | --- | --- |
| `PORT` | `3000` | Cổng lắng nghe (`1..65535`). Độ ưu tiên: `PORT` → `storage/config.override.json` → `data/config.json` → `3000`. |
| `HOST` | `127.0.0.1` | Giao diện mạng bind. Giữ `127.0.0.1` khi dùng Cloudflare Tunnel; chỉ đổi `0.0.0.0` khi chủ động mở trong mạng LAN tin cậy. |
| `NODE_ENV` | `production` (khi chạy qua `start-tet.ps1`) | Chế độ vận hành (`production` / `development`). |
| `DATA_DIR` | `./data` | Ghi đè thư mục dữ liệu gốc (`config.json`, `wishes.json`, `fortunes.json`). |
| `STORAGE_DIR` | `./storage` | Ghi đè thư mục lưu trạng thái runtime (`state.json`, `config.override.json`, `backups/`). |
| `PHOTOS_DIR` | `./public/photos` | Ghi đè thư mục quét ảnh kỷ niệm. |
| `CLOUDFLARE_TUNNEL_TOKEN` | *(trống)* | Token Cloudflare Named Tunnel. Để trống để dùng Quick Tunnel (`*.trycloudflare.com`). |

## Vận hành, sao lưu & khôi phục

Xem sổ tay vận hành chi tiết tại **[OPERATIONS.md](OPERATIONS.md)** (checklist đêm Giao Thừa, chuyển đổi Named Tunnel ↔ Quick Tunnel, khôi phục `storage/backups/state-*.json`, rollback mã nguồn an toàn không mất dữ liệu `storage/`, và mở khóa khẩn cấp `forceUnlocked`).

## Kiểm thử tự động

Yêu cầu **Node.js >= 20**:

```powershell
npm ci --ignore-scripts --no-fund
npm test
```
