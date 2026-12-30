/**
 * Continuous Right-to-Left Gently Swaying Archival Photo Ribbon (Supports 3 to 50+ photos smoothly)
 * Keeps right-to-left continuous marquee + gentle living wind sway ("rung rinh nhẹ") + hover pause & lift!
 */

export class PhotoGallery {
  constructor(containerEl, lightboxEl) {
    this.container = containerEl;
    this.lightbox = lightboxEl;
    this.photos = [];
    this.speedSeconds = 42;
    this.currentLightboxIndex = 0;

    this.lightboxImg = lightboxEl.querySelector('#lightbox-img');
    this.lightboxCaption = lightboxEl.querySelector('#lightbox-caption');
    this.lightboxCounter = lightboxEl.querySelector('#lightbox-counter');

    lightboxEl.querySelector('#lightbox-close').addEventListener('click', () => this.closeLightbox());
    lightboxEl.querySelector('#lightbox-prev').addEventListener('click', () => this.stepLightbox(-1));
    lightboxEl.querySelector('#lightbox-next').addEventListener('click', () => this.stepLightbox(1));
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl) this.closeLightbox();
    });
    window.addEventListener('keydown', (e) => {
      if (this.lightbox.classList.contains('hidden')) return;
      if (e.key === 'Escape') this.closeLightbox();
      else if (e.key === 'ArrowLeft') this.stepLightbox(-1);
      else if (e.key === 'ArrowRight') this.stepLightbox(1);
    });
  }

  setPhotos(photos, speedSeconds = 42) {
    this.photos = Array.isArray(photos) ? photos : [];
    this.speedSeconds = speedSeconds;
    this.render();
  }

  render() {
    const trackTop = this.container.querySelector('#gallery-track-top');
    const countBadge = this.container.querySelector('#gallery-count-badge');

    trackTop.innerHTML = '';

    if (this.photos.length === 0) {
      countBadge.textContent = 'Chưa có ảnh trong public/photos/';
      return;
    }

    countBadge.textContent = `${this.photos.length} tấm ảnh kỷ niệm đang chạy`;

    const indexed = this.photos.map((p, idx) => ({ photo: p, globalIndex: idx }));
    const base = [];
    while (base.length < 10) {
      base.push(...indexed);
    }

    const dur = Math.max(26, Math.round((base.length / 8) * this.speedSeconds));
    trackTop.style.setProperty('--marquee-duration', `${dur}s`);

    // Duplicate once for seamless infinite right-to-left loop
    this.appendCards(trackTop, base, 0, false);
    this.appendCards(trackTop, base, 0, true);
  }

  appendCards(trackEl, items, tiltSeed, isClone = false) {
    const frag = document.createDocumentFragment();
    const waveOffsets = [-12, 8, -4, 14, -8, 6];
    items.forEach(({ photo, globalIndex }, i) => {
      const tilt = (((i + tiltSeed) % 5) - 2) * 2.1;
      const waveY = waveOffsets[i % waveOffsets.length];
      const swayDur = (3.1 + (i % 4) * 0.55).toFixed(2);
      const swayDelay = (-1 * (i % 5) * 0.65).toFixed(2);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'polaroid-card';
      card.style.setProperty('--tilt', `${tilt}deg`);
      card.style.setProperty('--wave-y', `${waveY}px`);
      card.style.setProperty('--sway-dur', `${swayDur}s`);
      card.style.setProperty('--sway-delay', `${swayDelay}s`);
      card.setAttribute('aria-label', `Xem ảnh: ${photo.caption}`);
      if (isClone) {
        card.setAttribute('aria-hidden', 'true');
        card.tabIndex = -1;
      }

      const inner = document.createElement('span');
      inner.className = 'polaroid-sway-body';

      const imgWrap = document.createElement('span');
      imgWrap.className = 'polaroid-img-wrap';

      const img = document.createElement('img');
      img.src = photo.url;
      img.alt = isClone ? '' : photo.caption;
      img.loading = i < 12 ? 'eager' : 'lazy';
      img.decoding = 'async';

      const cap = document.createElement('span');
      cap.className = 'polaroid-caption';
      cap.textContent = photo.caption;

      imgWrap.appendChild(img);
      inner.appendChild(imgWrap);
      inner.appendChild(cap);
      card.appendChild(inner);

      card.addEventListener('click', () => this.openLightbox(globalIndex));
      frag.appendChild(card);
    });
    trackEl.appendChild(frag);
  }

  openLightbox(index) {
    if (this.photos.length === 0) return;
    this.currentLightboxIndex = (index + this.photos.length) % this.photos.length;
    const p = this.photos[this.currentLightboxIndex];
    this.lightboxImg.src = p.url;
    this.lightboxImg.alt = p.caption;
    this.lightboxCaption.textContent = p.caption;
    this.lightboxCounter.textContent = `${this.currentLightboxIndex + 1} / ${this.photos.length}`;
    this.lightbox.classList.remove('hidden');
  }

  stepLightbox(delta) {
    this.openLightbox(this.currentLightboxIndex + delta);
  }

  closeLightbox() {
    this.lightbox.classList.add('hidden');
  }
}
