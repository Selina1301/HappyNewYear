import crypto from 'node:crypto';
import net from 'node:net';
import path from 'node:path';
import { generateHmacKey, generateVisitorId } from './rng.js';

const COOKIE_NAME = 'hny_vid';
const SIGNED_COOKIE_REGEX = /^([a-f0-9]{32})\.([a-f0-9]{16})$/;
const LOCAL_HOST_HEADER_REGEX = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const PROCESS_FALLBACK_HMAC_KEY = generateHmacKey();

export const PROXY_HEADERS = Object.freeze([
  'cf-connecting-ip',
  'cf-ray',
  'cf-visitor',
  'cdn-loop',
  'true-client-ip',
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-real-ip',
  'forwarded',
  'via',
  'x-original-forwarded-for',
  'x-client-ip',
  'x-cluster-client-ip',
  'fly-client-ip',
  'fastly-client-ip',
  'x-envoy-external-address'
]);

const DEFAULT_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";

const ADMIN_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";

export function parseCookies(cookieHeader) {
  const result = Object.create(null);
  if (typeof cookieHeader !== 'string' || !cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    // RFC 6265: first occurrence wins
    if (Object.hasOwn(result, key)) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      // Ignore malformed percent-encoding gracefully instead of throwing HTTP 500
      result[key] = rawVal;
    }
  }
  return result;
}

export function isLoopbackAddress(addr) {
  if (typeof addr !== 'string') return false;
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

/**
 * Strictly verify that a request originated directly from the host machine's browser
 * (not proxied through Cloudflare Tunnel, ngrok, or any reverse proxy).
 */
export function isDirectLocalhostRequest(req) {
  const remoteAddr = req.socket?.remoteAddress || '';
  if (!isLoopbackAddress(remoteAddr)) {
    return false;
  }

  // Reject any request carrying proxy / Cloudflare Tunnel forwarding headers (even empty ones!)
  for (const h of PROXY_HEADERS) {
    if (Object.hasOwn(req.headers || {}, h)) {
      return false;
    }
  }

  const hostHeader = String(req.headers?.host || '');
  if (!LOCAL_HOST_HEADER_REGEX.test(hostHeader)) {
    return false;
  }

  return true;
}

function normalizeIpCandidate(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/^::ffff:/i, '');
  if (!trimmed || trimmed.length > 64) return '';
  return net.isIP(trimmed) ? trimmed : '';
}

export function getClientIp(req) {
  const remoteRaw = req.socket?.remoteAddress || '';
  if (isLoopbackAddress(remoteRaw)) {
    const cfIp = normalizeIpCandidate(req.headers?.['cf-connecting-ip']);
    if (cfIp) return cfIp;

    const xff = req.headers?.['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim()) {
      const first = normalizeIpCandidate(xff.split(',')[0]);
      if (first) return first;
    }
  }
  const remote = normalizeIpCandidate(remoteRaw);
  return remote || 'unknown';
}

function isAdminRoutePath(reqPath) {
  if (typeof reqPath !== 'string') return false;
  let decoded = reqPath;
  try {
    decoded = decodeURIComponent(reqPath);
  } catch {
    decoded = reqPath;
  }
  const normalized = path.posix.normalize(decoded).toLowerCase();
  return normalized === '/admin' || normalized === '/admin.html' || normalized.startsWith('/admin/');
}

function isApiRoutePath(reqPath) {
  if (typeof reqPath !== 'string') return false;
  return reqPath === '/api' || reqPath.startsWith('/api/');
}

export function securityHeadersMiddleware(req, res, next) {
  const reqPath = req.path || req.url || '/';
  const adminRoute = isAdminRoutePath(reqPath);
  const apiRoute = isApiRoutePath(reqPath);

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', adminRoute ? 'no-referrer' : 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.setHeader('Content-Security-Policy', adminRoute ? ADMIN_CSP : DEFAULT_CSP);

  if (apiRoute) {
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-store');
  } else if (adminRoute) {
    res.setHeader('Cache-Control', 'no-store');
  }

  next();
}

export function createRateLimiter({ windowMs = 60_000, max = 90, maxBuckets = 5000 } = {}) {
  const buckets = new Map();

  const sweepTimer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets.entries()) {
      if (now > v.resetAt) {
        buckets.delete(k);
      }
    }
  }, 60_000);
  sweepTimer.unref();

  const middleware = (req, res, next) => {
    if (isDirectLocalhostRequest(req)) return next();
    const ip = getClientIp(req);
    const now = Date.now();
    let entry = buckets.get(ip);

    if (!entry || now > entry.resetAt) {
      if (entry) {
        buckets.delete(ip);
      }
      while (buckets.size >= maxBuckets) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey === undefined) break;
        buckets.delete(oldestKey);
      }
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(ip, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({ error: 'Bạn thao tác hơi nhanh rồi, chờ vài giây rồi thử lại nhé!' });
    }
    return next();
  };

  middleware.buckets = buckets;
  middleware.destroy = () => clearInterval(sweepTimer);
  return middleware;
}

