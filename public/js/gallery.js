/**
 * Continuous Right-to-Left Gently Swaying Archival Photo Ribbon (Supports 3 to 50+ photos smoothly)
 * Keeps right-to-left continuous marquee + gentle living wind sway ("rung rinh nhẹ") + hover pause & lift!
 */

export class PhotoGallery {
  constructor(containerEl, lightboxEl, { onLightboxChange } = {}) {
    this.container = containerEl;
    this.lightbox = lightboxEl;
    this.onLightboxChange = typeof onLightboxChange === 'function' ? onLightboxChange : null;
    this.photos = [];
    this.speedSeconds = 42;
    this.currentLightboxIndex = 0;
    this.isLightboxOpen = false;
    this.previousFocus = null;

    this.lightboxImg = lightboxEl.querySelector('#lightbox-img');
    this.lightboxCaption = lightboxEl.querySelector('#lightbox-caption');
    this.lightboxCounter = lightboxEl.querySelector('#lightbox-counter');
    this.lightboxCloseBtn = lightboxEl.querySelector('#lightbox-close');
    this.lightboxPrevBtn = lightboxEl.querySelector('#lightbox-prev');
    this.lightboxNextBtn = lightboxEl.querySelector('#lightbox-next');

    this.lightboxImg.addEventListener('error', () => {
      if (!this.isLightboxOpen) return;
      this.lightboxImg.classList.add('is-broken');
      this.lightboxCaption.textContent = `${this.photos[this.currentLightboxIndex]?.caption || 'Ảnh kỷ niệm'} (không tải được ảnh)`;
    });

    this.lightboxCloseBtn.addEventListener('click', () => this.closeLightbox());
    this.lightboxPrevBtn.addEventListener('click', () => this.stepLightbox(-1));
    this.lightboxNextBtn.addEventListener('click', () => this.stepLightbox(1));
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl) this.closeLightbox();
    });

    this._onKeyDown = (e) => {
      if (!this.isLightboxOpen || this.lightbox.classList.contains('hidden')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.stepLightbox(1);
      } else if (e.key === 'Tab') {
        const focusables = [this.lightboxCloseBtn, this.lightboxPrevBtn, this.lightboxNextBtn].filter(
          (el) => el && !el.disabled
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
  }

  setPhotos(photos, speedSeconds = 42) {
    this.photos = Array.isArray(photos) ? photos : [];
    const parsedSpeed = Number(speedSeconds);
    this.speedSeconds = Number.isFinite(parsedSpeed) && parsedSpeed > 0
      ? Math.min(180, Math.max(12, parsedSpeed))
      : 42;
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
      img.loading = !isClone && i < 6 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.alt = isClone ? '' : photo.caption;
      img.addEventListener('error', () => {
        imgWrap.classList.add('is-broken');
        img.classList.add('hidden');
      }, { once: true });
      img.src = photo.url;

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
    const wasOpen = this.isLightboxOpen;
    if (!wasOpen) {
      this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    this.currentLightboxIndex = (index + this.photos.length) % this.photos.length;
    const p = this.photos[this.currentLightboxIndex];
    this.lightboxImg.classList.remove('is-broken');
    this.lightboxImg.src = p.url;
    this.lightboxImg.alt = p.caption;
    this.lightboxCaption.textContent = p.caption;
    this.lightboxCounter.textContent = `${this.currentLightboxIndex + 1} / ${this.photos.length}`;
    this.lightbox.classList.remove('hidden');

    if (!wasOpen) {
      this.isLightboxOpen = true;
      this.onLightboxChange?.(true);
      this.lightboxCloseBtn?.focus();
    }
  }

  stepLightbox(delta) {
    this.openLightbox(this.currentLightboxIndex + delta);
  }

  closeLightbox({ restoreFocus = true } = {}) {
    if (!this.isLightboxOpen && this.lightbox.classList.contains('hidden')) return;
    this.isLightboxOpen = false;
    this.lightbox.classList.add('hidden');
    this.onLightboxChange?.(false);

    if (restoreFocus && this.previousFocus && this.previousFocus.isConnected) {
      this.previousFocus.focus();
    }
    this.previousFocus = null;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    this.closeLightbox({ restoreFocus: false });
  }
}
