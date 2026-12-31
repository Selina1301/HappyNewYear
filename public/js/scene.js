/**
 * HappyNewYear 2027 — 4-Beat Dark-to-Dawn Painterly World Engine
 *
 * Dramatic Storytelling Arc (honoring Reqs #1-#8 & #12):
 * 1. `countdown` (Act 1): Bleak dark winter eve. Left courtyard: Bamboo grove + Miếu (stairs, boulders,
 *    chum nước, incense) + Single wooden Gate + Cây Nêu. Right bank: 3 sparse bare winter trees.
 * 2. `bloom-dark` (Stage 2A): STILL DARK, PALE & DESOLATE WINTER NIGHT! Only the gnarled ancient
 *    Kapok Tree trunk & bare branches climb slowly into the dim moonlight -> lands the tilted sealed
 *    Letter glowing with a bright warm golden beacon aura & fireflies in the darkness!
 * 3. `awakening` -> `spring` (Triggered the instant the user clicks the glowing Letter!):
 *    - Sky sweeps from dark desolate night -> golden giấy dó spring sunrise!
 *    - Hills transform from pale dark grey -> vibrant spring emerald-jade dotted with colorful blooms!
 *    - Central Kapok Tree explodes into fiery crimson 5-petal flowers!
 *    - 3 bare trees on the right explode into intertwined pink Hoa Đào & golden Hoa Mai!
 *    - Mother Duck leading 4 ducklings + 3 detailed green frogs come alive on the sunlit lotus stream!
 *    - Đông Hồ Bé Dê 2027 & Áo Tấc/Áo Dài pair emerge under the Kapok Tree!
 * 4. `finale` (Act 3): Deep festival night with brilliantly illuminated Miếu, Single Gate, Cây Nêu,
 *    floating River Hoa Đăng & fireworks!
 */

import { KapokTree } from './tree.js';
import { FireworksEngine } from './fireworks.js';
import { seededRand, lerp, smoothstep } from './utils/math.js';
import {
  drawArtisanalFolkTrio,
  drawArtisanalSkyLantern,
  drawBambooGrove,
  drawCayNeu,
  drawDetailedFrog,
  drawHeirloomSilkLantern,
  drawMotherDuckFamily,
  drawRightPeachApricotGrove,
  drawRiverHoaDang,
  drawSingleVillageGate,
  drawVillageMieu
} from './landmarks.js';

function lerpColor(hexA, hexB, t) {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, c));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, c));
  const bl = Math.round(lerp(a & 255, b & 255, c));
  return `rgb(${r}, ${g}, ${bl})`;
}

const THEMES = {
  countdown: {
    skyTop: '#101826',
    skyMid: '#1d293b',
    skyLow: '#333f50',
    waterTop: '#152233',
    waterMid: '#0e1826',
    waterBottom: '#080f1a',
    mistRgb: '164, 178, 194',
    nightFactor: 0.94,
    springFactor: 0.0,
    festivalGlow: 0.06
  },
  spring: {
    skyTop: '#faf1de',
    skyMid: '#f3e5c9',
    skyLow: '#ecd8b6',
    waterTop: '#7cb0a3',
    waterMid: '#589184',
    waterBottom: '#3c7066',
    mistRgb: '248, 241, 226',
    nightFactor: 0.0,
    springFactor: 1.0,
    festivalGlow: 0.0
  },
  finale: {
    skyTop: '#080e1f',
    skyMid: '#101c38',
    skyLow: '#1d2d52',
    waterTop: '#0e1b33',
    waterMid: '#091224',
    waterBottom: '#050b17',
    mistRgb: '164, 184, 216',
    nightFactor: 1.0,
    springFactor: 0.0,
    festivalGlow: 1.0
  }
};

