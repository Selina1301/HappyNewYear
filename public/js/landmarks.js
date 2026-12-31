/**
 * Handcrafted Vietnamese Folk Architecture, Flora, Wildlife & Characters Module
 *
 * Left Temple Courtyard Cluster (Cohesive Cultural Composition):
 *   1. Lush Bamboo Grove behind the Miếu
 *   2. Authentic Ngôi Miếu Cổ (mossy stone platform, stone staircase, natural boulders,
 *      terracotta rainwater jar `chum nước`, stone incense burner, curved tile roof)
 *   3. Single-Bay Curved-Roof Wooden Gate (`Cổng Miếu`) right next to the Miếu
 *   4. Tall Ceremonial `Cây Nêu Ngày Tết` right beside the Gate
 *
 * Right Bank Spring Awakening Grove:
 *   5. 3 slender gnarled bare winter trees -> bursting into intertwined pink `Hoa Đào`
 *      and golden `Hoa Mai` blossoms when the user clicks the glowing letter!
 *
 * Sunlit Lotus Stream Wildlife (Spring):
 *   6. Detailed Mother Duck leading 4 fluffy golden Ducklings with trailing water wakes
 *   7. 3 Detailed Artisanal Green Frogs on lotus pads & mossy riverside stone
 *
 * Lanterns & Folk Characters:
 *   8. Heirloom Hội An Silk Lanterns, Artisanal Đèn Khổng Minh, River Hoa Đăng,
 *      Đông Hồ Bé Dê 2027, Chàng Trai Áo Tấc & Cô Gái Áo Dài
 */

import { easeOutBack } from './utils/math.js';

const MINI_BLOSSOM_SPRITE_SIZE = 32;
const MINI_BLOSSOM_SPRITE_RADIUS = 11;
let miniBlossomSpriteCache = null;

function getMiniBlossomSprites() {
  if (miniBlossomSpriteCache) return miniBlossomSpriteCache;
  if (typeof document === 'undefined') return null;

  const bake = (isMai, isNight) => {
    const canvas = document.createElement('canvas');
    canvas.width = MINI_BLOSSOM_SPRITE_SIZE;
    canvas.height = MINI_BLOSSOM_SPRITE_SIZE;
    const sctx = canvas.getContext('2d');
    if (!sctx) return null;

    const r = MINI_BLOSSOM_SPRITE_RADIUS;
    sctx.translate(MINI_BLOSSOM_SPRITE_SIZE * 0.5, MINI_BLOSSOM_SPRITE_SIZE * 0.5);
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    sctx.fillStyle = isMai
      ? (isNight ? '#e6b235' : '#f7c93e')
      : (isNight ? '#d47088' : '#f495a8');
    sctx.strokeStyle = '#261a16';
    sctx.lineWidth = r * 0.175;

    for (let i = 0; i < 5; i += 1) {
      sctx.save();
      sctx.rotate((i * Math.PI * 2) / 5);
      sctx.beginPath();
      sctx.ellipse(r * 0.56, 0, r * 0.52, r * 0.36, 0, 0, Math.PI * 2);
      sctx.fill();
      sctx.stroke();
      sctx.restore();
    }

    sctx.fillStyle = isMai ? '#c86a12' : '#c93855';
    sctx.beginPath();
    sctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    sctx.fill();

    return canvas;
  };

  miniBlossomSpriteCache = {
    daoDay: bake(false, false),
    daoNight: bake(false, true),
    maiDay: bake(true, false),
    maiNight: bake(true, true)
  };
  return miniBlossomSpriteCache;
}

let gatePlaqueSpriteCache = null;
let gatePlaqueFontHooked = false;

function getGatePlaqueSprite(isDim) {
  if (typeof document === 'undefined') return null;
  if (!gatePlaqueFontHooked && document.fonts && document.fonts.ready) {
    gatePlaqueFontHooked = true;
    document.fonts.ready.then(() => {
      gatePlaqueSpriteCache = null;
    }).catch(() => {});
  }
  if (!gatePlaqueSpriteCache) gatePlaqueSpriteCache = {};

  const key = isDim ? 'dim' : 'lit';
  if (gatePlaqueSpriteCache[key]) return gatePlaqueSpriteCache[key];

  const canvas = document.createElement('canvas');
  canvas.width = 92;
  canvas.height = 34;
  const pctx = canvas.getContext('2d');
  if (!pctx) return null;

  pctx.scale(2, 2);
  pctx.fillStyle = isDim ? '#6d7887' : '#8c2218';
  pctx.font = '700 8px "Philosopher", serif';
  pctx.textAlign = 'center';
  pctx.textBaseline = 'middle';
  pctx.fillText('XUÂN 2027', 23, 9, 39);

  gatePlaqueSpriteCache[key] = canvas;
  return canvas;
}

// 3 compact gate-sized gnarled trees positioned so their canopies interlace gracefully
const RIGHT_GROVE_TREES = [
  {
    // Tree 1: Hoa Đào (Left)
    ox: -68,
    type: 'dao',
    trunk: [[0, 2], [-4, -34], [-10, -68], [-2, -96]],
    limbs: [
      [[-7, -54], [-32, -66], [-52, -82]],
      [[-8, -64], [18, -78], [44, -92]],  // Intertwines rightward into Tree 2 (Mai)!
      [[-4, -84], [-28, -104], [-42, -118]],
      [[-2, -94], [12, -114], [26, -124]]
    ]
  },
  {
    // Tree 2: Hoa Mai Vàng (Center — slightly taller, intertwining with both Đào trees!)
    ox: 0,
    type: 'mai',
    trunk: [[0, 2], [5, -40], [-3, -76], [4, -108]],
    limbs: [
      [[1, -58], [-28, -72], [-50, -86]],  // Intertwines leftward into Tree 1 (Đào)!
      [[2, -66], [30, -80], [54, -94]],    // Intertwines rightward into Tree 3 (Đào)!
      [[-1, -86], [-24, -110], [-38, -126]],
      [[3, -98], [22, -118], [38, -132]],
      [[4, -108], [-4, -128], [4, -138]]
    ]
  },
  {
    // Tree 3: Hoa Đào (Right)
    ox: 70,
    type: 'dao',
    trunk: [[0, 2], [6, -34], [2, -64], [-4, -92]],
    limbs: [
      [[3, -52], [-22, -68], [-46, -82]],  // Intertwines leftward into Tree 2 (Mai)!
      [[4, -60], [28, -74], [46, -88]],
      [[0, -78], [-18, -100], [-32, -114]],
      [[-4, -90], [16, -108], [30, -118]]
    ]
  }
];

const RIGHT_GROVE_SAMPLES = [0.35, 0.55, 0.74, 0.9, 1.0];

/**
 * 1. Authentic Vietnamese Village Miếu / Chùa Quê (Left Courtyard)
 * Features raised mossy stone foundation, stone staircase with low cheek walls, natural mossy boulders,
 * earthenware rainwater jar (`chum nước gốm đất nung`), stone incense burner, vermilion sanctuary doors,
 * and sculpted two-tier curved tile roof (`mái đao cong`).
 */
