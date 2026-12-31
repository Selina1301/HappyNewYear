import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_DATA_DIR } from '../server/paths.js';
import {
  CapacityError,
  ValidationError,
  createStore,
  isValidIsoWithTimezone,
  sanitizeGuestName
} from '../server/store.js';

async function createTempEnv() {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'hny2027-store-'));
  const dataDir = path.join(tmpRoot, 'data');
  const storageDir = path.join(tmpRoot, 'storage');
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(storageDir, { recursive: true });

  for (const file of ['config.json', 'wishes.json', 'fortunes.json']) {
    await fs.copyFile(path.join(DEFAULT_DATA_DIR, file), path.join(dataDir, file));
  }
  return { tmpRoot, dataDir, storageDir };
}

test('Deck Shuffle distributes all 13 wishes without repeats across 13 concurrent visitors', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const visitorIds = Array.from({ length: 13 }, (_, i) => `v${String(i).padStart(31, '0')}`);

    // Fire all 13 simultaneously to verify serialized atomic persistence
    const results = await Promise.all(
      visitorIds.map((vid) => store.drawWishForVisitor(vid, { ip: '10.0.0.1' }))
    );

    const ids = results.map((r) => r.wish.id).sort((a, b) => a - b);
    assert.deepEqual(ids, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    assert.ok(results.every((r) => r.alreadyDrawn === false));

    // Re-drawing for the first visitor must return the exact same wish (idempotent)
    const repeat = await store.drawWishForVisitor(visitorIds[0]);
    assert.equal(repeat.alreadyDrawn, true);
    assert.equal(repeat.wish.id, results[0].wish.id);

    // 14th visitor reshuffles a new deck cleanly
    const fourteenth = await store.drawWishForVisitor('f'.repeat(32));
    assert.equal(fourteenth.alreadyDrawn, false);
    assert.ok(fourteenth.wish.id >= 1 && fourteenth.wish.id <= 13);
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('Anti-F5 lock ensures visitor keeps same fortune and lì xì ticket across retries, independent shortId, and no userAgent (M-36)', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const vid = 'a'.repeat(32);

    const f1 = await store.drawFortuneForVisitor(vid);
    const f2 = await store.drawFortuneForVisitor(vid);
    assert.equal(f1.alreadyDrawn, false);
    assert.equal(f2.alreadyDrawn, true);
    assert.equal(f1.fortune.number, f2.fortune.number);

    const l1 = await store.drawLixiForVisitor(vid, { envelopeIndex: 2, ip: '203.0.113.5' });
    const l2 = await store.drawLixiForVisitor(vid, { envelopeIndex: 5, ip: '203.0.113.5' });
    assert.equal(l1.alreadyDrawn, false);
    assert.equal(l2.alreadyDrawn, true);
    assert.equal(l1.lixi.ticketCode, l2.lixi.ticketCode);
    assert.equal(l1.lixi.amount, l2.lixi.amount);
    assert.equal(l1.lixi.drawIp, '203.0.113.5');

    // Verify persisted state.json is compact, has no userAgent, and shortId is NOT a prefix of visitorId
    const rawState = await fs.readFile(path.join(env.storageDir, 'state.json'), 'utf8');
    assert.equal(rawState.includes('\n'), false, 'state.json should be compact JSON');
    const parsed = JSON.parse(rawState);
    const storedVisitor = parsed.visitors[vid];
    assert.equal(Object.hasOwn(storedVisitor, 'userAgent'), false);
    assert.match(storedVisitor.shortId, /^[A-F0-9]{8}$/);
    assert.notEqual(storedVisitor.shortId, vid.slice(0, 8).toUpperCase());
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('oneDrawPerIp enforces immutable drawIp across IP switches, never leaks ticketCode, and never creates ghost visitor records (M-02)', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    await store.updateConfig({ oneDrawPerIp: true });

    const vid1 = '1'.repeat(32);
    const vid2 = '2'.repeat(32);

    const first = await store.drawLixiForVisitor(vid1, { ip: '198.51.100.7' });
    assert.equal(first.alreadyDrawn, false);
    assert.equal(first.lixi.drawIp, '198.51.100.7');

    // Visitor 1 switches to another IP (e.g. mobile data) -> mutable visitor.ip changes, immutable lixi.drawIp stays!
    await store.setGuestName(vid1, 'An', { ip: '198.51.100.99' });

    // Visitor 2 arrives from original IP1 -> MUST STILL BE BLOCKED and NEVER receive Visitor 1's ticketCode!
    const second = await store.drawLixiForVisitor(vid2, { ip: '198.51.100.7' });
    assert.equal(second.alreadyDrawn, true);
    assert.equal(second.ipBlocked, true);
    assert.equal(second.lixi, null);
    assert.equal(typeof second.error, 'string');
    assert.ok(second.error.length > 0);

    // Ghost record for vid2 must NOT be created in state.visitors
    const overview = await store.getAdminOverview(0);
    assert.equal(overview.stats.totalVisitors, 1);
    assert.equal(overview.visitors.some((v) => v.id === vid2), false);

    // If oneDrawPerIp is turned off and vid2 draws from original IP1, admin overview still flags duplicateIpLixi via drawIp!
    await store.updateConfig({ oneDrawPerIp: false });
    const allowedSecond = await store.drawLixiForVisitor(vid2, { ip: '198.51.100.7' });
    assert.equal(allowedSecond.ipBlocked, false);
    const overviewDup = await store.getAdminOverview(0);
    assert.equal(overviewDup.visitors.every((v) => v.duplicateIpLixi === true), true);
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('Runtime config and wishes writes NEVER mutate data/config.json or data/wishes.json (M-20)', async () => {
  const env = await createTempEnv();
  try {
    const configPath = path.join(env.dataDir, 'config.json');
    const wishesPath = path.join(env.dataDir, 'wishes.json');
    const origConfigRaw = await fs.readFile(configPath, 'utf8');
    const origWishesRaw = await fs.readFile(wishesPath, 'utf8');

    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const cfg = await store.getConfig();
    assert.ok(cfg.previewSecret.length >= 16);

    await store.updateConfig({ hostName: 'Bác Ba', contactUrl: 'https://example.com/tet' });
    await store.updateWishes([{ id: 1, title: 'Chúc Mới', seal: 'Phúc', text: 'An khang thịnh vượng!' }]);
    await store.flush();

    // Base files in data/ remain byte-for-byte identical
    assert.equal(await fs.readFile(configPath, 'utf8'), origConfigRaw);
    assert.equal(await fs.readFile(wishesPath, 'utf8'), origWishesRaw);

    // Overrides exist in storage/ and reload cleanly in a fresh store instance
    const store2 = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const cfg2 = await store2.getConfig();
    const wishes2 = await store2.getWishes();
    assert.equal(cfg2.hostName, 'Bác Ba');
    assert.equal(cfg2.contactUrl, 'https://example.com/tet');
    assert.equal(cfg2.previewSecret, cfg.previewSecret);
    assert.equal(wishes2.length, 1);
    assert.equal(wishes2[0].title, 'Chúc Mới');
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('updateConfig strict validation rejects calendar rollovers, diacritic previewSecret, unsafe contactUrl, and empty strings (M-05, M-14)', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });

    // Calendar rollovers
    assert.equal(isValidIsoWithTimezone('2027-02-06T00:00:00+07:00'), true);
    assert.equal(isValidIsoWithTimezone('2028-02-29T00:00:00+07:00'), true);
    for (const badIso of ['2027-02-29T00:00:00+07:00', '2027-02-30T00:00:00+07:00', '2027-02-31T00:00:00+07:00', '2027-02-06', '2027-02-06T24:00:00+07:00']) {
      await assert.rejects(() => store.updateConfig({ targetIso: badIso }), ValidationError);
    }

    // Invalid previewSecret (diacritics, spaces, #, &, too short)
    for (const badSecret of ['tết2027!', 'tết202700', 'short7', 'has space', 'bad#hash1', 'bad&amp12']) {
      await assert.rejects(() => store.updateConfig({ previewSecret: badSecret }), ValidationError);
    }
    const okCfg = await store.updateConfig({ previewSecret: 'Xuan_Dinh-Mui_2027' });
    assert.equal(okCfg.previewSecret, 'Xuan_Dinh-Mui_2027');

    // contactUrl validation
    for (const badUrl of ['javascript:alert(1)', 'data:text/html,hi', 'http://insecure.example', 'https://a.com/' + 'x'.repeat(240)]) {
      await assert.rejects(() => store.updateConfig({ contactUrl: badUrl }), ValidationError);
    }
    assert.equal((await store.updateConfig({ contactUrl: '' })).contactUrl, '');
    assert.equal((await store.updateConfig({ contactUrl: 'https://fb.me/selina' })).contactUrl, 'https://fb.me/selina');

    // Whitespace-only hostName / targetLabel / siteTitle and array/non-object patches
    await assert.rejects(() => store.updateConfig({ hostName: '   ' }), ValidationError);
    await assert.rejects(() => store.updateConfig({ targetLabel: '\t ' }), ValidationError);
    await assert.rejects(() => store.updateConfig({ siteTitle: '' }), ValidationError);
    await assert.rejects(() => store.updateConfig([]), ValidationError);
    await assert.rejects(() => store.updateConfig(null), ValidationError);
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('GET session is strictly read-only and MAX_VISITORS evicts idle -> non-lixi -> CapacityError 503 (M-01)', async () => {
  const env = await createTempEnv();
  try {
    let now = 1_700_000_000_000;
    const store = createStore({
      dataDir: env.dataDir,
      storageDir: env.storageDir,
      nowFn: () => now,
      maxVisitors: 3
    });

    // Read-only session lookup never creates state.json
    const session = await store.getVisitorSession('0'.repeat(32), { guestName: 'Linh' });
    assert.equal(session.guestName, 'Linh');
    assert.equal(session.wish, null);
    await assert.rejects(() => fs.access(path.join(env.storageDir, 'state.json')));

    // Fill 3 slots: v1 has wish only (oldest), v2 is idle (name only, newer), v3 has lixi
    const v1 = '1'.repeat(32);
    const v2 = '2'.repeat(32);
    const v3 = '3'.repeat(32);
    const v4 = '4'.repeat(32);
    const v5 = '5'.repeat(32);

    now += 1000;
    await store.drawWishForVisitor(v1, { ip: '10.0.0.1' });
    now += 1000;
    await store.setGuestName(v2, 'IdleGuest', { ip: '10.0.0.2' });
    now += 1000;
    await store.drawLixiForVisitor(v3, { ip: '10.0.0.3' });

    // Adding v4 with lixi MUST evict idle v2 first (preserving v1 who drew wish and v3 who drew lixi!)
    now += 1000;
    await store.drawLixiForVisitor(v4, { ip: '10.0.0.4' });
    let overview = await store.getAdminOverview(0);
    assert.equal(overview.visitors.some((v) => v.id === v2), false, 'Idle visitor should be evicted first');
    assert.equal(overview.visitors.some((v) => v.id === v1), true, 'Wish-holding visitor should survive idle eviction');
    assert.equal(overview.visitors.some((v) => v.id === v3), true);

    // Adding v5 with lixi now evicts v1 (oldest non-lixi)
    now += 1000;
    await store.drawLixiForVisitor(v5, { ip: '10.0.0.5' });
    overview = await store.getAdminOverview(0);
    assert.equal(overview.visitors.some((v) => v.id === v1), false, 'Oldest non-lixi should be evicted next');
    assert.equal(overview.stats.totalLixiDraws, 3);

    // All 3 slots now hold lixi -> 6th visitor MUST receive CapacityError (statusCode 503)
    const v6 = '6'.repeat(32);
    await assert.rejects(
      () => store.drawLixiForVisitor(v6, { ip: '10.0.0.6' }),
      (err) => err instanceof CapacityError && err.statusCode === 503
    );
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('Fair deck deckEpoch blocks cross-deck duplicate injection, resetVisitor guards prototypes, and updateWishes keeps stable IDs (M-13)', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });

    // Start with 3 wishes for crisp deckEpoch verification
    await store.updateWishes([
      { id: 1, title: 'W1', seal: 'S1', text: 'Wish one' },
      { id: 2, title: 'W2', seal: 'S2', text: 'Wish two' },
      { id: 3, title: 'W3', seal: 'S3', text: 'Wish three' }
    ]);

    // Round 1: draw all 3 wishes (exhausts deckEpoch 2)
    const r1v1 = await store.drawWishForVisitor('a'.repeat(32));
    await store.drawWishForVisitor('b'.repeat(32));
    await store.drawWishForVisitor('c'.repeat(32));

    // Round 2: visitor d draws first wish of deckEpoch 3
    const r2v1 = await store.drawWishForVisitor('d'.repeat(32));

    // Prototype keys on resetVisitor must NOT crash or pollute deck
    await store.resetVisitor('toString');
    await store.resetVisitor('constructor');
    await store.resetVisitor('__proto__');

    // Deleting Round 1 visitor ('a') during Round 2 MUST NOT inject their old wish into Round 2's deck!
    await store.resetVisitor('a'.repeat(32));
    const r2v2 = await store.drawWishForVisitor('e'.repeat(32));
    const r2v3 = await store.drawWishForVisitor('f'.repeat(32));
    const round2Ids = [r2v1.wish.id, r2v2.wish.id, r2v3.wish.id].sort((a, b) => a - b);
    assert.deepEqual(round2Ids, [1, 2, 3], 'Round 2 must remain a clean permutation without duplicates');

    // updateWishes preserves existing stable IDs and assigns maxId + 1 for new items, reconciling active wishDeck
    const r3v1 = await store.drawWishForVisitor('1'.repeat(32)); // starts deckEpoch 4 with 2 remaining
    const updated = await store.updateWishes([
      { id: 1, title: 'W1 Edited', seal: 'S1', text: 'Wish one edited' },
      { id: 3, title: 'W3 Kept', seal: 'S3', text: 'Wish three kept' },
      { title: 'W4 New', seal: 'S4', text: 'Brand new wish four' }
    ]);
    assert.deepEqual(updated.map((w) => w.id), [1, 3, 4], 'Existing IDs 1 & 3 preserved; new item receives maxId+1 = 4');

    // Verify reconciled wishDeck has no removed id (2) and includes new id (4)
    const stateAfterUpdate = JSON.parse(await fs.readFile(path.join(env.storageDir, 'state.json'), 'utf8'));
    assert.equal(stateAfterUpdate.wishDeck.includes(2), false);
    assert.equal(stateAfterUpdate.wishDeck.includes(4), true);
    assert.ok(r3v1.wish.id >= 1 && r3v1.wish.id <= 3);

    // resetVisitor('__ALL__') creates timestamped backup under storage/backups/state-*.json
    const resetRes = await store.resetVisitor('__ALL__');
    assert.equal(resetRes.ok, true);
    assert.ok(resetRes.backupPath);
    const backups = await fs.readdir(path.join(env.storageDir, 'backups'));
    assert.ok(backups.some((f) => /^state-.*\.json$/.test(f)));
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('Corrupt state.json automatically recovers from .bak backup (M-04, M-11)', async () => {
  const env = await createTempEnv();
  try {
    const store1 = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const v1 = 'a'.repeat(32);
    const v2 = 'b'.repeat(32);

    const l1 = await store1.drawLixiForVisitor(v1, { ip: '198.51.100.1' });
    // Second write guarantees state.json.bak contains at least v1's valid state
    await store1.drawWishForVisitor(v2, { ip: '198.51.100.2' });
    await store1.flush();

    // Corrupt primary state.json directly on disk
    await fs.writeFile(path.join(env.storageDir, 'state.json'), '{broken-truncated-json', 'utf8');

    // Fresh store instance recovers from state.json.bak cleanly!
    const store2 = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    const recoveredSession = await store2.getVisitorSession(v1);
    assert.ok(recoveredSession.lixi);
    assert.equal(recoveredSession.lixi.ticketCode, l1.lixi.ticketCode);
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('sanitizeGuestName strips angle brackets, control chars, and enforces length', () => {
  assert.equal(sanitizeGuestName('  <script>Minh\nAnh</script>  '), 'scriptMinh Anh/script');
  assert.equal(sanitizeGuestName('A'.repeat(80)).length, 40);
});
