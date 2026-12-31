import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  LIXI_TIERS,
  TICKET_ALPHABET,
  drawLixiTier,
  generatePreviewSecret,
  generateShortId,
  generateTicketCode,
  safeEqualString,
  selectLixiTierFromRoll,
  shuffleCrypto
} from '../server/rng.js';
import { ROOT_DIR, isSafePhotoFilename, resolveRuntimePaths } from '../server/paths.js';

test('LIXI_TIERS weights sum to exactly 100 and match exact bucket boundaries', () => {
  const sum = LIXI_TIERS.reduce((acc, t) => acc + t.weight, 0);
  assert.equal(sum, 100);

  const counts = { 5000: 0, 10000: 0, 20000: 0, 50000: 0 };
  for (let roll = 0; roll < 100; roll += 1) {
    const tier = selectLixiTierFromRoll(roll);
    counts[tier.amount] += 1;
  }

  assert.equal(counts[5000], 15);
  assert.equal(counts[10000], 35);
  assert.equal(counts[20000], 35);
  assert.equal(counts[50000], 15);

  // Explicit boundary checks
  assert.equal(selectLixiTierFromRoll(0).amount, 5000);
  assert.equal(selectLixiTierFromRoll(14).amount, 5000);
  assert.equal(selectLixiTierFromRoll(15).amount, 10000);
  assert.equal(selectLixiTierFromRoll(49).amount, 10000);
  assert.equal(selectLixiTierFromRoll(50).amount, 20000);
  assert.equal(selectLixiTierFromRoll(84).amount, 20000);
  assert.equal(selectLixiTierFromRoll(85).amount, 50000);
  assert.equal(selectLixiTierFromRoll(99).amount, 50000);

  assert.throws(() => selectLixiTierFromRoll(-1), RangeError);
  assert.throws(() => selectLixiTierFromRoll(100), RangeError);
  assert.throws(() => selectLixiTierFromRoll(12.5), RangeError);
});

test('drawLixiTier empirical distribution matches 15%/35%/35%/15% across 40,000 draws', () => {
  const N = 40000;
  const hits = { 5000: 0, 10000: 0, 20000: 0, 50000: 0 };
  for (let i = 0; i < N; i += 1) {
    hits[drawLixiTier().amount] += 1;
  }

  const p5 = hits[5000] / N;
  const p10 = hits[10000] / N;
  const p20 = hits[20000] / N;
  const p50 = hits[50000] / N;

  assert.ok(Math.abs(p5 - 0.15) < 0.012, `Expected ~0.15 for 5k, got ${p5}`);
  assert.ok(Math.abs(p10 - 0.35) < 0.012, `Expected ~0.35 for 10k, got ${p10}`);
  assert.ok(Math.abs(p20 - 0.35) < 0.012, `Expected ~0.35 for 20k, got ${p20}`);
  assert.ok(Math.abs(p50 - 0.15) < 0.012, `Expected ~0.15 for 50k, got ${p50}`);
});

test('generateTicketCode produces unique LIXI-2027-XXXXXX codes and fallback uses TICKET_ALPHABET (M-36)', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) {
    const code = generateTicketCode(seen);
    assert.match(code, /^LIXI-2027-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
    assert.equal(seen.has(code), false);
    seen.add(code);
  }

  // Force 50 collisions to exercise fallback path -> still strictly 6 chars from TICKET_ALPHABET
  const alwaysCollides = { has: () => true };
  for (let i = 0; i < 20; i += 1) {
    const fallbackCode = generateTicketCode(alwaysCollides, 'LIXI-2027');
    assert.match(fallbackCode, /^LIXI-2027-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
    const suffix = fallbackCode.slice('LIXI-2027-'.length);
    for (const ch of suffix) {
      assert.ok(TICKET_ALPHABET.includes(ch));
    }
  }
});

test('generatePreviewSecret produces 128-bit URL-safe secret and generateShortId produces 8-char hex (M-36)', () => {
  const secret = generatePreviewSecret();
  assert.equal(secret.length, 22);
  assert.match(secret, /^[A-Za-z0-9_-]{22}$/);

  const shortIds = new Set();
  for (let i = 0; i < 50; i += 1) {
    const sid = generateShortId();
    assert.match(sid, /^[A-F0-9]{8}$/);
    shortIds.add(sid);
  }
  assert.ok(shortIds.size >= 48);
});

test('safeEqualString handles matching, differing, empty, and non-string values safely', () => {
  assert.equal(safeEqualString('secret-token-2027', 'secret-token-2027'), true);
  assert.equal(safeEqualString('secret-token-2027', 'secret-token-2028'), false);
  assert.equal(safeEqualString('', ''), false);
  assert.equal(safeEqualString(null, 'abc'), false);
});

test('shuffleCrypto preserves exact multiset of elements', () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const shuffled = shuffleCrypto(input);
  assert.equal(shuffled.length, 13);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), input);
});

test('isSafePhotoFilename rejects traversal, hidden files, and non-image extensions', () => {
  assert.equal(isSafePhotoFilename('01-tet.jpg'), true);
  assert.equal(isSafePhotoFilename('anh_ky_niem.WEBP'), true);
  assert.equal(isSafePhotoFilename('card.svg'), true);
  assert.equal(isSafePhotoFilename('../secret.png'), false);
  assert.equal(isSafePhotoFilename('sub/file.png'), false);
  assert.equal(isSafePhotoFilename('.hidden.jpg'), false);
  assert.equal(isSafePhotoFilename('captions.json'), false);
  assert.equal(isSafePhotoFilename('evil.html'), false);
});

test('resolveRuntimePaths respects DATA_DIR, STORAGE_DIR, and PHOTOS_DIR overrides (M-20)', () => {
  const defaults = resolveRuntimePaths({});
  assert.equal(defaults.dataDir, path.join(ROOT_DIR, 'data'));
  assert.equal(defaults.storageDir, path.join(ROOT_DIR, 'storage'));
  assert.equal(defaults.photosDir, path.join(ROOT_DIR, 'public', 'photos'));

  const custom = resolveRuntimePaths({
    DATA_DIR: 'custom-data',
    STORAGE_DIR: 'custom-storage',
    PHOTOS_DIR: 'custom-photos'
  });
  assert.equal(custom.dataDir, path.resolve(ROOT_DIR, 'custom-data'));
  assert.equal(custom.storageDir, path.resolve(ROOT_DIR, 'custom-storage'));
  assert.equal(custom.photosDir, path.resolve(ROOT_DIR, 'custom-photos'));
});
