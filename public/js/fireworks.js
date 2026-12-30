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

export class FireworksEngine {
  constructor() {
    this.rockets = [];
    this.particles = [];
    this.active = false;
    this.autoTimer = 0;
    this.salvoTimers = [];
    this.width = 0;
    this.height = 0;
    this.horizonY = 0;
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
      trail: []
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
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          gravity: 118,
          drag: 0.965,
          life: 1.9 + Math.random() * 0.8,
          maxLife: 2.5,
          size: 2.4 + Math.random() * 1.8,
          color: palette[i % palette.length],
          twinkle: true,
          trail: []
        });
      }
    } else if (style === 'kapokStar') {
      // 5-petal festive blossom burst
      const count = baseCount + 12;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count;
        const petalWave = 0.62 + 0.48 * Math.abs(Math.cos(angle * 2.5));
        const speed = (115 + Math.random() * 35) * petalWave;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 66,
          drag: 0.955,
          life: 1.45 + Math.random() * 0.5,
          maxLife: 1.95,
          size: 2.8 + Math.random() * 1.8,
          color: palette[i % palette.length],
          twinkle: i % 3 === 0,
          trail: []
        });
      }
    } else {
      // Peony burst
      for (let i = 0; i < baseCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 42 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 78,
          drag: 0.958,
          life: 1.3 + Math.random() * 0.65,
          maxLife: 1.95,
          size: 2.3 + Math.random() * 2.1,
          color: palette[i % palette.length],
          twinkle: i % 4 === 0,
          trail: []
        });
      }
    }
  }

  spawnRing(x, y, count, speedBase, color, lifeBase) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = speedBase + (Math.random() - 0.5) * 18;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 68,
        drag: 0.96,
        life: lifeBase + Math.random() * 0.35,
        maxLife: lifeBase + 0.35,
        size: 2.6 + Math.random() * 1.4,
        color,
        twinkle: true,
        trail: []
      });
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

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
      const r = this.rockets[i];
      r.progress += dt * r.speed;
      const ease = 1 - Math.pow(1 - Math.min(1, r.progress), 2.1);
      r.x = r.startX + (r.targetX - r.startX) * ease;
      r.y = r.startY + (r.targetY - r.startY) * ease;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();

      if (r.progress >= 1) {
        this.explode(r);
        this.rockets.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();

      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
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
      if (r.trail.length > 1) {
        ctx.strokeStyle = 'rgba(255, 224, 155, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j += 1) {
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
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

      if (p.trail.length > 1) {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = finalAlpha * 0.48;
        ctx.lineWidth = Math.max(1.2, p.size * 0.75);
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let j = 1; j < p.trail.length; j += 1) {
          ctx.lineTo(p.trail[j].x, p.trail[j].y);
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