export function signVisitorId(vid, hmacKey) {
  const sig = crypto.createHmac('sha256', hmacKey).update(vid).digest('hex').slice(0, 16);
  return `${vid}.${sig}`;
}

export function verifySignedVisitorCookie(cookieValue, hmacKey) {
  if (typeof cookieValue !== 'string' || typeof hmacKey !== 'string' || !hmacKey) {
    return null;
  }
  const match = SIGNED_COOKIE_REGEX.exec(cookieValue);
  if (!match) return null;

  const vid = match[1];
  const sig = match[2];
  const expectedSig = crypto.createHmac('sha256', hmacKey).update(vid).digest('hex').slice(0, 16);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  return vid;
}

function parseFirstForwardedProto(headerVal) {
  if (typeof headerVal !== 'string' || !headerVal) return '';
  return headerVal.split(',')[0].trim().toLowerCase();
}

export function createVisitorCookieMiddleware({ getHmacKey, hmacKey } = {}) {
  const fallbackKey = hmacKey || PROCESS_FALLBACK_HMAC_KEY;

  return async (req, res, next) => {
    try {
      const key = typeof getHmacKey === 'function' ? await getHmacKey() : fallbackKey;
      const cookies = parseCookies(req.headers?.cookie);
      let vid = verifySignedVisitorCookie(cookies[COOKIE_NAME], key);

      if (!vid) {
        vid = generateVisitorId();
        const signed = signVisitorId(vid, key);
        const firstProto = parseFirstForwardedProto(req.headers?.['x-forwarded-proto']);
        const remoteAddr = req.socket?.remoteAddress;
        const trustedProxy = !remoteAddr || isLoopbackAddress(remoteAddr);
        const isHttps = Boolean(req.secure || (trustedProxy && firstProto === 'https'));
        const cookieParts = [
          `${COOKIE_NAME}=${signed}`,
          'Path=/',
          'HttpOnly',
          'SameSite=Lax',
          'Max-Age=31536000'
        ];
        if (isHttps) {
          cookieParts.push('Secure');
        }
        const cookieStr = cookieParts.join('; ');
        if (typeof res.append === 'function') {
          res.append('Set-Cookie', cookieStr);
        } else {
          res.setHeader('Set-Cookie', cookieStr);
        }
      }

      req.visitorId = vid;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export const visitorCookieMiddleware = createVisitorCookieMiddleware();

export function requireSameOriginMutation(req, res, next) {
  const headers = req.headers || {};

  // 1. Block cross-site Fetch Metadata requests
  const secFetchSite = typeof headers['sec-fetch-site'] === 'string'
    ? headers['sec-fetch-site'].trim().toLowerCase()
    : '';
  if (secFetchSite === 'cross-site') {
    return res.status(403).json({ error: 'Yêu cầu cross-site không được phép.' });
  }

  // 2. Validate Origin header when present
  if (typeof headers.origin === 'string') {
    const originRaw = headers.origin.trim();
    if (!originRaw || originRaw.toLowerCase() === 'null') {
      return res.status(403).json({ error: 'Nguồn gốc yêu cầu (Origin) không hợp lệ.' });
    }
    let parsedOrigin;
    try {
      parsedOrigin = new URL(originRaw);
    } catch {
      return res.status(403).json({ error: 'Nguồn gốc yêu cầu (Origin) không hợp lệ.' });
    }
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return res.status(403).json({ error: 'Nguồn gốc yêu cầu (Origin) không hợp lệ.' });
    }

    const remoteAddr = req.socket?.remoteAddress || '';
    const forwardedHost = isLoopbackAddress(remoteAddr) && typeof headers['x-forwarded-host'] === 'string'
      ? headers['x-forwarded-host']
      : '';
    const expectedHostRaw = String(forwardedHost || headers.host || '').split(',')[0].trim();
    if (!expectedHostRaw) {
      return res.status(403).json({ error: 'Thiếu thông tin Host hợp lệ.' });
    }

    let normalizedExpectedHost;
    try {
      normalizedExpectedHost = new URL(`${parsedOrigin.protocol}//${expectedHostRaw}`).host.toLowerCase();
    } catch {
      return res.status(403).json({ error: 'Nguồn gốc yêu cầu (Origin) không hợp lệ.' });
    }
    if (parsedOrigin.host.toLowerCase() !== normalizedExpectedHost) {
      return res.status(403).json({ error: 'Nguồn gốc yêu cầu (Origin) không hợp lệ.' });
    }
  }

  // 3. Require application/json Content-Type on state-mutating requests
  const method = String(req.method || 'GET').toUpperCase();
  if (MUTATION_METHODS.has(method)) {
    const contentType = String(headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      return res.status(415).json({ error: 'Yêu cầu phải sử dụng Content-Type: application/json.' });
    }
  }

  return next();
}

export function requireLocalHostOnly(req, res, next) {
  if (!isDirectLocalhostRequest(req)) {
    return res.status(403).json({
      error: 'Trang quản trị /admin chỉ được phép truy cập trực tiếp tại máy chủ (localhost).'
    });
  }
  return next();
}
