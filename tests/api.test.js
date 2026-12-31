import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_DATA_DIR } from '../server/paths.js';
import { createApp } from '../server/app.js';

async function startTestServer(nowMs, extraOptions = {}) {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hny2027-api-'));
  const dataDir = path.join(tmpRoot, 'data');
  const storageDir = path.join(tmpRoot, 'storage');
  const photosDir = path.join(tmpRoot, 'photos');
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(storageDir, { recursive: true });
  await fs.mkdir(photosDir, { recursive: true });

  for (const file of ['config.json', 'wishes.json', 'fortunes.json']) {
    await fs.copyFile(path.join(DEFAULT_DATA_DIR, file), path.join(dataDir, file));
  }

  // Isolated test photos fixture (never coupled to public/photos/ sample files!)
  await fs.writeFile(path.join(photosDir, '01-hoa-gao.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  await fs.writeFile(path.join(photosDir, '02-banh-chung.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>', 'utf8');
  await fs.writeFile(path.join(photosDir, '03-den-long.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  await fs.writeFile(path.join(photosDir, 'captions.json'), JSON.stringify({
    '01-hoa-gao.jpg': 'Hoa gạo đầu làng'
  }), 'utf8');
  await fs.writeFile(path.join(photosDir, 'evil.html'), '<script>alert(1)</script>', 'utf8');

  let currentNow = nowMs;
  const { app, store } = createApp({
    dataDir,
    storageDir,
    photosDir,
    nowFn: () => currentNow,
    ...extraOptions
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    dataDir,
    storageDir,
    photosDir,
    store,
    setNow: (ms) => { currentNow = ms; },
    close: async () => {
      await store.flush();
      await new Promise((resolve) => server.close(resolve));
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  };
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

test('Countdown lock, post-midnight preview isolation (M-03), read-only GET /api/session (M-01), and full visitor flow', async () => {
  const midnightMs = Date.parse('2027-02-06T00:00:00+07:00');
  const srv = await startTestServer(midnightMs - 1000);

  try {
    // Health & readiness probes are 200, Cache-Control: no-store, and emit NO Set-Cookie
    const healthRes = await fetch(`${srv.baseUrl}/healthz`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('set-cookie'), null);
    assert.equal(healthRes.headers.get('cache-control'), 'no-store');
    assert.equal((await healthRes.json()).ok, true);

    const readyRes = await fetch(`${srv.baseUrl}/readyz`);
    assert.equal(readyRes.status, 200);
    assert.equal(readyRes.headers.get('set-cookie'), null);
    assert.equal((await readyRes.json()).ok, true);

    // 1 second before midnight -> locked, rich metadata returned in /api/time, NO Set-Cookie
    const rBefore = await fetch(`${srv.baseUrl}/api/time`);
    assert.equal(rBefore.status, 200);
    assert.equal(rBefore.headers.get('set-cookie'), null);
    assert.equal(rBefore.headers.get('cross-origin-resource-policy'), 'same-origin');
    const dataBefore = await rBefore.json();
    assert.equal(dataBefore.isUnlocked, false);
    assert.equal(dataBefore.totalWishes, 13);
    assert.equal(dataBefore.totalFortunes, 32);
    assert.equal(dataBefore.contactUrl, 'https://web.facebook.com/tung.duong.1301');
    assert.equal(Array.isArray(dataBefore.lixiTiers), true);
    assert.equal(dataBefore.lixiTiers.length, 4);

    // Attempting to draw wish, fortune, or lì xì before midnight without preview returns 403
    assert.equal((await fetch(`${srv.baseUrl}/api/wish/draw`, { method: 'POST', headers: JSON_HEADERS, body: '{}' })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/api/fortune/draw`, { method: 'POST', headers: JSON_HEADERS, body: '{}' })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/api/lixi/draw`, { method: 'POST', headers: JSON_HEADERS, body: '{}' })).status, 403);

    // Preview mode (?demo=1) before midnight works without mutating real state or minting LIXI-2027 codes
    const previewLixiRes = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, 'X-Preview-Demo': '1' },
      body: JSON.stringify({ envelopeIndex: 1 })
    });
    assert.equal(previewLixiRes.status, 200);
    const previewLixi = await previewLixiRes.json();
    assert.equal(previewLixi.isPreview, true);
    assert.match(previewLixi.lixi.ticketCode, /^DEMO-2027-/);

    const overviewAfterPreview = await (await fetch(`${srv.baseUrl}/api/admin/overview`)).json();
    assert.equal(overviewAfterPreview.stats.totalLixiDraws, 0);
    assert.equal(Array.isArray(overviewAfterPreview.lixiTiers), true);

    // Exact midnight Vietnam time -> unlocked!
    srv.setNow(midnightMs);
    const rMid = await fetch(`${srv.baseUrl}/api/time`);
    const dataMid = await rMid.json();
    assert.equal(dataMid.isUnlocked, true);
    assert.equal(dataMid.realUnlocked, true);

    // Post-midnight preview isolation (M-03): ?demo=1 & ?preview=<secret> STILL stay isPreviewOnly=true!
    const cfg = await srv.store.getConfig();
    const postMidnightDemoTime = await (await fetch(`${srv.baseUrl}/api/time?demo=1`)).json();
    assert.equal(postMidnightDemoTime.realUnlocked, true);
    assert.equal(postMidnightDemoTime.isPreviewOnly, true);

    const postMidnightSecretDraw = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, 'X-Preview-Secret': cfg.previewSecret },
      body: JSON.stringify({ envelopeIndex: 2 })
    });
    const postMidnightDemoData = await postMidnightSecretDraw.json();
    assert.equal(postMidnightDemoData.isPreview, true);
    assert.match(postMidnightDemoData.lixi.ticketCode, /^DEMO-2027-/);
    assert.equal((await (await fetch(`${srv.baseUrl}/api/admin/overview`)).json()).stats.totalLixiDraws, 0);

    // GET /api/session is strictly read-only on storage/state.json and issues HMAC-signed hny_vid cookie
    const rSess = await fetch(`${srv.baseUrl}/api/session?to=MinhAnh`);
    assert.equal(rSess.status, 200);
    const setCookieHeader = rSess.headers.get('set-cookie');
    assert.match(setCookieHeader, /^hny_vid=[a-f0-9]{32}\.[a-f0-9]{16};/);
    const cookie = setCookieHeader.split(';')[0];
    const sessData = await rSess.json();
    assert.equal(sessData.guestName, 'MinhAnh');
    assert.equal(sessData.wish, null);

    // Confirm GET /api/session did NOT create a visitor record in storage/state.json
    assert.equal((await (await fetch(`${srv.baseUrl}/api/admin/overview`)).json()).stats.totalVisitors, 0);

    // Drawing a wish persists optional guestName from body when visitor hasn't saved one yet
    const rWish = await fetch(`${srv.baseUrl}/api/wish/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, Cookie: cookie },
      body: JSON.stringify({ guestName: 'MinhAnh' })
    });
    assert.equal(rWish.status, 200);
    const wishData = await rWish.json();
    assert.ok(wishData.wish.id >= 1 && wishData.wish.id <= 13);

    // Session now reflects persisted guestName and wish; preview session stays blank!
    const sessAfterDraw = await (await fetch(`${srv.baseUrl}/api/session`, { headers: { Cookie: cookie } })).json();
    assert.equal(sessAfterDraw.guestName, 'MinhAnh');
    assert.equal(sessAfterDraw.wish.id, wishData.wish.id);

    const previewSession = await (await fetch(`${srv.baseUrl}/api/session?demo=1&to=Test`, { headers: { Cookie: cookie } })).json();
    assert.equal(previewSession.isPreviewOnly, true);
    assert.equal(previewSession.guestName, 'Test');
    assert.equal(previewSession.wish, null);

    // Photos API uses isolated temp fixture, appends ?v=<mtimeMs>, and has NO Set-Cookie
    const rPhotos = await fetch(`${srv.baseUrl}/api/photos`);
    assert.equal(rPhotos.headers.get('set-cookie'), null);
    const photosData = await rPhotos.json();
    assert.equal(photosData.count, 3);
    assert.match(photosData.photos[0].url, /^\/photos\/01-hoa-gao\.jpg\?v=\d+$/);
    assert.equal(photosData.photos[0].caption, 'Hoa gạo đầu làng');

    // /photos serves sandbox CSP on SVG, emits NO Set-Cookie, and blocks captions.json & non-images with 404 (M-19)
    const svgRes = await fetch(`${srv.baseUrl}/photos/02-banh-chung.svg`);
    assert.equal(svgRes.status, 200);
    assert.equal(svgRes.headers.get('set-cookie'), null);
    assert.equal(svgRes.headers.get('content-security-policy'), "default-src 'none'; sandbox");

    assert.equal((await fetch(`${srv.baseUrl}/photos/captions.json`)).status, 404);
    assert.equal((await fetch(`${srv.baseUrl}/photos/captions%2ejson`)).status, 404);
    assert.equal((await fetch(`${srv.baseUrl}/photos/evil.html`)).status, 404);

    // Static assets revalidate cleanly and emit NO Set-Cookie
    const indexRes = await fetch(`${srv.baseUrl}/`);
    assert.equal(indexRes.status, 200);
    assert.equal(indexRes.headers.get('set-cookie'), null);
    assert.equal(indexRes.headers.get('cache-control'), 'no-cache, must-revalidate');

    const rFortune = await fetch(`${srv.baseUrl}/api/fortune/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, Cookie: cookie },
      body: '{}'
    });
    const fortuneData = await rFortune.json();
    assert.ok(fortuneData.fortune.number >= 1 && fortuneData.fortune.number <= 32);

    const rLixi1 = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, Cookie: cookie },
      body: JSON.stringify({ envelopeIndex: 3 })
    });
    assert.equal(rLixi1.status, 200);
    const lixi1 = await rLixi1.json();
    assert.equal(lixi1.alreadyDrawn, false);
    assert.ok([5000, 10000, 20000, 50000].includes(lixi1.lixi.amount));
    assert.match(lixi1.lixi.ticketCode, /^LIXI-2027-/);

    // Retry with same signed cookie returns identical ticketCode
    const rLixi2 = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, Cookie: cookie },
      body: JSON.stringify({ envelopeIndex: 1 })
    });
    assert.equal(rLixi2.status, 200);
    const lixi2 = await rLixi2.json();
    assert.equal(lixi2.alreadyDrawn, true);
    assert.equal(lixi2.lixi.ticketCode, lixi1.lixi.ticketCode);
  } finally {
    await srv.close();
  }
});

