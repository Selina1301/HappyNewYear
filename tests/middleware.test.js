import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROXY_HEADERS,
  createRateLimiter,
  createVisitorCookieMiddleware,
  getClientIp,
  isDirectLocalhostRequest,
  parseCookies,
  requireSameOriginMutation,
  securityHeadersMiddleware,
  signVisitorId,
  verifySignedVisitorCookie
} from '../server/middleware.js';

function createMockRes() {
  const headers = new Map();
  let statusCode = 200;
  let jsonBody = null;
  return {
    setHeader(name, val) {
      headers.set(name.toLowerCase(), val);
    },
    getHeader(name) {
      return headers.get(name.toLowerCase());
    },
    append(name, val) {
      const key = name.toLowerCase();
      const prev = headers.get(key);
      if (prev === undefined) headers.set(key, val);
      else headers.set(key, Array.isArray(prev) ? [...prev, val] : [prev, val]);
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      jsonBody = body;
      return this;
    },
    get _status() { return statusCode; },
    get _json() { return jsonBody; },
    get _headers() { return headers; }
  };
}

test('parseCookies enforces RFC 6265 first-value-wins, null prototype, and malformed encoding safety', () => {
  const cookies = parseCookies('hny_vid=first; hny_vid=second; __proto__=polluted; constructor=bad; broken=%E0%A4%A');
  assert.equal(Object.getPrototypeOf(cookies), null);
  assert.equal(cookies.hny_vid, 'first');
  assert.equal(cookies.broken, '%E0%A4%A');
  assert.equal(Object.hasOwn(cookies, '__proto__'), false);
  assert.equal(Object.hasOwn(cookies, 'constructor'), false);
  assert.equal(Object.hasOwn(cookies, 'prototype'), false);
});

test('isDirectLocalhostRequest rejects EVERY PROXY_HEADERS entry (even empty) and spoofed Host headers (M-10)', () => {
  const baseReq = {
    socket: { remoteAddress: '127.0.0.1' },
    headers: { host: 'localhost:3000' }
  };
  assert.equal(isDirectLocalhostRequest(baseReq), true);
  assert.equal(isDirectLocalhostRequest({
    socket: { remoteAddress: '::1' },
    headers: { host: '[::1]:3000' }
  }), true);

  // Every single proxy header — even with empty string value — must disqualify localhost trust
  for (const header of PROXY_HEADERS) {
    assert.equal(
      isDirectLocalhostRequest({
        socket: { remoteAddress: '127.0.0.1' },
        headers: { host: 'localhost:3000', [header]: '' }
      }),
      false,
      `Expected empty ${header} to be rejected`
    );
    assert.equal(
      isDirectLocalhostRequest({
        socket: { remoteAddress: '127.0.0.1' },
        headers: { host: 'localhost:3000', [header]: '1.2.3.4' }
      }),
      false,
      `Expected populated ${header} to be rejected`
    );
  }

  // Host header spoofing & non-loopback remoteAddress must fail
  for (const badHost of ['', 'evil.com', 'localhost.evil.com:3000', '127.0.0.1.nip.io']) {
    assert.equal(
      isDirectLocalhostRequest({
        socket: { remoteAddress: '127.0.0.1' },
        headers: { host: badHost }
      }),
      false,
      `Expected spoofed Host "${badHost}" to be rejected`
    );
  }
  assert.equal(
    isDirectLocalhostRequest({
      socket: { remoteAddress: '192.168.1.50' },
      headers: { host: 'localhost:3000' }
    }),
    false
  );
});

