/**
 * Painterly Lacquer-Night Fireworks Engine (Pháo Hoa Đêm Hội 2027)
 * Supports rhythmic grand finale salvos, interactive tap-to-launch, and pond water reflection.
 */

const PALETTES = [
  ['#f4c55b', '#ffe69e', '#e58e34'], // Antique Gold Willow
  ['#e84c38', '#ff8566', '#f4c55b'], // Kapok Vermilion & Gold
  ['#f7ead2', '#f2b84b', '#e65b45'], // Rice-paper Ivory Chrysanthemum
  ['#88d4b4', '#f4c55b', '#fff0c4']  // Jade & Gold Festive
];

const ROCKET_TRAIL_CAP = 9;
const PARTICLE_TRAIL_CAP = 5;

function createParticle(x, y, vx, vy, gravity, drag, life, maxLife, size, color, twinkle) {
  return {
    x,
    y,
    vx,
    vy,
    gravity,
    drag,
    life,
    maxLife,
    size,
    color,
    twinkle,
    trailX: new Float32Array(PARTICLE_TRAIL_CAP),
    trailY: new Float32Array(PARTICLE_TRAIL_CAP),
    trailHead: 0,
    trailLen: 0
  };
}

export class FireworksEngine {
  constructor({ onBurst = null } = {}) {
    this.rockets = [];
    this.particles = [];
    this.active = false;
    this.autoTimer = 0;
    this.salvoTimers = [];
    this.width = 0;
    this.height = 0;
    this.horizonY = 0;
    this.onBurst = typeof onBurst === 'function' ? onBurst : null;
  }

  destroy() {
    this.setActive(false);
    this.onBurst = null;
  }

  resize(width, height, horizonY) {
    this.width = width;
    this.height = height;
    this.horizonY = horizonY;
  }

  setActive(isActive) {
    this.active = isActive;
    for (const id of this.salvoTimers) clearTimeout(id);
    this.salvoTimers = [];

    if (isActive && this.rockets.length === 0) {
      this.launchRandom(0.25);
      this.salvoTimers.push(setTimeout(() => this.active && this.launchRandom(0.75), 320));
      this.salvoTimers.push(setTimeout(() => this.active && this.launchRandom(0.5), 680));
    } else if (!isActive) {
      this.rockets = [];
      this.particles = [];
    }
  }

  launchRandom(xFraction = null) {
    if (!this.width || !this.height) return;
    const fx = xFraction !== null ? xFraction : 0.14 + Math.random() * 0.72;
    const targetX = this.width * fx;
    const targetY = this.horizonY * (0.16 + Math.random() * 0.38);
    this.launchTo(targetX, targetY);
  }

  launchTo(targetX, targetY) {
    if (this.rockets.length >= 12) return;
    const clampedY = Math.max(48, Math.min(this.horizonY - 80, targetY));
    const startX = targetX + (Math.random() - 0.5) * 90;
    const startY = this.horizonY + 8;
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const styles = ['peony', 'willow', 'doubleRing', 'kapokStar'];
    const style = styles[Math.floor(Math.random() * styles.length)];

    this.rockets.push({
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY: clampedY,
      progress: 0,
      speed: 1.35 + Math.random() * 0.45,
      palette,
      style,
      trailX: new Float32Array(ROCKET_TRAIL_CAP),
      trailY: new Float32Array(ROCKET_TRAIL_CAP),
      trailHead: 0,
      trailLen: 0
    });
  }