export function drawVillageMieu(ctx, x, hy, s, time, { nightFactor = 0, festivalGlow = 0 }) {
  const scale = Math.max(0.66, Math.min(1.08, s));
  ctx.save();
  ctx.translate(x, hy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const ink = nightFactor > 0.5 ? '#11141e' : '#241a15';
  const stoneBase = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#4c463d' : '#1e2835') : '#96907e';
  const stoneLight = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#665b4b' : '#283444') : '#b5ae9a';
  const wallFill = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#5c4332' : '#1f2a39') : '#ede0c7';
  const roofFill = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#693223' : '#1a2535') : '#753928';
  const woodRed = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#7c3020' : '#1e2432') : '#8f2e22';

  // Radiant warm festival aura in Act 3 Finale
  if (festivalGlow > 0.05) {
    const aura = ctx.createRadialGradient(0, -56, 14, 0, -56, 138);
    aura.addColorStop(0, `rgba(255, 202, 96, ${0.46 * festivalGlow})`);
    aura.addColorStop(0.55, `rgba(232, 118, 52, ${0.2 * festivalGlow})`);
    aura.addColorStop(1, 'rgba(232, 118, 52, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -56, 138, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mossy stone courtyard platform (nền miếu cao ráo)
  ctx.fillStyle = stoneBase;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.roundRect(-74, -22, 148, 24, [4, 4, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Hand-drawn stone masonry courses on platform
  ctx.strokeStyle = nightFactor > 0.5 ? 'rgba(10, 14, 22, 0.45)' : 'rgba(54, 48, 38, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-72, -11); ctx.lineTo(72, -11);
  for (const sx of [-48, -22, 24, 48]) {
    ctx.moveTo(sx, -22); ctx.lineTo(sx, -11);
    ctx.moveTo(sx + 10, -11); ctx.lineTo(sx + 10, 2);
  }
  ctx.stroke();

  // Sculpted Stone Staircase descending cleanly from the sanctuary (cầu thang đá 4 bậc có tay vịn đá)
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  // Flanking stone stair cheek walls (thành bậc thang)
  ctx.fillStyle = stoneLight;
  ctx.beginPath();
  ctx.moveTo(-25, -22); ctx.lineTo(-32, 3); ctx.lineTo(-24, 3); ctx.lineTo(-18, -22); ctx.closePath();
  ctx.moveTo(25, -22); ctx.lineTo(32, 3); ctx.lineTo(24, 3); ctx.lineTo(18, -22); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4 ascending stone steps
  for (let st = 0; st < 4; st += 1) {
    const sy = -21 + st * 6;
    const sw = 36 + st * 3.5;
    ctx.fillStyle = st % 2 === 0 ? stoneLight : stoneBase;
    ctx.fillRect(-sw * 0.5, sy, sw, 6);
    ctx.strokeRect(-sw * 0.5, sy, sw, 6);
  }

  // Natural Mossy Boulders (tảng đá lớn nhỏ bên nền miếu)
  const drawBoulder = (bx, by, rx, ry, moss) => {
    ctx.fillStyle = stoneBase;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(bx - rx, by + 2);
    ctx.bezierCurveTo(bx - rx * 1.05, by - ry * 1.15, bx + rx * 0.85, by - ry * 1.25, bx + rx, by + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (moss && nightFactor < 0.5) {
      ctx.fillStyle = '#4e7d57';
      ctx.beginPath();
      ctx.ellipse(bx - rx * 0.15, by - ry * 0.62, rx * 0.58, ry * 0.28, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  drawBoulder(-78, 1, 18, 13, true);
  drawBoulder(-60, 2, 11, 8, true);
  drawBoulder(76, 1, 15, 11, true);

  // Earthenware Terracotta Rainwater Jar (`Chum nước gốm đất nung` sitting beside left steps!)
  const jx = -46;
  const jy = -22;
  ctx.fillStyle = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#6e3f28' : '#2a2b34') : '#8f4d2d';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(jx - 6, jy);
  ctx.bezierCurveTo(jx - 14, jy - 6, jx - 13, jy - 17, jx - 6, jy - 21);
  ctx.lineTo(jx + 6, jy - 21);
  ctx.bezierCurveTo(jx + 13, jy - 17, jx + 14, jy - 6, jx + 6, jy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rolled ceramic jar mouth rim & bamboo water dipper handle peeking out
  ctx.fillStyle = nightFactor > 0.5 ? '#3e2c26' : '#a8603a';
  ctx.beginPath();
  ctx.ellipse(jx, jy - 21, 7.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = nightFactor > 0.5 ? '#483b2c' : '#c99f58';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(jx - 2, jy - 21);
  ctx.lineTo(jx + 10, jy - 29);
  ctx.stroke();

  // Carved Stone Incense Burner (`Lư hương đá` on right side of terrace with gentle smoke!)
  const ix = 44;
  const iy = -22;
  ctx.fillStyle = stoneLight;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(ix - 7, iy - 13, 14, 11, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(ix - 5, iy - 2, 10, 3);
  ctx.strokeRect(ix - 5, iy - 2, 10, 3);
  // Subtle glowing incense embers & tiny rising smoke wisp
  ctx.fillStyle = '#e55c38';
  ctx.beginPath();
  ctx.arc(ix, iy - 14, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = nightFactor > 0.5 ? 'rgba(220, 224, 232, 0.24)' : 'rgba(130, 122, 110, 0.34)';
  ctx.lineWidth = 1.2;
  const smokeDrift = Math.sin(time * 2.1) * 3;
  ctx.beginPath();
  ctx.moveTo(ix, iy - 16);
  ctx.quadraticCurveTo(ix + smokeDrift, iy - 24, ix - smokeDrift * 0.6, iy - 33);
  ctx.stroke();

  // Main Sanctuary Pavilion Body (raised cleanly atop the stone terrace!)
  ctx.fillStyle = wallFill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.rect(-52, -68, 104, 46);
  ctx.fill();
  ctx.stroke();

  // Interior Warm Altar Glow (quiet faint ember in Act 1 -> radiant golden sanctuary in Act 3!)
  const winGlow = nightFactor > 0.5 ? Math.max(0.14, festivalGlow) : 0.26;
  ctx.fillStyle = festivalGlow > 0.35
    ? `rgba(255, 218, 118, ${0.96 * winGlow})`
    : (nightFactor > 0.5 ? `rgba(226, 152, 72, ${0.3 * winGlow})` : '#7c4427');

  // Center arched sanctuary altar doorway (`Cửa bức bàn`) + 2 circular "Thọ" shrine windows!
  ctx.beginPath();
  ctx.roundRect(-16, -57, 32, 35, [13, 13, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Two traditional circular temple lattice windows (cửa sổ tròn chữ Thọ)
  ctx.beginPath();
  ctx.arc(-35, -45, 9.5, 0, Math.PI * 2);
  ctx.arc(35, -45, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.3;
  for (const wx of [-35, 35]) {
    ctx.beginPath();
    ctx.moveTo(wx - 9, -45); ctx.lineTo(wx + 9, -45);
    ctx.moveTo(wx, -54); ctx.lineTo(wx, -36);
    ctx.stroke();
  }

  // Four Vermilion Timber Columns flanking the altar hall
  ctx.fillStyle = woodRed;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  for (const px of [-50, -21, 15, 44]) {
    ctx.fillRect(px, -68, 6, 46);
    ctx.strokeRect(px, -68, 6, 46);
  }

  // Vermilion Horizontal Shrine Plaque ("MIẾU") above doorway
  ctx.fillStyle = woodRed;
  ctx.fillRect(-15, -67, 30, 9);
  ctx.strokeRect(-15, -67, 30, 9);
  ctx.fillStyle = festivalGlow > 0.35 ? '#ffe79e' : '#dfb153';
  ctx.fillRect(-11, -64, 22, 3);

  // Upper Cổ Diêm Neck (Second tier giving authentic Vietnamese pagoda/miếu stature)
  ctx.fillStyle = wallFill;
  ctx.fillRect(-35, -100, 70, 24);
  ctx.strokeRect(-35, -100, 70, 24);

  if (festivalGlow > 0.25) {
    ctx.fillStyle = `rgba(255, 224, 130, ${0.92 * festivalGlow})`;
    ctx.fillRect(-24, -95, 13, 11);
    ctx.fillRect(-6.5, -95, 13, 11);
    ctx.fillRect(11, -95, 13, 11);
  }

  // Sculpted Curved Vietnamese Tile Roofs (`Mái đao cong`)
  const drawCurvedRoof = (yBase, halfSpan, roofH, tipLift) => {
    ctx.fillStyle = roofFill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-halfSpan - 12, yBase - tipLift);
    ctx.quadraticCurveTo(-halfSpan * 0.54, yBase + 4, -halfSpan * 0.34, yBase - roofH);
    ctx.quadraticCurveTo(0, yBase - roofH - 6, halfSpan * 0.34, yBase - roofH);
    ctx.quadraticCurveTo(halfSpan * 0.54, yBase + 4, halfSpan + 12, yBase - tipLift);
    ctx.quadraticCurveTo(halfSpan * 0.7, yBase + 8, halfSpan * 0.56, yBase + 4);
    ctx.lineTo(-halfSpan * 0.56, yBase + 4);
    ctx.quadraticCurveTo(-halfSpan * 0.7, yBase + 8, -halfSpan - 12, yBase - tipLift);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tile ribs
    ctx.strokeStyle = nightFactor > 0.5
      ? (festivalGlow > 0.35 ? 'rgba(255, 204, 110, 0.38)' : 'rgba(10, 14, 22, 0.44)')
      : 'rgba(40, 22, 15, 0.32)';
    ctx.lineWidth = 1.25;
    for (let i = 1; i < 8; i += 1) {
      const f = (i / 8) * 2 - 1;
      ctx.beginPath();
      ctx.moveTo(f * halfSpan * 0.34, yBase - roofH + 2);
      ctx.quadraticCurveTo(f * halfSpan * 0.52, yBase - roofH * 0.4, f * halfSpan * 0.72, yBase + 3);
      ctx.stroke();
    }

    if (festivalGlow > 0.25) {
      ctx.strokeStyle = `rgba(255, 214, 120, ${0.75 * festivalGlow})`;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-halfSpan - 10, yBase - tipLift + 2);
      ctx.quadraticCurveTo(0, yBase + 8, halfSpan + 10, yBase - tipLift + 2);
      ctx.stroke();
    }
  };

  drawCurvedRoof(-68, 72, 20, 11);
  drawCurvedRoof(-100, 52, 23, 12);

  // Carved Roof Ridge & Moon-Pearl Finial
  ctx.strokeStyle = festivalGlow > 0.35 ? '#f5c763' : ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, -125);
  ctx.quadraticCurveTo(0, -130, 22, -125);
  ctx.stroke();
  ctx.fillStyle = festivalGlow > 0.35 ? '#ffe18c' : '#d69d3c';
  ctx.beginPath();
  ctx.arc(0, -133, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eaves Red Lanterns
  for (const lx of [-56, 56]) {
    const sway = Math.sin(time * 2.1 + lx) * 1.8;
    drawMiniArchLantern(ctx, lx + sway * 0.4, -60, 0.85, nightFactor, festivalGlow);
  }

  ctx.restore();
}

/**
 * 2. Single-Bay Curved Wooden Gate (`Cổng Miếu / Cổng Chùa 1 Mái Cong`)
 * Placed on the SAME LEFT SIDE beside the Miếu (Req #2)!
 */
export function drawSingleVillageGate(ctx, x, hy, s, time, { nightFactor = 0, springFactor = 0, festivalGlow = 0 }) {
  const scale = Math.max(0.66, Math.min(1.06, s));
  ctx.save();
  ctx.translate(x, hy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const ink = nightFactor > 0.5 ? '#12151f' : '#241b16';
  const timber = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#844824' : '#242c3b') : '#a35526';
  const timberHi = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#c4793c' : '#323c4e') : '#c9763a';
  const roofCol = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#803522' : '#222938') : '#ab4832';

  const archW = 74;
  const halfW = archW * 0.5;
  const archH = 98;
  const colW = 8;

  // Warm festival halo in Act 3 Finale
  if (festivalGlow > 0.05) {
    const glow = ctx.createRadialGradient(0, -52, 12, 0, -52, 108);
    glow.addColorStop(0, `rgba(255, 208, 104, ${0.44 * festivalGlow})`);
    glow.addColorStop(0.55, `rgba(235, 134, 58, ${0.18 * festivalGlow})`);
    glow.addColorStop(1, 'rgba(235, 134, 58, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -52, 108, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mossy stone plinth bases & stepping stones leading toward the Miếu
  ctx.fillStyle = nightFactor > 0.5 ? '#26303d' : '#8f897c';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.fillRect(-halfW - 5, -9, 11, 10);
  ctx.strokeRect(-halfW - 5, -9, 11, 10);
  ctx.fillRect(halfW - 6, -9, 11, 10);
  ctx.strokeRect(halfW - 6, -9, 11, 10);

  // Twin tapered wooden pillars
  ctx.fillStyle = timber;
  ctx.lineWidth = 2.3;
  for (const side of [-1, 1]) {
    const px = side * halfW;
    ctx.beginPath();
    ctx.moveTo(px - colW * 0.58, -8);
    ctx.lineTo(px - colW * 0.44, -archH);
    ctx.lineTo(px + colW * 0.44, -archH);
    ctx.lineTo(px + colW * 0.58, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = timberHi;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px - 1.4, -12);
    ctx.lineTo(px - 1.1, -archH + 4);
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
  }

  // Double horizontal wooden crossbeams (xà ngang)
  const beamY = -archH + 14;
  ctx.fillStyle = timber;
  ctx.beginPath();
  ctx.roundRect(-halfW - 15, beamY - 5, archW + 30, 9, 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-halfW - 10, beamY + 12, archW + 20, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Framed Calligraphy Plaque (`XUÂN 2027`)
  const pW = 46;
  const pH = 17;
  const isPlaqueDim = nightFactor > 0.5 && festivalGlow < 0.35;
  ctx.fillStyle = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#f6e4ba' : '#2e3847') : '#f5e8cc';
  ctx.lineWidth = 2;
  ctx.fillRect(-pW * 0.5, beamY + 3, pW, pH);
  ctx.strokeRect(-pW * 0.5, beamY + 3, pW, pH);
  ctx.strokeStyle = festivalGlow > 0.35 ? '#b82b1e' : (nightFactor > 0.5 ? '#5b6574' : '#a8291d');
  ctx.lineWidth = 1;
  ctx.strokeRect(-pW * 0.5 + 2.5, beamY + 5.5, pW - 5, pH - 5);

  if (scale >= 0.72) {
    const plaqueSprite = getGatePlaqueSprite(isPlaqueDim);
    if (plaqueSprite) {
      ctx.drawImage(plaqueSprite, -pW * 0.5, beamY + 3, pW, pH);
    } else {
      ctx.fillStyle = isPlaqueDim ? '#6d7887' : '#8c2218';
      ctx.fillRect(-13, beamY + 10.5, 26, 2.2);
    }
  } else {
    ctx.fillStyle = isPlaqueDim ? '#6d7887' : '#8c2218';
    ctx.fillRect(-13, beamY + 10.5, 26, 2.2);
  }

  // Sweeping Concave Curved Tile Roof
  const roofY = -archH - 2;
  const rHalf = halfW + 24;
  ctx.fillStyle = roofCol;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-rHalf, roofY - 15);
  ctx.quadraticCurveTo(0, roofY + 6, rHalf, roofY - 15);
  ctx.lineTo(rHalf - 4, roofY - 1);
  ctx.quadraticCurveTo(0, roofY + 16, -rHalf + 4, roofY - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = festivalGlow > 0.35 ? 'rgba(255, 224, 148, 0.36)' : 'rgba(25, 18, 14, 0.28)';
  ctx.lineWidth = 1.2;
  for (let i = -3; i <= 3; i += 1) {
    const rx = (i / 3.8) * (rHalf - 10);
    ctx.beginPath();
    ctx.moveTo(rx, roofY - 6 + Math.abs(i) * 1.1);
    ctx.lineTo(rx, roofY + 7 - Math.abs(i) * 0.8);
    ctx.stroke();
  }

  if (festivalGlow > 0.25) {
    ctx.strokeStyle = `rgba(255, 218, 130, ${0.8 * festivalGlow})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-rHalf + 4, roofY);
    ctx.quadraticCurveTo(0, roofY + 16, rHalf - 4, roofY);
    ctx.stroke();
  }

  // Twin Hanging Ribbed Cream Paper Lanterns suspended cleanly inside the arch
  for (const side of [-1, 1]) {
    const lx = side * (halfW - 11);
    const sway = Math.sin(time * 1.9 + lx * 0.08) * 1.5;
    drawCreamRibbedLantern(ctx, lx + sway * 0.4, beamY + 18, 0.88, nightFactor, festivalGlow);
  }

  // Climbing spring blossom vines blooming when Spring arrives!
  if (springFactor > 0.15 || festivalGlow > 0.25) {
    ctx.save();
    ctx.globalAlpha = Math.max(springFactor, festivalGlow * 0.82);
    for (const side of [-1, 1]) {
      const px = side * halfW;
      ctx.strokeStyle = '#3b6b4d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px - 3, -15);
      ctx.bezierCurveTo(px + 6, -archH * 0.45, px - 6, -archH * 0.72, px + 4, beamY + 8);
      ctx.stroke();
      ctx.fillStyle = '#ee7b8a';
      for (const vy of [-archH * 0.34, -archH * 0.62, beamY + 12]) {
        ctx.beginPath();
        ctx.arc(px + (vy % 2 === 0 ? 3 : -3), vy, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 3. Three Slender Gnarled Trees on the Right Bank (Req #3 & #7!)
 * - Before clicking the letter (`springBloom = 0`): 3 sparse, gaunt, bare crooked winter trees (`cành xơ xác hao gầy`)
 * - After clicking the letter (`springBloom` 0 -> 1):
 *     * Tree 1 (Left) & Tree 3 (Right): burst into vibrant Northern Pink `Hoa Đào`!
 *     * Tree 2 (Center, overlapping/intertwining branches!): bursts into luminous Southern Golden `Hoa Mai`!
 */
export function drawRightPeachApricotGrove(ctx, centerX, hy, s, time, springBloom, { nightFactor = 0, festivalGlow = 0 }) {
  const scale = Math.max(0.64, Math.min(1.04, s));
  ctx.save();
  ctx.translate(centerX, hy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ink = nightFactor > 0.5 ? '#121620' : '#261c16';
  const barkMid = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#422d24' : '#1e2532') : '#523b2c';

  // Pass 1: Draw all gnarled trunks & gaunt bare winter twigs
  for (const tr of RIGHT_GROVE_TREES) {
    const sway = Math.sin(time * 1.2 + tr.ox * 0.05) * 2.2;
    ctx.save();
    ctx.translate(tr.ox, 0);

    // Gnarled slender trunk
    const tPts = tr.trunk;
    for (let i = 0; i < tPts.length - 1; i += 1) {
      const w = 8.5 - i * 1.9;
      ctx.strokeStyle = ink;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(tPts[i][0], tPts[i][1]);
      ctx.lineTo(tPts[i + 1][0] + sway * (i * 0.25), tPts[i + 1][1]);
      ctx.stroke();

      ctx.strokeStyle = barkMid;
      ctx.lineWidth = w * 0.4;
      ctx.beginPath();
      ctx.moveTo(tPts[i][0] - 0.8, tPts[i][1]);
      ctx.lineTo(tPts[i + 1][0] + sway * (i * 0.25) - 0.8, tPts[i + 1][1]);
      ctx.stroke();
    }

    // Crooked bare limbs & fine side twigs (xơ xác hao gầy in winter!)
    for (const limb of tr.limbs) {
      const [p0, p1, p2] = limb;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.quadraticCurveTo(p1[0] + sway * 0.5, p1[1], p2[0] + sway, p2[1]);
      ctx.stroke();

      // Secondary wispy winter twigs
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p1[0] + sway * 0.5, p1[1]);
      ctx.lineTo(p1[0] + (p2[0] > p0[0] ? 10 : -10) + sway, p1[1] - 14);
      ctx.moveTo((p1[0] + p2[0]) * 0.5 + sway * 0.75, (p1[1] + p2[1]) * 0.5);
      ctx.lineTo((p1[0] + p2[0]) * 0.5 + (p2[0] > p0[0] ? 12 : -12) + sway, (p1[1] + p2[1]) * 0.5 + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Pass 2: Intertwined Hoa Đào (pink) & Hoa Mai (golden yellow) blooming when Spring awakens!
  if (springBloom > 0.02) {
    const sprites = getMiniBlossomSprites();
    const isNight = nightFactor > 0.5;
    const showNightHalo = isNight && festivalGlow > 0.2;
    const maiHaloStyle = showNightHalo ? `rgba(255, 214, 96, ${0.22 * festivalGlow})` : null;
    const daoHaloStyle = showNightHalo ? `rgba(246, 148, 168, ${0.2 * festivalGlow})` : null;
    const leafFill = isNight ? '#2f5e42' : '#5ea35c';

    for (let ti = 0; ti < RIGHT_GROVE_TREES.length; ti += 1) {
      const tr = RIGHT_GROVE_TREES[ti];
      const sway = Math.sin(time * 1.2 + tr.ox * 0.05) * 2.2;
      const isMai = tr.type === 'mai';
      const blossomSprite = sprites
        ? (isMai ? (isNight ? sprites.maiNight : sprites.maiDay) : (isNight ? sprites.daoNight : sprites.daoDay))
        : null;
      const haloStyle = isMai ? maiHaloStyle : daoHaloStyle;

      ctx.save();
      ctx.translate(tr.ox, 0);

      for (let li = 0; li < tr.limbs.length; li += 1) {
        const [p0, p1, p2] = tr.limbs[li];
        // 5 blossom clusters along each branch + tender spring green leaf shoots (đâm chồi nảy lộc!)
        for (let si = 0; si < RIGHT_GROVE_SAMPLES.length; si += 1) {
          const t = RIGHT_GROVE_SAMPLES[si];
          const delay = ((ti * 7 + li * 3 + si * 2) % 10) * 0.055;
          const local = (springBloom - delay) / 0.45;
          if (local <= 0) continue;
          const pop = easeOutBack(Math.min(1, local));

          const bx = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * (p1[0] + sway * 0.5) + t * t * (p2[0] + sway);
          const by = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
          const jx = Math.sin(ti * 13 + li * 5 + si * 7) * 7;
          const jy = Math.cos(ti * 11 + li * 7 + si * 3) * 6;

          // Tender green leaf sprout peeking out (đâm chồi nảy lộc!)
          if (si % 2 === 0) {
            ctx.save();
            ctx.translate(bx + jx + 5, by + jy + 3);
            ctx.rotate(si * 0.9);
            ctx.fillStyle = leafFill;
            ctx.strokeStyle = ink;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.ellipse(3.5 * pop, 0, 4.2 * pop, 1.8 * pop, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          drawSpringBlossomMini(
            ctx,
            bx + jx,
            by + jy,
            (4.6 + ((li + si) % 3) * 1.15) * pop,
            isMai,
            si * 0.8 + li,
            nightFactor,
            blossomSprite,
            haloStyle
          );
        }
      }

      ctx.restore();
    }
  }

  ctx.restore();
}

function drawSpringBlossomMini(ctx, x, y, r, isMai, rot, nightFactor, sprite, haloStyle) {
  if (r < 1) return;
  ctx.save();
  ctx.translate(x, y);

  if (haloStyle) {
    ctx.fillStyle = haloStyle;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(rot);

  if (sprite) {
    const drawSize = (r / MINI_BLOSSOM_SPRITE_RADIUS) * MINI_BLOSSOM_SPRITE_SIZE;
    ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
    return;
  }

  ctx.fillStyle = isMai
    ? (nightFactor > 0.5 ? '#e6b235' : '#f7c93e')
    : (nightFactor > 0.5 ? '#d47088' : '#f495a8');
  ctx.strokeStyle = '#261a16';
  ctx.lineWidth = 1.05;

  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(r * 0.56, 0, r * 0.52, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = isMai ? '#c86a12' : '#c93855';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 4. Detailed Mother Duck Leading 4 Fluffy Ducklings Swimming Across the Sunlit Stream (Req #6!)
 */
export function drawMotherDuckFamily(ctx, duckState, time, alpha) {
  if (alpha <= 0.02 || !duckState) return;
  const { x, y, dir, scale } = duckState;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Draw Mother Duck first, then 4 adorable fluffy ducklings trailing behind in rhythm
  drawArtisanalMotherDuck(ctx, x, y, dir, scale, time);
  for (let i = 0; i < 4; i += 1) {
    const trailDist = (32 + i * 21) * scale;
    const dx = x - dir * trailDist;
    const dy = y + (i % 2 === 0 ? 3 : -2) * scale + Math.sin(time * 4.2 + i * 1.1) * 1.4;
    drawArtisanalDuckling(ctx, dx, dy, dir, scale * (0.94 - i * 0.03), time, i);
  }

  ctx.restore();
}

function drawArtisanalMotherDuck(ctx, x, y, dir, s, time) {
  const bob = Math.sin(time * 3.2) * 1.4 * s;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir * s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft expanding V-shaped swimming wake ripples behind duck
  ctx.strokeStyle = 'rgba(255, 250, 236, 0.56)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-28, 7, -44, 11);
  ctx.moveTo(-12, 1); ctx.quadraticCurveTo(-26, -1, -40, -4);
  ctx.stroke();

  // Water reflection shadow
  ctx.fillStyle = 'rgba(18, 42, 40, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-2, 5, 19, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted Folk-Painted Duck Body (warm ivory-cream & chestnut-buff plumage)
  ctx.fillStyle = '#f6eedb';
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -4);
  ctx.bezierCurveTo(-18, -14, 2, -16, 13, -7);
  ctx.bezierCurveTo(18, -2, 17, 4, 8, 5);
  ctx.lineTo(-14, 5);
  ctx.bezierCurveTo(-20, 4, -22, 0, -20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered folded wing plumage with delicate chestnut feather scallops
  ctx.fillStyle = '#dfc8a2';
  ctx.beginPath();
  ctx.moveTo(-15, -3);
  ctx.quadraticCurveTo(-2, -12, 9, -4);
  ctx.quadraticCurveTo(-1, 3, -15, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#8b6844';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(-6, -4, 4.5, 0.2, Math.PI * 0.9);
  ctx.arc(0, -4.5, 4, 0.2, Math.PI * 0.9);
  ctx.stroke();

  // Graceful S-curved neck & expressive head with subtle emerald-teal crown tint
  ctx.fillStyle = '#f6eedb';
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, -5);
  ctx.bezierCurveTo(9, -15, 11, -22, 16, -22);
  ctx.bezierCurveTo(21, -22, 22, -15, 17, -11);
  ctx.bezierCurveTo(15, -8, 15, -3, 12, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft sage-jade cap highlight & rosy cheek
  ctx.fillStyle = '#3f7662';
  ctx.beginPath();
  ctx.arc(16, -18.5, 4.5, Math.PI * 1.05, Math.PI * 2.02);
  ctx.fill();

  // Curved orange duck bill
  ctx.fillStyle = '#e5872b';
  ctx.beginPath();
  ctx.moveTo(20, -17.5);
  ctx.quadraticCurveTo(28, -17.5, 29, -14.5);
  ctx.quadraticCurveTo(26, -12.5, 19.5, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Expressive eye with white highlight
  ctx.fillStyle = '#221914';
  ctx.beginPath();
  ctx.arc(17.5, -17, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(18.1, -17.5, 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawArtisanalDuckling(ctx, x, y, dir, s, time, idx) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Miniature water ripple ring
  ctx.strokeStyle = 'rgba(255, 250, 236, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(-2, 3.5, 9, 2.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Fluffy golden-yellow duckling body & upturned tail
  ctx.fillStyle = '#f8d254';
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(-1, -1, 8.5, 5.2, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny winglet flap
  const flap = Math.sin(time * 6 + idx) * 0.15;
  ctx.save();
  ctx.rotate(flap);
  ctx.fillStyle = '#e8b632';
  ctx.beginPath();
  ctx.ellipse(-2, -1.5, 4.2, 2.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Round fluffy duckling head
  ctx.fillStyle = '#fae072';
  ctx.beginPath();
  ctx.arc(6.5, -7.5, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny orange bill & bright eye
  ctx.fillStyle = '#e5872b';
  ctx.beginPath();
  ctx.moveTo(11, -7.5);
  ctx.lineTo(15, -6.2);
  ctx.lineTo(10.8, -5.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#221914';
  ctx.beginPath();
  ctx.arc(8, -8.4, 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 5. Three Detailed Folk-Painted Frogs (`3 chú ếch xanh dân gian`) perched on lotus pads & stone (Req #6!)
 */
export function drawDetailedFrog(ctx, x, y, s, time, phase, dir = 1, alpha = 1) {
  if (alpha <= 0.02) return;
  const croakWave = Math.max(0, Math.sin(time * 1.9 + phase) - 0.62) / 0.38; // occasional throat puff!
  const blink = ((time + phase) % 5.1) > 4.96;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft shadow directly under frog
  ctx.fillStyle = 'rgba(16, 36, 28, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Folded muscular hind leg & webbed foot gripping the lotus leaf
  ctx.fillStyle = '#3c864f';
  ctx.strokeStyle = '#1e241b';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(-6.5, -3.5, 7.5, 5.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Webbed hind toes
  ctx.strokeStyle = '#1e241b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, 1); ctx.lineTo(-14, 2.5);
  ctx.moveTo(-9, 1.5); ctx.lineTo(-11, 4);
  ctx.stroke();

  // Arched emerald-jade body
  ctx.fillStyle = '#4c9e5c';
  ctx.beginPath();
  ctx.ellipse(0, -6.5, 11.5, 7.8, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft cream-yellow throat & belly (expands gently when croaking!)
  ctx.fillStyle = '#f2e8ba';
  ctx.beginPath();
  ctx.ellipse(7.5 + croakWave * 2.2, -4.2, 5.8 + croakWave * 2.8, 4.4 + croakWave * 2.1, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle dappled dark-jade spots along the frog's back
  ctx.fillStyle = '#2d6b3e';
  ctx.beginPath();
  ctx.arc(-4.5, -9, 1.8, 0, Math.PI * 2);
  ctx.arc(-1, -11, 1.4, 0, Math.PI * 2);
  ctx.arc(-7.5, -6.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Front supporting foreleg
  ctx.strokeStyle = '#1e241b';
  ctx.fillStyle = '#4c9e5c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(5, -4);
  ctx.lineTo(8.5, 1.5);
  ctx.lineTo(12, 2);
  ctx.stroke();

  // Prominent Raised Golden-Ringed Frog Eyes
  for (const [ex, ey] of [[4.2, -14.2], [9.4, -13.2]]) {
    ctx.fillStyle = '#4c9e5c';
    ctx.beginPath();
    ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (blink) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.2, ey); ctx.lineTo(ex + 2.2, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f5cf54';
      ctx.beginPath();
      ctx.arc(ex + 0.4, ey, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1814';
      ctx.beginPath();
      ctx.arc(ex + 0.8, ey, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + 1.3, ey - 0.6, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cheerful frog smile line
  ctx.strokeStyle = '#1e241b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(7, -8.5);
  ctx.quadraticCurveTo(11.5, -7.8, 13.5, -9.8);
  ctx.stroke();

  ctx.restore();
}

/**
 * 6. Ceremonial Vietnamese Cây Nêu Ngày Tết (Placed right beside the Single Gate on the Left!)
 */
export function drawCayNeu(ctx, x, hy, s, time, { nightFactor = 0, festivalGlow = 0 }) {
  const scale = Math.max(0.65, Math.min(1.08, s));
  ctx.save();
  ctx.translate(x, hy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const ink = nightFactor > 0.5 ? '#10141c' : '#221914';
  const poleH = 188;
  const topSway = Math.sin(time * 1.35) * 5.5;
  const topX = 14 + topSway;
  const topY = -poleH;

  // Slender arching bamboo pole
  ctx.strokeStyle = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#6d824d' : '#2b3838') : '#5d7c47';
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(2, -poleH * 0.55, topX, topY);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.quadraticCurveTo(0, -poleH * 0.55, topX - 1.5, topY);
  ctx.stroke();

  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const nx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 2 + t * t * topX;
    const ny = -poleH * t;
    ctx.beginPath();
    ctx.moveTo(nx - 3.5, ny);
    ctx.lineTo(nx + 3.5, ny);
    ctx.stroke();
  }

  // Leafy bamboo crown tuft
  ctx.fillStyle = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#48734d' : '#213136') : '#3c6e47';
  for (const leaf of [
    { ang: -0.9, len: 24 },
    { ang: -0.4, len: 28 },
    { ang: 0.1, len: 26 },
    { ang: 0.55, len: 20 },
    { ang: -1.35, len: 19 }
  ]) {
    ctx.save();
    ctx.translate(topX, topY);
    ctx.rotate(leaf.ang + Math.sin(time * 2.1 + leaf.ang) * 0.06);
    ctx.beginPath();
    ctx.ellipse(leaf.len * 0.5, 0, leaf.len * 0.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Fluttering Crimson Cloth Streamer Banner (Phướn đỏ)
  const wave1 = Math.sin(time * 2.4) * 6;
  const wave2 = Math.cos(time * 2.1) * 8;
  ctx.fillStyle = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#d43d2d' : '#5e2323') : '#c23124';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(topX - 4, topY + 12);
  ctx.quadraticCurveTo(topX - 18 + wave1, topY + 48, topX - 12 + wave2, topY + 84);
  ctx.lineTo(topX - 24 + wave2, topY + 76);
  ctx.quadraticCurveTo(topX - 26 + wave1, topY + 44, topX - 10, topY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Woven Bamboo Ring (`Khánh tre`) & Beacon Lantern
  const hoopX = topX + 12;
  const hoopY = topY + 26;
  ctx.strokeStyle = festivalGlow > 0.35 ? '#f2c86b' : '#b88e4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(topX, topY + 10); ctx.lineTo(hoopX, hoopY - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hoopX, hoopY, 9.5, 0, Math.PI * 2);
  ctx.stroke();

  const lanX = hoopX + Math.sin(time * 1.8) * 2.2;
  const lanY = hoopY + 25;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(hoopX, hoopY + 9.5); ctx.lineTo(lanX, lanY - 10);
  ctx.stroke();

  if (festivalGlow > 0.1 || nightFactor > 0.5) {
    const glowPower = nightFactor > 0.5 ? Math.max(0.18, festivalGlow * 1.15) : 0;
    if (glowPower > 0.05) {
      const g = ctx.createRadialGradient(lanX, lanY, 3, lanX, lanY, 44 * (0.6 + glowPower * 0.5));
      g.addColorStop(0, `rgba(255, 224, 130, ${0.76 * glowPower})`);
      g.addColorStop(0.5, `rgba(235, 128, 48, ${0.32 * glowPower})`);
      g.addColorStop(1, 'rgba(235, 128, 48, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lanX, lanY, 44 * (0.6 + glowPower * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = festivalGlow > 0.35 ? '#f5b849' : '#c83a2b';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(lanX, lanY, 9, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#c83a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lanX, lanY + 11.5); ctx.lineTo(lanX, lanY + 23);
  ctx.stroke();

  ctx.restore();
}

/**
 * 7. Lush Bamboo Grove behind the Miếu (`Rặng Tre Trúc`)
 */
export function drawBambooGrove(ctx, x, hy, s, time, { nightFactor = 0, festivalGlow = 0 }) {
  const scale = Math.max(0.65, Math.min(1.08, s));
  ctx.save();
  ctx.translate(x, hy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';

  const ink = nightFactor > 0.5 ? '#10161e' : '#243528';
  const stalkColor = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#355444' : '#1b2b33') : '#4e7c58';
  const leafColor = nightFactor > 0.5 ? (festivalGlow > 0.35 ? '#2d4d3e' : '#17252e') : '#3c6e4b';

  const stalks = [
    { bx: -42, h: 122, lean: -18, w: 3.4 },
    { bx: -26, h: 152, lean: -9, w: 4.1 },
    { bx: -10, h: 136, lean: -2, w: 3.6 },
    { bx: 8, h: 112, lean: 9, w: 3.2 },
    { bx: 24, h: 142, lean: 15, w: 3.8 },
    { bx: 40, h: 98, lean: 22, w: 2.9 }
  ];

  for (const st of stalks) {
    const sway = Math.sin(time * 1.4 + st.bx * 0.1) * 4;
    const tx = st.bx + st.lean + sway;
    ctx.strokeStyle = stalkColor;
    ctx.lineWidth = st.w;
    ctx.beginPath();
    ctx.moveTo(st.bx, 2);
    ctx.quadraticCurveTo(st.bx + st.lean * 0.4, -st.h * 0.5, tx, -st.h);
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    for (let j = 1; j <= 4; j += 1) {
      const t = j / 5;
      const jx = (1 - t) * (1 - t) * st.bx + 2 * (1 - t) * t * (st.bx + st.lean * 0.4) + t * t * tx;
      const jy = -st.h * t;
      ctx.beginPath();
      ctx.moveTo(jx - 3, jy); ctx.lineTo(jx + 3, jy);
      ctx.stroke();

      if (j >= 2) {
        ctx.fillStyle = leafColor;
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.translate(jx, jy);
          ctx.rotate(dir * (0.45 + (j % 2) * 0.25) + sway * 0.012);
          ctx.beginPath();
          ctx.ellipse(dir * 10.5, 0, 11.5, 2.7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  ctx.restore();
}

/**
 * 8A. Heirloom Hội An Silk Hanging Lantern
 */
export function drawHeirloomSilkLantern(ctx, x, y, scale, time, { isNight = false, festivalGlow = 0 }) {
  const sway = Math.sin(time * 1.35) * 0.065;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const ink = '#1e1612';
  const cordLen = 30;

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, cordLen);
  ctx.stroke();

  ctx.fillStyle = '#dfb153';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, cordLen - 4, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bodyCY = cordLen + 36;
  if (isNight) {
    const boost = 0.55 + festivalGlow * 0.45;
    const halo = ctx.createRadialGradient(0, bodyCY, 8, 0, bodyCY, 76);
    halo.addColorStop(0, `rgba(255, 214, 118, ${0.52 * boost})`);
    halo.addColorStop(0.45, `rgba(232, 112, 46, ${0.22 * boost})`);
    halo.addColorStop(1, 'rgba(232, 112, 46, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, bodyCY, 76, 0, Math.PI * 2);
    ctx.fill();
  }

  const bodyGrad = ctx.createRadialGradient(0, bodyCY, 4, 0, bodyCY, 34);
  if (isNight) {
    bodyGrad.addColorStop(0, '#ffdc8a');
    bodyGrad.addColorStop(0.42, '#e65836');
    bodyGrad.addColorStop(1, '#9c1e16');
  } else {
    bodyGrad.addColorStop(0, '#e3563c');
    bodyGrad.addColorStop(0.55, '#c23123');
    bodyGrad.addColorStop(1, '#8c1b14');
  }

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-12, cordLen + 6);
  ctx.bezierCurveTo(-30, cordLen + 18, -30, cordLen + 54, -12, cordLen + 66);
  ctx.lineTo(12, cordLen + 66);
  ctx.bezierCurveTo(30, cordLen + 54, 30, cordLen + 18, 12, cordLen + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42, 18, 12, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, cordLen + 6); ctx.lineTo(0, cordLen + 66);
  ctx.moveTo(-7, cordLen + 6); ctx.bezierCurveTo(-18, cordLen + 22, -18, cordLen + 50, -7, cordLen + 66);
  ctx.moveTo(7, cordLen + 6); ctx.bezierCurveTo(18, cordLen + 22, 18, cordLen + 50, 7, cordLen + 66);
  ctx.stroke();

  ctx.strokeStyle = isNight ? 'rgba(255, 236, 175, 0.72)' : 'rgba(232, 189, 98, 0.65)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, bodyCY - 12); ctx.lineTo(9, bodyCY);
  ctx.lineTo(0, bodyCY + 12); ctx.lineTo(-9, bodyCY);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#472517';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-14, cordLen, 28, 7, 2);
  ctx.roundRect(-14, cordLen + 65, 28, 7, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dfb153';
  ctx.fillRect(-11, cordLen + 5.5, 22, 2.5);
  ctx.fillRect(-11, cordLen + 64, 22, 2.5);

  const knotY = cordLen + 78;
  ctx.strokeStyle = '#b82b1e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, cordLen + 72); ctx.lineTo(0, knotY);
  ctx.stroke();

  ctx.fillStyle = '#dfb153';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, knotY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const tSway = Math.sin(time * 2.3) * 3;
  for (const offset of [-5, -2.5, 0, 2.5, 5]) {
    ctx.strokeStyle = offset === 0 ? '#dfb153' : '#b82b1e';
    ctx.lineWidth = offset === 0 ? 1.8 : 2.1;
    ctx.beginPath();
    ctx.moveTo(offset * 0.45, knotY + 4);
    ctx.quadraticCurveTo(offset + tSway * 0.5, knotY + 18, offset * 1.15 + tSway, knotY + 34);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 8B. Artisanal Sky Lantern (Đèn Khổng Minh)
 */
export function drawArtisanalSkyLantern(ctx, l, time) {
  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.rotate(Math.sin(time * 1.6 + l.driftPhase) * 0.06);
  ctx.scale(l.scale, l.scale);
  ctx.globalAlpha = l.alpha;

  const glow = ctx.createRadialGradient(0, 4, 3, 0, 0, 44);
  glow.addColorStop(0, 'rgba(255, 224, 138, 0.78)');
  glow.addColorStop(0.45, 'rgba(242, 138, 52, 0.28)');
  glow.addColorStop(1, 'rgba(242, 138, 52, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  const paperGrad = ctx.createRadialGradient(0, 8, 2, 0, -4, 24);
  paperGrad.addColorStop(0, '#fff7cf');
  paperGrad.addColorStop(0.45, '#f6b352');
  paperGrad.addColorStop(0.85, '#d9632c');
  paperGrad.addColorStop(1, '#a8361c');

  ctx.fillStyle = paperGrad;
  ctx.strokeStyle = '#2a1810';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-10, -17);
  ctx.quadraticCurveTo(0, -24, 10, -17);
  ctx.bezierCurveTo(17, -11, 16, 4, 10, 14);
  ctx.lineTo(-10, 14);
  ctx.bezierCurveTo(-16, 4, -17, -11, -10, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(118, 42, 16, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4, -20); ctx.quadraticCurveTo(-7, -2, -4, 14);
  ctx.moveTo(4, -20); ctx.quadraticCurveTo(7, -2, 4, 14);
  ctx.stroke();

  ctx.strokeStyle = '#3d1e12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 14, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  const flicker = 0.85 + 0.15 * Math.sin(time * 18 + l.driftPhase);
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.ellipse(0, 11, 3.4 * flicker, 5.2 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 224, 145, 0.72)';
  ctx.beginPath();
  ctx.arc(Math.sin(time * 5 + l.driftPhase) * 3, 22 + ((time * 14 + l.driftPhase * 10) % 10), 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCreamRibbedLantern(ctx, x, y, s, nightFactor, festivalGlow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const ink = nightFactor > 0.5 ? '#12151f' : '#261d17';
  const lit = nightFactor > 0.5 ? Math.max(0.2, festivalGlow) : 0;

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 7);
  ctx.stroke();

  if (lit > 0.1) {
    const g = ctx.createRadialGradient(0, 16, 2, 0, 16, 28 * (0.65 + lit * 0.5));
    g.addColorStop(0, `rgba(255, 226, 138, ${0.78 * lit})`);
    g.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 16, 28 * (0.65 + lit * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lit > 0.35 ? '#fff2c4' : (nightFactor > 0.5 ? '#4c525e' : '#faf0d7');
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 16, 6.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42, 32, 24, 0.4)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-5.8, 13); ctx.lineTo(5.8, 13);
  ctx.moveTo(-6.2, 16); ctx.lineTo(6.2, 16);
  ctx.moveTo(-5.8, 19); ctx.lineTo(5.8, 19);
  ctx.stroke();

  ctx.strokeStyle = lit > 0.35 ? '#e6a844' : '#b83c2c';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, 25.5); ctx.lineTo(0, 32);
  ctx.stroke();
  ctx.restore();
}

function drawMiniArchLantern(ctx, x, y, s, nightFactor, festivalGlow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const lit = nightFactor > 0.5 ? Math.max(0.15, festivalGlow) : 0;

  if (lit > 0.1) {
    const g = ctx.createRadialGradient(0, 8, 2, 0, 8, 26);
    g.addColorStop(0, `rgba(255, 206, 98, ${0.72 * lit})`);
    g.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 8, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lit > 0.35 ? '#f26a3d' : '#b82e22';
  ctx.strokeStyle = '#1e1612';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 8, 5.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * 9. Upgraded Folk Trio (Đông Hồ Bé Dê 2027 + Áo Tấc Gentleman + Áo Dài Lady)
 */
export function drawArtisanalFolkTrio(ctx, w, hy, s, time, alpha, { isNight = false, festivalGlow = 0 }) {
  const scale = Math.max(0.64, Math.min(1.06, s));
  const offset = Math.min(130 * scale, w * 0.21);

  ctx.save();
  ctx.globalAlpha = alpha;
  drawDongHoGoat(ctx, w * 0.5 - offset * 0.92, hy - 2, scale, time, isNight, festivalGlow);
  drawAoTacGentleman(ctx, w * 0.5 + offset * 0.68, hy - 2, scale, time, isNight, festivalGlow);
  drawAoDaiLady(ctx, w * 0.5 + offset * 1.12, hy - 2, scale, time, isNight);
  ctx.restore();
}

function drawDongHoGoat(ctx, x, y, s, time, isNight, festivalGlow) {
  const bob = Math.sin(time * 2.6) * 1.5 * s;
  const blink = (time % 4.8) > 4.66;
  const earTwitch = Math.sin(time * 3.4) > 0.92 ? 0.14 : 0;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.strokeStyle = '#221914';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (isNight) {
    const g = ctx.createRadialGradient(0, -34, 4, 0, -34, 48);
    g.addColorStop(0, `rgba(255, 212, 126, ${0.22 + festivalGlow * 0.16})`);
    g.addColorStop(1, 'rgba(255, 212, 126, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -34, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 2.4;
  for (const lx of [-18, -8, 8, 17]) {
    ctx.fillStyle = '#f8f0df';
    ctx.beginPath();
    ctx.roundRect(lx - 3.2, -22, 6.4, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b2d24';
    ctx.beginPath();
    ctx.roundRect(lx - 3.4, -5.5, 6.8, 5.5, [1, 1, 2.5, 2.5]);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#faf3e4';
  ctx.beginPath();
  ctx.ellipse(-26, -34, 6.5, 4.2, -0.55 + Math.sin(time * 5) * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.bezierCurveTo(-28, -36, -20, -48, -6, -47);
  ctx.bezierCurveTo(6, -50, 22, -46, 25, -34);
  ctx.bezierCurveTo(28, -22, 18, -16, 4, -17);
  ctx.bezierCurveTo(-8, -15, -20, -18, -22, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b82b1e';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-12, -46); ctx.quadraticCurveTo(0, -43, 12, -46);
  ctx.lineTo(14, -27); ctx.quadraticCurveTo(0, -21, -14, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#e5b856';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-9, -41, 18, 12);

  ctx.strokeStyle = '#221914';
  ctx.fillStyle = '#faf3e4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(10, -54, 15, 22, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b82b1e';
  ctx.beginPath();
  ctx.moveTo(8, -42); ctx.quadraticCurveTo(19, -35, 28, -43);
  ctx.lineTo(25, -34); ctx.quadraticCurveTo(17, -28, 9, -35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e5b548';
  ctx.beginPath();
  ctx.arc(20, -32, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#b82b1e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(20, -27); ctx.lineTo(20, -21);
  ctx.stroke();

  ctx.strokeStyle = '#221914';
  ctx.fillStyle = '#faf3e4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(19, -56, 17, 14, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(26, -44); ctx.quadraticCurveTo(30, -38, 22, -41);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(4, -60);
  ctx.rotate(-0.45 - earTwitch);
  ctx.fillStyle = '#faf3e4';
  ctx.beginPath();
  ctx.ellipse(-6, 2, 8.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e7a393';
  ctx.beginPath();
  ctx.ellipse(-6, 2.5, 4.8, 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (const h of [
    { sx: 11, c1x: 1, c1y: -80, ex: 5, ey: -84 },
    { sx: 21, c1x: 17, c1y: -82, ex: 26, ey: -83 }
  ]) {
    ctx.strokeStyle = '#c48a3b';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(h.sx, -68); ctx.quadraticCurveTo(h.c1x, h.c1y, h.ex, h.ey);
    ctx.stroke();
    ctx.strokeStyle = '#221914';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(h.sx, -68); ctx.quadraticCurveTo(h.c1x, h.c1y, h.ex, h.ey);
    ctx.stroke();
  }

  ctx.fillStyle = '#faf3e4';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(16, -69, 5.2, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(232, 134, 122, 0.52)';
  ctx.beginPath();
  ctx.ellipse(24, -52, 4.2, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (blink) {
    ctx.strokeStyle = '#221914';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(20, -58); ctx.quadraticCurveTo(23, -56, 26, -58);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#221914';
    ctx.beginPath();
    ctx.arc(23, -58, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(23.8, -58.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(31, -54); ctx.quadraticCurveTo(32, -50, 28, -49);
  ctx.stroke();
  ctx.restore();
}

function drawAoTacGentleman(ctx, x, y, s, time, isNight, festivalGlow) {
  const sway = Math.sin(time * 2.1 + 0.6) * 1.1 * s;
  const blink = (time % 5.4) > 5.26;
  ctx.save();
  ctx.translate(x, y + sway * 0.4);
  ctx.scale(s, s);
  ctx.strokeStyle = '#221914';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = '#f6efe0';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-10, -24, 9, 21, 3);
  ctx.roundRect(1, -24, 9, 21, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#28201c';
  ctx.beginPath();
  ctx.ellipse(-6, -2.5, 5.8, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -2.5, 5.8, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const hemWave = Math.sin(time * 1.9) * 2.2;
  ctx.fillStyle = '#235a52';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-11, -54); ctx.lineTo(11, -54);
  ctx.lineTo(16 + hemWave * 0.5, -15);
  ctx.quadraticCurveTo(0, -11, -16 + hemWave * 0.5, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#dfaf4e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -53); ctx.quadraticCurveTo(8, -46, 10, -34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(235, 192, 98, 0.78)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -40, 5.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#faf5e8';
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-5.5, -58, 11, 5.5, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#235a52';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-10, -52); ctx.quadraticCurveTo(-24, -46, -24, -32);
  ctx.lineTo(-13, -30); ctx.lineTo(-10, -44); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, -52); ctx.quadraticCurveTo(22, -45, 21, -32);
  ctx.lineTo(12, -31); ctx.lineTo(10, -44); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8e3ce';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, -71, 13.5, 14.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#221b18';
  ctx.beginPath();
  ctx.arc(0, -75, 14, Math.PI * 0.94, Math.PI * 2.06);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2c2420';
  ctx.beginPath();
  ctx.roundRect(-14.5, -87, 29, 9.5, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-11, -82); ctx.lineTo(0, -79); ctx.lineTo(11, -82);
  ctx.stroke();

  ctx.fillStyle = 'rgba(232, 132, 120, 0.45)';
  ctx.beginPath();
  ctx.arc(-7.5, -67, 2.8, 0, Math.PI * 2);
  ctx.arc(7.5, -67, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 1.9;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(-6, -71); ctx.lineTo(-3, -71);
    ctx.moveTo(3, -71); ctx.lineTo(6, -71);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#221914';
    ctx.beginPath();
    ctx.arc(-4.8, -71, 1.8, 0, Math.PI * 2);
    ctx.arc(4.8, -71, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, -66, 2.8, 0.15, Math.PI - 0.15);
  ctx.stroke();

  const lSway = Math.sin(time * 2.5) * 2.2;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-19, -38); ctx.quadraticCurveTo(-31, -54, -36, -50);
  ctx.lineTo(-36 + lSway * 0.5, -39);
  ctx.stroke();

  const lx = -36 + lSway * 0.5;
  const ly = -31;
  if (isNight) {
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 28 + festivalGlow * 14);
    g.addColorStop(0, `rgba(255, 214, 114, ${0.65 + festivalGlow * 0.25})`);
    g.addColorStop(1, 'rgba(255, 160, 56, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 28 + festivalGlow * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = isNight ? '#f06238' : '#c83426';
  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(lx, ly, 6.8, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#dfaf4e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(lx, ly + 9); ctx.lineTo(lx, ly + 16);
  ctx.stroke();
  ctx.restore();
}

function drawAoDaiLady(ctx, x, y, s, time) {
  const sway = Math.sin(time * 2.1 + 1.9) * 1.2 * s;
  const breeze = Math.sin(time * 2.2) * 3.5;
  ctx.save();
  ctx.translate(x, y + sway * 0.4);
  ctx.scale(s, s);
  ctx.strokeStyle = '#221914';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = '#faf3e4';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-10, -24); ctx.lineTo(10, -24);
  ctx.lineTo(12, -3); ctx.lineTo(-12, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c43225';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-9, -42); ctx.lineTo(9, -42);
  ctx.quadraticCurveTo(16 + breeze * 0.8, -24, 18 + breeze, -9);
  ctx.lineTo(-11 + breeze * 0.5, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d43d2e';
  ctx.beginPath();
  ctx.moveTo(-10, -53); ctx.lineTo(10, -53);
  ctx.lineTo(8, -38);
  ctx.quadraticCurveTo(12 + breeze * 0.5, -23, 10 + breeze * 0.6, -11);
  ctx.lineTo(-10 + breeze * 0.3, -11);
  ctx.quadraticCurveTo(-11, -24, -8, -38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e5b54b';
  ctx.beginPath();
  ctx.roundRect(-5, -56.5, 10, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#e5b54b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -38); ctx.quadraticCurveTo(0, -35, 8, -38);
  ctx.stroke();

  ctx.strokeStyle = '#221914';
  ctx.fillStyle = '#c43225';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -51); ctx.quadraticCurveTo(-19, -44, -17, -33);
  ctx.lineTo(-10, -34); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, -51); ctx.quadraticCurveTo(21, -46, 20, -37);
  ctx.lineTo(11, -38); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#3d281e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(19, -39); ctx.quadraticCurveTo(27, -49, 30, -58);
  ctx.stroke();
  ctx.fillStyle = '#e64d38';
  for (const [fx, fy] of [[28, -55], [24, -48], [31, -60]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#2b1e19';
  ctx.beginPath();
  ctx.ellipse(0, -68, 16, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f9e5d1';
  ctx.beginPath();
  ctx.ellipse(0, -69, 13, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2b1e19';
  ctx.beginPath();
  ctx.arc(0, -72, 13.2, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(5, -71, 0, -76);
  ctx.quadraticCurveTo(-5, -71, -13, -72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b82b1e';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, -75, 16.5, Math.PI * 1.12, Math.PI * 1.88);
  ctx.arc(0, -73, 12.5, Math.PI * 1.88, Math.PI * 1.12, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f2c866';
  for (const ang of [Math.PI * 1.28, Math.PI * 1.5, Math.PI * 1.72]) {
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * 14.8, -74 + Math.sin(ang) * 14.8, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(235, 128, 120, 0.55)';
  ctx.beginPath();
  ctx.arc(-7.2, -65, 2.9, 0, Math.PI * 2);
  ctx.arc(7.2, -65, 2.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#221914';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(-4.6, -68.5, 2.6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.6, -68.5, 2.6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -64, 2.6, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.restore();
}

/**
 * 10. Floating River Flower Lantern (`Hoa Đăng`) in Act 3 Finale
 */
export function drawRiverHoaDang(ctx, x, y, s, time, phase) {
  const bob = Math.sin(time * 2.2 + phase) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);

  const refGrad = ctx.createRadialGradient(0, 7, 2, 0, 7, 34);
  refGrad.addColorStop(0, 'rgba(255, 214, 118, 0.58)');
  refGrad.addColorStop(0.5, 'rgba(238, 134, 56, 0.22)');
  refGrad.addColorStop(1, 'rgba(238, 134, 56, 0)');
  ctx.fillStyle = refGrad;
  ctx.beginPath();
  ctx.ellipse(0, 7, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#281812';
  ctx.lineWidth = 1.3;
  ctx.fillStyle = '#f28b78';
  for (const ang of [-0.65, -0.25, 0.25, 0.65]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 3.6, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#fce5cc';
  ctx.beginPath();
  ctx.ellipse(-2.5, -3, 3, 5.5, -0.2, 0, Math.PI * 2);
  ctx.ellipse(2.5, -3, 3, 5.5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  const flick = 0.85 + 0.15 * Math.sin(time * 16 + phase);
  ctx.fillStyle = '#fff9d0';
  ctx.beginPath();
  ctx.ellipse(0, -6.5, 2.2 * flick, 3.8 * flick, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
