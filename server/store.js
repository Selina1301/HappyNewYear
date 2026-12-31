import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  LIXI_TIERS,
  drawLixiTier,
  generateHmacKey,
  generatePreviewSecret,
  generateShortId,
  generateTicketCode,
  randomChoiceCrypto,
  shuffleCrypto
} from './rng.js';

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

export class CapacityError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CapacityError';
    this.statusCode = 503;
  }
}

export const DEFAULT_CONFIG = Object.freeze({
  siteTitle: 'Chúc Mừng Năm Mới 2027 — Đinh Mùi An Khang',
  targetIso: '2027-02-06T00:00:00+07:00',
  targetLabel: 'Giao Thừa Tết Nguyên Đán Đinh Mùi 2027',
  hostName: 'Selina',
  contactUrl: 'https://web.facebook.com/tung.duong.1301',
  port: 3000,
  previewSecret: '',
  forceUnlocked: false,
  oneDrawPerIp: false,
  gallerySpeedSeconds: 42
});

const DEFAULT_STATE = {
  deckEpoch: 1,
  wishDeck: [],
  visitors: {}
};

const MAX_VISITORS = 1000;
const LAST_SEEN_PERSIST_INTERVAL_MS = 60_000;
const PREVIEW_SECRET_REGEX = /^[A-Za-z0-9_-]{8,48}$/;
const ISO_WITH_TZ_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|([+-])(\d{2}):(\d{2}))$/;
const RETRYABLE_RENAME_CODES = new Set(['EPERM', 'EBUSY', 'EEXIST']);

export function isValidIsoWithTimezone(iso) {
  if (typeof iso !== 'string') return false;
  const match = ISO_WITH_TZ_REGEX.exec(iso);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] !== undefined ? Number(match[6]) : 0;
  const tz = match[7];

  if (tz !== 'Z') {
    const tzHour = Number(match[9]);
    const tzMin = Number(match[10]);
    if (tzHour > 14 || tzMin > 59 || (tzHour === 14 && tzMin > 0)) {
      return false;
    }
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  if (hour > 23 || minute > 59 || second > 59) return false;

  const check = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute ||
    check.getUTCSeconds() !== second
  ) {
    return false;
  }

  return !Number.isNaN(Date.parse(iso));
}

export function validateContactUrl(raw) {
  if (typeof raw !== 'string') {
    throw new ValidationError('contactUrl phải là chuỗi đường dẫn https:// hợp lệ hoặc để trống.');
  }
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed.length > 240) {
    throw new ValidationError('contactUrl không được vượt quá 240 ký tự.');
  }
  if (/[\u0000-\u001F\u007F\s]/.test(trimmed)) {
    throw new ValidationError('contactUrl không được chứa khoảng trắng hoặc ký tự điều khiển.');
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError('contactUrl phải là đường dẫn https:// hợp lệ.');
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname) {
    throw new ValidationError('contactUrl chỉ chấp nhận giao thức https://.');
  }
  return trimmed;
}

const NO_FALLBACK = Symbol('NO_FALLBACK');

export async function readJsonFile(filePath, fallback = NO_FALLBACK, { onRecovered } = {}) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT' && fallback !== NO_FALLBACK) {
      return structuredClone(fallback);
    }
    if (err instanceof SyntaxError) {
      const bakPath = `${filePath}.bak`;
      try {
        const bakRaw = await fs.readFile(bakPath, 'utf8');
        const parsed = JSON.parse(bakRaw);
        console.warn(`[Store Recovery] Recovered ${path.basename(filePath)} from .bak backup after JSON corruption.`);
        if (typeof onRecovered === 'function') {
          onRecovered(filePath);
        }
        return parsed;
      } catch {
        // Backup missing or also unreadable — rethrow original error
      }
    }
    throw err;
  }
}

