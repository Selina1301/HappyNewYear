import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import {
  captionFromFilename,
  isSafePhotoFilename,
  resolveRuntimePaths
} from './paths.js';
import {
  createRateLimiter,
  createVisitorCookieMiddleware,
  getClientIp,
  isDirectLocalhostRequest,
  requireLocalHostOnly,
  requireSameOriginMutation,
  securityHeadersMiddleware
} from './middleware.js';
import { LIXI_TIERS, safeEqualString } from './rng.js';
import {
  CapacityError,
  ValidationError,
  createStore,
  isValidIsoWithTimezone
} from './store.js';

const MEDIA_CACHE_TTL_MS = 5_000;
const NO_CACHE_STATIC_EXTS = new Set(['.html', '.htm', '.css', '.js', '.mjs']);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function createApp(options = {}) {
  const runtimePaths = resolveRuntimePaths();
  const dataDir = options.dataDir || runtimePaths.dataDir;
  const storageDir = options.storageDir || runtimePaths.storageDir;
  const publicDir = options.publicDir || runtimePaths.publicDir;
  const viewsDir = options.viewsDir || runtimePaths.viewsDir;
  const photosDir = options.photosDir || runtimePaths.photosDir;
  const assetsDir = options.assetsDir || runtimePaths.assetsDir;
  const nowFn = options.nowFn || (() => Date.now());

  const store = createStore({
    dataDir,
    storageDir,
    nowFn,
    maxVisitors: options.maxVisitors
  });

  const app = express();
  const readRateLimit = createRateLimiter({ windowMs: 60_000, max: 300 });
  const writeRateLimit = createRateLimiter({ windowMs: 60_000, max: 60 });
  const visitorCookie = createVisitorCookieMiddleware({
    getHmacKey: () => store.getCookieSecret()
  });

  const jsonParser16kb = express.json({ limit: '16kb' });
  const jsonParser256kb = express.json({ limit: '256kb' });

  let photosCache = null;
  let musicCache = null;

  function invalidateMediaCaches() {
    photosCache = null;
    musicCache = null;
  }

  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);

  // Unthrottled, cookie-free liveness & readiness probes
  app.get('/healthz', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      status: 'ok',
      uptimeSec: Math.floor(process.uptime())
    });
  });

  app.get('/readyz', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const [config, wishes, fortunes] = await Promise.all([
        store.getConfig(),
        store.getWishes(),
        store.getFortunes()
      ]);
      if (!config || !Array.isArray(wishes) || wishes.length === 0 || !Array.isArray(fortunes) || fortunes.length === 0) {
        return res.status(503).json({ ok: false, status: 'not_ready' });
      }
      return res.json({ ok: true, status: 'ready' });
    } catch {
      return res.status(503).json({ ok: false, status: 'not_ready' });
    }
  });

  // Global 16kb JSON body limit; allow 256kb ONLY on /api/admin/wishes
  app.use((req, res, next) => {
    if (req.path === '/api/admin/wishes' || req.path === '/api/admin/wishes/') {
      return jsonParser256kb(req, res, next);
    }
    return jsonParser16kb(req, res, next);
  });

  async function listPhotos({ bypassCache = false } = {}) {
    const now = Date.now();
    if (!bypassCache && photosCache && now < photosCache.expiresAt) {
      return photosCache.value;
    }

    let entries = [];
    try {
      entries = await fs.readdir(photosDir, { withFileTypes: true });
    } catch (err) {
      if (err && err.code === 'ENOENT') {
        photosCache = { value: [], expiresAt: now + MEDIA_CACHE_TTL_MS };
        return [];
      }
      throw err;
    }

    let customCaptions = {};
    try {
      const raw = await fs.readFile(path.join(photosDir, 'captions.json'), 'utf8');
      const parsed = JSON.parse(raw);
      if (isPlainObject(parsed)) {
        customCaptions = parsed;
      }
    } catch {
      customCaptions = {};
    }

    const safeNames = entries
      .filter((entry) => entry.isFile() && isSafePhotoFilename(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' }));

    const photos = await Promise.all(
      safeNames.map(async (name, index) => {
        let mtimeMs = 0;
        try {
          const st = await fs.stat(path.join(photosDir, name));
          mtimeMs = Math.floor(st.mtimeMs);
        } catch {
          mtimeMs = 0;
        }
        const customCap = Object.hasOwn(customCaptions, name) && typeof customCaptions[name] === 'string'
          ? customCaptions[name].trim()
          : '';
        return {
          index: index + 1,
          name,
          url: `/photos/${encodeURIComponent(name)}?v=${mtimeMs}`,
          caption: customCap || captionFromFilename(name)
        };
      })
    );

    photosCache = { value: photos, expiresAt: now + MEDIA_CACHE_TTL_MS };
    return photos;
  }

  async function hasCustomMusic({ bypassCache = false } = {}) {
    const now = Date.now();
    if (!bypassCache && musicCache && now < musicCache.expiresAt) {
      return musicCache.value;
    }
    let available = false;
    try {
      await fs.access(path.join(assetsDir, 'music.mp3'));
      available = true;
    } catch {
      available = false;
    }
    musicCache = { value: available, expiresAt: now + MEDIA_CACHE_TTL_MS };
    return available;
  }

  function isPreviewAuthorized(req, config) {
    const queryDemo = typeof req.query.demo === 'string' ? req.query.demo : '';
    const headerDemo = typeof req.headers['x-preview-demo'] === 'string' ? req.headers['x-preview-demo'] : '';
    const demoFlag = queryDemo || headerDemo;

    const queryPreview = typeof req.query.preview === 'string' ? req.query.preview : '';
    const headerPreview = typeof req.headers['x-preview-secret'] === 'string' ? req.headers['x-preview-secret'] : '';
    const previewToken = queryPreview || headerPreview;

    if (isDirectLocalhostRequest(req) && demoFlag === '1') {
      return true;
    }
    if (config.previewSecret && previewToken && safeEqualString(previewToken, config.previewSecret)) {
      return true;
    }
    return false;
  }

  function computeAccessStatus(req, config) {
    const serverNowMs = nowFn();
    const parsedTargetMs = isValidIsoWithTimezone(config.targetIso)
      ? Date.parse(config.targetIso)
      : Number.NaN;
    const validTarget = !Number.isNaN(parsedTargetMs);
    const realUnlocked = Boolean(config.forceUnlocked || (validTarget && serverNowMs >= parsedTargetMs));
    const previewAuthorized = isPreviewAuthorized(req, config);
    const isUnlocked = realUnlocked || previewAuthorized;
    // Preview mode ALWAYS stays isolated from real state — even after midnight or forceUnlocked!
    const isPreviewOnly = previewAuthorized;
    return {
      serverNowMs,
      targetMs: validTarget ? parsedTargetMs : null,
      realUnlocked,
      previewAuthorized,
      isUnlocked,
      isPreviewOnly
    };
  }

  // Host Admin view served from outside public/ so express.static can NEVER leak it via URL encoding
  app.get(['/admin', '/admin.html'], requireLocalHostOnly, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(viewsDir, 'admin.html'));
  });

  // Defensive guard for encoded/dot-normalized paths probing /admin*; restricted strictly to GET/HEAD
  app.use((req, res, next) => {
    let decoded = req.path;
    try {
      decoded = decodeURIComponent(req.path);
    } catch {
      return res.status(400).json({ error: 'Đường dẫn không hợp lệ.' });
    }
    const normalized = path.posix.normalize(decoded).toLowerCase().replace(/\/+$/, '');
    if (normalized === '/admin' || normalized === '/admin.html') {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return res.status(405).json({ error: 'Phương thức không được phép.' });
      }
      return requireLocalHostOnly(req, res, () => {
        res.setHeader('Cache-Control', 'no-store');
        return res.sendFile(path.join(viewsDir, 'admin.html'));
      });
    }
    return next();
  });

  // Public API: authoritative Vietnam UTC+7 server clock & config
  app.get('/api/time', readRateLimit, async (req, res, next) => {
    try {
      const [config, wishes, fortunes, musicAvailable] = await Promise.all([
        store.getConfig(),
        store.getWishes(),
        store.getFortunes(),
        hasCustomMusic()
      ]);
      const access = computeAccessStatus(req, config);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        serverNowMs: access.serverNowMs,
        targetIso: config.targetIso,
        targetMs: access.targetMs,
        targetLabel: config.targetLabel,
        siteTitle: config.siteTitle,
        hostName: config.hostName,
        contactUrl: config.contactUrl || '',
        totalWishes: wishes.length,
        totalFortunes: fortunes.length,
        lixiTiers: LIXI_TIERS,
        isUnlocked: access.isUnlocked,
        realUnlocked: access.realUnlocked,
        previewAuthorized: access.previewAuthorized,
        isPreviewOnly: access.isPreviewOnly,
        isDirectLocalhost: isDirectLocalhostRequest(req),
        gallerySpeedSeconds: config.gallerySpeedSeconds || 42,
        hasCustomMusic: musicAvailable
      });
    } catch (err) {
      next(err);
    }
  });

  // Public API: strictly read-only visitor session lookup
  app.get('/api/session', readRateLimit, visitorCookie, async (req, res, next) => {
    try {
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      const session = await store.getVisitorSession(req.visitorId, {
        guestName: typeof req.query.to === 'string' ? req.query.to : '',
        isPreviewOnly: access.isPreviewOnly
      });
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ...session,
        isUnlocked: access.isUnlocked,
        realUnlocked: access.realUnlocked,
        previewAuthorized: access.previewAuthorized,
        isPreviewOnly: access.isPreviewOnly
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/guest-name', writeRateLimit, requireSameOriginMutation, visitorCookie, async (req, res, next) => {
    try {
      if (!isPlainObject(req.body) || typeof req.body.name !== 'string') {
        return res.status(400).json({ error: 'Trường name phải là chuỗi ký tự.' });
      }
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      const session = await store.setGuestName(req.visitorId, req.body.name, {
        ip: getClientIp(req),
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(session);
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/wish/draw', writeRateLimit, requireSameOriginMutation, visitorCookie, async (req, res, next) => {
    try {
      if (req.body !== undefined && !isPlainObject(req.body)) {
        return res.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
      }
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }
      const guestName = typeof req.body?.guestName === 'string' ? req.body.guestName : '';
      const result = await store.drawWishForVisitor(req.visitorId, {
        ip: getClientIp(req),
        guestName,
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/photos', readRateLimit, async (_req, res, next) => {
    try {
      const photos = await listPhotos();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ count: photos.length, photos });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/fortune/draw', writeRateLimit, requireSameOriginMutation, visitorCookie, async (req, res, next) => {
    try {
      if (req.body !== undefined && !isPlainObject(req.body)) {
        return res.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
      }
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }
      const guestName = typeof req.body?.guestName === 'string' ? req.body.guestName : '';
      const result = await store.drawFortuneForVisitor(req.visitorId, {
        ip: getClientIp(req),
        guestName,
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/lixi/draw', writeRateLimit, requireSameOriginMutation, visitorCookie, async (req, res, next) => {
    try {
      if (req.body !== undefined && !isPlainObject(req.body)) {
        return res.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
      }
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }

      let envelopeIndex = 0;
      if (req.body && Object.hasOwn(req.body, 'envelopeIndex') && req.body.envelopeIndex !== undefined) {
        const rawIdx = req.body.envelopeIndex;
        if (!Number.isInteger(rawIdx) || rawIdx < 0 || rawIdx > 5) {
          return res.status(400).json({ error: 'envelopeIndex phải là số nguyên từ 0 đến 5.' });
        }
        envelopeIndex = rawIdx;
      }

      const guestName = typeof req.body?.guestName === 'string' ? req.body.guestName : '';
      const result = await store.drawLixiForVisitor(req.visitorId, {
        envelopeIndex,
        ip: getClientIp(req),
        guestName,
        isPreviewOnly: access.isPreviewOnly
      });
      if (result.ipBlocked) {
        return res.status(409).json(result);
      }
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  // Host Admin APIs — strictly localhost only + same-origin guard
  app.get('/api/admin/overview', requireLocalHostOnly, requireSameOriginMutation, async (_req, res, next) => {
    try {
      invalidateMediaCaches();
      const photos = await listPhotos({ bypassCache: true });
      const overview = await store.getAdminOverview(photos.length);
      res.setHeader('Cache-Control', 'no-store');
      res.json(overview);
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/config', requireLocalHostOnly, requireSameOriginMutation, async (req, res, next) => {
    try {
      const updated = await store.updateConfig(req.body);
      invalidateMediaCaches();
      return res.json({ ok: true, config: updated });
    } catch (err) {
      return next(err);
    }
  });

  app.put('/api/admin/wishes', requireLocalHostOnly, requireSameOriginMutation, async (req, res, next) => {
    try {
      if (!isPlainObject(req.body)) {
        throw new ValidationError('Dữ liệu lời chúc phải là đối tượng JSON hợp lệ.');
      }
      const updated = await store.updateWishes(req.body.wishes);
      return res.json({ ok: true, wishes: updated });
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/admin/reset', requireLocalHostOnly, requireSameOriginMutation, async (req, res, next) => {
    try {
      if (!isPlainObject(req.body)) {
        return res.status(400).json({ error: 'Dữ liệu yêu cầu không hợp lệ.' });
      }
      const target = req.body.visitorId;
      if (target === '__ALL__' && req.body.confirm !== 'RESET_ALL') {
        return res.status(400).json({ error: 'Cần xác nhận RESET_ALL để xóa toàn bộ dữ liệu.' });
      }
      if (typeof target !== 'string' || !target) {
        return res.status(400).json({ error: 'Thiếu visitorId.' });
      }
      const result = await store.resetVisitor(target);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  // Unknown /api/* JSON 404 handler
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Không tìm thấy endpoint API.' });
  });

  // Block captions.json, dotfiles, subdirs, and non-image extensions before express.static(photosDir)
  // Sandbox /photos with strict CSP so untrusted .svg files cannot run scripts if opened directly
  app.use('/photos', (req, res, next) => {
    let decodedPath = req.path;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      return res.status(400).json({ error: 'Đường dẫn ảnh không hợp lệ.' });
    }
    const trimmed = decodedPath.replace(/^\/+/, '');
    if (!trimmed || trimmed.includes('/') || !isSafePhotoFilename(trimmed)) {
      return res.status(404).json({ error: 'Không tìm thấy tệp ảnh.' });
    }
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    return next();
  }, express.static(photosDir, {
    etag: true,
    maxAge: '1h',
    dotfiles: 'ignore'
  }));

  // Serve static frontend files with revalidation on HTML/CSS/JS to avoid stale split-brain assets
  app.use(express.static(publicDir, {
    etag: true,
    index: 'index.html',
    dotfiles: 'ignore',
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      if (NO_CACHE_STATIC_EXTS.has(ext)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      }
    }
  }));

  // Global error handler — structured status codes and sanitized logs (never dump err.body)
  app.use((err, _req, res, _next) => {
    if (err && err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Dữ liệu gửi lên vượt quá dung lượng cho phép.' });
    }
    if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400))) {
      return res.status(400).json({ error: 'Dữ liệu JSON không hợp lệ.' });
    }
    if (err instanceof ValidationError || err instanceof CapacityError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    if (err && Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 500) {
      return res.status(err.statusCode).json({ error: err.message || 'Yêu cầu không hợp lệ.' });
    }
    console.error('[Server Error]', err instanceof Error ? `${err.name}: ${err.message}` : String(err));
    return res.status(500).json({ error: 'Đã xảy ra lỗi phía máy chủ.' });
  });

  return { app, store };
}
