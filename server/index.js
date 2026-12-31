import { createApp } from './app.js';

function resolvePort(cfg) {
  if (process.env.PORT) {
    const envPort = Number(process.env.PORT);
    if (Number.isInteger(envPort) && envPort > 0 && envPort < 65536) {
      return envPort;
    }
  }
  if (Number.isInteger(cfg?.port) && cfg.port > 0 && cfg.port < 65536) {
    return cfg.port;
  }
  return 3000;
}

function maskPreviewSecret(secret) {
  if (typeof secret !== 'string' || secret.length < 8) {
    return 'Xem mã bí mật tại /admin';
  }
  return `${secret.slice(0, 4)}…${secret.slice(-4)} (xem đầy đủ tại /admin)`;
}

const { app, store } = createApp();

// Reuse store.getConfig() (ensures previewSecret exists in storage/config.override.json without touching data/config.json)
const cfg = await store.getConfig();
const port = resolvePort(cfg);
// Bind strictly to loopback by default (Cloudflare Tunnel proxies to 127.0.0.1 securely).
// Override with HOST=0.0.0.0 only if intentionally exposing directly on LAN.
const host = process.env.HOST || '127.0.0.1';

const server = app.listen(port, host, () => {
  console.log(`\n🏮 HappyNewYear 2027 (Đinh Mùi) đang chạy!`);
  console.log(`   ➜ Trang Chúc Tết : http://localhost:${port}`);
  console.log(`   ➜ Xem thử ngay   : http://localhost:${port}/?demo=1`);
  console.log(`   ➜ Bảng Chủ Nhà   : http://localhost:${port}/admin`);
  console.log(`   ➜ Mã xem thử DT  : ${maskPreviewSecret(cfg.previewSecret)}`);
  console.log(`   ➜ Thư mục ảnh    : public/photos/ (thả 20-50 ảnh vào đây là tự chạy!)\n`);
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

let shuttingDown = false;
async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  const deadline = setTimeout(() => {
    console.error(`[Shutdown] Timeout waiting for graceful shutdown (${signal}), forcing exit.`);
    process.exit(exitCode || 1);
  }, 5_000);
  deadline.unref();

  try {
    if (server.listening) {
      await new Promise((resolve) => {
        server.close(() => resolve());
        if (typeof server.closeIdleConnections === 'function') {
          server.closeIdleConnections();
        }
      });
    }
    await store.flush();
  } catch (err) {
    console.error('[Shutdown Error]', err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    exitCode = exitCode || 1;
  } finally {
    clearTimeout(deadline);
    process.exit(exitCode);
  }
}

server.on('error', (err) => {
  console.error('[HTTP Server Error]', err instanceof Error ? `${err.name}: ${err.message}` : String(err));
  void shutdown('server.error', 1);
});

process.on('SIGINT', () => {
  void shutdown('SIGINT', 0);
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM', 0);
});
process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason));
});
process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err instanceof Error ? `${err.name}: ${err.message}` : String(err));
  void shutdown('uncaughtException', 1);
});