export async function writeJsonAtomic(filePath, data, { compact = false, keepBackup = true, skipBackupOnce = false } = {}) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  const content = compact ? JSON.stringify(data) : JSON.stringify(data, null, 2) + '\n';

  const fh = await fs.open(tempPath, 'w');
  try {
    await fh.writeFile(content, 'utf8');
    await fh.sync();
  } finally {
    await fh.close();
  }

  if (keepBackup && !skipBackupOnce) {
    try {
      await fs.copyFile(filePath, `${filePath}.bak`);
    } catch (err) {
      if (!err || err.code !== 'ENOENT') {
        // Best-effort backup; proceed with atomic swap
      }
    }
  }

  let renamed = false;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      await fs.rename(tempPath, filePath);
      renamed = true;
      break;
    } catch (err) {
      if (!err || !RETRYABLE_RENAME_CODES.has(err.code)) {
        await fs.unlink(tempPath).catch(() => {});
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 15 * attempt));
    }
  }

  if (!renamed) {
    try {
      await fs.copyFile(tempPath, filePath);
    } finally {
      await fs.unlink(tempPath).catch(() => {});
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

function normalizeState(raw) {
  const state = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : structuredClone(DEFAULT_STATE);
  if (!Number.isInteger(state.deckEpoch) || state.deckEpoch < 1) {
    state.deckEpoch = 1;
  }
  if (!Array.isArray(state.wishDeck)) {
    state.wishDeck = [];
  }
  if (!state.visitors || typeof state.visitors !== 'object' || Array.isArray(state.visitors)) {
    state.visitors = {};
  }
  return state;
}

export function createStore({ dataDir, storageDir, nowFn = () => Date.now(), maxVisitors = MAX_VISITORS }) {
  const configPath = path.join(dataDir, 'config.json');
  const configOverridePath = path.join(storageDir, 'config.override.json');
  const wishesPath = path.join(dataDir, 'wishes.json');
  const wishesOverridePath = path.join(storageDir, 'wishes.override.json');
  const fortunesPath = path.join(dataDir, 'fortunes.json');
  const statePath = path.join(storageDir, 'state.json');
  const runtimeSecretsPath = path.join(storageDir, 'runtime-secrets.json');

  let writeQueue = Promise.resolve();
  let configBaseCache = null;
  let configOverrideCache = null;
  let configCache = null;
  let wishesCache = null;
  let fortunesCache = null;
  let stateCache = null;
  let cookieSecretCache = null;
  const recoveredPaths = new Set();

  function markRecovered(fp) {
    recoveredPaths.add(fp);
  }

  function consumeRecovered(fp) {
    const wasRecovered = recoveredPaths.has(fp);
    recoveredPaths.delete(fp);
    return wasRecovered;
  }

  function serialized(fn) {
    const next = writeQueue.then(fn, fn);
    writeQueue = next.then(() => undefined, () => undefined);
    return next;
  }

  async function flush() {
    await writeQueue;
  }

  async function loadConfigUnsafe() {
    if (configCache !== null) {
      return configCache;
    }

    const baseRaw = await readJsonFile(configPath, {}, { onRecovered: markRecovered });
    const baseCfg = baseRaw && typeof baseRaw === 'object' && !Array.isArray(baseRaw) ? baseRaw : {};

    const overrideRaw = await readJsonFile(configOverridePath, {}, { onRecovered: markRecovered });
    const overrideCfg = overrideRaw && typeof overrideRaw === 'object' && !Array.isArray(overrideRaw) ? overrideRaw : {};

    const merged = { ...DEFAULT_CONFIG, ...baseCfg, ...overrideCfg };
    if (
      typeof merged.previewSecret !== 'string' ||
      !PREVIEW_SECRET_REGEX.test(merged.previewSecret.trim())
    ) {
      merged.previewSecret = generatePreviewSecret();
      const nextOverride = { ...overrideCfg, previewSecret: merged.previewSecret };
      await writeJsonAtomic(configOverridePath, nextOverride, {
        skipBackupOnce: consumeRecovered(configOverridePath)
      });
      configOverrideCache = nextOverride;
    } else {
      merged.previewSecret = merged.previewSecret.trim();
      configOverrideCache = overrideCfg;
    }

    configBaseCache = baseCfg;
    configCache = merged;
    return configCache;
  }

  async function getConfig() {
    if (configCache !== null) {
      return structuredClone(configCache);
    }
    const cfg = await serialized(() => loadConfigUnsafe());
    return structuredClone(cfg);
  }

  async function loadWishesUnsafe() {
    if (wishesCache !== null) {
      return wishesCache;
    }
    const overrideWishes = await readJsonFile(wishesOverridePath, null, { onRecovered: markRecovered });
    if (Array.isArray(overrideWishes) && overrideWishes.length > 0) {
      wishesCache = overrideWishes;
      return wishesCache;
    }
    const baseWishes = await readJsonFile(wishesPath, [], { onRecovered: markRecovered });
    wishesCache = Array.isArray(baseWishes) ? baseWishes : [];
    return wishesCache;
  }

  async function getWishes() {
    if (wishesCache !== null) {
      return structuredClone(wishesCache);
    }
    const wishes = await serialized(() => loadWishesUnsafe());
    return structuredClone(wishes);
  }

  async function loadFortunesUnsafe() {
    if (fortunesCache !== null) {
      return fortunesCache;
    }
    const fortunes = await readJsonFile(fortunesPath, [], { onRecovered: markRecovered });
    fortunesCache = Array.isArray(fortunes) ? fortunes : [];
    return fortunesCache;
  }

  async function getFortunes() {
    if (fortunesCache !== null) {
      return structuredClone(fortunesCache);
    }
    const fortunes = await serialized(() => loadFortunesUnsafe());
    return structuredClone(fortunes);
  }

  async function loadStateUnsafe() {
    if (stateCache !== null) {
      return stateCache;
    }
    const raw = await readJsonFile(statePath, DEFAULT_STATE, { onRecovered: markRecovered });
    stateCache = normalizeState(raw);
    return stateCache;
  }

  async function getStateSnapshot() {
    if (stateCache !== null) {
      return stateCache;
    }
    return serialized(() => loadStateUnsafe());
  }

  async function saveStateUnsafe(nextState) {
    await writeJsonAtomic(statePath, nextState, {
      compact: true,
      skipBackupOnce: consumeRecovered(statePath)
    });
    stateCache = nextState;
  }

  async function loadCookieSecretUnsafe() {
    if (cookieSecretCache !== null) {
      return cookieSecretCache;
    }
    const raw = await readJsonFile(runtimeSecretsPath, {}, { onRecovered: markRecovered });
    const existing = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    if (typeof existing.cookieHmacKey === 'string' && existing.cookieHmacKey.length >= 32) {
      cookieSecretCache = existing.cookieHmacKey;
      return cookieSecretCache;
    }
    const generated = generateHmacKey();
    const nextSecrets = { ...existing, cookieHmacKey: generated };
    await writeJsonAtomic(runtimeSecretsPath, nextSecrets, {
      skipBackupOnce: consumeRecovered(runtimeSecretsPath)
    });
    cookieSecretCache = generated;
    return cookieSecretCache;
  }

  async function getCookieSecret() {
    if (cookieSecretCache !== null) {
      return cookieSecretCache;
    }
    return serialized(() => loadCookieSecretUnsafe());
  }

  function allocateUniqueShortId(visitors) {
    const used = new Set(Object.values(visitors).map((v) => v.shortId));
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const candidate = generateShortId();
      if (!used.has(candidate)) {
        return candidate;
      }
    }
    return generateShortId();
  }

  function ensureVisitorRecord(state, visitorId, meta = {}) {
    const nowMs = nowFn();
    const nowIso = new Date(nowMs).toISOString();
    let visitor = Object.hasOwn(state.visitors, visitorId) ? state.visitors[visitorId] : null;
    let dirty = false;

    if (!visitor) {
      const existingKeys = Object.keys(state.visitors);
      if (existingKeys.length >= maxVisitors) {
        const allVisitors = existingKeys.map((k) => state.visitors[k]);
        const sortOldest = (a, b) => Date.parse(a.lastSeenAt || 0) - Date.parse(b.lastSeenAt || 0);

        // Priority 1: evict visitors who have not drawn wish, fortune, or lixi
        const idleCandidate = allVisitors
          .filter((v) => !v.lixi && v.fortuneNumber == null && v.wishId == null)
          .sort(sortOldest)[0];

        // Priority 2: evict oldest visitor without lixi to preserve real claims
        const candidate = idleCandidate || allVisitors
          .filter((v) => !v.lixi)
          .sort(sortOldest)[0];

        if (candidate) {
          delete state.visitors[candidate.id];
        } else {
          throw new CapacityError('Máy chủ đã đạt giới hạn phiên nhận lì xì. Vui lòng liên hệ chủ nhà nhé!');
        }
      }

      visitor = {
        id: visitorId,
        shortId: allocateUniqueShortId(state.visitors),
        guestName: sanitizeGuestName(meta.guestName || ''),
        ip: meta.ip || 'unknown',
        firstSeenAt: nowIso,
        lastSeenAt: nowIso,
        wishId: null,
        wishDeckEpoch: null,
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

  /**
   * Strictly read-only session lookup for GET /api/session.
   * Never mutates storage/state.json or persists ?to= names on GET.
   */
  async function getVisitorSession(visitorId, { guestName = '', isPreviewOnly = false } = {}) {
    const sanitizedTo = sanitizeGuestName(guestName);
    if (isPreviewOnly) {
      return {
        visitorIdShort: null,
        shortId: null,
        guestName: sanitizedTo,
        wish: null,
        fortune: null,
        lixi: null
      };
    }

    const [state, wishes, fortunes] = await Promise.all([
      getStateSnapshot(),
      getWishes(),
      getFortunes()
    ]);

    const existing = typeof visitorId === 'string' && Object.hasOwn(state.visitors, visitorId)
      ? state.visitors[visitorId]
      : null;

    if (!existing) {
      return {
        visitorIdShort: null,
        shortId: null,
        guestName: sanitizedTo,
        wish: null,
        fortune: null,
        lixi: null
      };
    }

    const hydrated = hydrateVisitor(existing, wishes, fortunes);
    return {
      ...hydrated,
      guestName: existing.guestName || sanitizedTo
    };
  }

  async function setGuestName(visitorId, name, meta = {}) {
    const clean = sanitizeGuestName(name);
    if (meta.isPreviewOnly) {
      return {
        visitorIdShort: null,
        shortId: null,
        guestName: clean,
        wish: null,
        fortune: null,
        lixi: null,
        isPreview: true
      };
    }

    return serialized(async () => {
      const [currentState, wishes, fortunes] = await Promise.all([
        loadStateUnsafe(),
        loadWishesUnsafe(),
        loadFortunesUnsafe()
      ]);
      const workingState = structuredClone(currentState);
      const { visitor } = ensureVisitorRecord(workingState, visitorId, meta);
      visitor.guestName = clean;
      await saveStateUnsafe(workingState);
      return hydrateVisitor(visitor, wishes, fortunes);
    });
  }

  async function drawWishForVisitor(visitorId, { ip = 'unknown', guestName = '', isPreviewOnly = false } = {}) {
    if (isPreviewOnly) {
      const wishes = await getWishes();
      if (!Array.isArray(wishes) || wishes.length === 0) {
        throw new Error('No wishes configured in data/wishes.json');
      }
      return { wish: randomChoiceCrypto(wishes), alreadyDrawn: false, isPreview: true };
    }

    return serialized(async () => {
      const [currentState, wishes] = await Promise.all([loadStateUnsafe(), loadWishesUnsafe()]);
      if (!Array.isArray(wishes) || wishes.length === 0) {
        throw new Error('No wishes configured in data/wishes.json');
      }
      const workingState = structuredClone(currentState);
      const { visitor, dirty } = ensureVisitorRecord(workingState, visitorId, { ip, guestName });
      const validIds = new Set(wishes.map((w) => w.id));

      if (visitor.wishId !== null && validIds.has(visitor.wishId)) {
        const existing = wishes.find((w) => w.id === visitor.wishId);
        if (dirty) await saveStateUnsafe(workingState);
        return { wish: structuredClone(existing), alreadyDrawn: true, isPreview: false };
      }

      // Fair deck shuffle: exhaust all wishes before repeating
      workingState.wishDeck = workingState.wishDeck.filter((id) => validIds.has(id));
      if (workingState.wishDeck.length === 0) {
        workingState.deckEpoch = (Number.isInteger(workingState.deckEpoch) ? workingState.deckEpoch : 0) + 1;
        workingState.wishDeck = shuffleCrypto(wishes.map((w) => w.id));
      }

      const nextWishId = workingState.wishDeck.pop();
      visitor.wishId = nextWishId;
      visitor.wishDeckEpoch = workingState.deckEpoch;
      visitor.wishDrawnAt = new Date(nowFn()).toISOString();
      await saveStateUnsafe(workingState);

      const wish = wishes.find((w) => w.id === nextWishId) || wishes[0];
      return { wish: structuredClone(wish), alreadyDrawn: false, isPreview: false };
    });
  }

  async function drawFortuneForVisitor(visitorId, { ip = 'unknown', guestName = '', isPreviewOnly = false } = {}) {
    if (isPreviewOnly) {
      const fortunes = await getFortunes();
      if (!Array.isArray(fortunes) || fortunes.length === 0) {
        throw new Error('No fortunes configured in data/fortunes.json');
      }
      return { fortune: randomChoiceCrypto(fortunes), alreadyDrawn: false, isPreview: true };
    }

    return serialized(async () => {
      const [currentState, fortunes] = await Promise.all([loadStateUnsafe(), loadFortunesUnsafe()]);
      if (!Array.isArray(fortunes) || fortunes.length === 0) {
        throw new Error('No fortunes configured in data/fortunes.json');
      }
      const workingState = structuredClone(currentState);
      const { visitor, dirty } = ensureVisitorRecord(workingState, visitorId, { ip, guestName });

      if (visitor.fortuneNumber !== null) {
        const existing = fortunes.find((f) => f.number === visitor.fortuneNumber);
        if (existing) {
          if (dirty) await saveStateUnsafe(workingState);
          return { fortune: structuredClone(existing), alreadyDrawn: true, isPreview: false };
        }
      }

      const picked = randomChoiceCrypto(fortunes);
      visitor.fortuneNumber = picked.number;
      visitor.fortuneDrawnAt = new Date(nowFn()).toISOString();
      await saveStateUnsafe(workingState);
      return { fortune: structuredClone(picked), alreadyDrawn: false, isPreview: false };
    });
  }

  async function drawLixiForVisitor(
    visitorId,
    { envelopeIndex = 0, ip = 'unknown', guestName = '', isPreviewOnly = false } = {}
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
      const [currentState, config] = await Promise.all([loadStateUnsafe(), loadConfigUnsafe()]);
      const workingState = structuredClone(currentState);
      const existingVisitor = Object.hasOwn(workingState.visitors, visitorId)
        ? workingState.visitors[visitorId]
        : null;

      // Return visitor's own ticket idempotently on refresh/retry
      if (existingVisitor && existingVisitor.lixi) {
        const { visitor, dirty } = ensureVisitorRecord(workingState, visitorId, { ip, guestName });
        if (dirty) await saveStateUnsafe(workingState);
        return { lixi: structuredClone(visitor.lixi), alreadyDrawn: true, ipBlocked: false, isPreview: false };
      }

      // Enforce oneDrawPerIp BEFORE creating a new visitor record and NEVER leak the other visitor's ticketCode
      if (config.oneDrawPerIp && ip && ip !== 'unknown') {
        const existingFromIp = Object.values(workingState.visitors).find(
          (v) => v.id !== visitorId && v.lixi && (v.lixi.drawIp || v.ip) === ip
        );
        if (existingFromIp) {
          return {
            lixi: null,
            alreadyDrawn: true,
            ipBlocked: true,
            isPreview: false,
            error: 'Địa chỉ mạng này đã tham gia rút lì xì rồi. Nếu dùng chung Wi-Fi, hãy nhắn chủ nhà để xác minh nhé!'
          };
        }
      }

      const { visitor } = ensureVisitorRecord(workingState, visitorId, { ip, guestName });

      const existingCodes = new Set(
        Object.values(workingState.visitors)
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
        drawIp: ip || 'unknown',
        drawnAt: new Date(nowFn()).toISOString(),
        isPreview: false
      };

      visitor.lixi = lixi;
      await saveStateUnsafe(workingState);
      return { lixi: structuredClone(lixi), alreadyDrawn: false, ipBlocked: false, isPreview: false };
    });
  }

  async function updateConfig(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new ValidationError('Dữ liệu cấu hình phải là đối tượng JSON hợp lệ.');
    }

    return serialized(async () => {
      await loadConfigUnsafe();
      const nextOverride = { ...(configOverrideCache || {}) };

      if (Object.hasOwn(patch, 'siteTitle')) {
        if (typeof patch.siteTitle !== 'string' || !patch.siteTitle.trim()) {
          throw new ValidationError('Tiêu đề trang (siteTitle) không được để trống.');
        }
        nextOverride.siteTitle = patch.siteTitle.trim().slice(0, 120);
      }

      if (Object.hasOwn(patch, 'targetLabel')) {
        if (typeof patch.targetLabel !== 'string' || !patch.targetLabel.trim()) {
          throw new ValidationError('Dòng mô tả mốc giao thừa (targetLabel) không được để trống.');
        }
        nextOverride.targetLabel = patch.targetLabel.trim().slice(0, 120);
      }

      if (Object.hasOwn(patch, 'hostName')) {
        if (typeof patch.hostName !== 'string' || !patch.hostName.trim()) {
          throw new ValidationError('Tên chủ nhà (hostName) không được để trống.');
        }
        nextOverride.hostName = patch.hostName.trim().slice(0, 60);
      }

      if (Object.hasOwn(patch, 'contactUrl')) {
        nextOverride.contactUrl = validateContactUrl(patch.contactUrl);
      }

      if (Object.hasOwn(patch, 'targetIso')) {
        if (typeof patch.targetIso !== 'string') {
          throw new ValidationError('targetIso phải đầy đủ ngày, giờ và múi giờ (vd: 2027-02-06T00:00:00+07:00).');
        }
        const iso = patch.targetIso.trim();
        if (!isValidIsoWithTimezone(iso)) {
          throw new ValidationError('targetIso phải là ngày giờ lịch hợp lệ kèm múi giờ (vd: 2027-02-06T00:00:00+07:00).');
        }
        nextOverride.targetIso = iso;
      }

      if (Object.hasOwn(patch, 'previewSecret')) {
        if (typeof patch.previewSecret !== 'string') {
          throw new ValidationError('Mã xem thử (previewSecret) phải là chuỗi 8 đến 48 ký tự không dấu (A-Z, a-z, 0-9, _, -).');
        }
        const secret = patch.previewSecret.trim();
        if (!PREVIEW_SECRET_REGEX.test(secret)) {
          throw new ValidationError('Mã xem thử (previewSecret) chỉ gồm 8 đến 48 ký tự không dấu (A-Z, a-z, 0-9, _, -), không khoảng trắng.');
        }
        nextOverride.previewSecret = secret;
      }

      if (Object.hasOwn(patch, 'forceUnlocked')) {
        if (typeof patch.forceUnlocked !== 'boolean') {
          throw new ValidationError('forceUnlocked phải là giá trị boolean.');
        }
        nextOverride.forceUnlocked = patch.forceUnlocked;
      }

      if (Object.hasOwn(patch, 'oneDrawPerIp')) {
        if (typeof patch.oneDrawPerIp !== 'boolean') {
          throw new ValidationError('oneDrawPerIp phải là giá trị boolean.');
        }
        nextOverride.oneDrawPerIp = patch.oneDrawPerIp;
      }

      if (Object.hasOwn(patch, 'gallerySpeedSeconds')) {
        if (typeof patch.gallerySpeedSeconds !== 'number' || !Number.isFinite(patch.gallerySpeedSeconds)) {
          throw new ValidationError('gallerySpeedSeconds phải là số hợp lệ.');
        }
        nextOverride.gallerySpeedSeconds = Math.min(120, Math.max(12, Math.round(patch.gallerySpeedSeconds)));
      }

      await writeJsonAtomic(configOverridePath, nextOverride, {
        skipBackupOnce: consumeRecovered(configOverridePath)
      });

      configOverrideCache = nextOverride;
      configCache = { ...DEFAULT_CONFIG, ...(configBaseCache || {}), ...nextOverride };
      return structuredClone(configCache);
    });
  }

  async function updateWishes(nextWishes) {
    if (!Array.isArray(nextWishes) || nextWishes.length === 0 || nextWishes.length > 50) {
      throw new ValidationError('Danh sách lời chúc phải là mảng từ 1 đến 50 phần tử.');
    }

    return serialized(async () => {
      const [currentWishes, currentState] = await Promise.all([loadWishesUnsafe(), loadStateUnsafe()]);

      const oldIds = new Set(currentWishes.map((w) => w.id));
      let maxId = 0;
      for (const w of currentWishes) {
        if (Number.isInteger(w?.id) && w.id > maxId) maxId = w.id;
      }
      for (const w of nextWishes) {
        if (Number.isInteger(w?.id) && w.id > maxId) maxId = w.id;
      }

      const usedIds = new Set();
      const normalized = nextWishes.map((w, idx) => {
        if (!w || typeof w !== 'object' || Array.isArray(w)) {
          throw new ValidationError(`Lời chúc số ${idx + 1} không hợp lệ.`);
        }
        const text = typeof w.text === 'string' ? w.text.trim() : '';
        if (!text) {
          throw new ValidationError(`Lời chúc số ${idx + 1} không được để trống.`);
        }

        let id;
        if (w.id !== undefined && w.id !== null) {
          if (!Number.isInteger(w.id) || w.id < 1) {
            throw new ValidationError(`Mã id của lời chúc số ${idx + 1} phải là số nguyên dương.`);
          }
          if (usedIds.has(w.id)) {
            throw new ValidationError(`Mã id ${w.id} bị trùng trong danh sách lời chúc.`);
          }
          id = w.id;
        } else {
          maxId += 1;
          id = maxId;
        }
        usedIds.add(id);

        return {
          id,
          title: (typeof w.title === 'string' && w.title.trim() ? w.title.trim() : `Lời Chúc #${id}`).slice(0, 60),
          seal: (typeof w.seal === 'string' && w.seal.trim() ? w.seal.trim() : 'Cát Tường').slice(0, 16),
          text: text.slice(0, 800)
        };
      });

      await writeJsonAtomic(wishesOverridePath, normalized, {
        skipBackupOnce: consumeRecovered(wishesOverridePath)
      });
      wishesCache = normalized;

      // Reconcile active wishDeck: prune removed IDs and append newly added IDs
      const newIds = new Set(normalized.map((w) => w.id));
      const addedIds = normalized.map((w) => w.id).filter((id) => !oldIds.has(id));
      const hadActiveDeck = currentState.wishDeck.length > 0;
      const prunedDeck = currentState.wishDeck.filter((id) => newIds.has(id));
      const reconciledDeck = [...prunedDeck];
      if (hadActiveDeck) {
        for (const id of addedIds) {
          if (!reconciledDeck.includes(id)) {
            reconciledDeck.push(id);
          }
        }
      }

      const deckChanged =
        reconciledDeck.length !== currentState.wishDeck.length ||
        reconciledDeck.some((id, i) => id !== currentState.wishDeck[i]);

      if (deckChanged) {
        const workingState = structuredClone(currentState);
        workingState.wishDeck = reconciledDeck;
        await saveStateUnsafe(workingState);
      }

      return structuredClone(normalized);
    });
  }

  async function resetVisitor(visitorId) {
    return serialized(async () => {
      const currentState = await loadStateUnsafe();
      const workingState = structuredClone(currentState);

      if (visitorId === '__ALL__') {
        // Persist timestamped backup snapshot before clearing all records
        const stamp = new Date(nowFn()).toISOString().replace(/[:.]/g, '-');
        const backupsDir = path.join(storageDir, 'backups');
        await fs.mkdir(backupsDir, { recursive: true });
        let backupPath = path.join(backupsDir, `state-${stamp}.json`);
        try {
          await fs.access(backupPath);
          backupPath = path.join(backupsDir, `state-${stamp}-${crypto.randomBytes(2).toString('hex')}.json`);
        } catch {
          // Path is free
        }
        await writeJsonAtomic(backupPath, currentState, { keepBackup: false });

        workingState.visitors = {};
        workingState.wishDeck = [];
        workingState.deckEpoch = (Number.isInteger(workingState.deckEpoch) ? workingState.deckEpoch : 1) + 1;
        await saveStateUnsafe(workingState);
        return { ok: true, backupPath };
      }

      if (typeof visitorId === 'string' && Object.hasOwn(workingState.visitors, visitorId)) {
        const victim = workingState.visitors[visitorId];
        const removedWishId = victim.wishId;
        const victimEpoch = victim.wishDeckEpoch;
        delete workingState.visitors[visitorId];

        const wishes = await loadWishesUnsafe();
        const wishStillExists = wishes.some((w) => w.id === removedWishId);
        if (
          Number.isInteger(removedWishId) &&
          wishStillExists &&
          victimEpoch === workingState.deckEpoch &&
          !workingState.wishDeck.includes(removedWishId)
        ) {
          workingState.wishDeck.unshift(removedWishId);
        }
        await saveStateUnsafe(workingState);
      }

      return { ok: true };
    });
  }

  async function getAdminOverview(photoCount = 0) {
    const [config, wishes, fortunes, state] = await Promise.all([
      getConfig(),
      getWishes(),
      getFortunes(),
      getStateSnapshot()
    ]);

    const visitorsList = Object.values(state.visitors).sort(
      (a, b) => Date.parse(b.lastSeenAt || 0) - Date.parse(a.lastSeenAt || 0)
    );

    const ipLixiCounts = new Map();
    for (const v of visitorsList) {
      const effectiveDrawIp = v.lixi ? (v.lixi.drawIp || v.ip) : null;
      if (effectiveDrawIp && effectiveDrawIp !== 'unknown') {
        ipLixiCounts.set(effectiveDrawIp, (ipLixiCounts.get(effectiveDrawIp) || 0) + 1);
      }
    }

    const tierCounts = {};
    for (const tier of LIXI_TIERS) {
      tierCounts[tier.amount] = 0;
    }

    let totalLixiAmount = 0;
    let totalLixiDraws = 0;
    let totalFortuneDraws = 0;
    let totalWishDraws = 0;

    const hydratedVisitors = visitorsList.map((v) => {
      const wish = wishes.find((w) => w.id === v.wishId) || null;
      const fortune = fortunes.find((f) => f.number === v.fortuneNumber) || null;
      const effectiveDrawIp = v.lixi ? (v.lixi.drawIp || v.ip) : null;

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
        duplicateIpLixi: Boolean(effectiveDrawIp && (ipLixiCounts.get(effectiveDrawIp) || 0) > 1),
        firstSeenAt: v.firstSeenAt,
        lastSeenAt: v.lastSeenAt,
        wish: wish ? { id: wish.id, title: wish.title } : null,
        fortune: fortune ? { number: fortune.number, title: fortune.title, rank: fortune.rank } : null,
        lixi: v.lixi ? structuredClone(v.lixi) : null
      };
    });

    return {
      config,
      wishes,
      lixiTiers: LIXI_TIERS,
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
    getCookieSecret,
    getVisitorSession,
    setGuestName,
    drawWishForVisitor,
    drawFortuneForVisitor,
    drawLixiForVisitor,
    updateConfig,
    updateWishes,
    resetVisitor,
    getAdminOverview,
    flush
  };
}

function hydrateVisitor(visitor, wishes, fortunes) {
  const wish = visitor.wishId !== null ? wishes.find((w) => w.id === visitor.wishId) || null : null;
  const fortune = visitor.fortuneNumber !== null
    ? fortunes.find((f) => f.number === visitor.fortuneNumber) || null
    : null;
  return {
    visitorIdShort: visitor.shortId,
    shortId: visitor.shortId,
    guestName: visitor.guestName || '',
    wish: wish ? structuredClone(wish) : null,
    fortune: fortune ? structuredClone(fortune) : null,
    lixi: visitor.lixi ? structuredClone(visitor.lixi) : null
  };
}
