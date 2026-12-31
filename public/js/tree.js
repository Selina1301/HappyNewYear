/**
 * Ancient Sculptural Kapok Tree (Cây Hoa Gạo Cổ Thụ — Bombax ceiba)
 * Crafted for requirement #4 & #8:
 * - Gnarled ancient trunk with buttress roots, subtle kapok bark thorns/knobs (gai thân gạo),
 *   dry-brush woodgrain highlights & mossy root collar
 * - 4 sweeping horizontal-to-arching tiers (iconic leafless spring Bombax silhouette)
 * - Intricate 5-petal cup-shaped crimson-vermilion blossoms: ruby base shading, coral rims,
 *   dark woody calyx, fan of golden-tipped dark stamens + unopened velvety buds (nụ hoa gạo)
 * - Slower poetic growth & blooming rhythm (~7.8s total) + drifting petals & gliding ink swallows
 */

import { seededRand, easeOutCubic, easeOutBack } from './utils/math.js';

const BLOSSOM_SPRITE_SIZE = 72;
const BLOSSOM_SPRITE_RADIUS = 26;
const BLOSSOM_VARIANTS = 3;

export class KapokTree {
  constructor() {
    this.branches = [];
    this.barkKnobs = [];
    this.blossoms = [];
    this.buds = [];
    this.petals = [];
    this.swallows = [];
    this.blossomSprites = null;
    this.builtWidth = 0;
    this.horizonY = 0;
    this.baseX = 0;
    this.scale = 1;
  }

  createBlossomSprites() {
    if (typeof document === 'undefined') return null;

    const bakeVariant = (variant, isNightMode) => {
      const canvas = document.createElement('canvas');
      canvas.width = BLOSSOM_SPRITE_SIZE;
      canvas.height = BLOSSOM_SPRITE_SIZE;
      const sctx = canvas.getContext('2d');
      if (!sctx) return null;

      sctx.translate(BLOSSOM_SPRITE_SIZE * 0.5, BLOSSOM_SPRITE_SIZE * 0.5);
      sctx.lineCap = 'round';
      sctx.lineJoin = 'round';
      this.renderKapokFlowerArtwork(sctx, BLOSSOM_SPRITE_RADIUS, variant, isNightMode);
      return canvas;
    };

    const day = [];
    const night = [];
    for (let v = 0; v < BLOSSOM_VARIANTS; v += 1) {
      day.push(bakeVariant(v, false));
      night.push(bakeVariant(v, true));
    }
    return { day, night };
  }

  destroy() {
    if (this.blossomSprites) {
      for (const group of [this.blossomSprites.day, this.blossomSprites.night]) {
        for (const sprite of group) {
          if (sprite) {
            sprite.width = 0;
            sprite.height = 0;
          }
        }
      }
      this.blossomSprites = null;
    }
    this.branches = [];
    this.barkKnobs = [];
    this.blossoms = [];
    this.buds = [];
    this.petals = [];
    this.swallows = [];
  }

