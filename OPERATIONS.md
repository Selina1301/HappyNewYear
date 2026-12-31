# Sổ Tay Vận Hành — HappyNewYear 2027 (`OPERATIONS.md`)

Tài liệu vận hành cho đêm Giao Thừa: checklist trước giờ G, chuyển đổi dự phòng Cloudflare Tunnel, khôi phục bản sao lưu sổ lì xì, rollback mã nguồn an toàn và mở khóa khẩn cấp.

---

## 1. Checklist Trước Giờ G (Live Tết Checklist)

### T-24 giờ (Chuẩn bị nội dung & kiểm thử)
- [ ] Xác nhận Node.js `>= 20` (`node -v`) và `cloudflared` chính hãng (`winget install Cloudflare.cloudflared`).
- [ ] Nếu tải mã nguồn bằng file ZIP, chạy một lần: `Unblock-File .\start-tet.ps1`.
- [ ] Cài thư viện khóa phiên bản và chạy toàn bộ test:
  ```powershell
  npm ci --ignore-scripts --no-fund
  npm test
  ```
- [ ] Kiểm tra ảnh trong `public/photos/` (nên tối ưu ~1080–1280px, ~150–300KB/ảnh) và chú thích `public/photos/captions.json` (nếu dùng).
- [ ] Nếu có nhạc nền riêng, đặt `public/assets/music.mp3` (đã được `.gitignore`).
- [ ] Chạy `.\start-tet.ps1`, mở `http://localhost:3000/admin` và kiểm tra:
  - `targetIso` đúng mốc giờ Việt Nam (`2027-02-06T00:00:00+07:00` cho Tết Âm 2027).
  - `hostName` và `contactUrl` (link Facebook/Zalo/Messenger nhận lì xì) chính xác.
  - `oneDrawPerIp`: **tắt** nếu nhiều bạn bè/gia đình dùng chung Wi-Fi; **bật** nếu muốn giới hạn 1 lượt/IP.
  - `forceUnlocked`: **tắt** trước Giao Thừa.
- [ ] Chạy thử đầy đủ 4 nhịp trên điện thoại bằng link `/?preview=<previewSecret>` (lấy mã trong `/admin`).

### T-1 giờ (Sẵn sàng phát link)
- [ ] Trong `http://localhost:3000/admin`, bấm **Xóa toàn bộ dữ liệu test** để làm sạch sổ khách & bộ chia 13 lời chúc trước khi gửi bạn bè.
- [ ] Cắm sạc nguồn AC cho máy tính Windows (dù `start-tet.ps1` đã chặn ngủ đông tự động, vẫn nên cắm sạc và tắt hẹn giờ Windows Update).
- [ ] Khởi động chính thức bằng `start-tet.bat` hoặc `.\start-tet.ps1`.
- [ ] Xác minh health check trả HTTP `200`:
  ```powershell
  Invoke-WebRequest http://127.0.0.1:3000/healthz -UseBasicParsing
  ```
- [ ] Mở link public trên mạng 4G/5G điện thoại kiểm tra:
  - Trang đếm ngược tải nhanh, đúng giờ `UTC+7`.
  - Truy cập `https://<link-public>/admin` bị chặn (`403`).

### Khoảnh khắc `00:00:00` & Sau Giao Thừa
- [ ] Giữ cửa sổ terminal `start-tet.bat` mở liên tục (đã tắt QuickEdit nên bấm nhầm vào cửa sổ không làm treo server).
- [ ] Theo dõi sổ đối chiếu mã `LIXI-2027-XXXXXX` tại `http://localhost:3000/admin` khi bạn bè gửi ảnh phiếu lộc.
- [ ] Sau sự kiện, lưu dự phòng thư mục `storage/` trước khi tắt máy hoặc dọn dẹp.

---

## 2. Cloudflare Named Tunnel vs Quick Tunnel & Failover

`start-tet.ps1` luôn xác thực chữ ký số Authenticode (`Valid`, chủ thể `CN="Cloudflare, Inc."`) của `cloudflared.exe` (ưu tiên đường dẫn cố định `Program Files\cloudflared\cloudflared.exe` và `Program Files (x86)\cloudflared\cloudflared.exe` trước `PATH`).

### Chạy Named Tunnel (Khuyến nghị — link cố định, không đổi khi restart)
1. Tạo Tunnel trong **Cloudflare Zero Trust → Networks → Tunnels**, trỏ Public Hostname tới `http://127.0.0.1:3000`.
2. Gán token chỉ trong phiên PowerShell hiện tại (tuyệt đối **không** commit token vào Git hay `.env`):
   ```powershell
   $env:CLOUDFLARE_TUNNEL_TOKEN = "<paste-token-from-cloudflare-dashboard>"
   .\start-tet.ps1
   ```
