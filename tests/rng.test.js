import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIXI_TIERS,
  drawLixiTier,
  generateTicketCode,
  selectLixiTierFromRoll,
  shuffleCrypto
} from '../server/rng.js';
import { isSafePhotoFilename } from '../server/paths.js';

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

test('generateTicketCode produces unique LIXI-2027-XXXXXX codes without ambiguous chars', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) {
    const code = generateTicketCode(seen);
    assert.match(code, /^LIXI-2027-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
    assert.equal(seen.has(code), false);
    seen.add(code);
  }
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
