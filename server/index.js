import fs from 'node:fs';
import path from 'node:path';
import { createApp } from './app.js';
import { DEFAULT_DATA_DIR } from './paths.js';

function loadConfiguredPort() {
  if (process.env.PORT) {
    const envPort = Number(process.env.PORT);
    if (Number.isInteger(envPort) && envPort > 0 && envPort < 65536) {
      return envPort;
    }
  }
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(DEFAULT_DATA_DIR, 'config.json'), 'utf8'));
    if (Number.isInteger(cfg.port) && cfg.port > 0 && cfg.port < 65536) {
      return cfg.port;
    }
  } catch {
    // Fallback below
  }
  return 3000;
}

const port = loadConfiguredPort();
// Bind strictly to loopback by default (Cloudflare Tunnel proxies to 127.0.0.1 securely).
// Override with HOST=0.0.0.0 only if intentionally exposing directly on LAN.
const host = process.env.HOST || '127.0.0.1';
const { app, store } = createApp();

// Ensure high-entropy previewSecret exists before listening
const cfg = await store.getConfig();

const server = app.listen(port, host, () => {
  console.log(`\n🏮 HappyNewYear 2027 (Đinh Mùi) đang chạy!`);
  console.log(`   ➜ Trang Chúc Tết : http://localhost:${port}`);
  console.log(`   ➜ Xem thử ngay   : http://localhost:${port}/?demo=1`);
  console.log(`   ➜ Bảng Chủ Nhà   : http://localhost:${port}/admin`);
  console.log(`   ➜ Mã xem thử DT  : ${cfg.previewSecret}`);
  console.log(`   ➜ Thư mục ảnh    : public/photos/ (thả 20-50 ảnh vào đây là tự chạy!)\n`);
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
