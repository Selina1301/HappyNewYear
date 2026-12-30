import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_DATA_DIR } from '../server/paths.js';
import { createStore, sanitizeGuestName } from '../server/store.js';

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

test('Anti-F5 lock ensures visitor keeps same fortune and lì xì ticket across retries', async () => {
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
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('oneDrawPerIp blocks second visitor on same IP when enabled', async () => {
  const env = await createTempEnv();
  try {
    const store = createStore({ dataDir: env.dataDir, storageDir: env.storageDir });
    await store.updateConfig({ oneDrawPerIp: true });

    const first = await store.drawLixiForVisitor('1'.repeat(32), { ip: '198.51.100.7' });
    const second = await store.drawLixiForVisitor('2'.repeat(32), { ip: '198.51.100.7' });

    assert.equal(first.alreadyDrawn, false);
    assert.equal(second.alreadyDrawn, true);
    assert.equal(second.ipBlocked, true);
    assert.equal(second.lixi.ticketCode, first.lixi.ticketCode);
  } finally {
    await fs.rm(env.tmpRoot, { recursive: true, force: true });
  }
});

test('sanitizeGuestName strips angle brackets, control chars, and enforces length', () => {
  assert.equal(sanitizeGuestName('  <script>Minh\nAnh</script>  '), 'scriptMinh Anh/script');
  assert.equal(sanitizeGuestName('A'.repeat(80)).length, 40);
});