  explode(rocket) {
    if (this.active && this.onBurst) this.onBurst(rocket.style);
    if (this.particles.length >= 480) return;

    const { targetX: x, targetY: y, palette, style } = rocket;
    const isMobile = this.width < 640;
    const baseCount = isMobile ? 42 : 64;

    if (style === 'doubleRing') {
      this.spawnRing(x, y, Math.round(baseCount * 0.65), 145, palette[0], 1.45);
      this.spawnRing(x, y, Math.round(baseCount * 0.4), 78, palette[1], 1.25);
    } else if (style === 'willow') {
      for (let i = 0; i < baseCount; i += 1) {
        const angle = (Math.PI * 2 * i) / baseCount + (Math.random() - 0.5) * 0.12;
        const speed = 65 + Math.random() * 115;
        this.particles.push(createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 18,
          118,
          0.965,
          1.9 + Math.random() * 0.8,
          2.5,
          2.4 + Math.random() * 1.8,
          palette[i % palette.length],
          true
        ));
      }
    } else if (style === 'kapokStar') {
      // 5-petal festive blossom burst
      const count = baseCount + 12;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count;
        const petalWave = 0.62 + 0.48 * Math.abs(Math.cos(angle * 2.5));
        const speed = (115 + Math.random() * 35) * petalWave;
        this.particles.push(createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          66,
          0.955,
          1.45 + Math.random() * 0.5,
          1.95,
          2.8 + Math.random() * 1.8,
          palette[i % palette.length],
          i % 3 === 0
        ));
      }
    } else {
      // Peony burst
      for (let i = 0; i < baseCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 42 + Math.random() * 145;
        this.particles.push(createParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          78,
          0.958,
          1.3 + Math.random() * 0.65,
          1.95,
          2.3 + Math.random() * 2.1,
          palette[i % palette.length],
          i % 4 === 0
        ));
      }
    }
  }

  spawnRing(x, y, count, speedBase, color, lifeBase) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = speedBase + (Math.random() - 0.5) * 18;
      this.particles.push(createParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        68,
        0.96,
        lifeBase + Math.random() * 0.35,
        lifeBase + 0.35,
        2.6 + Math.random() * 1.4,
        color,
        true
      ));
    }
  }

  update(dt) {
    if (this.active) {
      this.autoTimer -= dt;
      if (this.autoTimer <= 0) {
        this.launchRandom();
        if (Math.random() < 0.32) {
          this.launchRandom();
        }
        this.autoTimer = 0.72 + Math.random() * 0.85;
      }
    }

    // Update rockets (fixed ring buffer trail — zero per-frame object allocations)
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const r = this.rockets[i];
      r.progress += dt * r.speed;
      const ease = 1 - Math.pow(1 - Math.min(1, r.progress), 2.1);
      r.x = r.startX + (r.targetX - r.startX) * ease;
      r.y = r.startY + (r.targetY - r.startY) * ease;
      r.trailX[r.trailHead] = r.x;
      r.trailY[r.trailHead] = r.y;
      r.trailHead = (r.trailHead + 1) % ROCKET_TRAIL_CAP;
      if (r.trailLen < ROCKET_TRAIL_CAP) r.trailLen += 1;

      if (r.progress >= 1) {
        this.explode(r);
        this.rockets.splice(i, 1);
      }
    }

    // Update particles (hoist dragFactor once per particle + fixed ring buffer trail)
    const dt60 = dt * 60;
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.trailX[p.trailHead] = p.x;
      p.trailY[p.trailHead] = p.y;
      p.trailHead = (p.trailHead + 1) % PARTICLE_TRAIL_CAP;
      if (p.trailLen < PARTICLE_TRAIL_CAP) p.trailLen += 1;

      const dragFactor = Math.pow(p.drag, dt60);
      p.vx *= dragFactor;
      p.vy *= dragFactor;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  drawSky(ctx, time) {
    if (this.rockets.length === 0 && this.particles.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Rockets
    for (const r of this.rockets) {
      if (r.trailLen > 1) {
        const startIdx = r.trailLen < ROCKET_TRAIL_CAP ? 0 : r.trailHead;
        ctx.strokeStyle = 'rgba(255, 224, 155, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(r.trailX[startIdx], r.trailY[startIdx]);
        for (let j = 1; j < r.trailLen; j += 1) {
          const idx = (startIdx + j) % ROCKET_TRAIL_CAP;
          ctx.lineTo(r.trailX[idx], r.trailY[idx]);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      const flicker = p.twinkle ? (0.68 + 0.32 * Math.sin(time * 28 + p.x)) : 1;
      const finalAlpha = alpha * flicker;

      if (p.trailLen > 1) {
        const startIdx = p.trailLen < PARTICLE_TRAIL_CAP ? 0 : p.trailHead;
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = finalAlpha * 0.48;
        ctx.lineWidth = Math.max(1.2, p.size * 0.75);
        ctx.beginPath();
        ctx.moveTo(p.trailX[startIdx], p.trailY[startIdx]);
        for (let j = 1; j < p.trailLen; j += 1) {
          const idx = (startIdx + j) % PARTICLE_TRAIL_CAP;
          ctx.lineTo(p.trailX[idx], p.trailY[idx]);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = finalAlpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.55 + 0.45 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawWaterReflection(ctx, time) {
    if (this.particles.length === 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, this.horizonY + 2, this.width, this.height - this.horizonY);
    ctx.clip();

    for (let i = 0; i < this.particles.length; i += 2) {
      const p = this.particles[i];
      const distAbove = this.horizonY - p.y;
      if (distAbove <= 0) continue;
      const refY = this.horizonY + distAbove * 0.42;
      if (refY > this.height) continue;

      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife)) * 0.36;
      const rippleX = Math.sin(time * 4.5 + refY * 0.08) * 5;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(p.x + rippleX, refY, p.size * 2.8, p.size * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
