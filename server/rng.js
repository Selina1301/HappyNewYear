import crypto from 'node:crypto';

/**
 * Exact integer-bucket weights summing to 100:
 * - 5.000đ  : 15% (buckets 0..14)
 * - 10.000đ : 35% (buckets 15..49)
 * - 20.000đ : 35% (buckets 50..84)
 * - 50.000đ : 15% (buckets 85..99)
 */
export const LIXI_TIERS = Object.freeze([
  Object.freeze({ amount: 5000, weight: 15, label: '5.000đ', blessing: 'Ngũ Phúc Lâm Môn — Nhỏ mà có võ, lộc đầu xuân đỏ thắm!' }),
  Object.freeze({ amount: 10000, weight: 35, label: '10.000đ', blessing: 'Thập Toàn Thập Mỹ — Tròn đầy viên mãn suốt năm Đinh Mùi!' }),
  Object.freeze({ amount: 20000, weight: 35, label: '20.000đ', blessing: 'Song Hỷ Phát Tài — Nhân đôi niềm vui, nhân đôi may mắn!' }),
  Object.freeze({ amount: 50000, weight: 15, label: '50.000đ', blessing: 'Đại Cát Đại Lợi — Trúng giải Độc Đắc Lì Xì 2027, quá đỉnh!' })
]);

export function selectLixiTierFromRoll(roll) {
  if (!Number.isInteger(roll) || roll < 0 || roll >= 100) {
    throw new RangeError(`Expected integer roll in [0, 99], received ${roll}`);
  }
  let cursor = 0;
  for (const tier of LIXI_TIERS) {
    cursor += tier.weight;
    if (roll < cursor) {
      return tier;
    }
  }
  return LIXI_TIERS[LIXI_TIERS.length - 1];
}

export function drawLixiTier() {
  const roll = crypto.randomInt(0, 100);
  return { ...selectLixiTierFromRoll(roll), roll };
}

export const TICKET_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function randomTicketSuffix(length = 6) {
  let suffix = '';
  for (let i = 0; i < length; i += 1) {
    suffix += TICKET_ALPHABET[crypto.randomInt(0, TICKET_ALPHABET.length)];
  }
  return suffix;
}

export function generateTicketCode(existingCodes = new Set(), prefix = 'LIXI-2027') {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = `${prefix}-${randomTicketSuffix(6)}`;
    if (!existingCodes.has(code)) {
      return code;
    }
  }
  return `${prefix}-${randomTicketSuffix(6)}`;
}

export function generatePreviewSecret() {
  return crypto.randomBytes(16).toString('base64url');
}

export function generateShortId() {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

export function generateHmacKey() {
  return crypto.randomBytes(32).toString('hex');
}

export function shuffleCrypto(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomChoiceCrypto(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Cannot pick from empty array');
  }
  return items[crypto.randomInt(0, items.length)];
}

export function generateVisitorId() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Constant-time string comparison via SHA-256 digest (prevents byte-length timing leaks).
 */
export function safeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) {
    return false;
  }
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}