export class FolkScene {
  constructor(canvas, { onFireworkBurst, onDarkTreeReady, onAwakeningReady, onAnchorChange } = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.tree = new KapokTree();
    this.fireworks = new FireworksEngine({ onBurst: onFireworkBurst || null });
    this.onDarkTreeReady = onDarkTreeReady || null;
    this.onAwakeningReady = onAwakeningReady || null;
    this.onAnchorChange = onAnchorChange || null;

    this.width = 0;
    this.height = 0;
    this.horizonY = 0;
    this.dpr = 1;

    this.mode = 'countdown';
    this.fromTheme = THEMES.countdown;
    this.toTheme = THEMES.countdown;
    this.themeBlend = 1;
    this.themeSpeed = 0.4;

    this.growthProgress = 0.04;
    this.bloomProgress = 0;
    this.sideTreesBloom = 0;
    this.characterAlpha = 0;
    this.wildlifeAlpha = 0;

    this.darkGrowActive = false;
    this.awakeningActive = false;
    this.awakeningFired = false;
    this.awakeningHold = 0;
    this.letterReady = false;
    this.letterPulse = 0;

    this.time = 0;
    this.lastTs = 0;
    this.rafId = null;
    this.started = false;
    this.paused = false;
    this.destroyed = false;

    // Restored lively layered mouse/pointer rolling parallax!
    this.parallaxX = 0;
    this.targetParallaxX = 0;
    this.parallaxY = 0;
    this.targetParallaxY = 0;
    this.reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null;
    this.reducedMotion = Boolean(this.reducedMotionQuery?.matches);

    this.paperPattern = null;
    this.nightBackHills = null;
    this.nightFrontHills = null;
    this.springBackHills = null;
    this.springFrontHills = null;

    this.bankReeds = [];
    this.bankStones = [];
    this.wildflowers = [];
    this.lotusPads = [];
    this.frogs = [];
    this.duckFamily = null;
    this.hoaDangLanterns = [];
    this.letterFireflies = [];
    this.mistClouds = [];
    this.skyLanterns = [];
    this.ripples = [];
    this.stars = [];
    this.ambientPetals = [];

    this.resizeTimer = null;
    this.handleResize = () => {
      if (this.destroyed) return;
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.resizeTimer = null;
        if (!this.destroyed) this.resize();
      }, 120);
    };
    this.handlePointerMove = (e) => {
      if (this.destroyed) return;
      if (this.width > 0 && this.height > 0) {
        const factor = this.reducedMotion ? 0.22 : 1;
        this.targetParallaxX = ((e.clientX / this.width) - 0.5) * 32 * factor;
        this.targetParallaxY = ((e.clientY / this.height) - 0.5) * 10 * factor;
      }
    };
    this.handleVisibilityChange = () => {
      if (this.destroyed) return;
      if (document.hidden) {
        this.stopLoop();
      } else {
        this.scheduleLoop();
      }
    };
    this.handleReducedMotionChange = (e) => {
      this.reducedMotion = Boolean(e.matches);
      if (this.reducedMotion) {
        this.targetParallaxX *= 0.22;
        this.targetParallaxY *= 0.22;
      }
    };

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.reducedMotionQuery) {
      if (typeof this.reducedMotionQuery.addEventListener === 'function') {
        this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionChange);
      } else if (typeof this.reducedMotionQuery.addListener === 'function') {
        this.reducedMotionQuery.addListener(this.handleReducedMotionChange);
      }
    }

    this.createPaperGrainPattern();
    this.resize();
  }

  createPaperGrainPattern() {
    if (!this.ctx) return;
    const tile = document.createElement('canvas');
    tile.width = 180;
    tile.height = 180;
    const tctx = tile.getContext('2d');
    if (!tctx) return;
    const rand = seededRand(8817);

    for (let i = 0; i < 720; i += 1) {
      const x = rand() * 180;
      const y = rand() * 180;
      const alpha = 0.012 + rand() * 0.022;
      tctx.fillStyle = rand() > 0.5 ? `rgba(88, 70, 50, ${alpha})` : `rgba(255, 250, 240, ${alpha})`;
      tctx.fillRect(x, y, 1.2 + rand() * 1.4, 1.2 + rand() * 1.4);
    }

    tctx.lineWidth = 0.65;
    for (let i = 0; i < 36; i += 1) {
      const x = rand() * 180;
      const y = rand() * 180;
      const len = 6 + rand() * 15;
      const ang = rand() * Math.PI * 2;
      tctx.strokeStyle = `rgba(116, 98, 76, ${0.028 + rand() * 0.026})`;
      tctx.beginPath();
      tctx.moveTo(x, y);
      tctx.quadraticCurveTo(
        x + Math.cos(ang + 0.3) * len * 0.5,
        y + Math.sin(ang + 0.3) * len * 0.5,
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      tctx.stroke();
    }

    this.paperPattern = this.ctx.createPattern(tile, 'repeat');
    tile.width = 0;
    tile.height = 0;
  }

  resize() {
    if (this.destroyed) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    if (this.canvas && this.ctx) {
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    this.horizonY = Math.round(this.height * (this.width < 640 ? 0.75 : 0.76));

    this.bakeRollingMountainBuffers();
    this.generateDynamicProps();
    this.tree.build(this.width, this.height, this.horizonY);
    this.fireworks.resize(this.width, this.height, this.horizonY);
    this.notifyLetterAnchor();

    // Repaint 1 crisp frame if paused (resizing clears the canvas bitmap)
    if (this.paused && this.ctx && !document.hidden) {
      this.render();
    }
  }

  releaseMountainBuffers() {
    for (const key of ['nightBackHills', 'nightFrontHills', 'springBackHills', 'springFrontHills']) {
      const c = this[key];
      if (c) {
        c.width = 0;
        c.height = 0;
        this[key] = null;
      }
    }
  }

  notifyLetterAnchor() {
    if (!this.onAnchorChange) return;
    this.onAnchorChange(this.getLetterAnchor());
  }

  getLetterAnchor() {
    const s = this.tree.scale || 1;
    return {
      x: Math.round(this.tree.baseX + 24 * s),
      y: Math.round(this.horizonY - 8 * s),
      scale: s
    };
  }

  bakeRollingMountainBuffers() {
    // Reclaim previous offscreen canvas VRAM immediately (critical on iOS WebKit)
    this.releaseMountainBuffers();
    if (!this.ctx) return;

    const padX = 72;
    const bufW = this.width + padX * 2;
    const hy = this.horizonY;

    // Bake soft distant misty hills at dpr = 1 (cuts offscreen VRAM by 75% with identical look)
    const makeCanvas = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bufW));
      c.height = Math.max(1, Math.round(hy + 22));
      const ctx = c.getContext('2d');
      return { canvas: c, ctx };
    };

    // Bleak pale-dark winter twilight hills (before clicking letter)
    const nb = makeCanvas();
    if (nb.ctx) {
      this.paintRollingMountainRange(nb.ctx, bufW, hy, {
        seed: 20271,
        ridgeTopColor: '#253140',
        ridgeMidColor: '#1b2634',
        ridgeBaseColor: 'rgba(18, 26, 38, 0.16)',
        brushColor: 'rgba(10, 16, 26, 0.2)',
        minH: hy * 0.28,
        maxH: hy * 0.54,
        peaks: 6,
        valleyCenterDip: true,
        springBlossoms: false
      });
      this.nightBackHills = nb.canvas;
    }

    // Vibrant living Spring green distant ridges with soft colorful haze! (Req #8)
    const sb = makeCanvas();
    if (sb.ctx) {
      this.paintRollingMountainRange(sb.ctx, bufW, hy, {
        seed: 20271,
        ridgeTopColor: '#6ea190',
        ridgeMidColor: '#95bfa9',
        ridgeBaseColor: 'rgba(234, 226, 206, 0.14)',
        brushColor: 'rgba(42, 92, 74, 0.16)',
        minH: hy * 0.28,
        maxH: hy * 0.54,
        peaks: 6,
        valleyCenterDip: true,
        springBlossoms: false
      });
      this.springBackHills = sb.canvas;
    }

    const nf = makeCanvas();
    if (nf.ctx) {
      this.paintRollingMountainRange(nf.ctx, bufW, hy, {
        seed: 9047,
        ridgeTopColor: '#192433',
        ridgeMidColor: '#121b27',
        ridgeBaseColor: 'rgba(14, 22, 32, 0.45)',
        brushColor: 'rgba(8, 12, 20, 0.24)',
        minH: hy * 0.13,
        maxH: hy * 0.29,
        peaks: 5,
        valleyCenterDip: true,
        springBlossoms: false
      });
      this.nightFrontHills = nf.canvas;
    }

    const sf = makeCanvas();
    if (sf.ctx) {
      this.paintRollingMountainRange(sf.ctx, bufW, hy, {
        seed: 9047,
        ridgeTopColor: '#3d825b',
        ridgeMidColor: '#63a678',
        ridgeBaseColor: 'rgba(182, 208, 178, 0.26)',
        brushColor: 'rgba(30, 78, 52, 0.18)',
        minH: hy * 0.13,
        maxH: hy * 0.29,
        peaks: 5,
        valleyCenterDip: true,
        springBlossoms: true
      });
      this.springFrontHills = sf.canvas;
    }
  }

  paintRollingMountainRange(ctx, width, hy, cfg) {
    const rand = seededRand(cfg.seed);
    const pts = [];
    const segs = cfg.peaks * 2 + 2;

    for (let i = 0; i <= segs; i += 1) {
      const frac = i / segs;
      const x = frac * width;
      const isCrest = i % 2 === 1;
      let h = isCrest
        ? cfg.minH + (0.45 + rand() * 0.55) * (cfg.maxH - cfg.minH)
        : cfg.minH * (0.42 + rand() * 0.36);

      if (cfg.valleyCenterDip) {
        const distFromCenter = Math.abs(frac - 0.5);
        if (distFromCenter < 0.16) {
          h *= 0.62 + (distFromCenter / 0.16) * 0.38;
        }
      }
      pts.push({ x, y: hy - h });
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-10, hy + 12);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i += 1) {
      const cur = pts[i];
      const next = pts[i + 1];
      ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + next.x) * 0.5, (cur.y + next.y) * 0.5);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x + 10, last.y);
    ctx.lineTo(width + 10, hy + 12);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, hy - cfg.maxH, 0, hy);
    grad.addColorStop(0, cfg.ridgeTopColor);
    grad.addColorStop(0.55, cfg.ridgeMidColor);
    grad.addColorStop(1, cfg.ridgeBaseColor);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    ctx.lineCap = 'round';
    for (let i = 1; i < pts.length - 1; i += 2) {
      const peak = pts[i];
      for (let s = 0; s < 14; s += 1) {
        const sx = peak.x + (rand() - 0.5) * (width / cfg.peaks) * 0.72;
        const sy = peak.y + 8 + rand() * 55;
        const len = 36 + rand() * 72;
        const drift = (sx < peak.x ? -1 : 1) * (14 + rand() * 24);
        ctx.strokeStyle = cfg.brushColor;
        ctx.lineWidth = 1.2 + rand() * 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + drift * 0.5, sy + len * 0.45, sx + drift, sy + len);
        ctx.stroke();
      }

      // Rich hillside spring blooms (subtle peach pink, apricot gold, tender green dots — Req #8!)
      if (cfg.springBlossoms) {
        for (let d = 0; d < 24; d += 1) {
          const dx = peak.x + (rand() - 0.5) * (width / cfg.peaks) * 0.88;
          if (Math.abs(dx - width * 0.5) < width * 0.13) continue;
          const dy = peak.y + 18 + rand() * (hy - peak.y - 26);
          const pal = [
            'rgba(246, 206, 88, 0.44)',   // golden mai/cải mist
            'rgba(246, 162, 178, 0.44)',  // pink đào mist
            'rgba(252, 244, 228, 0.40)',  // ivory plum mist
            'rgba(48, 114, 74, 0.28)'     // lush green leaf cluster
          ];
          ctx.fillStyle = pal[d % pal.length];
          ctx.beginPath();
          ctx.ellipse(dx, dy, 4 + rand() * 8.5, 2.2 + rand() * 3.8, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const footMist = ctx.createLinearGradient(0, hy - 54, 0, hy + 4);
    footMist.addColorStop(0, 'rgba(244, 236, 220, 0)');
    footMist.addColorStop(1, cfg.springBlossoms ? 'rgba(246, 238, 222, 0.44)' : 'rgba(18, 26, 38, 0.28)');
    ctx.fillStyle = footMist;
    ctx.fillRect(0, hy - 54, width, 60);
    ctx.restore();
  }

  generateDynamicProps() {
    const w = this.width;
    const h = this.height;
    const hy = this.horizonY;
    const pondH = Math.max(84, h - hy);
    const rand = seededRand(202755);

    this.bankReeds = [];
    const clusterCount = Math.max(12, Math.round(w / 92));
    for (let i = 0; i < clusterCount; i += 1) {
      const x = (i + 0.5) * (w / clusterCount) + (rand() - 0.5) * 32;
      if (Math.abs(x - w * 0.5) < 56) continue;
      this.bankReeds.push({
        x,
        blades: 4 + Math.floor(rand() * 5),
        height: 12 + rand() * 17,
        lean: (rand() - 0.5) * 14,
        hasCattail: rand() < 0.28
      });
    }

    this.bankStones = [];
    for (let i = 0; i < Math.max(8, Math.round(w / 140)); i += 1) {
      const x = rand() * w;
      if (Math.abs(x - w * 0.5) < 48) continue;
      this.bankStones.push({ x, rx: 9 + rand() * 16, ry: 4 + rand() * 5 });
    }

    this.wildflowers = [];
    const flowerPalette = ['#f4c648', '#fcf7eb', '#ef8a98', '#f5d76e'];
    for (let i = 0; i < Math.max(22, Math.round(w / 42)); i += 1) {
      const x = 18 + rand() * (w - 36);
      if (Math.abs(x - w * 0.5) < 48) continue;
      this.wildflowers.push({
        x,
        y: hy - 3 - rand() * 13,
        r: 2.3 + rand() * 2.5,
        color: flowerPalette[i % flowerPalette.length],
        phase: rand() * Math.PI * 2
      });
    }

    // Clean Đông Hồ Lotus Pads & Pink-Ivory Lotus Buds
    this.lotusPads = [];
    const padCount = Math.max(8, Math.round(w / 150));
    for (let i = 0; i < padCount; i += 1) {
      const sideBias = (i + 0.5) / padCount;
      const x = sideBias * w + (rand() - 0.5) * 34;
      const y = hy + 28 + rand() * Math.max(26, pondH - 60);
      this.lotusPads.push({
        x,
        y,
        rx: 22 + rand() * 16,
        ry: 8 + rand() * 5.5,
        notchAngle: rand() * Math.PI * 2,
        hasLotusFlower: i % 2 === 0,
        phase: rand() * Math.PI * 2
      });
    }

    // 3 Detailed Frogs (Req #6): 2 perched on prominent lotus pads + 1 on mossy stone on right bank!
    const padLeft = this.lotusPads[Math.min(1, this.lotusPads.length - 1)];
    const padRight = this.lotusPads[Math.max(0, this.lotusPads.length - 2)];
    this.frogs = [
      { pad: padLeft, offsetX: 4, offsetY: -3, dir: 1, scale: 0.92, phase: 0.4 },
      { pad: padRight, offsetX: -5, offsetY: -3, dir: -1, scale: 0.88, phase: 2.3 },
      { fixedX: w * 0.65, fixedY: hy - 1, dir: -1, scale: 0.84, phase: 4.1 }
    ];

    // Mother Duck + 4 Ducklings swimming across the sunlit stream (Req #6)
    this.duckFamily = {
      x: w * 0.34,
      y: hy + Math.min(pondH * 0.54, 78),
      dir: 1,
      vx: 19,
      scale: Math.max(0.75, Math.min(1.06, w / 1180))
    };

    // Swirling golden firefly motes around the glowing Letter in the dark (Req #5!)
    this.letterFireflies = Array.from({ length: 14 }, (_, i) => ({
      angle: (i / 14) * Math.PI * 2,
      radius: 22 + (i % 4) * 14,
      speed: 0.7 + (i % 3) * 0.45,
      size: 1.5 + (i % 3) * 0.8,
      phase: i * 1.1
    }));

    // Floating River Hoa Đăng (Act 3 Finale)
    this.hoaDangLanterns = [];
    const hdCount = Math.max(7, Math.round(w / 175));
    for (let i = 0; i < hdCount; i += 1) {
      this.hoaDangLanterns.push({
        x: (i / hdCount) * w + rand() * 80,
        y: hy + 24 + rand() * Math.max(28, pondH - 52),
        vx: 6 + rand() * 8,
        scale: 0.74 + rand() * 0.4,
        phase: rand() * Math.PI * 2
      });
    }

    this.mistClouds = [];
    for (let i = 0; i < 5; i += 1) {
      this.mistClouds.push({
        x: (i / 5) * w,
        y: hy - (30 + (i % 3) * 38),
        w: 200 + (i % 3) * 110,
        h: 24 + (i % 2) * 14,
        vx: (i % 2 === 0 ? 1 : -1) * (4.5 + (i % 3) * 2.5),
        alpha: 0.22 + (i % 3) * 0.08
      });
    }

    this.stars = [];
    for (let i = 0; i < 54; i += 1) {
      this.stars.push({
        x: ((i * 197 + 41) % 1000) / 1000 * w,
        y: ((i * 131 + 17) % 1000) / 1000 * (hy * 0.58),
        r: 0.8 + (i % 3) * 0.6,
        phase: i * 1.3
      });
    }

    this.ambientPetals = [];
    for (let i = 0; i < 12; i += 1) {
      this.ambientPetals.push({
        x: ((i * 173) % 1000) / 1000 * w,
        y: ((i * 211) % 1000) / 1000 * (hy * 0.74),
        vx: -9 - (i % 4) * 4,
        vy: 5 + (i % 3) * 3.5,
        rot: i * 0.9,
        size: 3.4 + (i % 3) * 1.1,
        phase: i * 1.7
      });
    }
  }

  /**
   * Modes:
   * - 'countdown'  : Quiet desolate winter night + countdown plaque
   * - 'bloom-dark' : STILL DARK & DESOLATE! Gnarled Kapok trunk & bare boughs grow -> drops glowing Letter
   * - 'awakening'  : User clicked the glowing Letter! World bursts from darkness into radiant Spring!
   * - 'spring'     : Full blooming Spring daylight (Hoa Gạo + Hoa Đào + Hoa Mai + Ducks + Frogs + Green Hills)
   * - 'finale'     : Illuminated Festival Fireworks Night (lit Miếu + Gate + Cây Nêu + Hoa Đăng)
   */
  setMode(mode, { instant = false } = {}) {
    const targetThemeKey = (mode === 'countdown' || mode === 'bloom-dark')
      ? 'countdown'
      : mode === 'finale'
        ? 'finale'
        : 'spring';

    if (this.mode !== mode) {
      this.fromTheme = this.getInterpolatedTheme();
      this.toTheme = THEMES[targetThemeKey];
      this.themeBlend = instant ? 1 : 0;
      this.themeSpeed = mode === 'awakening' ? 0.42 : 0.65;
      this.mode = mode;
    }

    if (mode === 'countdown') {
      this.darkGrowActive = false;
      this.awakeningActive = false;
      this.letterReady = false;
      this.fireworks.setActive(false);
      if (instant) {
        this.growthProgress = 0.04;
        this.bloomProgress = 0;
        this.sideTreesBloom = 0;
        this.characterAlpha = 0;
        this.wildlifeAlpha = 0;
      }
      if (this.skyLanterns.length === 0) {
        this.spawnSkyLantern(this.width * 0.22, this.horizonY * 0.56);
        this.spawnSkyLantern(this.width * 0.78, this.horizonY * 0.44);
      }
    } else if (mode === 'bloom-dark') {
      // Keep world DARK & DESOLATE while bare gnarled Kapok Tree grows -> drops glowing Letter! (Req #4 & #5)
      this.fireworks.setActive(false);
      this.skyLanterns = [];
      this.ripples = [];
      this.awakeningActive = false;
      this.awakeningFired = false;
      this.bloomProgress = 0;
      this.sideTreesBloom = 0;
      this.characterAlpha = 0;
      this.wildlifeAlpha = 0;
      this.letterReady = false;
      this.letterPulse = 0;
      if (instant) {
        this.growthProgress = 1;
        this.darkGrowActive = false;
        this.letterReady = true;
        this.notifyLetterAnchor();
        this.onDarkTreeReady?.();
      } else {
        this.growthProgress = 0.04;
        this.darkGrowActive = true;
      }
    } else if (mode === 'awakening') {
      // CLICKED THE GLOWING LETTER! Explode from dark bleak winter into vibrant blooming Spring! (Req #4, #6, #7, #8)
      this.darkGrowActive = false;
      this.letterReady = false;
      this.growthProgress = 1;
      this.awakeningActive = true;
      this.awakeningFired = false;
      this.awakeningHold = 0;
      this.fireworks.setActive(false);
      this.spawnLetterOpenBurst();
      if (instant) {
        this.themeBlend = 1;
        this.bloomProgress = 1;
        this.sideTreesBloom = 1;
        this.characterAlpha = 1;
        this.wildlifeAlpha = 1;
        this.awakeningActive = false;
        this.awakeningFired = true;
        this.onAwakeningReady?.();
      }
    } else if (mode === 'spring') {
      this.darkGrowActive = false;
      this.awakeningActive = false;
      this.growthProgress = 1;
      this.bloomProgress = 1;
      this.sideTreesBloom = 1;
      this.characterAlpha = 1;
      this.wildlifeAlpha = 1;
      this.fireworks.setActive(false);
    } else if (mode === 'finale') {
      this.darkGrowActive = false;
      this.awakeningActive = false;
      this.letterReady = false;
      this.growthProgress = 1;
      this.bloomProgress = 1;
      this.sideTreesBloom = 1;
      this.characterAlpha = 1;
      this.wildlifeAlpha = 0.25;
      this.fireworks.setActive(true);
    }

    if (this.paused && this.ctx && !document.hidden && !this.destroyed) {
      this.render();
    }
  }

  setLetterVisible(visible) {
    this.letterReady = Boolean(visible);
    if (visible) this.letterPulse = 0;
  }

  spawnLetterOpenBurst() {
    const anchor = this.getLetterAnchor();
    this.tree.spawnBurst(anchor.x, anchor.y - 10, this.reducedMotion ? 6 : 14);
  }

  spawnSkyLantern(x, y) {
    if (this.skyLanterns.length > 26) this.skyLanterns.shift();
    this.skyLanterns.push({
      x,
      y,
      vy: -(17 + Math.random() * 14),
      driftPhase: Math.random() * Math.PI * 2,
      scale: 0.78 + Math.random() * 0.44,
      alpha: 0
    });
  }

  handleCanvasClick(x, y) {
    if (this.mode === 'countdown' && y < this.horizonY) {
      this.spawnSkyLantern(x, y);
      return 'lantern';
    }
    if (this.mode === 'finale' && y < this.horizonY) {
      this.fireworks.launchTo(x, y);
      return 'firework';
    }
    return null;
  }

  getInterpolatedTheme() {
    const t = smoothstep(this.themeBlend);
    return {
      skyTop: lerpColor(this.fromTheme.skyTop, this.toTheme.skyTop, t),
      skyMid: lerpColor(this.fromTheme.skyMid, this.toTheme.skyMid, t),
      skyLow: lerpColor(this.fromTheme.skyLow, this.toTheme.skyLow, t),
      waterTop: lerpColor(this.fromTheme.waterTop, this.toTheme.waterTop, t),
      waterMid: lerpColor(this.fromTheme.waterMid, this.toTheme.waterMid, t),
      waterBottom: lerpColor(this.fromTheme.waterBottom, this.toTheme.waterBottom, t),
      nightFactor: lerp(this.fromTheme.nightFactor, this.toTheme.nightFactor, t),
      springFactor: lerp(this.fromTheme.springFactor, this.toTheme.springFactor, t),
      festivalGlow: lerp(this.fromTheme.festivalGlow, this.toTheme.festivalGlow, t),
      mistRgb: t > 0.5 ? this.toTheme.mistRgb : this.fromTheme.mistRgb
    };
  }

  shouldRunLoop() {
    return this.started && !this.destroyed && !this.paused && !document.hidden && Boolean(this.ctx);
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  scheduleLoop() {
    if (!this.shouldRunLoop() || this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts) => {
      if (!this.shouldRunLoop()) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.update(dt);
      this.render();
      if (this.shouldRunLoop()) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  setPaused(paused) {
    const next = Boolean(paused);
    if (this.paused === next) return;
    this.paused = next;
    if (this.paused) {
      this.stopLoop();
      // Draw 1 crisp static frame first when pausing (e.g., for a modal) so backdrop stays rich
      if (this.ctx && !document.hidden && !this.destroyed) {
        this.render();
      }
    } else {
      this.scheduleLoop();
    }
  }

  start() {
    if (this.destroyed || !this.ctx) return;
    this.started = true;
    if (this.shouldRunLoop()) {
      this.scheduleLoop();
    } else if (!document.hidden) {
      this.render();
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.started = false;
    this.stopLoop();
    if (this.resizeTimer) {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    if (this.reducedMotionQuery) {
      if (typeof this.reducedMotionQuery.removeEventListener === 'function') {
        this.reducedMotionQuery.removeEventListener('change', this.handleReducedMotionChange);
      } else if (typeof this.reducedMotionQuery.removeListener === 'function') {
        this.reducedMotionQuery.removeListener(this.handleReducedMotionChange);
      }
    }
    this.releaseMountainBuffers();
    this.tree.destroy();
    this.fireworks.destroy();
    this.paperPattern = null;
  }

  update(dt) {
    this.time += dt;
    this.parallaxX += (this.targetParallaxX - this.parallaxX) * Math.min(1, dt * 4.2);
    this.parallaxY += (this.targetParallaxY - this.parallaxY) * Math.min(1, dt * 4.2);

    if (this.themeBlend < 1) {
      this.themeBlend = Math.min(1, this.themeBlend + dt * this.themeSpeed);
    }

    // Stage 2A: Bare gnarled Kapok tree grows slowly in the dark desolate night (~4.4s) -> lands glowing Letter!
    if (this.darkGrowActive) {
      this.growthProgress = Math.min(1, this.growthProgress + dt * 0.23);
      if (this.growthProgress >= 1) {
        this.darkGrowActive = false;
        this.letterReady = true;
        this.letterPulse = 0;
        this.notifyLetterAnchor();
        this.onDarkTreeReady?.();
      }
    }

    // Stage 2C: Clicked Letter -> Entire world bursts from darkness into radiant Spring! (~3.1s visual climax so user savors the dawn!)
    if (this.awakeningActive) {
      this.bloomProgress = Math.min(1, this.bloomProgress + dt * 0.44);
      this.sideTreesBloom = Math.min(1, this.sideTreesBloom + dt * 0.40);
      this.characterAlpha = Math.min(1, this.characterAlpha + dt * 0.58);
      this.wildlifeAlpha = Math.min(1, this.wildlifeAlpha + dt * 0.52);

      if (this.themeBlend >= 0.98 && this.bloomProgress >= 0.96 && !this.awakeningFired) {
        this.awakeningHold += dt;
        if (this.awakeningHold >= 0.72) {
          this.awakeningFired = true;
          this.awakeningActive = false;
          this.onAwakeningReady?.();
        }
      }
    }

    if (this.letterReady) {
      this.letterPulse += dt;
    }

    // Mother Duck + 4 Ducklings swimming across the sunlit stream!
    if (this.duckFamily && this.wildlifeAlpha > 0.05) {
      const df = this.duckFamily;
      df.x += df.dir * df.vx * dt;
      const minX = this.width * 0.16;
      const maxX = this.width * 0.84;
      if (df.dir > 0 && df.x > maxX) df.dir = -1;
      if (df.dir < 0 && df.x < minX) df.dir = 1;
    }

    for (const m of this.mistClouds) {
      m.x += m.vx * dt;
      if (m.vx > 0 && m.x - m.w > this.width) m.x = -m.w;
      if (m.vx < 0 && m.x + m.w < 0) m.x = this.width + m.w;
    }

    if (this.mode === 'finale') {
      for (const hd of this.hoaDangLanterns) {
        hd.x += hd.vx * dt;
        if (hd.x > this.width + 40) hd.x = -40;
      }
    }

    if (this.bloomProgress > 0.35) {
      const activeAmbientCount = this.reducedMotion
        ? Math.min(4, this.ambientPetals.length)
        : this.ambientPetals.length;
      for (let i = 0; i < activeAmbientCount; i += 1) {
        const p = this.ambientPetals[i];
        p.x += (p.vx + Math.sin(this.time * 1.2 + p.phase) * 9) * dt;
        p.y += p.vy * dt;
        p.rot += dt * 0.85;
        if (p.x < -20) p.x = this.width + 20;
        if (p.y > this.horizonY - 12) {
          p.y = -12;
          p.x = Math.random() * this.width;
        }
      }
    }

    for (let i = this.skyLanterns.length - 1; i >= 0; i -= 1) {
      const l = this.skyLanterns[i];
      l.y += l.vy * dt;
      l.x += Math.sin(this.time * 1.2 + l.driftPhase) * 11 * dt;
      l.alpha = Math.min(1, l.alpha + dt * 1.3);
      if (l.y < -60) this.skyLanterns.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.radius += dt * 26;
      r.alpha -= dt * 0.48;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }

    this.tree.update(dt, this.time, this.bloomProgress, (rx, ry) => {
      if (this.ripples.length < 18) {
        this.ripples.push({ x: rx, y: ry, radius: 3, alpha: 0.68 });
      }
    }, { reducedMotion: this.reducedMotion });

    this.fireworks.update(dt);
  }

  render() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.width;
    const h = this.height;
    const hy = this.horizonY;
    const theme = this.getInterpolatedTheme();
    const isNight = theme.nightFactor > 0.5;
    const padX = 72;
    const landmarkScale = Math.max(0.62, Math.min(1.04, Math.min(w, h) / 790));

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, hy);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(0.56, theme.skyMid);
    skyGrad.addColorStop(1, theme.skyLow);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, hy + 4);

    if (theme.festivalGlow > 0.15) {
      const fWarm = ctx.createLinearGradient(0, hy - 140, 0, hy);
      fWarm.addColorStop(0, 'rgba(244, 178, 72, 0)');
      fWarm.addColorStop(1, `rgba(244, 178, 72, ${0.14 * theme.festivalGlow})`);
      ctx.fillStyle = fWarm;
      ctx.fillRect(0, hy - 140, w, 144);
    }

    if (this.paperPattern) {
      ctx.save();
      ctx.globalAlpha = lerp(0.85, 0.16, theme.nightFactor);
      ctx.fillStyle = this.paperPattern;
      ctx.fillRect(0, 0, w, hy);
      ctx.restore();
    }

    if (theme.nightFactor > 0.15) {
      ctx.save();
      for (const st of this.stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(this.time * 2.0 + st.phase);
        ctx.globalAlpha = theme.nightFactor * twinkle * 0.72;
        ctx.fillStyle = '#f8ecd0';
        ctx.beginPath();
        ctx.arc(st.x + this.parallaxX * 0.08, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    this.drawCelestialOrb(ctx, w, h, hy, isNight, theme.festivalGlow);

    // 2. Smoothly Cross-Fading Rolling Mountains with Lively Parallax Rolling (Req #1 & #8!)
    const backX = -padX + this.parallaxX * 0.45;
    const frontX = -padX + this.parallaxX * 0.95;
    const backY = this.parallaxY * 0.25;
    const frontY = this.parallaxY * 0.45;

    if (theme.nightFactor > 0.01 && this.nightBackHills) {
      ctx.save();
      ctx.globalAlpha = theme.nightFactor;
      ctx.drawImage(this.nightBackHills, backX, backY, w + padX * 2, hy + 22);
      ctx.restore();
    }
    if (theme.springFactor > 0.01 && this.springBackHills) {
      ctx.save();
      ctx.globalAlpha = theme.springFactor;
      ctx.drawImage(this.springBackHills, backX, backY, w + padX * 2, hy + 22);
      ctx.restore();
    }

    this.drawDriftingMist(ctx, theme);

    if (theme.nightFactor > 0.01 && this.nightFrontHills) {
      ctx.save();
      ctx.globalAlpha = theme.nightFactor;
      ctx.drawImage(this.nightFrontHills, frontX, frontY, w + padX * 2, hy + 22);
      ctx.restore();
    }
    if (theme.springFactor > 0.01 && this.springFrontHills) {
      ctx.save();
      ctx.globalAlpha = theme.springFactor;
      ctx.drawImage(this.springFrontHills, frontX, frontY, w + padX * 2, hy + 22);
      ctx.restore();
    }

    // 3. Fireworks Sky Layer (Act 3)
    this.fireworks.drawSky(ctx, this.time);

    // 4. Cohesive Left Temple Courtyard (Bamboo -> Miếu -> Single Gate -> Cây Nêu) & Right 3-Tree Grove (Req #1, #2, #3, #7!)
    const pShift = this.parallaxX * 0.18;
    const mieuX = (w < 680 ? w * 0.13 : w * 0.102) + pShift;
    const gateX = (w < 680 ? w * 0.275 : w * 0.212) + pShift;
    const cayNeuX = (w < 680 ? w * 0.34 : w * 0.272) + pShift;
    const rightGroveX = (w < 680 ? w * 0.83 : w * 0.825) + pShift;

    // Lush Bamboo Grove tucked behind the Miếu (Req #3)
    drawBambooGrove(ctx, mieuX - 36 * landmarkScale, hy, landmarkScale * 0.96, this.time, theme);
    // Authentic Village Miếu (stone terrace, stairs, boulders, chum nước, lư hương — Req #1)
    drawVillageMieu(ctx, mieuX, hy, landmarkScale * 0.92, this.time, theme);
    // Single-Bay Wooden Curved Gate on the SAME LEFT SIDE beside the Miếu (Req #2)
    drawSingleVillageGate(ctx, gateX, hy, landmarkScale * 0.88, this.time, theme);
    // Tall Ceremonial Cây Nêu right beside the Gate (Req #3)
    drawCayNeu(ctx, cayNeuX, hy, landmarkScale * 0.92, this.time, theme);

    // Right Bank: 3 Gaunt Bare Winter Trees -> Intertwined Pink Hoa Đào & Golden Hoa Mai Grove (Req #3 & #7)
    drawRightPeachApricotGrove(ctx, rightGroveX, hy, landmarkScale * 0.96, this.time, this.sideTreesBloom, theme);

    // 5. Artisanal Sky Lanterns (Countdown)
    for (const lantern of this.skyLanterns) {
      drawArtisanalSkyLantern(ctx, lantern, this.time);
    }

    // 6. Clean Lotus Stream + Wildlife (Mother Duck + 4 Ducklings + 3 Frogs) + Hoa Đăng + Firework Reflections
    this.drawCleanLotusStream(ctx, w, h, hy, theme, mieuX, gateX, cayNeuX);
    this.fireworks.drawWaterReflection(ctx, this.time);

    // Mother Duck leading 4 Ducklings in Spring! (Req #6)
    if (this.wildlifeAlpha > 0.04 && !isNight) {
      drawMotherDuckFamily(ctx, this.duckFamily, this.time, this.wildlifeAlpha);
    }

    // 2 Detailed Frogs perched on the Lotus Pads in Spring! (Req #6)
    if (this.wildlifeAlpha > 0.04 && !isNight) {
      for (const fr of this.frogs) {
        if (fr.pad) {
          const drift = Math.sin(this.time * 0.9 + fr.pad.phase) * 2.5;
          drawDetailedFrog(ctx, fr.pad.x + drift + fr.offsetX, fr.pad.y + fr.offsetY, fr.scale * landmarkScale, this.time, fr.phase, fr.dir, this.wildlifeAlpha);
        }
      }
    }

    if (theme.festivalGlow > 0.25) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (theme.festivalGlow - 0.2) * 1.4);
      for (const hd of this.hoaDangLanterns) {
        drawRiverHoaDang(ctx, hd.x, hd.y, hd.scale, this.time, hd.phase);
      }
      ctx.restore();
    }

    this.drawRipples(ctx, isNight);

    // 7. Natural Mossy Bank, Reeds, Stones & Subtle Spring Wildflowers
    this.drawNaturalBankAndFlora(ctx, w, hy, theme);

    // 3rd Detailed Frog perched proudly on a mossy riverside stone! (Req #6)
    if (this.wildlifeAlpha > 0.04 && !isNight) {
      const bankFrog = this.frogs.find((f) => !f.pad);
      if (bankFrog) {
        drawDetailedFrog(ctx, bankFrog.fixedX, bankFrog.fixedY, bankFrog.scale * landmarkScale, this.time, bankFrog.phase, bankFrog.dir, this.wildlifeAlpha);
      }
    }

    // 8. Ambient high-sky floating red petals
    if (this.bloomProgress > 0.35) {
      this.drawAmbientPetals(ctx, Math.min(0.84, (this.bloomProgress - 0.35) * 1.6));
    }

    // 9. Centerpiece Ancient Kapok Tree (Cây Hoa Gạo Cổ Thụ)
    this.tree.draw(ctx, this.time, this.growthProgress, this.bloomProgress, isNight, theme.festivalGlow);

    // 10. Upgraded Folk Trio (appears when Spring awakens after clicking Letter!)
    if (this.characterAlpha > 0.02) {
      drawArtisanalFolkTrio(ctx, w, hy, landmarkScale, this.time, this.characterAlpha, {
        isNight,
        festivalGlow: theme.festivalGlow
      });
    }

    // 11. RADIANT GOLDEN BEACON AURA & FIREFLIES AROUND THE GLOWING LETTER IN THE DARK! (Req #5)
    if (this.letterReady) {
      this.drawGlowingLetterBeacon(ctx);
    }

    // 12. Heirloom Hội An Silk Hanging Lanterns (strictly clear of top-left Preview badge & top-right Sound pill!)
    if (w >= 680) {
      const leftLanternX = Math.max(308, w * 0.244);
      const rightLanternX = Math.min(w - 196, w * 0.785);
      if (rightLanternX - leftLanternX > 320) {
        drawHeirloomSilkLantern(ctx, leftLanternX, 0, 0.82, this.time, { isNight, festivalGlow: theme.festivalGlow });
        drawHeirloomSilkLantern(ctx, rightLanternX, 0, 0.78, this.time + 1.5, { isNight, festivalGlow: theme.festivalGlow });
      }
    }
  }

  /**
   * Dramatic Multi-Layered Golden Beacon Halo & Swirling Light Motes around the Unopened Letter
   * in the dark desolate winter landscape so users immediately spot and click it! (Req #5)
   */
  drawGlowingLetterBeacon(ctx) {
    const anchor = this.getLetterAnchor();
    const cx = anchor.x;
    const cy = anchor.y - 16 * anchor.scale;
    const pulse = 0.5 + 0.5 * Math.sin(this.letterPulse * 3.0);

    ctx.save();
    // Wide outer luminous golden-amber moonlight aura illuminating the dark roots & ground!
    const outerR = (88 + pulse * 24) * anchor.scale;
    const outerGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, outerR);
    outerGlow.addColorStop(0, `rgba(255, 232, 152, ${0.68 + pulse * 0.18})`);
    outerGlow.addColorStop(0.32, `rgba(246, 186, 78, ${0.38 + pulse * 0.14})`);
    outerGlow.addColorStop(0.68, `rgba(218, 92, 46, ${0.14 + pulse * 0.06})`);
    outerGlow.addColorStop(1, 'rgba(218, 92, 46, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Expanding subtle concentric invite light ring
    const ringT = (this.letterPulse * 0.55) % 1;
    ctx.strokeStyle = `rgba(255, 236, 168, ${(1 - ringT) * 0.65})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, (22 + ringT * 52) * anchor.scale, 0, Math.PI * 2);
    ctx.stroke();

    // Swirling golden firefly light motes around the letter
    for (const f of this.letterFireflies) {
      const a = f.angle + this.letterPulse * f.speed;
      const fx = cx + Math.cos(a) * f.radius * anchor.scale;
      const fy = cy + Math.sin(a * 1.2) * (f.radius * 0.55) * anchor.scale - Math.abs(Math.sin(this.letterPulse + f.phase)) * 14;
      const fa = 0.45 + 0.55 * Math.sin(this.letterPulse * 4 + f.phase);
      ctx.fillStyle = `rgba(255, 240, 174, ${fa})`;
      ctx.beginPath();
      ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCleanLotusStream(ctx, w, h, hy, theme, mieuX, gateX, cayNeuX) {
    const pondH = h - hy;
    const isNight = theme.nightFactor > 0.5;

    const wGrad = ctx.createLinearGradient(0, hy, 0, h);
    wGrad.addColorStop(0, theme.waterTop);
    wGrad.addColorStop(0.5, theme.waterMid);
    wGrad.addColorStop(1, theme.waterBottom);
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, hy, w, pondH + 4);

    const bankShadow = ctx.createLinearGradient(0, hy, 0, hy + 20);
    bankShadow.addColorStop(0, 'rgba(12, 22, 24, 0.42)');
    bankShadow.addColorStop(1, 'rgba(12, 22, 24, 0)');
    ctx.fillStyle = bankShadow;
    ctx.fillRect(0, hy, w, 20);

    if (this.bloomProgress > 0.25) {
      ctx.save();
      const refl = ctx.createRadialGradient(w * 0.5, hy + pondH * 0.38, 10, w * 0.5, hy + pondH * 0.38, Math.min(w * 0.26, 200));
      refl.addColorStop(0, `rgba(218, 72, 54, ${(isNight ? 0.14 : 0.2) * this.bloomProgress})`);
      refl.addColorStop(1, 'rgba(218, 72, 54, 0)');
      ctx.fillStyle = refl;
      ctx.fillRect(0, hy, w, pondH);
      ctx.restore();
    }

    // Golden reflection on water beneath the glowing Letter in the dark!
    if (this.letterReady && isNight) {
      const anchor = this.getLetterAnchor();
      const lr = ctx.createRadialGradient(anchor.x, hy + 26, 4, anchor.x, hy + 42, 68);
      lr.addColorStop(0, 'rgba(255, 214, 118, 0.38)');
      lr.addColorStop(1, 'rgba(255, 180, 72, 0)');
      ctx.fillStyle = lr;
      ctx.fillRect(anchor.x - 70, hy, 140, pondH);
    }

    // Warm golden reflections under lit Miếu, Single Gate & Cây Nêu in Act 3 Finale
    if (theme.festivalGlow > 0.2) {
      ctx.save();
      for (const rx of [mieuX, gateX, cayNeuX]) {
        const g = ctx.createRadialGradient(rx, hy + 28, 6, rx, hy + 48, 86);
        g.addColorStop(0, `rgba(255, 208, 106, ${0.34 * theme.festivalGlow})`);
        g.addColorStop(0.55, `rgba(232, 132, 54, ${0.14 * theme.festivalGlow})`);
        g.addColorStop(1, 'rgba(232, 132, 54, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(rx - 90, hy, 180, pondH);
      }
      ctx.restore();
    }

    // Clean horizontal water-silk shimmer lines
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isNight ? 'rgba(196, 216, 240, 0.08)' : 'rgba(255, 250, 236, 0.28)';
    for (let i = 0; i < 16; i += 1) {
      const sy = hy + 14 + (i / 16) * (pondH - 18);
      const sx = ((i * 173 + this.time * (i % 2 === 0 ? 7 : -5)) % (w + 140)) - 70;
      const len = 36 + (i % 4) * 26;
      ctx.lineWidth = 1.2 + (i % 3) * 0.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(sx + len, sy);
      ctx.stroke();
    }
    ctx.restore();

    // Đông Hồ Lotus Pads & Pink-Ivory Lotus Buds
    ctx.save();
    const padFill = isNight ? (theme.festivalGlow > 0.35 ? '#1f4542' : '#162d36') : '#3e7f61';
    const padRim = isNight ? '#0e1d26' : '#234a39';
    const veinCol = isNight ? 'rgba(92, 150, 140, 0.24)' : 'rgba(220, 242, 224, 0.42)';

    for (const pad of this.lotusPads) {
      const drift = Math.sin(this.time * 0.9 + pad.phase) * 2.5;
      ctx.save();
      ctx.translate(pad.x + drift, pad.y);

      ctx.fillStyle = 'rgba(10, 20, 24, 0.24)';
      ctx.beginPath();
      ctx.ellipse(2, 3, pad.rx, pad.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = padFill;
      ctx.strokeStyle = padRim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.ellipse(0, 0, pad.rx, pad.ry, 0, pad.notchAngle + 0.22, pad.notchAngle + Math.PI * 2 - 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = veinCol;
      ctx.lineWidth = 0.9;
      for (let v = 0; v < 5; v += 1) {
        const va = pad.notchAngle + 0.7 + (v / 5) * (Math.PI * 1.6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(va) * pad.rx * 0.78, Math.sin(va) * pad.ry * 0.78);
        ctx.stroke();
      }

      if (pad.hasLotusFlower) {
        ctx.save();
        ctx.translate(-pad.rx * 0.15, -pad.ry * 0.45);
        ctx.fillStyle = isNight ? '#7a5c6b' : '#f0a6ad';
        ctx.strokeStyle = padRim;
        ctx.lineWidth = 1.2;
        for (const ang of [-0.55, 0, 0.55]) {
          ctx.save();
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, -5.5, 3.2, 6.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = isNight ? '#b59ba8' : '#fcece8';
        ctx.beginPath();
        ctx.ellipse(0, -5, 2.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawNaturalBankAndFlora(ctx, w, hy, theme) {
    const isNight = theme.nightFactor > 0.5;
    const ink = isNight ? '#0e131b' : '#221914';

    ctx.save();
    const bankGrad = ctx.createLinearGradient(0, hy - 5, 0, hy + 7);
    if (isNight) {
      bankGrad.addColorStop(0, theme.festivalGlow > 0.35 ? '#263230' : '#141e2a');
      bankGrad.addColorStop(1, '#0c131d');
    } else {
      bankGrad.addColorStop(0, '#4d7a56');
      bankGrad.addColorStop(0.55, '#35593f');
      bankGrad.addColorStop(1, '#26382b');
    }
    ctx.fillStyle = bankGrad;
    ctx.beginPath();
    ctx.moveTo(0, hy + 6);
    for (let x = 0; x <= w + 32; x += 32) {
      ctx.lineTo(x, hy - 3 + Math.sin(x * 0.016) * 2.2);
    }
    ctx.lineTo(w + 32, hy + 8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, hy + 4);
    for (let x = 0; x <= w + 32; x += 32) {
      ctx.lineTo(x, hy + 4 + Math.sin(x * 0.022) * 1.4);
    }
    ctx.stroke();

    ctx.fillStyle = isNight ? '#1e2a36' : '#8d8b7d';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    for (const st of this.bankStones) {
      ctx.beginPath();
      ctx.ellipse(st.x, hy + 2, st.rx, st.ry, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = isNight ? '#131d27' : '#2a4d38';
    for (const cluster of this.bankReeds) {
      const sway = Math.sin(this.time * 1.5 + cluster.x * 0.03) * 2.8;
      for (let b = 0; b < cluster.blades; b += 1) {
        const frac = (b / Math.max(1, cluster.blades - 1)) - 0.5;
        const hBlade = cluster.height * (0.65 + (1 - Math.abs(frac)) * 0.45);
        const tipX = cluster.x + frac * 18 + cluster.lean * 0.4 + sway;
        const tipY = hy - hBlade;
        ctx.lineWidth = 1.4 + (1 - Math.abs(frac)) * 0.9;
        ctx.beginPath();
        ctx.moveTo(cluster.x + frac * 6, hy + 2);
        ctx.quadraticCurveTo(cluster.x + frac * 10 + sway * 0.4, hy - hBlade * 0.55, tipX, tipY);
        ctx.stroke();

        if (cluster.hasCattail && b === Math.floor(cluster.blades / 2)) {
          ctx.fillStyle = isNight ? '#262022' : '#6c4932';
          ctx.beginPath();
          ctx.ellipse(tipX, tipY + 4, 2.1, 5.2, 0.12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (theme.springFactor > 0.12) {
      ctx.save();
      ctx.globalAlpha = theme.springFactor * 0.9;
      for (const fl of this.wildflowers) {
        const sway = Math.sin(this.time * 2.0 + fl.phase) * 1.2;
        ctx.fillStyle = fl.color;
        ctx.strokeStyle = 'rgba(34, 25, 20, 0.55)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(fl.x + sway, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawCelestialOrb(ctx, w, h, hy, isNight, festivalGlow) {
    ctx.save();
    const orbX = w * 0.80 + this.parallaxX * 0.14;
    const orbY = hy * 0.24 + this.parallaxY * 0.15;
    const orbR = Math.min(w, h) * 0.044;
    if (isNight) {
      const auraR = orbR * (2.2 + festivalGlow * 0.4);
      const aura = ctx.createRadialGradient(orbX, orbY, orbR * 0.4, orbX, orbY, auraR);
      aura.addColorStop(0, 'rgba(248, 236, 198, 0.26)');
      aura.addColorStop(1, 'rgba(248, 236, 198, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(orbX, orbY, auraR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = festivalGlow > 0.4 ? '#f9ebc2' : '#e6dfcf';
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 0.82, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sunHalo = ctx.createRadialGradient(orbX, orbY, orbR * 0.3, orbX, orbY, orbR * 2.5);
      sunHalo.addColorStop(0, 'rgba(222, 92, 62, 0.22)');
      sunHalo.addColorStop(1, 'rgba(222, 92, 62, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(218, 86, 58, 0.22)';
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawDriftingMist(ctx, theme) {
    ctx.save();
    for (const m of this.mistClouds) {
      const grad = ctx.createRadialGradient(m.x + this.parallaxX * 0.65, m.y, 10, m.x + this.parallaxX * 0.65, m.y, m.w * 0.65);
      const a = m.alpha * (1 - theme.nightFactor * 0.6);
      grad.addColorStop(0, `rgba(${theme.mistRgb}, ${a})`);
      grad.addColorStop(1, `rgba(${theme.mistRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(m.x + this.parallaxX * 0.65, m.y, m.w * 0.65, m.h, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawRipples(ctx, isNight) {
    ctx.save();
    for (const r of this.ripples) {
      ctx.strokeStyle = isNight
        ? `rgba(246, 214, 148, ${r.alpha * 0.72})`
        : `rgba(255, 250, 238, ${r.alpha * 0.85})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius * 2.0, r.radius * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAmbientPetals(ctx, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const activeAmbientCount = this.reducedMotion
      ? Math.min(4, this.ambientPetals.length)
      : this.ambientPetals.length;
    for (let i = 0; i < activeAmbientCount; i += 1) {
      const p = this.ambientPetals[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = '#cf3f2e';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