test('getClientIp only trusts proxy headers on loopback sockets and validates with net.isIP (M-10)', () => {
  // Loopback proxy with valid CF IP
  assert.equal(
    getClientIp({
      socket: { remoteAddress: '127.0.0.1' },
      headers: { 'cf-connecting-ip': '118.70.12.34' }
    }),
    '118.70.12.34'
  );

  // Loopback proxy with garbage CF IP falls back to valid first XFF IP
  assert.equal(
    getClientIp({
      socket: { remoteAddress: '::ffff:127.0.0.1' },
      headers: {
        'cf-connecting-ip': 'not-an-ip; drop table',
        'x-forwarded-for': '203.0.113.9, 10.0.0.1'
      }
    }),
    '203.0.113.9'
  );

  // Loopback proxy with invalid XFF falls back to socket address
  assert.equal(
    getClientIp({
      socket: { remoteAddress: '127.0.0.1' },
      headers: { 'x-forwarded-for': 'spoofed-text' }
    }),
    '127.0.0.1'
  );

  // Non-loopback client spoofing cf-connecting-ip / x-forwarded-for MUST be ignored
  assert.equal(
    getClientIp({
      socket: { remoteAddress: '::ffff:192.168.1.25' },
      headers: {
        'cf-connecting-ip': '1.1.1.1',
        'x-forwarded-for': '8.8.8.8'
      }
    }),
    '192.168.1.25'
  );
});

test('HMAC-signed hny_vid rejects unsigned/tampered cookies and parses multi-value x-forwarded-proto', async () => {
  const secret = 'test-hmac-secret-key-0123456789abcdef';
  const mw = createVisitorCookieMiddleware({ hmacKey: secret });

  // Valid signed cookie is accepted without re-issuing Set-Cookie
  const validId = '0123456789abcdef0123456789abcdef';
  const signedVal = signVisitorId(validId, secret);
  assert.equal(verifySignedVisitorCookie(signedVal, secret), validId);
  assert.equal(verifySignedVisitorCookie(validId, secret), null);
  assert.equal(verifySignedVisitorCookie(`${validId}.0000000000000000`, secret), null);

  const reqValid = {
    headers: { cookie: `hny_vid=${signedVal}` },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resValid = createMockRes();
  let nextCalled = false;
  await mw(reqValid, resValid, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(reqValid.visitorId, validId);
  assert.equal(resValid.getHeader('set-cookie'), undefined);

  // Forged unsigned cookie is rejected and replaced with a freshly signed Secure cookie when x-forwarded-proto starts with https
  const reqForged = {
    headers: {
      cookie: `hny_vid=${validId}`,
      'x-forwarded-proto': 'https, http'
    },
    socket: { remoteAddress: '127.0.0.1' }
  };
  const resForged = createMockRes();
  await mw(reqForged, resForged, () => {});
  assert.notEqual(reqForged.visitorId, validId);
  const issued = resForged.getHeader('set-cookie');
  assert.match(issued, /^hny_vid=[a-f0-9]{32}\.[a-f0-9]{16};/);
  assert.match(issued, /HttpOnly/);
  assert.match(issued, /SameSite=Lax/);
  assert.match(issued, /Secure/);
});

test('createRateLimiter enforces maxBuckets FIFO cap, returns 429 with Retry-After, and bypasses direct localhost', () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, maxBuckets: 3 });
  try {
    // Direct localhost bypasses rate limiter
    for (let i = 0; i < 5; i += 1) {
      let ok = false;
      const res = createMockRes();
      limiter(
        { socket: { remoteAddress: '127.0.0.1' }, headers: { host: 'localhost:3000' } },
        res,
        () => { ok = true; }
      );
      assert.equal(ok, true);
    }

    // Remote IP hits limit on 3rd call and receives 429 + Retry-After
    const makeProxyReq = (ip) => ({
      socket: { remoteAddress: '127.0.0.1' },
      headers: { host: 'demo.trycloudflare.com', 'cf-connecting-ip': ip }
    });

    for (let i = 0; i < 2; i += 1) {
      let ok = false;
      limiter(makeProxyReq('198.51.100.1'), createMockRes(), () => { ok = true; });
      assert.equal(ok, true);
    }
    const blockedRes = createMockRes();
    let blockedNext = false;
    limiter(makeProxyReq('198.51.100.1'), blockedRes, () => { blockedNext = true; });
    assert.equal(blockedNext, false);
    assert.equal(blockedRes._status, 429);
    assert.ok(Number(blockedRes.getHeader('retry-after')) >= 1);

    // FIFO eviction caps buckets.size <= maxBuckets (3)
    limiter(makeProxyReq('198.51.100.2'), createMockRes(), () => {});
    limiter(makeProxyReq('198.51.100.3'), createMockRes(), () => {});
    limiter(makeProxyReq('198.51.100.4'), createMockRes(), () => {});
    assert.equal(limiter.buckets.size, 3);
    assert.equal(limiter.buckets.has('198.51.100.1'), false);
    assert.equal(limiter.buckets.has('198.51.100.4'), true);
  } finally {
    limiter.destroy();
  }
});

