import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_DATA_DIR, DEFAULT_PHOTOS_DIR } from '../server/paths.js';
import { createApp } from '../server/app.js';

async function startTestServer(nowMs) {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hny2027-api-'));
  const dataDir = path.join(tmpRoot, 'data');
  const storageDir = path.join(tmpRoot, 'storage');
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(storageDir, { recursive: true });

  for (const file of ['config.json', 'wishes.json', 'fortunes.json']) {
    await fs.copyFile(path.join(DEFAULT_DATA_DIR, file), path.join(dataDir, file));
  }

  let currentNow = nowMs;
  const { app, store } = createApp({
    dataDir,
    storageDir,
    photosDir: DEFAULT_PHOTOS_DIR,
    nowFn: () => currentNow
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    store,
    setNow: (ms) => { currentNow = ms; },
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  };
}

test('Countdown lock enforces Vietnam 00:00:00 (2027-02-06T00:00:00+07:00) and unlocks at midnight', async () => {
  const midnightMs = Date.parse('2027-02-06T00:00:00+07:00');
  const srv = await startTestServer(midnightMs - 1000);

  try {
    // 1 second before midnight -> locked
    const rBefore = await fetch(`${srv.baseUrl}/api/time`);
    assert.equal(rBefore.status, 200);
    const dataBefore = await rBefore.json();
    assert.equal(dataBefore.isUnlocked, false);

    // Attempting to draw wish, fortune, or lì xì before midnight without preview returns 403
    assert.equal((await fetch(`${srv.baseUrl}/api/wish/draw`, { method: 'POST' })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/api/fortune/draw`, { method: 'POST' })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/api/lixi/draw`, { method: 'POST' })).status, 403);

    // Preview mode (?demo=1) before midnight works without mutating real state or minting LIXI-2027 codes
    const previewLixiRes = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { 'X-Preview-Demo': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ envelopeIndex: 1 })
    });
    assert.equal(previewLixiRes.status, 200);
    const previewLixi = await previewLixiRes.json();
    assert.equal(previewLixi.isPreview, true);
    assert.match(previewLixi.lixi.ticketCode, /^DEMO-2027-/);

    const overviewAfterPreview = await (await fetch(`${srv.baseUrl}/api/admin/overview`)).json();
    assert.equal(overviewAfterPreview.stats.totalLixiDraws, 0);

    // Exact midnight Vietnam time -> unlocked!
    srv.setNow(midnightMs);
    const rMid = await fetch(`${srv.baseUrl}/api/time`);
    const dataMid = await rMid.json();
    assert.equal(dataMid.isUnlocked, true);
    assert.equal(dataMid.realUnlocked, true);

    // Full visitor flow with cookie persistence
    const rSess = await fetch(`${srv.baseUrl}/api/session?to=MinhAnh`);
    const cookie = rSess.headers.get('set-cookie').split(';')[0];
    const sessData = await rSess.json();
    assert.equal(sessData.guestName, 'MinhAnh');

    const rWish = await fetch(`${srv.baseUrl}/api/wish/draw`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });
    assert.equal(rWish.status, 200);
    const wishData = await rWish.json();
    assert.ok(wishData.wish.id >= 1 && wishData.wish.id <= 13);

    const rPhotos = await fetch(`${srv.baseUrl}/api/photos`);
    const photosData = await rPhotos.json();
    assert.ok(photosData.count >= 5, `Expected at least 5 sample photos, got ${photosData.count}`);

    // Verify /photos serves strict sandbox CSP to block SVG XSS
    const svgRes = await fetch(`${srv.baseUrl}/photos/02-noi-banh-chung-am.svg`);
    assert.equal(svgRes.status, 200);
    assert.equal(svgRes.headers.get('content-security-policy'), "default-src 'none'; sandbox");

    const rFortune = await fetch(`${srv.baseUrl}/api/fortune/draw`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });
    const fortuneData = await rFortune.json();
    assert.ok(fortuneData.fortune.number >= 1 && fortuneData.fortune.number <= 32);
    assert.ok(fortuneData.fortune.aspects.congDanh.length > 5);

    const rLixi1 = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ envelopeIndex: 3 })
    });
    const lixi1 = await rLixi1.json();
    assert.equal(lixi1.alreadyDrawn, false);
    assert.ok([5000, 10000, 20000, 50000].includes(lixi1.lixi.amount));
    assert.match(lixi1.lixi.ticketCode, /^LIXI-2027-/);

    // Retry with same cookie returns identical ticketCode
    const rLixi2 = await fetch(`${srv.baseUrl}/api/lixi/draw`, {
      method: 'POST',
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ envelopeIndex: 1 })
    });
    const lixi2 = await rLixi2.json();
    assert.equal(lixi2.alreadyDrawn, true);
    assert.equal(lixi2.lixi.ticketCode, lixi1.lixi.ticketCode);
  } finally {
    await srv.close();
  }
});