  build(width, height, horizonY) {
    this.builtWidth = width;
    this.horizonY = horizonY;
    this.baseX = width * 0.5;

    if (!this.blossomSprites) {
      this.blossomSprites = this.createBlossomSprites();
    }

    const isMobile = width < 640;
    const minDim = Math.min(width, height);
    this.scale = Math.max(0.58, Math.min(1.04, minDim / 800));
    // Crown sits cleanly below both Spring & Finale banners while towering over the village & folk trio
    const trunkHeight = Math.min(height * 0.285, 214 * this.scale);

    const rand = seededRand(20270206);
    this.branches = [];
    this.barkKnobs = [];
    this.blossoms = [];
    this.buds = [];

    // 1. Gnarled Ancient Trunk with organic S-curve & characteristic kapok bark knobs
    const trunkSegments = 5;
    let curX = this.baseX;
    let curY = horizonY + 3;
    let curWidth = 27 * this.scale;
    const trunkPoints = [];

    const leans = [-5, 8, -7, 5, -2];
    for (let i = 0; i < trunkSegments; i += 1) {
      const segLen = trunkHeight / trunkSegments;
      const nextX = curX + leans[i] * this.scale;
      const nextY = curY - segLen;
      const ctrlX = (curX + nextX) * 0.5 + (rand() - 0.5) * 10 * this.scale;
      const ctrlY = (curY + nextY) * 0.5;
      const nextWidth = curWidth * (i === 0 ? 0.78 : 0.8);

      this.branches.push({
        x0: curX,
        y0: curY,
        cx: ctrlX,
        cy: ctrlY,
        x1: nextX,
        y1: nextY,
        w0: curWidth,
        w1: nextWidth,
        depth: 0,
        startAt: i * 0.085,
        endAt: (i + 1) * 0.105 + 0.04,
        swayAmp: i * 0.45
      });

      // Characteristic kapok trunk thorns / bark knobs (gai thân gạo) along lower trunk
      if (i <= 3) {
        const side = i % 2 === 0 ? -1 : 1;
        this.barkKnobs.push({
          x: ctrlX + side * (curWidth * 0.44),
          y: ctrlY + (rand() - 0.5) * 12 * this.scale,
          side,
          size: (3.2 + rand() * 2.2) * this.scale,
          appearAt: i * 0.09 + 0.08
        });
      }

      trunkPoints.push({ x: nextX, y: nextY, w: nextWidth, tier: i });
      curX = nextX;
      curY = nextY;
      curWidth = nextWidth;
    }

    // 2. Recursive Tiered Horizontal-Arching Branches + Intricate Flowers & Buds
    const addSubBranch = (x0, y0, angle, length, width0, depth, startAt) => {
      if (depth > 3 || length < 13 * this.scale) return;

      const x1 = x0 + Math.cos(angle) * length;
      const y1 = y0 + Math.sin(angle) * length;
      const midX = (x0 + x1) * 0.5;
      const midY = (y0 + y1) * 0.5;
      const perpAngle = angle - Math.PI / 2;
      // Kapok limbs bow gently outward then turn subtly skyward at flowering tips
      const curveOffset = (rand() - 0.44) * length * 0.22;
      const cx = midX + Math.cos(perpAngle) * curveOffset;
      const cy = midY + Math.sin(perpAngle) * curveOffset - length * 0.05;
      const width1 = Math.max(1.8 * this.scale, width0 * 0.62);
      const duration = 0.15 + depth * 0.035;
      const endAt = Math.min(0.99, startAt + duration);

      this.branches.push({
        x0,
        y0,
        cx,
        cy,
        x1,
        y1,
        w0: width0,
        w1: width1,
        depth,
        startAt,
        endAt,
        swayAmp: depth * 1.25
      });

      // Place rich Kapok blossoms & velvety buds along outer branches
      if (depth >= 2) {
        const flowerCount = isMobile
          ? (depth === 2 ? 1 : 2)
          : (depth === 2 ? 2 : 3);
        const budChance = isMobile ? 0.24 : 0.35;
        for (let f = 0; f < flowerCount; f += 1) {
          const tPos = flowerCount === 1
            ? 0.68
            : 0.36 + (f / (flowerCount - 1)) * 0.62;
          const bx = (1 - tPos) * (1 - tPos) * x0 + 2 * (1 - tPos) * tPos * cx + tPos * tPos * x1;
          const by = (1 - tPos) * (1 - tPos) * y0 + 2 * (1 - tPos) * tPos * cy + tPos * tPos * y1;
          const spread = (depth === 3 ? 10 : 6) * this.scale;
          const isBud = depth === 3 && f === 0 && rand() < budChance;

          if (isBud) {
            this.buds.push({
              x: bx + (rand() - 0.5) * spread,
              y: by + (rand() - 0.5) * spread,
              angle: angle + (rand() - 0.5) * 0.6,
              size: (5.2 + rand() * 2.4) * this.scale,
              delay: rand() * 0.5,
              swayAmp: depth * 1.2
            });
          } else {
            this.blossoms.push({
              x: bx + (rand() - 0.5) * spread,
              y: by + (rand() - 0.5) * spread,
              radius: (8.4 + rand() * 5.2) * this.scale,
              rotation: rand() * Math.PI * 2,
              delay: rand() * 0.72,
              variant: Math.floor(rand() * BLOSSOM_VARIANTS),
              swayPhase: rand() * Math.PI * 2,
              swayAmp: depth * 1.25
            });
          }
        }
      }

      const childCount = depth === 1 ? 3 : 2;
      for (let c = 0; c < childCount; c += 1) {
        const tAttach = childCount === 3 ? (0.38 + c * 0.29) : (0.48 + c * 0.48);
        const ax = (1 - tAttach) * (1 - tAttach) * x0 + 2 * (1 - tAttach) * tAttach * cx + tAttach * tAttach * x1;
        const ay = (1 - tAttach) * (1 - tAttach) * y0 + 2 * (1 - tAttach) * tAttach * cy + tAttach * tAttach * y1;
        const dirSign = c % 2 === 0 ? -1 : 1;
        const deltaAngle = dirSign * (0.26 + rand() * 0.34) - 0.14;
        const nextLen = length * (0.55 + rand() * 0.2);
        const nextW = width0 * (1 - tAttach * 0.36) * 0.76;
        addSubBranch(ax, ay, angle + deltaAngle, nextLen, nextW, depth + 1, Math.min(0.84, startAt + 0.11 + c * 0.03));
      }
    };

    // Tier 1 (lowest wide horizontal kapok arms)
    const t1 = trunkPoints[1];
    addSubBranch(t1.x, t1.y + 4 * this.scale, -Math.PI + 0.26, 118 * this.scale, t1.w * 0.7, 1, 0.22);
    addSubBranch(t1.x, t1.y + 2 * this.scale, -0.25, 122 * this.scale, t1.w * 0.7, 1, 0.24);

    // Tier 2 (mid spreading canopy arms)
    const t2 = trunkPoints[2];
    addSubBranch(t2.x, t2.y + 3 * this.scale, -Math.PI + 0.46, 124 * this.scale, t2.w * 0.74, 1, 0.31);
    addSubBranch(t2.x, t2.y + 2 * this.scale, -0.44, 120 * this.scale, t2.w * 0.74, 1, 0.33);

    // Tier 3 (upper-mid arching arms)
    const t3 = trunkPoints[3];
    addSubBranch(t3.x, t3.y, -Math.PI + 0.68, 102 * this.scale, t3.w * 0.78, 1, 0.39);
    addSubBranch(t3.x, t3.y, -0.66, 98 * this.scale, t3.w * 0.78, 1, 0.41);

    // Tier 4 (crown crest branches leaving clean headroom below title)
    const t4 = trunkPoints[4];
    addSubBranch(t4.x, t4.y, -Math.PI * 0.68, 82 * this.scale, t4.w * 0.85, 1, 0.46);
    addSubBranch(t4.x, t4.y, -Math.PI * 0.50, 72 * this.scale, t4.w * 0.80, 1, 0.48);
    addSubBranch(t4.x, t4.y, -Math.PI * 0.32, 82 * this.scale, t4.w * 0.85, 1, 0.47);

    // Draw smaller distant blooms before hero large foreground blooms
    this.blossoms.sort((a, b) => a.radius - b.radius);

    // Swallows (chim én) gliding through the spring valley
    this.swallows = [
      { x: width * 0.24, y: horizonY - trunkHeight * 1.15, vx: 34, phase: 0.4, size: 11 * this.scale },
      { x: width * 0.74, y: horizonY - trunkHeight * 1.32, vx: -28, phase: 2.1, size: 9.5 * this.scale },
      { x: width * 0.58, y: horizonY - trunkHeight * 0.96, vx: 23, phase: 4.3, size: 8.5 * this.scale }
    ];
  }

