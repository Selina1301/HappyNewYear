import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import {
  DEFAULT_ASSETS_DIR,
  DEFAULT_DATA_DIR,
  DEFAULT_PHOTOS_DIR,
  DEFAULT_PUBLIC_DIR,
  DEFAULT_STORAGE_DIR,
  DEFAULT_VIEWS_DIR,
  captionFromFilename,
  isSafePhotoFilename
} from './paths.js';
import {
  createRateLimiter,
  getClientIp,
  isDirectLocalhostRequest,
  requireLocalHostOnly,
  securityHeadersMiddleware,
  visitorCookieMiddleware
} from './middleware.js';
import { safeEqualString } from './rng.js';
import { createStore } from './store.js';

export function createApp(options = {}) {
  const dataDir = options.dataDir || DEFAULT_DATA_DIR;
  const storageDir = options.storageDir || DEFAULT_STORAGE_DIR;
  const publicDir = options.publicDir || DEFAULT_PUBLIC_DIR;
  const viewsDir = options.viewsDir || DEFAULT_VIEWS_DIR;
  const photosDir = options.photosDir || DEFAULT_PHOTOS_DIR;
  const assetsDir = options.assetsDir || DEFAULT_ASSETS_DIR;
  const nowFn = options.nowFn || (() => Date.now());

  const store = createStore({ dataDir, storageDir, nowFn });
  const app = express();
  const apiRateLimit = createRateLimiter({ windowMs: 60_000, max: 120 });

  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '256kb' }));
  app.use(visitorCookieMiddleware);

  async function listPhotos() {
    let entries = [];
    try {
      entries = await fs.readdir(photosDir, { withFileTypes: true });
    } catch (err) {
      if (err && err.code === 'ENOENT') return [];
      throw err;
    }

    let customCaptions = {};
    try {
      const raw = await fs.readFile(path.join(photosDir, 'captions.json'), 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        customCaptions = parsed;
      }
    } catch {
      customCaptions = {};
    }

    return entries
      .filter((entry) => entry.isFile() && isSafePhotoFilename(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' }))
      .map((name, index) => ({
        index: index + 1,
        name,
        url: `/photos/${encodeURIComponent(name)}`,
        caption: typeof customCaptions[name] === 'string' && customCaptions[name].trim()
          ? customCaptions[name].trim()
          : captionFromFilename(name)
      }));
  }

  async function hasCustomMusic() {
    try {
      await fs.access(path.join(assetsDir, 'music.mp3'));
      return true;
    } catch {
      return false;
    }
  }

  function isPreviewAuthorized(req, config) {
    const queryDemo = String(req.query.demo || req.headers['x-preview-demo'] || '');
    const queryPreview = String(req.query.preview || req.headers['x-preview-secret'] || '');
    if (isDirectLocalhostRequest(req) && queryDemo === '1') {
      return true;
    }
    if (config.previewSecret && queryPreview && safeEqualString(queryPreview, config.previewSecret)) {
      return true;
    }
    return false;
  }

  function computeAccessStatus(req, config) {
    const serverNowMs = nowFn();
    const targetMs = Date.parse(config.targetIso);
    const validTarget = !Number.isNaN(targetMs);
    const realUnlocked = Boolean(config.forceUnlocked || (validTarget && serverNowMs >= targetMs));
    const previewAuthorized = isPreviewAuthorized(req, config);
    const isUnlocked = realUnlocked || previewAuthorized;
    const isPreviewOnly = previewAuthorized && !realUnlocked;
    return { serverNowMs, targetMs: validTarget ? targetMs : serverNowMs, realUnlocked, previewAuthorized, isUnlocked, isPreviewOnly };
  }

  // Host Admin view served from outside public/ so express.static can NEVER leak it via URL encoding!
  app.get(['/admin', '/admin.html'], requireLocalHostOnly, (_req, res) => {
    res.sendFile(path.join(viewsDir, 'admin.html'));
  });

  // Defensive reject for any decoded/dot-normalized path probing /admin*
  app.use((req, res, next) => {
    let decoded = req.path;
    try {
      decoded = decodeURIComponent(req.path);
    } catch {
      return res.status(400).json({ error: 'Đường dẫn không hợp lệ.' });
    }
    const normalized = path.posix.normalize(decoded).toLowerCase();
    if (normalized === '/admin' || normalized === '/admin.html') {
      return requireLocalHostOnly(req, res, () => res.sendFile(path.join(viewsDir, 'admin.html')));
    }
    return next();
  });

  // Public API: authoritative Vietnam UTC+7 server clock & config
  app.get('/api/time', apiRateLimit, async (req, res, next) => {
    try {
      const [config, musicAvailable] = await Promise.all([store.getConfig(), hasCustomMusic()]);
      const access = computeAccessStatus(req, config);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        serverNowMs: access.serverNowMs,
        targetIso: config.targetIso,
        targetMs: access.targetMs,
        targetLabel: config.targetLabel,
        siteTitle: config.siteTitle,
        hostName: config.hostName,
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

  // Public API: visitor session & persisted state
  app.get('/api/session', apiRateLimit, async (req, res, next) => {
    try {
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      const session = await store.touchVisitor(req.visitorId, {
        ip: getClientIp(req),
        userAgent: req.headers['user-agent'] || '',
        guestName: typeof req.query.to === 'string' ? req.query.to : ''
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

  app.post('/api/guest-name', apiRateLimit, async (req, res, next) => {
    try {
      const name = typeof req.body?.name === 'string' ? req.body.name : '';
      const session = await store.setGuestName(req.visitorId, name, {
        ip: getClientIp(req),
        userAgent: req.headers['user-agent'] || ''
      });
      res.json(session);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/wish/draw', apiRateLimit, async (req, res, next) => {
    try {
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }
      const result = await store.drawWishForVisitor(req.visitorId, {
        ip: getClientIp(req),
        userAgent: req.headers['user-agent'] || '',
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/photos', apiRateLimit, async (_req, res, next) => {
    try {
      const photos = await listPhotos();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ count: photos.length, photos });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/fortune/draw', apiRateLimit, async (req, res, next) => {
    try {
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }
      const result = await store.drawFortuneForVisitor(req.visitorId, {
        ip: getClientIp(req),
        userAgent: req.headers['user-agent'] || '',
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/lixi/draw', apiRateLimit, async (req, res, next) => {
    try {
      const config = await store.getConfig();
      const access = computeAccessStatus(req, config);
      if (!access.isUnlocked) {
        return res.status(403).json({ error: 'Chưa đến giao thừa 00:00:00 giờ Việt Nam!' });
      }
      const envelopeIndex = Number.isInteger(req.body?.envelopeIndex) ? req.body.envelopeIndex : 0;
      const result = await store.drawLixiForVisitor(req.visitorId, {
        envelopeIndex,
        ip: getClientIp(req),
        userAgent: req.headers['user-agent'] || '',
        isPreviewOnly: access.isPreviewOnly
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  // Host Admin APIs — strictly localhost only
  app.get('/api/admin/overview', requireLocalHostOnly, async (_req, res, next) => {
    try {
      const photos = await listPhotos();
      const overview = await store.getAdminOverview(photos.length);
      res.setHeader('Cache-Control', 'no-store');
      res.json(overview);
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/config', requireLocalHostOnly, async (req, res) => {
    try {
      const updated = await store.updateConfig(req.body || {});
      res.json({ ok: true, config: updated });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  app.put('/api/admin/wishes', requireLocalHostOnly, async (req, res) => {
    try {
      const updated = await store.updateWishes(req.body?.wishes);
      res.json({ ok: true, wishes: updated });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/admin/reset', requireLocalHostOnly, async (req, res, next) => {
    try {
      const target = req.body?.visitorId;
      if (target === '__ALL__' && req.body?.confirm !== 'RESET_ALL') {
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

  // Sandbox /photos with strict CSP so untrusted .svg files cannot run scripts if opened directly
  app.use('/photos', (_req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    next();
  }, express.static(photosDir, {
    etag: true,
    maxAge: '1h',
    dotfiles: 'ignore'
  }));

  // Serve static frontend files
  app.use(express.static(publicDir, {
    etag: true,
    index: 'index.html',
    dotfiles: 'ignore'
  }));

  // Error handler
  app.use((err, _req, res, _next) => {
    console.error('[Server Error]', err);
    res.status(500).json({ error: 'Đã xảy ra lỗi phía máy chủ.' });
  });

  return { app, store };
}