test('Security guard blocks /admin, encoded bypass aliases, malformed cookies, and validates previewSecret & targetIso', async () => {
  const srv = await startTestServer(Date.parse('2026-12-30T21:00:00+07:00'));

  try {
    // Auto-generated high-entropy previewSecret
    const cfg = await srv.store.getConfig();
    assert.ok(cfg.previewSecret.length >= 10 && cfg.previewSecret !== 'xuan2027');

    // Direct localhost request -> ALLOWED (200)
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/overview`)).status, 200);
    assert.equal((await fetch(`${srv.baseUrl}/admin`)).status, 200);

    // Malformed Cookie percent-encoding must NOT crash with HTTP 500
    const badCookieRes = await fetch(`${srv.baseUrl}/api/time`, {
      headers: { Cookie: 'broken=%E0%A4%A; hny_vid=%' }
    });
    assert.equal(badCookieRes.status, 200);

    // Simulated Cloudflare Tunnel forwarded requests -> FORBIDDEN (403)
    const cfHeaders = { 'cf-connecting-ip': '118.70.12.34' };
    assert.equal((await fetch(`${srv.baseUrl}/api/admin/overview`, { headers: cfHeaders })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/admin`, { headers: { 'cf-ray': '8f123abc-SIN' } })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/admin.html`, { headers: { 'x-forwarded-for': '118.70.12.34' } })).status, 403);
    assert.equal((await fetch(`${srv.baseUrl}/admin`, { headers: { 'x-forwarded-proto': 'https' } })).status, 403);

    // Encoded & dot-segment bypass attempts must NEVER serve admin.html (403 or 404)
    for (const bypassPath of ['/%61dmin.html', '/admin%2ehtml', '/./admin.html', '/css/../admin.html']) {
      const r = await fetch(`${srv.baseUrl}${bypassPath}`, { headers: cfHeaders });
      assert.ok(r.status === 403 || r.status === 404, `Expected 403/404 for ${bypassPath}, got ${r.status}`);
    }

    // Reject date-only targetIso without explicit timezone offset
    const badIsoRes = await fetch(`${srv.baseUrl}/api/admin/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetIso: '2027-02-06' })
    });
    assert.equal(badIsoRes.status, 400);

    // Preview secret via header unlocks remote preview, while wrong secret stays locked
    const wrongPreview = await fetch(`${srv.baseUrl}/api/time`, {
      headers: { ...cfHeaders, 'X-Preview-Secret': 'xuan2027' }
    });
    assert.equal((await wrongPreview.json()).isUnlocked, false);

    const rightPreview = await fetch(`${srv.baseUrl}/api/time`, {
      headers: { ...cfHeaders, 'X-Preview-Secret': cfg.previewSecret }
    });
    const rightData = await rightPreview.json();
    assert.equal(rightData.isUnlocked, true);
    assert.equal(rightData.isPreviewOnly, true);
  } finally {
    await srv.close();
  }
});