3. Script tự chạy `cloudflared tunnel run --no-autoupdate --token ...` mà không in giá trị token ra console.

### Chạy Quick Tunnel (Mặc định — miễn phí, không cần tên miền)
- Không đặt `CLOUDFLARE_TUNNEL_TOKEN` (hoặc xóa trong phiên hiện tại) rồi chạy `start-tet.bat` / `.\start-tet.ps1`.
- Script tự mở `cloudflared tunnel --url http://127.0.0.1:<port> --no-autoupdate`, in URL `https://<random>.trycloudflare.com` và mã QR.

### Quy trình Failover nhanh khi Tunnel gặp sự cố
- **Named Tunnel lỗi / hết hạn token → chuyển sang Quick Tunnel ngay**:
  1. Nhấn `Ctrl + C` để tắt sạch phiên hiện tại.
  2. Xóa biến token trong PowerShell:
     ```powershell
     Remove-Item Env:CLOUDFLARE_TUNNEL_TOKEN -ErrorAction SilentlyContinue
     .\start-tet.ps1
     ```
  3. Lấy link `https://xxxx.trycloudflare.com` mới + mã QR gửi lại nhóm bạn bè.
- **Quick Tunnel bị ngắt kết nối giữa chừng**:
  1. Nhấn `Ctrl + C` (server sẽ đóng an toàn, giữ nguyên `storage/state.json`).
  2. Chạy lại `start-tet.bat` để cấp URL `trycloudflare.com` mới và gửi lại cho bạn bè. Toàn bộ dữ liệu lời chúc, quẻ và mã lì xì đã rút vẫn giữ nguyên.

---

## 3. Khôi Phục Dữ Liệu Từ `storage/backups/state-*.json`

Thư mục `storage/` chứa toàn bộ dữ liệu runtime (đã tách khỏi Git):
- `storage/state.json`: Bộ chia lời chúc (`wishDeck`) và sổ khách/quẻ/mã lì xì (`visitors`).
- `storage/config.override.json` / `storage/wishes.override.json`: Tùy chỉnh lưu từ `/admin`.
- `storage/backups/state-*.json`: Các bản sao lưu trạng thái tự động.

### Các bước khôi phục an toàn (Zero Data Loss)
1. **Dừng server sạch sẽ**: Nhấn `Ctrl + C` trong cửa sổ `start-tet.bat` và đợi tiến trình Node thoát hẳn.
2. **Liệt kê các bản sao lưu mới nhất**:
   ```powershell
   Get-ChildItem .\storage\backups\state-*.json | Sort-Object LastWriteTime -Descending | Select-Object -First 10 Name, Length, LastWriteTime
   ```
3. **Kiểm tra file sao lưu hợp lệ trước khi ghi đè**:
   ```powershell
   $backup = ".\storage\backups\state-YYYYMMDD-HHMMSS.json"
   node -e "const d = JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8')); console.log('OK visitors:', Object.keys(d.visitors || {}).length)" $backup
   ```
4. **Sao lưu tạm file `state.json` hiện tại (nếu có) rồi khôi phục**:
   ```powershell
   if (Test-Path .\storage\state.json) {
     Copy-Item .\storage\state.json ".\storage\state.before-restore.bak" -Force
   }
   Copy-Item $backup .\storage\state.json -Force
   ```
5. **Khởi động lại & kiểm chứng**:
   - Chạy `.\start-tet.ps1`.
   - Kiểm tra `Invoke-WebRequest http://127.0.0.1:3000/healthz -UseBasicParsing` trả `200`.
   - Mở `http://localhost:3000/admin` và xác nhận số lượng khách + mã `LIXI-2027-XXXXXX` đã phục hồi đầy đủ.

---

## 4. Rollback Mã Nguồn An Toàn (Không Đụng `storage/`)

> **Cảnh báo:** Trong quá trình rollback, **TUYỆT ĐỐI KHÔNG** chạy `git clean -fd`, `git clean -fdx` hoặc xóa thư mục `storage/` và `public/photos/`. Các file trong `storage/` là dữ liệu thật của sự kiện!

1. **Dừng server & tunnel**: Nhấn `Ctrl + C` trong cửa sổ launcher.
2. **Chụp bản dự phòng `storage/` ra ngoài repo** (tầng an toàn kép):
   ```powershell
   Copy-Item -Recurse -Force .\storage "..\HappyNewYear-storage-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
   ```