test('Security hardening: admin guard, POST /%61dmin, query-object crash (M-15), malformed JSON, payload limits, oneDrawPerIp 409 (M-02)', async () => {
  const midnightMs = Date.parse('2027-02-06T00:00:00+07:00');
  const srv = await startTestServer(midnightMs - 5000);

  try {
    // Boot must NEVER modify data/config.json (M-20)
    const rawDiskConfig = JSON.parse(await fs.readFile(path.join(srv.dataDir, 'config.json'), 'utf8'));
    assert.equal(rawDiskConfig.previewSecret, '');
    const cfg = await srv.store.getConfig();
    assert.ok(cfg.previewSecret.length >= 16);

    // Direct localhost /admin -> 200, Cache-Control: no-store, no Set-Cookie, no Google Fonts in CSP
    const adminRes = await fetch(`${srv.baseUrl}/admin`);
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.headers.get('set-cookie'), null);
    assert.equal(adminRes.headers.get('cache-control'), 'no-store');
    assert.equal(adminRes.headers.get('referrer-policy'), 'no-referrer');
    assert.doesNotMatch(adminRes.headers.get('content-security-policy'), /fonts\.googleapis\.com/);

    // POST /%61dmin and POST /admin must be rejected (405)
    assert.equal((await fetch(`${srv.baseUrl}/%61dmin`, { method: 'POST', headers: JSON_HEADERS, body: '{}' })).status, 405);
    assert.equal((await fetch(`${srv.baseUrl}/admin`, { method: 'POST', headers: JSON_HEADERS, body: '{}' })).status, 405);

    // Query object injection (?preview[toString]=1 & ?demo[toString]=1) must NOT crash with 500 (M-15)
    assert.equal((await fetch(`${srv.baseUrl}/api/time?preview[toString]=1`)).status, 200);
    assert.equal((await fetch(`${srv.baseUrl}/api/time?demo[toString]=1`)).status, 200);

    // Malformed JSON and JSON null return 400 (never 500)
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: '{bad'
    })).status, 400);
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: 'null'
    })).status, 400);

    // Missing/non-JSON Content-Type rejected with 415; cross-site Origin/Sec-Fetch-Site rejected with 403
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: 'name=abc'
    })).status, 415);
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, Origin: 'https://evil.example' },
      body: JSON.stringify({ name: 'Test' })
    })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/overview`, {
      headers: { 'Sec-Fetch-Site': 'cross-site' }
    })).status, 403);

    // Input validation on /api/guest-name and /api/lixi/draw
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ name: 12345 })
    })).status, 400);

    srv.setNow(midnightMs);
    for (const badIndex of [-1, 6, 1.5, '2', null]) {
      assert.equal((await fetch(`${srv.baseUrl}/api/lixi/draw`, {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ envelopeIndex: badIndex })
      })).status, 400, `Expected 400 for envelopeIndex=${JSON.stringify(badIndex)}`);
    }

    // Global 16kb JSON limit rejects >16kb on normal routes with 413, while /api/admin/wishes allows >16kb (up to 256kb)
    const bigPayload = JSON.stringify({ name: 'A'.repeat(20_000) });
    assert.equal((await fetch(`${srv.baseUrl}/api/guest-name`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: bigPayload
    })).status, 413);

    const largeWishes = Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      title: `Lời chúc ${i + 1}`,
      seal: 'Cát Tường',
      text: 'X'.repeat(700)
    }));
    const largeWishesBody = JSON.stringify({ wishes: largeWishes });
    assert.ok(Buffer.byteLength(largeWishesBody) > 16 * 1024);
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/wishes`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: largeWishesBody
    })).status, 200);

    // Unknown /api/* returns JSON 404
    const notFoundApi = await fetch(`${srv.baseUrl}/api/does-not-exist`);
    assert.equal(notFoundApi.status, 404);
    assert.match(notFoundApi.headers.get('content-type'), /application\/json/);

    // Invalid config patches return 400 (2027-02-30, diacritics previewSecret, javascript: contactUrl, whitespace hostName)
    for (const badPatch of [
      { targetIso: '2027-02-30T00:00:00+07:00' },
      { previewSecret: 'tết2027' },
      { contactUrl: 'javascript:alert(1)' },
      { hostName: '   ' },
      []
    ]) {
      const r = await fetch(`${srv.baseUrl}/api/admin/config`, {
        method: 'PUT',
        headers: JSON_HEADERS,
        body: JSON.stringify(badPatch)
      });
      assert.equal(r.status, 400, `Expected 400 for patch ${JSON.stringify(badPatch)}`);
    }

    // Simulated Cloudflare Tunnel forwarded requests -> FORBIDDEN (403) on /admin & /api/admin/*
    const cfHeaders = { 'cf-connecting-ip': '118.70.12.34' };
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/overview`, { headers: cfHeaders })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/admin`, { headers: { 'cf-ray': '8f123abc-SIN' } })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/admin.html`, { headers: { 'x-forwarded-for': '118.70.12.34' } })).status, 403);
    for (const bypassPath of ['/%61dmin.html', '/admin%2ehtml', '/./admin.html', '/css/../admin.html']) {
      const r = await fetch(`${srv.baseUrl}${bypassPath}`, { headers: cfHeaders });
      assert.ok(r.status === 403 || r.status === 404, `Expected 403/404 for ${bypassPath}, got ${r.status}`);
    }

    // oneDrawPerIp returns HTTP 409 without leaking ticketCode (M-02)
    await fetch(`${srv.baseUrl}/api/admin/config`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ oneDrawPerIp: true })
    });

    const firstIpDraw = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, 'cf-connecting-ip': '203.0.113.55' },
      body: JSON.stringify({ envelopeIndex: 0 })
    });
    assert.equal(firstIpDraw.status, 200);
    const firstIpData = await firstIpDraw.json();
    assert.match(firstIpData.lixi.ticketCode, /^LIXI-2027-/);

    const secondIpDraw = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { ...JSON_HEADERS, 'cf-connecting-ip': '203.0.113.55' },
      body: JSON.stringify({ envelopeIndex: 1 })
    });
    assert.equal(secondIpDraw.status, 409);
    const secondIpData = await secondIpDraw.json();
    assert.equal(secondIpData.ipBlocked, true);
    assert.equal(secondIpData.lixi, null);
    assert.equal(JSON.stringify(secondIpData).includes(firstIpData.lixi.ticketCode), false);
  } finally {
    await srv.close();
  }
});

test('CapacityError surfaces as HTTP 503 when all visitor slots hold lixi (M-01)', async () => {
  const midnightMs = Date.parse('2027-02-06T00:00:00+07:00');
  const srv = await startTestServer(midnightMs, { maxVisitors: 1 });
  try {
    const first = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ envelopeIndex: 0 })
    });
    assert.equal(first.status, 200);

    const second = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ envelopeIndex: 0 })
    });
    assert.equal(second.status, 503);
  } finally {
    await srv.close();
  }
});

test('Edge invariants: forceUnlocked preview isolation, corrupt targetIso -> targetMs null, photo cache invalidation, unsigned cookie rejection, and sanitized 500 on I/O errors', async () => {
  const beforeMidnight = Date.parse('2027-02-05T12:00:00+07:00');
  const srv = await startTestServer(beforeMidnight);
  try {
    // forceUnlocked: true still keeps ?demo=1 preview isolated (M-03)
    const updRes = await fetch(`${srv.baseUrl}/api/admin/config`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ forceUnlocked: true })
    });
    assert.equal(updRes.status, 200);
    const demoTime = await (await fetch(`${srv.baseUrl}/api/time?demo=1`)).json();
    assert.equal(demoTime.realUnlocked, true);
    assert.equal(demoTime.isPreviewOnly, true);

    // Forged unsigned hny_vid cookie is rejected and replaced with a fresh HMAC-signed cookie
    const forgedId = 'a'.repeat(32);
    const forgedRes = await fetch(`${srv.baseUrl}/api/session`, {
      headers: { Cookie: `hny_vid=${forgedId}` }
    });
    assert.equal(forgedRes.status, 200);
    const reissued = forgedRes.headers.get('set-cookie');
    assert.match(reissued, /^hny_vid=[a-f0-9]{32}\.[a-f0-9]{16};/);
    assert.equal(reissued.includes(forgedId), false);

    // Photo cache invalidates when /api/admin/overview runs (M-30)
    const initialPhotos = await (await fetch(`${srv.baseUrl}/api/photos`)).json();
    assert.equal(initialPhotos.count, 3);
    await fs.writeFile(path.join(srv.photosDir, '04-new-photo.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    const overview = await (await fetch(`${srv.baseUrl}/api/admin/overview`)).json();
    assert.equal(overview.photoCount, 4);
    const refreshedPhotos = await (await fetch(`${srv.baseUrl}/api/photos`)).json();
    assert.equal(refreshedPhotos.count, 4);

    // Real I/O error on PUT /api/admin/config returns sanitized 500 (never 400 and never leaks disk paths!)
    const overridePath = path.join(srv.storageDir, 'config.override.json');
    await fs.rm(overridePath, { force: true });
    await fs.mkdir(overridePath); // directory at target file path causes write/rename EISDIR/EPERM failure
    const ioErrRes = await fetch(`${srv.baseUrl}/api/admin/config`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ hostName: 'Valid Name' })
    });
    assert.equal(ioErrRes.status, 500);
    const ioErrData = await ioErrRes.json();
    assert.equal(ioErrData.error, 'Đã xảy ra lỗi phía máy chủ.');
    assert.equal(ioErrData.error.includes(srv.storageDir), false);
    await fs.rm(overridePath, { recursive: true, force: true });
  } finally {
    await srv.close();
  }

  // Corrupt targetIso on disk -> targetMs === null and realUnlocked === false
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hny2027-corrupt-iso-'));
  try {
    const dataDir = path.join(tmpRoot, 'data');
    const storageDir = path.join(tmpRoot, 'storage');
    await fs.mkdir(dataDir, { recursive: true });
    await fs.mkdir(storageDir, { recursive: true });
    for (const file of ['wishes.json', 'fortunes.json']) {
      await fs.copyFile(path.join(DEFAULT_DATA_DIR, file), path.join(dataDir, file));
    }
    const baseCfg = JSON.parse(await fs.readFile(path.join(DEFAULT_DATA_DIR, 'config.json'), 'utf8'));
    baseCfg.targetIso = '2027-02-30T00:00:00+07:00';
    await fs.writeFile(path.join(dataDir, 'config.json'), JSON.stringify(baseCfg), 'utf8');

    const { app, store } = createApp({ dataDir, storageDir, photosDir: tmpRoot });
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const { port } = server.address();
      const res = await fetch(`http://127.0.0.1:${port}/api/time`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.targetMs, null);
      assert.equal(data.realUnlocked, false);
      assert.equal(data.isUnlocked, false);
    } finally {
      await store.flush();
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});
