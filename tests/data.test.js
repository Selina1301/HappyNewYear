import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_DATA_DIR, DEFAULT_PHOTOS_DIR, isSafePhotoFilename } from '../server/paths.js';
import { isValidIsoWithTimezone, validateContactUrl } from '../server/store.js';

test('data/config.json conforms to schema invariants and keeps previewSecret empty in Git', async () => {
  const raw = await fs.readFile(path.join(DEFAULT_DATA_DIR, 'config.json'), 'utf8');
  const cfg = JSON.parse(raw);

  assert.equal(typeof cfg, 'object');
  assert.ok(cfg && !Array.isArray(cfg));
  assert.equal(typeof cfg.siteTitle, 'string');
  assert.ok(cfg.siteTitle.trim().length > 0 && cfg.siteTitle.length <= 120);
  assert.equal(typeof cfg.targetLabel, 'string');
  assert.ok(cfg.targetLabel.trim().length > 0 && cfg.targetLabel.length <= 120);
  assert.equal(typeof cfg.hostName, 'string');
  assert.ok(cfg.hostName.trim().length > 0 && cfg.hostName.length <= 60);

  assert.equal(isValidIsoWithTimezone(cfg.targetIso), true);
  assert.equal(typeof cfg.contactUrl, 'string');
  assert.equal(validateContactUrl(cfg.contactUrl), cfg.contactUrl);

  assert.ok(Number.isInteger(cfg.port) && cfg.port >= 1 && cfg.port <= 65535);
  assert.equal(cfg.previewSecret, '', 'Committed data/config.json must keep previewSecret empty');
  assert.equal(typeof cfg.forceUnlocked, 'boolean');
  assert.equal(typeof cfg.oneDrawPerIp, 'boolean');
  assert.ok(Number.isFinite(cfg.gallerySpeedSeconds) && cfg.gallerySpeedSeconds >= 12 && cfg.gallerySpeedSeconds <= 120);
});

test('data/wishes.json has valid unique IDs and non-empty fields', async () => {
  const raw = await fs.readFile(path.join(DEFAULT_DATA_DIR, 'wishes.json'), 'utf8');
  const wishes = JSON.parse(raw);

  assert.ok(Array.isArray(wishes));
  assert.ok(wishes.length >= 1 && wishes.length <= 50);

  const seenIds = new Set();
  for (const w of wishes) {
    assert.ok(Number.isInteger(w.id) && w.id >= 1, `Invalid wish id: ${w.id}`);
    assert.equal(seenIds.has(w.id), false, `Duplicate wish id: ${w.id}`);
    seenIds.add(w.id);

    assert.equal(typeof w.title, 'string');
    assert.ok(w.title.trim().length > 0 && w.title.length <= 60);
    assert.equal(typeof w.seal, 'string');
    assert.ok(w.seal.trim().length > 0 && w.seal.length <= 16);
    assert.equal(typeof w.text, 'string');
    assert.ok(w.text.trim().length > 0 && w.text.length <= 800);
  }
});

test('data/fortunes.json contains valid structured temple fortunes', async () => {
  const raw = await fs.readFile(path.join(DEFAULT_DATA_DIR, 'fortunes.json'), 'utf8');
  const fortunes = JSON.parse(raw);

  assert.ok(Array.isArray(fortunes));
  assert.equal(fortunes.length, 32);

  const validTiers = new Set(['dai-cat', 'thuong-cat', 'trung-cat', 'tieu-cat']);
  const numbers = new Set();

  for (const f of fortunes) {
    assert.ok(Number.isInteger(f.number) && f.number >= 1 && f.number <= fortunes.length);
    assert.equal(numbers.has(f.number), false, `Duplicate fortune number: ${f.number}`);
    numbers.add(f.number);

    assert.equal(typeof f.rank, 'string');
    assert.ok(f.rank.trim().length > 0);
    assert.ok(validTiers.has(f.tier), `Unexpected fortune tier: ${f.tier}`);
    assert.equal(typeof f.title, 'string');
    assert.ok(f.title.trim().length > 0);

    assert.ok(Array.isArray(f.poem) && f.poem.length === 4);
    for (const line of f.poem) {
      assert.equal(typeof line, 'string');
      assert.ok(line.trim().length > 0);
    }

    assert.equal(typeof f.summary, 'string');
    assert.ok(f.summary.trim().length > 0);

    assert.equal(typeof f.aspects, 'object');
    for (const aspectKey of ['congDanh', 'taiLoc', 'tinhDuyen', 'sucKhoe']) {
      assert.equal(typeof f.aspects[aspectKey], 'string');
      assert.ok(f.aspects[aspectKey].trim().length > 0);
    }

    assert.equal(typeof f.advice, 'string');
    assert.ok(f.advice.trim().length > 0);
    assert.equal(typeof f.luckyColor, 'string');
    assert.ok(f.luckyColor.trim().length > 0);
    assert.equal(typeof f.luckyNumber, 'string');
    assert.ok(f.luckyNumber.trim().length > 0);
  }
});

test('public/photos/captions.json (when present) maps only safe image filenames to non-empty captions', async () => {
  const captionsPath = path.join(DEFAULT_PHOTOS_DIR, 'captions.json');
  let raw;
  try {
    raw = await fs.readFile(captionsPath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }

  const parsed = JSON.parse(raw);
  assert.equal(typeof parsed, 'object');
  assert.ok(parsed && !Array.isArray(parsed));

  for (const [filename, caption] of Object.entries(parsed)) {
    assert.equal(isSafePhotoFilename(filename), true, `Unsafe caption key: ${filename}`);
    assert.equal(typeof caption, 'string');
    assert.ok(caption.trim().length > 0, `Empty caption for ${filename}`);
  }
});
