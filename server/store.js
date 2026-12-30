import fs from 'node:fs/promises';
import path from 'node:path';
import {
  drawLixiTier,
  generatePreviewSecret,
  generateTicketCode,
  randomChoiceCrypto,
  shuffleCrypto
} from './rng.js';

const DEFAULT_STATE = {
  wishDeck: [],
  visitors: {}
};

const MAX_VISITORS = 1000;
const LAST_SEEN_PERSIST_INTERVAL_MS = 60_000;
const ISO_WITH_TZ_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

async function readJsonFile(filePath, fallback = null) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT' && fallback !== null) {
      return structuredClone(fallback);
    }
    throw err;
  }
}

async function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2, 8)}.tmp`;
  const content = JSON.stringify(data, null, 2) + '\n';
  await fs.writeFile(tempPath, content, 'utf8');
  try {
    await fs.rename(tempPath, filePath);
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EEXIST')) {
      try {
        await fs.copyFile(tempPath, filePath);
      } finally {
        await fs.unlink(tempPath).catch(() => {});
      }
    } else {
      await fs.unlink(tempPath).catch(() => {});
      throw err;
    }
  }
}

export function sanitizeGuestName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

export function createStore({ dataDir, storageDir, nowFn = () => Date.now() }) {
  const configPath = path.join(dataDir, 'config.json');
  const wishesPath = path.join(dataDir, 'wishes.json');
  const fortunesPath = path.join(dataDir, 'fortunes.json');
  const statePath = path.join(storageDir, 'state.json');

  let writeQueue = Promise.resolve();
  let configEnsured = false;

  function serialized(fn) {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.then(() => undefined, () => undefined);
    return next;
  }

  async function readOrEnsureConfigUnsafe() {
    const cfg = await readJsonFile(configPath);
    if (!configEnsured && (!cfg.previewSecret || typeof cfg.previewSecret !== 'string' || cfg.previewSecret.trim().length < 6)) {
      cfg.previewSecret = generatePreviewSecret();
      await writeJsonAtomic(configPath, cfg);
    }
    configEnsured = true;
    return cfg;
  }

  async function getConfig() {
    if (configEnsured) {
      return readJsonFile(configPath);
    }
    return serialized(() => readOrEnsureConfigUnsafe());
  }

  async function getWishes() {
    return readJsonFile(wishesPath);
  }

  async function getFortunes() {
    return readJsonFile(fortunesPath);
  }

  async function getState() {
    const state = await readJsonFile(statePath, DEFAULT_STATE);
    if (!Array.isArray(state.wishDeck)) state.wishDeck = [];
    if (!state.visitors || typeof state.visitors !== 'object') state.visitors = {};
    return state;
  }

  async function saveState(state) {
    await writeJsonAtomic(statePath, state);
  }

  function ensureVisitorRecord(state, visitorId, meta = {}) {
    const nowMs = nowFn();
    const nowIso = new Date(nowMs).toISOString();
    let visitor = state.visitors[visitorId];
    let dirty = false;

    if (!visitor) {
      const existingKeys = Object.keys(state.visitors);
      if (existingKeys.length >= MAX_VISITORS) {
        // Evict oldest visitor who has not drawn lì xì to preserve real claims
        const candidate = existingKeys
          .map((k) => state.visitors[k])
          .filter((v) => !v.lixi)
          .sort((a, b) => Date.parse(a.lastSeenAt || 0) - Date.parse(b.lastSeenAt || 0))[0];
        if (candidate) {
          delete state.visitors[candidate.id];
        } else {
          throw new Error('Máy chủ đã đạt giới hạn phiên khách lưu trữ.');
        }
      }

      visitor = {
        id: visitorId,
        shortId: visitorId.slice(0, 8).toUpperCase(),
        guestName: sanitizeGuestName(meta.guestName || ''),
        ip: meta.ip || 'unknown',
        userAgent: String(meta.userAgent || '').slice(0, 140),
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
        wishId: null,
        wishDrawnAt: null,
        fortuneNumber: null,
        fortuneDrawnAt: null,
        lixi: null
      };
      state.visitors[visitorId] = visitor;
      dirty = true;
    } else {
      const prevSeenMs = Date.parse(visitor.lastSeenAt || 0);
      if (Number.isNaN(prevSeenMs) || nowMs - prevSeenMs >= LAST_SEEN_PERSIST_INTERVAL_MS) {
        visitor.lastSeenAt = nowIso;
        dirty = true;
      }
      if (meta.ip && meta.ip !== 'unknown' && visitor.ip !== meta.ip) {
        visitor.ip = meta.ip;
        dirty = true;
      }
      const cleanName = sanitizeGuestName(meta.guestName || '');
      if (cleanName && !visitor.guestName) {
        visitor.guestName = cleanName;
        dirty = true;
      }
    }
    return { visitor, dirty };
  }

  async function touchVisitor(visitorId, meta = {}) {
    return serialized(async () => {
      const [state, wishes, fortunes] = await Promise.all([getState(), getWishes(), getFortunes()]);
      const { visitor, dirty } = ensureVisitorRecord(state, visitorId, meta);
      if (dirty) {
        await saveState(state);
      }
      return hydrateVisitor(visitor, wishes, fortunes);
    });
  }

  async function setGuestName(visitorId, name, meta = {}) {
    const clean = sanitizeGuestName(name);
    return serialized(async () => {
      const [state, wishes, fortunes] = await Promise.all([getState(), getWishes(), getFortunes()]);
      const { visitor } = ensureVisitorRecord(state, visitorId, meta);
      visitor.guestName = clean;
      await saveState(state);
      return hydrateVisitor(visitor, wishes, fortunes);
    });
  }

  async function drawWishForVisitor(visitorId, { ip = 'unknown', userAgent = '', isPreviewOnly = false } = {}) {
    if (isPreviewOnly) {
      const wishes = await getWishes();
      if (!Array.isArray(wishes) || wishes.length === 0) {
        throw new Error('No wishes configured in data/wishes.json');
      }
      return { wish: randomChoiceCrypto(wishes), alreadyDrawn: false, isPreview: true };
    }

    return serialized(async () => {
      const [state, wishes] = await Promise.all([getState(), getWishes()]);
      if (!Array.isArray(wishes) || wishes.length === 0) {
        throw new Error('No wishes configured in data/wishes.json');
      }
      const { visitor, dirty } = ensureVisitorRecord(state, visitorId, { ip, userAgent });
      const validIds = new Set(wishes.map((w) => w.id));

      if (visitor.wishId !== null && validIds.has(visitor.wishId)) {
        const existing = wishes.find((w) => w.id === visitor.wishId);
        if (dirty) await saveState(state);
        return { wish: existing, alreadyDrawn: true, isPreview: false };
      }

      // Fair deck shuffle: exhaust all 13 wishes before repeating!
      state.wishDeck = state.wishDeck.filter((id) => validIds.has(id));
      if (state.wishDeck.length === 0) {
        state.wishDeck = shuffleCrypto(wishes.map((w) => w.id));
      }

      const nextWishId = state.wishDeck.pop();
      visitor.wishId = nextWishId;
      visitor.wishDrawnAt = new Date(nowFn()).toISOString();
      await saveState(state);

      const wish = wishes.find((w) => w.id === nextWishId) || wishes[0];
      return { wish, alreadyDrawn: false, isPreview: false };
    });
  }

  async function drawFortuneForVisitor(visitorId, { ip = 'unknown', userAgent = '', isPreviewOnly = false } = {}) {
    if (isPreviewOnly) {
      const fortunes = await getFortunes();
      if (!Array.isArray(fortunes) || fortunes.length === 0) {
        throw new Error('No fortunes configured in data/fortunes.json');
      }
      return { fortune: randomChoiceCrypto(fortunes), alreadyDrawn: false, isPreview: true };
    }

    return serialized(async () => {
      const [state, fortunes] = await Promise.all([getState(), getFortunes()]);
      if (!Array.isArray(fortunes) || fortunes.length === 0) {
        throw new Error('No fortunes configured in data/fortunes.json');
      }
      const { visitor, dirty } = ensureVisitorRecord(state, visitorId, { ip, userAgent });

      if (visitor.fortuneNumber !== null) {
        const existing = fortunes.find((f) => f.number === visitor.fortuneNumber);
        if (existing) {
          if (dirty) await saveState(state);
          return { fortune: existing, alreadyDrawn: true, isPreview: false };
        }
      }

      const picked = randomChoiceCrypto(fortunes);
      visitor.fortuneNumber = picked.number;
      visitor.fortuneDrawnAt = new Date(nowFn()).toISOString();
      await saveState(state);
      return { fortune: picked, alreadyDrawn: false, isPreview: false };
    });
  }

  async function drawLixiForVisitor(
    visitorId,
    { envelopeIndex = 0, ip = 'unknown', userAgent = '', isPreviewOnly = false } = {}
  ) {
    const clampedEnvelope = Number.isInteger(envelopeIndex) && envelopeIndex >= 0 && envelopeIndex <= 5
      ? envelopeIndex
      : 0;

    if (isPreviewOnly) {
      const tier = drawLixiTier();
      return {
        lixi: {
          amount: tier.amount,
          label: tier.label,
          blessing: tier.blessing,
          ticketCode: generateTicketCode(new Set(), 'DEMO-2027'),
          envelopeIndex: clampedEnvelope,
          drawnAt: new Date(nowFn()).toISOString(),
          isPreview: true
        },
        alreadyDrawn: false,
        ipBlocked: false,
        isPreview: true
      };
    }

    return serialized(async () => {
      const [state, config] = await Promise.all([getState(), readOrEnsureConfigUnsafe()]);
      const { visitor, dirty } = ensureVisitorRecord(state, visitorId, { ip, userAgent });

      if (visitor.lixi) {
        if (dirty) await saveState(state);
        return { lixi: visitor.lixi, alreadyDrawn: true, ipBlocked: false, isPreview: false };
      }

      if (config.oneDrawPerIp && ip && ip !== 'unknown') {
        const existingFromIp = Object.values(state.visitors).find(
          (v) => v.id !== visitorId && v.ip === ip && v.lixi
        );
        if (existingFromIp) {
          if (dirty) await saveState(state);
          return { lixi: existingFromIp.lixi, alreadyDrawn: true, ipBlocked: true, isPreview: false };
        }
      }

      const existingCodes = new Set(
        Object.values(state.visitors)
          .map((v) => v.lixi?.ticketCode)
          .filter(Boolean)
      );

      const tier = drawLixiTier();
      const lixi = {
        amount: tier.amount,
        label: tier.label,
        blessing: tier.blessing,
        ticketCode: generateTicketCode(existingCodes, 'LIXI-2027'),
        envelopeIndex: clampedEnvelope,
        drawnAt: new Date(nowFn()).toISOString(),
        isPreview: false
      };

      visitor.lixi = lixi;
      await saveState(state);
      return { lixi, alreadyDrawn: false, ipBlocked: false, isPreview: false };
    });
  }

  async function updateConfig(patch) {
    return serialized(async () => {
      const current = await readJsonFile(configPath);
      const next = { ...current };

      if (typeof patch.siteTitle === 'string' && patch.siteTitle.trim()) {
        next.siteTitle = patch.siteTitle.trim().slice(0, 120);
      }
      if (typeof patch.targetLabel === 'string' && patch.targetLabel.trim()) {
        next.targetLabel = patch.targetLabel.trim().slice(0, 120);
      }
      if (typeof patch.hostName === 'string' && patch.hostName.trim()) {
        next.hostName = patch.hostName.trim().slice(0, 60);
      }
      if (typeof patch.targetIso === 'string') {
        const iso = patch.targetIso.trim();
        if (!ISO_WITH_TZ_REGEX.test(iso) || Number.isNaN(Date.parse(iso))) {
          throw new Error('targetIso phải đầy đủ ngày, giờ và múi giờ (vd: 2027-02-06T00:00:00+07:00)');
        }
        next.targetIso = iso;
      }
      if (typeof patch.previewSecret === 'string') {
        const secret = patch.previewSecret.trim();
        if (secret.length < 6 || secret.length > 48) {
          throw new Error('Mã xem thử (previewSecret) cần từ 6 đến 48 ký tự.');
        }
        next.previewSecret = secret;
      }
      if (typeof patch.forceUnlocked === 'boolean') {
        next.forceUnlocked = patch.forceUnlocked;
      }
      if (typeof patch.oneDrawPerIp === 'boolean') {
        next.oneDrawPerIp = patch.oneDrawPerIp;
      }
      if (typeof patch.gallerySpeedSeconds === 'number' && Number.isFinite(patch.gallerySpeedSeconds)) {
        next.gallerySpeedSeconds = Math.min(120, Math.max(12, Math.round(patch.gallerySpeedSeconds)));
      }

      await writeJsonAtomic(configPath, next);
      return next;
    });
  }

  async function updateWishes(nextWishes) {
    if (!Array.isArray(nextWishes) || nextWishes.length === 0 || nextWishes.length > 50) {
      throw new Error('Danh sách lời chúc phải là mảng từ 1 đến 50 phần tử.');
    }
    const normalized = nextWishes.map((w, idx) => {
      const text = typeof w?.text === 'string' ? w.text.trim() : '';
      if (!text) {
        throw new Error(`Lời chúc số ${idx + 1} không được để trống.`);
      }
      return {
        id: idx + 1,
        title: (typeof w?.title === 'string' && w.title.trim() ? w.title.trim() : `Lời Chúc #${idx + 1}`).slice(0, 60),
        seal: (typeof w?.seal === 'string' && w.seal.trim() ? w.seal.trim() : 'Cát Tường').slice(0, 16),
        text: text.slice(0, 800)
      };
    });

    return serialized(async () => {
      await writeJsonAtomic(wishesPath, normalized);
      return normalized;
    });
  }

  async function resetVisitor(visitorId) {
    return serialized(async () => {
      const state = await getState();
      if (visitorId === '__ALL__') {
        state.visitors = {};
        state.wishDeck = [];
      } else if (state.visitors[visitorId]) {
        const removedWishId = state.visitors[visitorId].wishId;
        delete state.visitors[visitorId];
        if (removedWishId !== null && !state.wishDeck.includes(removedWishId)) {
          state.wishDeck.unshift(removedWishId);
        }
      }
      await saveState(state);
      return { ok: true };
    });
  }

  async function getAdminOverview(photoCount = 0) {
    const [config, wishes, fortunes, state] = await Promise.all([
      getConfig(),
      getWishes(),
      getFortunes(),
      getState()
    ]);

    const visitorsList = Object.values(state.visitors).sort(
      (a, b) => Date.parse(b.lastSeenAt || 0) - Date.parse(a.lastSeenAt || 0)
    );

    const ipLixiCounts = new Map();
    for (const v of visitorsList) {
      if (v.lixi && v.ip && v.ip !== 'unknown') {
        ipLixiCounts.set(v.ip, (ipLixiCounts.get(v.ip) || 0) + 1);
      }
    }

    const tierCounts = { 5000: 0, 10000: 0, 20000: 0, 50000: 0 };
    let totalLixiAmount = 0;
    let totalLixiDraws = 0;
    let totalFortuneDraws = 0;
    let totalWishDraws = 0;

    const hydratedVisitors = visitorsList.map((v) => {
      const wish = wishes.find((w) => w.id === v.wishId) || null;
      const fortune = fortunes.find((f) => f.number === v.fortuneNumber) || null;
      if (wish) totalWishDraws += 1;
      if (fortune) totalFortuneDraws += 1;
      if (v.lixi) {
        totalLixiDraws += 1;
        totalLixiAmount += v.lixi.amount;
        if (tierCounts[v.lixi.amount] !== undefined) {
          tierCounts[v.lixi.amount] += 1;
        }
      }
      return {
        id: v.id,
        shortId: v.shortId,
        guestName: v.guestName || '(Khách ẩn danh)',
        ip: v.ip,
        duplicateIpLixi: Boolean(v.lixi && (ipLixiCounts.get(v.ip) || 0) > 1),
        firstSeenAt: v.firstSeenAt,
        lastSeenAt: v.lastSeenAt,
        wish: wish ? { id: wish.id, title: wish.title } : null,
        fortune: fortune ? { number: fortune.number, title: fortune.title, rank: fortune.rank } : null,
        lixi: v.lixi
      };
    });

    return {
      config,
      wishes,
      fortuneCount: fortunes.length,
      photoCount,
      stats: {
        totalVisitors: visitorsList.length,
        totalWishDraws,
        totalFortuneDraws,
        totalLixiDraws,
        totalLixiAmount,
        tierCounts
      },
      visitors: hydratedVisitors
    };
  }

  return {
    getConfig,
    getWishes,
    getFortunes,
    touchVisitor,
    setGuestName,
    drawWishForVisitor,
    drawFortuneForVisitor,
    drawLixiForVisitor,
    updateConfig,
    updateWishes,
    resetVisitor,
    getAdminOverview
  };
}

function hydrateVisitor(visitor, wishes, fortunes) {
  const wish = visitor.wishId !== null ? wishes.find((w) => w.id === visitor.wishId) || null : null;
  const fortune = visitor.fortuneNumber !== null
    ? fortunes.find((f) => f.number === visitor.fortuneNumber) || null
    : null;
  return {
    visitorIdShort: visitor.shortId,
    guestName: visitor.guestName || '',
    wish,
    fortune,
    lixi: visitor.lixi || null
  };
}