test('securityHeadersMiddleware enforces hardened CSP, CORP on /api/*, and Google-Fonts-free no-referrer policy on /admin', () => {
  const resPublic = createMockRes();
  securityHeadersMiddleware({ path: '/' }, resPublic, () => {});
  assert.match(resPublic.getHeader('content-security-policy'), /form-action 'self'/);
  assert.match(resPublic.getHeader('content-security-policy'), /fonts\.googleapis\.com/);
  assert.equal(resPublic.getHeader('referrer-policy'), 'strict-origin-when-cross-origin');

  const resApi = createMockRes();
  securityHeadersMiddleware({ path: '/api/time' }, resApi, () => {});
  assert.equal(resApi.getHeader('cross-origin-resource-policy'), 'same-origin');
  assert.equal(resApi.getHeader('cache-control'), 'no-store');

  const resAdmin = createMockRes();
  securityHeadersMiddleware({ path: '/%61dmin' }, resAdmin, () => {});
  assert.equal(resAdmin.getHeader('referrer-policy'), 'no-referrer');
  assert.equal(resAdmin.getHeader('cache-control'), 'no-store');
  assert.doesNotMatch(resAdmin.getHeader('content-security-policy'), /fonts\.googleapis\.com/);
  assert.doesNotMatch(resAdmin.getHeader('content-security-policy'), /fonts\.gstatic\.com/);
  assert.match(resAdmin.getHeader('content-security-policy'), /style-src 'self' 'unsafe-inline'/);
  assert.match(resAdmin.getHeader('content-security-policy'), /font-src 'self'/);
});

test('requireSameOriginMutation blocks cross-site Origin/Sec-Fetch-Site and non-JSON mutations', () => {
  // Cross-site Sec-Fetch-Site -> 403
  const r1 = createMockRes();
  requireSameOriginMutation({
    method: 'POST',
    headers: { host: 'localhost:3000', 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' },
    socket: { remoteAddress: '127.0.0.1' }
  }, r1, () => assert.fail('Should not call next'));
  assert.equal(r1._status, 403);

  // Cross-site Origin -> 403
  const r2 = createMockRes();
  requireSameOriginMutation({
    method: 'POST',
    headers: { host: 'localhost:3000', origin: 'https://evil.example', 'content-type': 'application/json' },
    socket: { remoteAddress: '127.0.0.1' }
  }, r2, () => assert.fail('Should not call next'));
  assert.equal(r2._status, 403);

  // Null Origin -> 403
  const r3 = createMockRes();
  requireSameOriginMutation({
    method: 'PUT',
    headers: { host: 'localhost:3000', origin: 'null', 'content-type': 'application/json' },
    socket: { remoteAddress: '127.0.0.1' }
  }, r3, () => assert.fail('Should not call next'));
  assert.equal(r3._status, 403);

  // Non-JSON Content-Type on POST -> 415
  const r4 = createMockRes();
  requireSameOriginMutation({
    method: 'POST',
    headers: { host: 'localhost:3000', origin: 'http://localhost:3000', 'content-type': 'text/plain' },
    socket: { remoteAddress: '127.0.0.1' }
  }, r4, () => assert.fail('Should not call next'));
  assert.equal(r4._status, 415);

  // Same-origin JSON POST -> allowed
  let okPost = false;
  requireSameOriginMutation({
    method: 'POST',
    headers: {
      host: 'localhost:3000',
      origin: 'http://localhost:3000',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json; charset=utf-8'
    },
    socket: { remoteAddress: '127.0.0.1' }
  }, createMockRes(), () => { okPost = true; });
  assert.equal(okPost, true);

  // Same-origin GET without Content-Type -> allowed (for /api/admin/overview)
  let okGet = false;
  requireSameOriginMutation({
    method: 'GET',
    headers: { host: 'localhost:3000', 'sec-fetch-site': 'same-origin' },
    socket: { remoteAddress: '127.0.0.1' }
  }, createMockRes(), () => { okGet = true; });
  assert.equal(okGet, true);
});
