/**
 * Shared deterministic PRNG, interpolation, and easing utilities
 * for the HappyNewYear 2027 Canvas 2D folk-painting engine.
 */

/**
 * Standard Park-Miller MINSTD PRNG (multiplier 48271, modulus 2^31 - 1).
 * Returns a deterministic generator yielding values in [0, 1).
 */
export function seededRand(seed) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function easeOutCubic(t) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function easeOutBack(t, c1 = 1.52) {
  const c = Math.max(0, Math.min(1, t));
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}