  spawnBurst(x, y, count = 14) {
    const safeCount = Math.max(0, Math.min(36, Math.floor(count)));
    for (let i = 0; i < safeCount; i += 1) {
      const ang = -Math.PI * (0.08 + Math.random() * 0.84);
      const speed = 46 + Math.random() * 68;
      this.petals.push({
        x: x + (Math.random() - 0.5) * 18,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed * 0.6 + 12,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4.5,
        size: 5 * this.scale,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.98
      });
    }
  }

  update(dt, time, bloomProgress, onPetalSplash, { reducedMotion = false } = {}) {
    const maxPetals = reducedMotion ? 10 : 32;
    const spawnRate = reducedMotion ? 1.4 : 3.8;
    if (bloomProgress > 0.35 && this.blossoms.length > 0 && this.petals.length < maxPetals) {
      if (Math.random() < dt * spawnRate * bloomProgress) {
        const src = this.blossoms[Math.floor(Math.random() * this.blossoms.length)];
        this.petals.push({
          x: src.x,
          y: src.y,
          vx: -14 + Math.random() * 28,
          vy: 20 + Math.random() * 22,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.2,
          size: (4.6 + Math.random() * 3.2) * this.scale,
          swayPhase: Math.random() * Math.PI * 2,
          alpha: 0.94
        });
      }
    }

    for (let i = this.petals.length - 1; i >= 0; i -= 1) {
      const p = this.petals[i];
      p.x += (p.vx + Math.sin(time * 1.7 + p.swayPhase) * 18) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      if (p.y >= this.horizonY + 4) {
        if (onPetalSplash) {
          onPetalSplash(p.x, this.horizonY + 12 + Math.random() * 42);
        }
        this.petals.splice(i, 1);
      }
    }

    if (bloomProgress > 0.45) {
      for (const sw of this.swallows) {
        sw.x += sw.vx * dt;
        sw.y += Math.sin(time * 2.1 + sw.phase) * 8 * dt;
        if (sw.vx > 0 && sw.x > this.builtWidth + 60) sw.x = -60;
        if (sw.vx < 0 && sw.x < -60) sw.x = this.builtWidth + 60;
      }
    }
  }

