import { generateVisitorId } from './rng.js';

const COOKIE_NAME = 'hny_vid';
const VISITOR_ID_REGEX = /^[a-f0-9]{32}$/;
const LOCAL_HOST_HEADER_REGEX = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

const PROXY_HEADERS = [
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
  'via'
];

export function parseCookies(cookieHeader) {
  const result = Object.create(null);
  if (typeof cookieHeader !== 'string' || !cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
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
    if (Object.hasOwn(req.headers, h)) {
      return false;
    }
  }

  const hostHeader = String(req.headers.host || '');
  if (!LOCAL_HOST_HEADER_REGEX.test(hostHeader)) {
    return false;
  }

  return true;
}

export function getClientIp(req) {
  const cfIp = req.headers['cf-connecting-ip'];
  if (typeof cfIp === 'string' && cfIp.trim()) {
    return cfIp.trim().slice(0, 64);
  }
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  const remote = req.socket?.remoteAddress || 'unknown';
  return remote.replace(/^::ffff:/, '');
}

export function securityHeadersMiddleware(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"
  );
  next();
}

export function createRateLimiter({ windowMs = 60_000, max = 90 } = {}) {
  const buckets = new Map();
  return (req, res, next) => {
    if (isDirectLocalhostRequest(req)) return next();
    const ip = getClientIp(req);
    const now = Date.now();
    let entry = buckets.get(ip);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(ip, entry);
      if (buckets.size > 2000) {
        for (const [k, v] of buckets.entries()) {
          if (now > v.resetAt) buckets.delete(k);
        }
      }
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ error: 'Bạn thao tác hơi nhanh rồi, chờ vài giây rồi thử lại nhé!' });
    }
    return next();
  };
}

export function visitorCookieMiddleware(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  let vid = cookies[COOKIE_NAME];
  if (!vid || !VISITOR_ID_REGEX.test(vid)) {
    vid = generateVisitorId();
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const cookieParts = [
      `${COOKIE_NAME}=${vid}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      'Max-Age=31536000'
    ];
    if (isHttps) {
      cookieParts.push('Secure');
    }
    res.setHeader('Set-Cookie', cookieParts.join('; '));
  }
  req.visitorId = vid;
  next();
}

export function requireLocalHostOnly(req, res, next) {
  if (!isDirectLocalhostRequest(req)) {
    return res.status(403).json({
      error: 'Trang quản trị /admin chỉ được phép truy cập trực tiếp tại máy chủ (localhost).'
    });
  }
  return next();
}