3. **Chuyển mã nguồn về tag/commit ổn định trước đó**:
   ```powershell
   git status --short
   git checkout <release-tag-hoac-commit>
   ```
4. **Đồng bộ lại thư viện khóa theo đúng lockfile của bản rollback**:
   ```powershell
   npm ci --ignore-scripts --no-fund
   ```
5. **Kiểm tra nhanh trước khi mở lại cho khách**:
   ```powershell
   npm test
   ```
6. **Khởi động lại & xác minh**:
   - Chạy `start-tet.bat` hoặc `.\start-tet.ps1`.
   - Xác minh `GET http://127.0.0.1:3000/healthz` trả HTTP `200` và `http://localhost:3000/admin` vẫn hiển thị đầy đủ dữ liệu từ `storage/state.json`.

---

## 5. Mở Khóa Khẩn Cấp (`forceUnlocked` Override)

Dùng khi cần bỏ qua đồng hồ đếm ngược ngay lập tức cho toàn bộ khách (ví dụ: muốn mở sớm cho buổi tiệc gia đình hoặc sự cố lệch mốc giờ).

### Cách 1 — Qua Bảng Chủ Nhà `/admin` (Khuyến nghị, không cần restart)
1. Mở `http://localhost:3000/admin` trên máy chủ nhà.
2. Tích chọn **"Mở khóa ngay cho tất cả bạn bè (bỏ qua đếm ngược)"** (`forceUnlocked`).
3. Bấm **Lưu cấu hình** (server ghi thẳng vào `storage/config.override.json` và áp dụng tức thì).

### Cách 2 — Sửa trực tiếp `storage/config.override.json` (Khi không mở được giao diện `/admin`)
Chạy lệnh PowerShell sau để cập nhật an toàn mà vẫn giữ nguyên các trường cấu hình khác:

```powershell
$p = ".\storage\config.override.json"
$cfg = if (Test-Path $p) { Get-Content $p -Raw -Encoding UTF8 | ConvertFrom-Json } else { [pscustomobject]@{} }
$cfg | Add-Member -NotePropertyName forceUnlocked -NotePropertyValue $true -Force
$cfg | ConvertTo-Json -Depth 10 | Set-Content $p -Encoding UTF8
```

Xác minh hiệu lực:
```powershell
(Invoke-WebRequest http://127.0.0.1:3000/api/time -UseBasicParsing).Content
```
(Kiểm tra `"isUnlocked":true` trong JSON trả về.)

### Hoàn tác mở khóa khẩn cấp
Bỏ tích `forceUnlocked` tại `http://localhost:3000/admin` và bấm **Lưu cấu hình** (hoặc đặt `forceUnlocked` về `false` trong `storage/config.override.json`).

---

## 6. Xử Lý Sự Cố Thường Gặp

| Triệu chứng | Nguyên nhân & Cách xử lý |
| --- | --- |
| `[LOI] Cong 127.0.0.1:3000 dang bi chiem` | Đã có phiên server cũ hoặc ứng dụng khác dùng cổng `3000`. Kiểm tra PID bằng `netstat -ano \| findstr :3000` để tắt, hoặc đổi cổng tạm thời: `$env:PORT = 3001; .\start-tet.ps1`. |
| PowerShell báo chặn chạy `start-tet.ps1` (`RemoteSigned`) | File tải từ Internet còn gắn cờ *Mark-of-the-Web*. Chạy `Unblock-File .\start-tet.ps1` rồi chạy lại `start-tet.bat`. |
| `[CANH BAO BAO MAT] Tu choi chay cloudflared` | File `cloudflared.exe` không có chữ ký số hợp lệ của `Cloudflare, Inc.`. Gỡ bản không rõ nguồn gốc và cài lại bản chính hãng bằng `winget install Cloudflare.cloudflared`. |
| Circuit breaker dừng sau 5 lần crash | Node server sập/treo `/healthz` liên tiếp 5 lần (chưa duy trì được 60 giây ổn định). Đọc thông báo lỗi cuối cùng của Node trong cửa sổ terminal hoặc chạy `node server/index.js` để xem stack trace chi tiết trước khi mở lại. |
| File log tunnel tăng lớn khi chạy lâu | `start-tet.ps1` tự tạo file log tạm bằng `GetTempFileName()`, tự cắt gọn khi vượt `5 MB` và tự xóa sạch khi thoát. |