  draw(ctx, time, growthProgress, bloomProgress, isNightMode = false, festivalGlow = 0) {
    if (this.branches.length === 0) return;

    const inkColor = isNightMode ? '#141115' : '#241a15';
    const woodMid = isNightMode ? (festivalGlow > 0.35 ? '#3e2920' : '#221c22') : '#4d3528';
    const woodGrain = isNightMode ? (festivalGlow > 0.35 ? '#664331' : '#322b33') : '#73513c';

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Flared Sculptural Buttress Roots + Mossy Root Collar
    if (growthProgress > 0.02) {
      const rS = Math.min(1, growthProgress * 3.8);
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.moveTo(this.baseX - 42 * this.scale * rS, this.horizonY + 5);
      ctx.bezierCurveTo(
        this.baseX - 24 * this.scale * rS, this.horizonY - 2,
        this.baseX - 15 * this.scale * rS, this.horizonY - 14 * this.scale * rS,
        this.baseX - 11 * this.scale * rS, this.horizonY - 30 * this.scale * rS
      );
      ctx.lineTo(this.baseX + 12 * this.scale * rS, this.horizonY - 30 * this.scale * rS);
      ctx.bezierCurveTo(
        this.baseX + 16 * this.scale * rS, this.horizonY - 13 * this.scale * rS,
        this.baseX + 26 * this.scale * rS, this.horizonY - 2,
        this.baseX + 44 * this.scale * rS, this.horizonY + 5
      );
      ctx.closePath();
      ctx.fill();

      // Buttress root ridge highlight strokes
      ctx.strokeStyle = woodMid;
      ctx.lineWidth = 2.6 * this.scale;
      ctx.beginPath();
      ctx.moveTo(this.baseX - 30 * this.scale * rS, this.horizonY + 2);
      ctx.quadraticCurveTo(this.baseX - 12 * this.scale * rS, this.horizonY - 8 * this.scale * rS, this.baseX - 6 * this.scale * rS, this.horizonY - 26 * this.scale * rS);
      ctx.moveTo(this.baseX + 28 * this.scale * rS, this.horizonY + 2);
      ctx.quadraticCurveTo(this.baseX + 12 * this.scale * rS, this.horizonY - 8 * this.scale * rS, this.baseX + 6 * this.scale * rS, this.horizonY - 24 * this.scale * rS);
      ctx.stroke();

      // Subtle spring moss cushions nestled on the ancient roots
      if (!isNightMode && growthProgress > 0.35) {
        ctx.fillStyle = '#487a58';
        ctx.beginPath();
        ctx.ellipse(this.baseX - 24 * this.scale, this.horizonY + 1, 9 * this.scale, 3.6 * this.scale, -0.1, 0, Math.PI * 2);
        ctx.ellipse(this.baseX + 26 * this.scale, this.horizonY + 1.5, 8 * this.scale, 3.2 * this.scale, 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Organic Tapered Ink-Brush Branches with Layered Bark Grain
    for (const b of this.branches) {
      if (growthProgress <= b.startAt) continue;
      const localT = easeOutCubic((growthProgress - b.startAt) / Math.max(0.01, b.endAt - b.startAt));
      if (localT <= 0) continue;

      const sway = Math.sin(time * 1.1 + b.y0 * 0.01) * b.swayAmp;
      const x1 = b.x1 + sway;
      const cx = b.cx + sway * 0.5;

      const steps = b.depth === 0 ? 7 : 5;
      for (let s = 0; s < steps; s += 1) {
        const t0 = (s / steps) * localT;
        const t1 = ((s + 1) / steps) * localT;
        const px0 = (1 - t0) * (1 - t0) * b.x0 + 2 * (1 - t0) * t0 * cx + t0 * t0 * x1;
        const py0 = (1 - t0) * (1 - t0) * b.y0 + 2 * (1 - t0) * t0 * b.cy + t0 * t0 * b.y1;
        const px1 = (1 - t1) * (1 - t1) * b.x0 + 2 * (1 - t1) * t1 * cx + t1 * t1 * x1;
        const py1 = (1 - t1) * (1 - t1) * b.y0 + 2 * (1 - t1) * t1 * b.cy + t1 * t1 * b.y1;

        const w = (b.w0 + (b.w1 - b.w0) * ((t0 + t1) * 0.5)) * (0.38 + 0.62 * localT);

        // Deep sumi outer trunk contour
        ctx.strokeStyle = inkColor;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.stroke();

        // Warm umber bark core & dry-brush highlights on trunk and primary boughs
        if (b.depth <= 1 && w > 5.2) {
          ctx.strokeStyle = woodMid;
          ctx.lineWidth = w * 0.48;
          ctx.beginPath();
          ctx.moveTo(px0 - w * 0.1, py0);
          ctx.lineTo(px1 - w * 0.1, py1);
          ctx.stroke();

          if (b.depth === 0) {
            ctx.strokeStyle = woodGrain;
            ctx.lineWidth = Math.max(1.2, w * 0.14);
            ctx.beginPath();
            ctx.moveTo(px0 - w * 0.22, py0);
            ctx.lineTo(px1 - w * 0.22, py1);
            ctx.stroke();
          }
        }
      }
    }

    // Characteristic Kapok Bark Knobs / Thorns (Gai thân gạo)
    for (const k of this.barkKnobs) {
      if (growthProgress < k.appearAt) continue;
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.moveTo(k.x - k.side * 2, k.y - k.size * 0.75);
      ctx.lineTo(k.x + k.side * k.size * 1.45, k.y);
      ctx.lineTo(k.x - k.side * 2, k.y + k.size * 0.75);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Unopened Velvety Kapok Buds (Nụ hoa gạo xanh nâu chớm đỏ)
    if (bloomProgress > 0.02) {
      for (const bd of this.buds) {
        const localB = (bloomProgress - bd.delay) / 0.25;
        if (localB <= 0) continue;
        const pop = Math.min(1, easeOutCubic(localB));
        const swayX = Math.sin(time * 1.1 + bd.y * 0.01) * bd.swayAmp;
        ctx.save();
        ctx.translate(bd.x + swayX, bd.y);
        ctx.rotate(bd.angle);
        ctx.scale(pop, pop);

        // Dark olive calyx base
        ctx.fillStyle = '#4e5835';
        ctx.strokeStyle = '#201814';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(-bd.size * 0.35, 0, bd.size * 0.48, bd.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Peeking crimson petal tip
        ctx.fillStyle = '#c83124';
        ctx.beginPath();
        ctx.ellipse(bd.size * 0.25, 0, bd.size * 0.56, bd.size * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 4. Intricate Multi-Layered 5-Petal Kapok Blossoms (Hoa Gạo Đỏ Rực)
    if (bloomProgress > 0.01) {
      const spriteSet = this.blossomSprites
        ? (isNightMode ? this.blossomSprites.night : this.blossomSprites.day)
        : null;
      const nightHaloStyle = isNightMode
        ? `rgba(242, 108, 62, ${0.16 + festivalGlow * 0.14})`
        : null;
      const spriteScale = BLOSSOM_SPRITE_SIZE / BLOSSOM_SPRITE_RADIUS;

      for (const fl of this.blossoms) {
        const localBloom = (bloomProgress - fl.delay) / 0.36;
        if (localBloom <= 0) continue;
        const pop = easeOutBack(Math.min(1, localBloom));
        const r = fl.radius * pop;
        if (r < 1.5) continue;

        const swayX = Math.sin(time * 1.1 + fl.y * 0.01) * fl.swayAmp;
        const swayY = Math.cos(time * 1.35 + fl.swayPhase) * 1.1;
        const rot = fl.rotation + Math.sin(time + fl.swayPhase) * 0.07;
        const sprite = spriteSet ? spriteSet[fl.variant % spriteSet.length] : null;

        if (sprite) {
          ctx.save();
          ctx.translate(fl.x + swayX, fl.y + swayY);
          if (nightHaloStyle) {
            ctx.fillStyle = nightHaloStyle;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.rotate(rot);
          const drawSize = r * spriteScale;
          ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        } else {
          this.drawDetailedKapokFlower(
            ctx,
            fl.x + swayX,
            fl.y + swayY,
            r,
            rot,
            fl.variant,
            isNightMode,
            festivalGlow
          );
        }
      }
    }

    // 5. Drifting Sculpted Kapok Petals
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = isNightMode ? '#eb5942' : '#d13a2a';
      ctx.strokeStyle = '#221814';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.quadraticCurveTo(0, -p.size * 0.72, p.size, 0);
      ctx.quadraticCurveTo(0, p.size * 0.65, -p.size, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. Gliding Calligraphic Ink Swallows (Chim Én)
    if (bloomProgress > 0.5) {
      const alpha = Math.min(0.86, (bloomProgress - 0.5) * 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = isNightMode ? '#ebdec6' : '#221914';
      ctx.lineWidth = 2.2 * this.scale;
      for (const sw of this.swallows) {
        const flap = Math.sin(time * 7.2 + sw.phase) * sw.size * 0.44;
        ctx.beginPath();
        ctx.moveTo(sw.x - sw.size, sw.y - flap);
        ctx.quadraticCurveTo(sw.x - sw.size * 0.35, sw.y - sw.size * 0.45, sw.x, sw.y);
        ctx.quadraticCurveTo(sw.x + sw.size * 0.35, sw.y - sw.size * 0.45, sw.x + sw.size, sw.y - flap);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Intricate Botanical Bombax Ceiba Blossom:
   * - Dark olive woody calyx shadow peeking between petals
   * - 5 thick fleshy curled crimson-vermilion petals with deeper ruby throats & coral rim catchlights
   * - Golden-ochre central cup + radiating fan of 6 delicate stamen filaments with dark-maroon anthers
   */
  drawDetailedKapokFlower(ctx, x, y, radius, rotation, variant, isNightMode, festivalGlow) {
    if (radius < 1.5) return;
    const spriteSet = this.blossomSprites
      ? (isNightMode ? this.blossomSprites.night : this.blossomSprites.day)
      : null;
    const sprite = spriteSet ? spriteSet[variant % spriteSet.length] : null;

    ctx.save();
    ctx.translate(x, y);

    // Warm lantern rim halo on blossoms during illuminated Finale night
    if (isNightMode) {
      ctx.fillStyle = `rgba(242, 108, 62, ${0.16 + festivalGlow * 0.14})`;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(rotation);

    if (sprite) {
      const drawSize = (radius / BLOSSOM_SPRITE_RADIUS) * BLOSSOM_SPRITE_SIZE;
      ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    } else {
      this.renderKapokFlowerArtwork(ctx, radius, variant, isNightMode);
    }

    ctx.restore();
  }

  renderKapokFlowerArtwork(ctx, radius, variant, isNightMode) {
    // Subtle olive-brown woody calyx lobes peeking between the 5 petals
    ctx.fillStyle = isNightMode ? '#2b3022' : '#4a5432';
    for (let i = 0; i < 5; i += 1) {
      const ca = (i * Math.PI * 2) / 5 + Math.PI / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(ca) * radius * 0.44, Math.sin(ca) * radius * 0.44, radius * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    const baseColors = isNightMode
      ? ['#c42c22', '#d43a29', '#b5241c']
      : ['#a82018', '#bc2b20', '#9c1c15'];
    const tipColors = isNightMode
      ? ['#f46949', '#fa7d56', '#ea583e']
      : ['#de4732', '#e85b3f', '#cf3c2b'];

    const baseCol = baseColors[variant % baseColors.length];
    const tipCol = tipColors[variant % tipColors.length];

    // 5 sculpted fleshy petals with curled tips & subtle radial petal shading
    ctx.strokeStyle = '#221714';
    ctx.lineWidth = Math.max(1.25, radius * 0.14);

    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);

      const pGrad = ctx.createLinearGradient(0, 0, radius * 1.15, 0);
      pGrad.addColorStop(0, baseCol);
      pGrad.addColorStop(0.65, tipCol);
      pGrad.addColorStop(1, '#f48966');

      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(radius * 0.25, -radius * 0.48, radius * 0.92, -radius * 0.46, radius * 1.06, -radius * 0.06);
      ctx.quadraticCurveTo(radius * 1.12, 0, radius * 1.04, radius * 0.1);
      ctx.bezierCurveTo(radius * 0.88, radius * 0.48, radius * 0.24, radius * 0.44, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate central petal vein line
      ctx.strokeStyle = 'rgba(116, 18, 12, 0.36)';
      ctx.lineWidth = Math.max(0.7, radius * 0.065);
      ctx.beginPath();
      ctx.moveTo(radius * 0.22, 0);
      ctx.quadraticCurveTo(radius * 0.55, -radius * 0.04, radius * 0.82, 0);
      ctx.stroke();
      ctx.strokeStyle = '#221714';
      ctx.lineWidth = Math.max(1.25, radius * 0.14);

      ctx.restore();
    }

    // Golden-ochre central cup + radiating stamen star with dark-maroon anthers
    ctx.fillStyle = '#ebba50';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f5d682';
    ctx.lineWidth = Math.max(0.8, radius * 0.085);
    for (let s = 0; s < 6; s += 1) {
      const sa = (s * Math.PI * 2) / 6 + 0.3;
      const sx = Math.cos(sa) * radius * 0.42;
      const sy = Math.sin(sa) * radius * 0.42;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.fillStyle = '#2a1512';
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.1, radius * 0.11), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3b1612';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
}
