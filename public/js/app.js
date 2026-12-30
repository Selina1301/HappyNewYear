/**
 * HappyNewYear 2027 — Main 4-Beat Dark-to-Dawn Experience Controller
 *
 * Act 1 (countdown)      -> Vietnam UTC+7 server-synced countdown + interactive sky lanterns
 *                           At 00:00:00, reveals button to step into Stage 2!
 * Stage 2A (bloom-dark)  -> STILL DARK, DESOLATE WINTER NIGHT! Bare gnarled Kapok Tree climbs slowly
 * Stage 2B (letter-waiting) -> Glowing tilted wax-sealed Letter pulses in a warm golden beacon aura under the tree!
 * Stage 2C (awakening)   -> Clicking the glowing Letter awakens the ENTIRE Spring world:
 *                           sky dawns, hills turn lush green + blooms, Kapok + Peach + Apricot burst open,
 *                           Mother Duck + 4 ducklings + 3 detailed frogs + Folk Trio appear -> slides open Letter!
 * Stage 3 (wish)         -> Handcrafted ruled Giấy Dó Stationery Letter (random 1/13)
 * Stage 4 (gallery)      -> Continuous right-to-left swaying archival photo ribbon + hover zoom
 * Stage 5A (fortune)     -> Slower suspenseful 3.9s Temple Shaker -> Decorated Lá Xăm Manuscript
 * Stage 5B (lixi)        -> Zero-conflict non-overlapping 6 Woodblock Envelopes -> Gold Lộc Xuân Certificate + Facebook Redirect CTA
 * Stage 6 (finale)       -> Deep festive night with warmly illuminated Miếu, Single Gate, Cây Nêu & River Hoa Đăng
 */

import { FolkScene } from './scene.js';
import { PhotoGallery } from './gallery.js';
import { TetAudioEngine } from './audio.js';
import { downloadSouvenirPostcard } from './postcard.js';
import {
  FORTUNE_ORNAMENTS,
  ICONS,
  LETTER_BOTANICAL_SVG,
  LIXI_ENVELOPES,
  SHAKER_SVG,
  TREE_LETTER_SVG,
  WAX_SEAL_SVG
} from './artworks.js';

const initialParams = new URLSearchParams(window.location.search);
const initialPreviewSecret = initialParams.get('preview') || '';
const initialDemoQuery = initialParams.get('demo') === '1';
const initialGuestTo = initialParams.get('to') || '';

if (initialPreviewSecret && window.history?.replaceState) {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('preview');
  window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
}

// Gentle graceful arc with positive gaps (zero envelope overlap!)
const FAN_ARC_DESKTOP = [
  { rot: -7.5, y: 18 },
  { rot: -4.2, y: 7 },
  { rot: -1.4, y: 0 },
  { rot: 1.4, y: 0 },
  { rot: 4.2, y: 7 },
  { rot: 7.5, y: 18 }
];

const FAN_ARC_MOBILE = [
  { rot: -3, y: 5 },
  { rot: 0, y: 0 },
  { rot: 3, y: 5 },
  { rot: -3, y: 5 },
  { rot: 0, y: 0 },
  { rot: 3, y: 5 }
];

const state = {
  stage: 'countdown',
  config: null,
  session: null,
  photos: [],
  serverSyncNowMs: 0,
  serverSyncPerfMs: 0,
  countdownTimerId: null,
  letterFallbackTimerId: null,
  awakeningWishTimerId: null,
  finaleHintTimerId: null,
  previewSecret: initialPreviewSecret,
  demoActivated: initialDemoQuery,
  revisitMode: false,
  wishLoadFailed: false,
  shakingInProgress: false,
  lixiDrawing: false,
  lanternsReleased: 0,
  userFireworksLaunched: 0,
  marqueePaused: false,
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
};

const els = {
  srAnnouncer: document.getElementById('sr-announcer'),
  canvas: document.getElementById('scene-canvas'),
  btnTreeLetter: document.getElementById('btn-tree-letter'),
  treeLetterArt: document.getElementById('tree-letter-art'),

  demoBadge: document.getElementById('demo-badge'),
  btnReplayBloom: document.getElementById('btn-replay-bloom'),
  btnSound: document.getElementById('btn-sound'),
  soundIcon: document.getElementById('sound-icon'),
  soundLabel: document.getElementById('sound-label'),
  springBanner: document.getElementById('spring-title-banner'),

  stageCountdown: document.getElementById('stage-countdown'),
  countdownTargetLabel: document.getElementById('countdown-target-label'),
  cdDays: document.getElementById('cd-days'),
  cdHours: document.getElementById('cd-hours'),
  cdMins: document.getElementById('cd-mins'),
  cdSecs: document.getElementById('cd-secs'),
  midnightEnterBar: document.getElementById('midnight-enter-bar'),
  btnEnterMidnight: document.getElementById('btn-enter-midnight'),
  guestNameForm: document.getElementById('guest-name-form'),
  guestNameInput: document.getElementById('guest-name-input'),
  guestNameStatus: document.getElementById('guest-name-status'),
  guestNameSaved: document.getElementById('guest-name-saved'),
  guestSavedDisplay: document.getElementById('guest-saved-display'),
  btnEditGuestName: document.getElementById('btn-edit-guest-name'),
  skyLanternHint: document.getElementById('sky-lantern-hint'),
  btnReleaseLantern: document.getElementById('btn-release-lantern'),
  localhostPreviewBar: document.getElementById('localhost-preview-bar'),
  btnFastForward: document.getElementById('btn-fast-forward'),

  bloomCaption: document.getElementById('bloom-caption'),
  bloomCaptionText: document.getElementById('bloom-caption-text'),
  btnOpenLetterFallback: document.getElementById('btn-open-letter-fallback'),

  stageWish: document.getElementById('stage-wish'),
  btnDismissWish: document.getElementById('btn-dismiss-wish'),
  letterBotanical: document.getElementById('letter-botanical'),
  letterWaxSeal: document.getElementById('letter-wax-seal'),
  wishSeal: document.getElementById('wish-seal'),
  wishHeading: document.getElementById('wish-heading'),
  wishGreetingTo: document.getElementById('wish-greeting-to'),
  wishTitleSub: document.getElementById('wish-title-sub'),
  wishText: document.getElementById('wish-text'),
  wishSign: document.getElementById('wish-sign'),
  wishError: document.getElementById('wish-error'),
  btnCloseWish: document.getElementById('btn-close-wish'),

  stageGallery: document.getElementById('stage-gallery'),
  galleryMarqueeRow: document.getElementById('gallery-marquee-row'),
  btnToggleMarquee: document.getElementById('btn-toggle-marquee'),
  marqueeToggleIcon: document.getElementById('marquee-toggle-icon'),
  marqueeToggleLabel: document.getElementById('marquee-toggle-label'),
  btnCloseGallery: document.getElementById('btn-close-gallery'),
  photoLightbox: document.getElementById('photo-lightbox'),
  lightboxClose: document.getElementById('lightbox-close'),

  stageFortuneLixi: document.getElementById('stage-fortune-lixi'),
  revisitRitualBar: document.getElementById('revisit-ritual-bar'),
  tabRevisitFortune: document.getElementById('tab-revisit-fortune'),
  tabRevisitLixi: document.getElementById('tab-revisit-lixi'),
  btnDismissRitual: document.getElementById('btn-dismiss-ritual'),

  panelFortune: document.getElementById('panel-fortune'),
  fortuneShakerView: document.getElementById('fortune-shaker-view'),
  shakerDesc: document.getElementById('shaker-desc'),
  bambooShaker: document.getElementById('bamboo-shaker'),
  shakerSvgSlot: document.getElementById('shaker-svg-slot'),
  fortuneStatusLive: document.getElementById('fortune-status-live'),
  fortuneError: document.getElementById('fortune-error'),
  btnShakeFortune: document.getElementById('btn-shake-fortune'),
  btnEnableMotion: document.getElementById('btn-enable-motion'),

  fortuneResultView: document.getElementById('fortune-result-view'),
  ornTopLeft: document.getElementById('orn-top-left'),
  ornTopRight: document.getElementById('orn-top-right'),
  ornBottomLeft: document.getElementById('orn-bottom-left'),
  ornBottomRight: document.getElementById('orn-bottom-right'),
  fortuneNumber: document.getElementById('fortune-number'),
  fortuneRank: document.getElementById('fortune-rank'),
  fortuneTitle: document.getElementById('fortune-title'),
  fortunePoem: document.getElementById('fortune-poem'),
  fortuneSummary: document.getElementById('fortune-summary'),
  aspectCongDanh: document.getElementById('aspect-congdanh'),
  aspectTaiLoc: document.getElementById('aspect-tailoc'),
  aspectTinhDuyen: document.getElementById('aspect-tinhduyen'),
  aspectSucKhoe: document.getElementById('aspect-suckhoe'),
  fortuneAdvice: document.getElementById('fortune-advice'),
  fortuneColor: document.getElementById('fortune-color'),
  fortuneLuckyNum: document.getElementById('fortune-lucky-num'),
  btnGoLixi: document.getElementById('btn-go-lixi'),

  panelLixi: document.getElementById('panel-lixi'),
  lixiPickView: document.getElementById('lixi-pick-view'),
  envelopeGrid: document.getElementById('envelope-grid'),
  lixiStatusLive: document.getElementById('lixi-status-live'),
  lixiError: document.getElementById('lixi-error'),
  lixiResultView: document.getElementById('lixi-result-view'),
  lixiPreviewStrip: document.getElementById('lixi-preview-strip'),
  lixiAmount: document.getElementById('lixi-amount'),
  lixiBlessing: document.getElementById('lixi-blessing'),
  lixiTicketCode: document.getElementById('lixi-ticket-code'),
  lixiNote: document.getElementById('lixi-note'),
  btnGoFinale: document.getElementById('btn-go-finale'),

  stageFinale: document.getElementById('stage-finale'),
  finalePersonalMsg: document.getElementById('finale-personal-msg'),
  finaleTapHint: document.getElementById('finale-tap-hint'),
  btnReopenWish: document.getElementById('btn-reopen-wish'),
  btnReopenGallery: document.getElementById('btn-reopen-gallery'),
  btnReopenFortune: document.getElementById('btn-reopen-fortune'),
  btnLaunchFirework: document.getElementById('btn-launch-firework'),
  btnDownloadPostcard: document.getElementById('btn-download-postcard'),
  downloadPostcardLabel: document.getElementById('download-postcard-label')
};

const audio = new TetAudioEngine();
const scene = new FolkScene(els.canvas, {
  onFireworkBurst: () => audio.playFireworkBurst(),
  onDarkTreeReady: () => {
    if (state.stage === 'bloom-dark') {
      showStage('letter-waiting');
    }
  },
  onAwakeningReady: () => {
    if (state.stage === 'awakening') {
      // Let user savor the full newly-awakened blooming spring dawn for ~850ms before opening the Letter!
      state.awakeningWishTimerId = setTimeout(() => {
        if (state.stage === 'awakening') {
          enterWishStage();
        }
      }, state.reducedMotion ? 120 : 850);
    }
  },
  onAnchorChange: (anchor) => {
    syncTreeLetterPosition(anchor);
  }
});
const gallery = new PhotoGallery(els.stageGallery, els.photoLightbox);

function announce(message) {
  if (!els.srAnnouncer) return;
  els.srAnnouncer.textContent = '';
  requestAnimationFrame(() => {
    els.srAnnouncer.textContent = message;
  });
}

function syncTreeLetterPosition(anchor) {
  if (!anchor) return;
  els.btnTreeLetter.style.setProperty('--letter-x', `${anchor.x}px`);
  els.btnTreeLetter.style.setProperty('--letter-y', `${anchor.y}px`);
  els.btnTreeLetter.style.setProperty('--letter-scale', String(Math.max(0.84, Math.min(1.12, anchor.scale))));
}

function mountHandcraftedArtworks() {
  els.treeLetterArt.innerHTML = TREE_LETTER_SVG;
  els.letterBotanical.innerHTML = LETTER_BOTANICAL_SVG;
  els.letterWaxSeal.innerHTML = WAX_SEAL_SVG;
  els.shakerSvgSlot.innerHTML = SHAKER_SVG;

  if (FORTUNE_ORNAMENTS) {
    els.ornTopLeft.innerHTML = FORTUNE_ORNAMENTS.topLeft || '';
    els.ornTopRight.innerHTML = FORTUNE_ORNAMENTS.topRight || '';
    els.ornBottomLeft.innerHTML = FORTUNE_ORNAMENTS.bottomLeft || '';
    els.ornBottomRight.innerHTML = FORTUNE_ORNAMENTS.bottomRight || '';
  }

  els.btnDismissWish.innerHTML = ICONS.close;
  els.lightboxClose.innerHTML = ICONS.close;
  els.btnDismissRitual.innerHTML = ICONS.close;

  document.querySelectorAll('[data-icon]').forEach((slot) => {
    const key = slot.getAttribute('data-icon');
    if (key && ICONS[key]) slot.innerHTML = ICONS[key];
  });

  updateSoundButtonUI();
  updateMarqueeToggleUI();
}

function apiHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (state.demoActivated) headers['X-Preview-Demo'] = '1';
  if (state.previewSecret) headers['X-Preview-Secret'] = state.previewSecret;
  return headers;
}

function apiUrl(base) {
  const url = new URL(base, window.location.origin);
  if (initialGuestTo && base === '/api/session') url.searchParams.set('to', initialGuestTo);
  return url.toString();
}

async function fetchJson(path, options = {}) {
  const res = await fetch(apiUrl(path), {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...apiHeaders(),
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function formatPad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function updateSoundButtonUI() {
  els.soundIcon.innerHTML = audio.enabled ? ICONS.soundOn : ICONS.soundOff;
  els.soundLabel.textContent = audio.enabled ? 'Đang phát' : 'Bật tiếng';
  els.btnSound.classList.toggle('sound-on', audio.enabled);
  els.btnSound.setAttribute('aria-pressed', String(audio.enabled));
}

function updateMarqueeToggleUI() {
  els.marqueeToggleIcon.innerHTML = state.marqueePaused ? ICONS.play : ICONS.pause;
  els.marqueeToggleLabel.textContent = state.marqueePaused ? 'Chạy tiếp' : 'Tạm dừng';
  els.btnToggleMarquee.setAttribute('aria-pressed', String(state.marqueePaused));
  els.galleryMarqueeRow.classList.toggle('is-paused', state.marqueePaused);
}

function setBackgroundInert(isModalOpen) {
  const bgNodes = [els.canvas, els.btnTreeLetter, els.stageFinale, els.stageGallery];
  bgNodes.forEach((node) => {
    if (!node) return;
    if (isModalOpen) node.setAttribute('inert', '');
    else node.removeAttribute('inert');
  });
}

function clearStageTimers() {
  if (state.letterFallbackTimerId) {
    clearTimeout(state.letterFallbackTimerId);
    state.letterFallbackTimerId = null;
  }
  if (state.awakeningWishTimerId) {
    clearTimeout(state.awakeningWishTimerId);
    state.awakeningWishTimerId = null;
  }
  if (state.finaleHintTimerId) {
    clearTimeout(state.finaleHintTimerId);
    state.finaleHintTimerId = null;
  }
}

function hideAllStages() {
  clearStageTimers();
  setBackgroundInert(false);
  els.stageCountdown.classList.add('hidden');
  els.bloomCaption.classList.add('hidden');
  els.btnOpenLetterFallback.classList.add('hidden');
  els.btnTreeLetter.classList.add('hidden');
  els.stageWish.classList.add('hidden');
  els.stageGallery.classList.add('hidden');
  els.stageFortuneLixi.classList.add('hidden');
  els.stageFinale.classList.add('hidden');
  els.springBanner.classList.add('hidden');
  els.canvas.classList.remove('canvas-clickable');
}

function showStage(nextStage, opts = {}) {
  state.stage = nextStage;
  document.body.className = `stage-${nextStage}`;
  hideAllStages();

  if (nextStage === 'countdown') {
    scene.setMode('countdown', { instant: Boolean(opts.instant) });
    els.canvas.classList.add('canvas-clickable');
    els.stageCountdown.classList.remove('hidden');
    startCountdownTick();
  } else if (nextStage === 'bloom-dark') {
    // Stage 2A: STILL DARK & DESOLATE WINTER NIGHT while bare Kapok tree rises! (Req #4)
    stopCountdownTick();
    els.bloomCaptionText.textContent = 'Đêm đông tĩnh lặng — Gốc Hoa Gạo cổ thụ đang vươn cành giữa sương đêm…';
    els.bloomCaption.classList.remove('hidden');
    scene.setMode('bloom-dark', { instant: false });
  } else if (nextStage === 'letter-waiting') {
    // Stage 2B: STILL DARK! Tilted Letter glows brightly in a golden beacon aura under the roots! (Req #4 & #5)
    scene.setLetterVisible(true);
    syncTreeLetterPosition(scene.getLetterAnchor());
    els.btnTreeLetter.classList.remove('hidden');
    els.bloomCaptionText.textContent = 'Một lá thư đang phát sáng dưới gốc Hoa Gạo — chạm vào lá thư để đón bình minh Xuân 2027';
    els.bloomCaption.classList.remove('hidden');
    audio.playPaperRustle();
    announce('Một phong thư đang phát sáng dưới gốc cây Hoa Gạo trong đêm tối. Hãy bấm vào lá thư để đánh thức mùa Xuân.');

    state.letterFallbackTimerId = setTimeout(() => {
      if (state.stage === 'letter-waiting') {
        els.btnOpenLetterFallback.classList.remove('hidden');
      }
    }, 7000);
  } else if (nextStage === 'awakening') {
    // Stage 2C: User clicked glowing Letter! Night bursts into golden Spring sunrise + flowers + ducks + frogs!
    audio.playMidnightGong();
    els.springBanner.classList.remove('hidden');
    els.bloomCaptionText.textContent = 'Bình minh bừng sáng — Hoa Gạo, Hoa Đào, Hoa Mai đồng loạt đua sắc đón Xuân 2027!';
    els.bloomCaption.classList.remove('hidden');
    scene.setMode('awakening', { instant: false });
  } else if (nextStage === 'wish') {
    scene.setMode('spring', { instant: Boolean(opts.instant) });
    scene.setLetterVisible(false);
    els.springBanner.classList.remove('hidden');
    els.stageWish.classList.remove('hidden');
    els.btnDismissWish.classList.toggle('hidden', !state.revisitMode);
    setBackgroundInert(true);
    audio.playPaperRustle();
    els.wishHeading.focus();
  } else if (nextStage === 'gallery') {
    scene.setMode('spring', { instant: Boolean(opts.instant) });
    scene.setLetterVisible(false);
    els.springBanner.classList.remove('hidden');
    els.stageGallery.classList.remove('hidden');
    els.btnCloseGallery.textContent = state.revisitMode
      ? 'Quay Lại Đêm Pháo Hoa 2027 →'
      : 'Đóng Ảnh & Gieo Quẻ Đầu Xuân →';
  } else if (nextStage === 'fortune') {
    scene.setMode('spring', { instant: Boolean(opts.instant) });
    scene.setLetterVisible(false);
    els.springBanner.classList.remove('hidden');
    els.stageFortuneLixi.classList.remove('hidden');
    els.panelFortune.classList.remove('hidden');
    els.panelLixi.classList.add('hidden');
    syncRevisitRitualTabs('fortune');
    setBackgroundInert(true);
    renderFortunePanel();
  } else if (nextStage === 'lixi') {
    scene.setMode('spring', { instant: Boolean(opts.instant) });
    scene.setLetterVisible(false);
    els.springBanner.classList.remove('hidden');
    els.stageFortuneLixi.classList.remove('hidden');
    els.panelFortune.classList.add('hidden');
    els.panelLixi.classList.remove('hidden');
    syncRevisitRitualTabs('lixi');
    setBackgroundInert(true);
    renderLixiPanel();
  } else if (nextStage === 'finale') {
    state.revisitMode = true;
    scene.setMode('finale', { instant: Boolean(opts.instant) });
    els.canvas.classList.add('canvas-clickable');
    els.stageFinale.classList.remove('hidden');
    els.finaleTapHint.classList.remove('is-faded');
    updateFinaleMessage();
    state.finaleHintTimerId = setTimeout(() => {
      if (state.stage === 'finale') els.finaleTapHint.classList.add('is-faded');
    }, 6800);
  }
}

function syncRevisitRitualTabs(activeTab) {
  const showBar = state.revisitMode && Boolean(state.session?.fortune || state.session?.lixi);
  els.revisitRitualBar.classList.toggle('hidden', !showBar);
  if (!showBar) return;
  const isFortune = activeTab === 'fortune';
  els.tabRevisitFortune.classList.toggle('is-active', isFortune);
  els.tabRevisitFortune.setAttribute('aria-selected', String(isFortune));
  els.tabRevisitLixi.classList.toggle('is-active', !isFortune);
  els.tabRevisitLixi.setAttribute('aria-selected', String(!isFortune));
}

function startCountdownTick() {
  stopCountdownTick();
  const renderTick = () => {
    if (!state.config) return;
    const nowServerMs = state.serverSyncNowMs + (performance.now() - state.serverSyncPerfMs);
    const diffMs = state.config.targetMs - nowServerMs;
    if (!Number.isFinite(diffMs) || diffMs <= 0) {
      els.cdDays.textContent = '00';
      els.cdHours.textContent = '00';
      els.cdMins.textContent = '00';
      els.cdSecs.textContent = '00';
      stopCountdownTick();
      // Reveal inviting click-to-continue button when countdown reaches 00:00:00 (Req #4!)
      els.midnightEnterBar.classList.remove('hidden');
      els.countdownTargetLabel.textContent = 'Đã điểm 00:00:00 Giao Thừa Đinh Mùi 2027!';
      return;
    }

    const totalSec = Math.ceil(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    els.cdDays.textContent = formatPad(days);
    els.cdHours.textContent = formatPad(hours);
    els.cdMins.textContent = formatPad(mins);
    els.cdSecs.textContent = formatPad(secs);
  };

  renderTick();
  state.countdownTimerId = setInterval(renderTick, 250);
}

function stopCountdownTick() {
  if (state.countdownTimerId) {
    clearInterval(state.countdownTimerId);
    state.countdownTimerId = null;
  }
}

function updateGuestNameUI(name) {
  const clean = (name || '').trim();
  if (clean) {
    els.guestSavedDisplay.textContent = clean;
    els.guestNameForm.classList.add('hidden');
    els.guestNameSaved.classList.remove('hidden');
  } else {
    els.guestNameForm.classList.remove('hidden');
    els.guestNameSaved.classList.add('hidden');
  }
}

function onClickGlowingTreeLetter() {
  if (state.stage !== 'letter-waiting') return;
  audio.playPaperRustle();
  showStage('awakening');
}

async function enterWishStage() {
  state.wishLoadFailed = false;
  els.wishError.classList.add('hidden');
  try {
    if (!state.session?.wish) {
      const res = await fetchJson('/api/wish/draw', { method: 'POST', body: '{}' });
      state.session.wish = res.wish;
    }
    renderWishModal(state.session.wish);
    showStage('wish');
  } catch (err) {
    console.error('Could not draw wish:', err);
    state.wishLoadFailed = true;
    els.wishGreetingTo.textContent = 'Đang chờ kết nối Giao Thừa…';
    els.wishTitleSub.textContent = 'Chưa tải được bức thư xuân';
    els.wishText.textContent = 'Đường truyền vừa chậm một nhịp. Cậu bấm nút bên dưới để mở lại bức thư nhé.';
    els.wishError.textContent = err.message || 'Lỗi kết nối máy chủ.';
    els.wishError.classList.remove('hidden');
    els.btnCloseWish.textContent = 'Thử Mở Lại Thư';
    showStage('wish');
  }
}

function renderWishModal(wish) {
  const name = state.session?.guestName;
  els.wishGreetingTo.textContent = name ? `Gửi ${name} thân mến,` : 'Gửi bạn hiền,';
  els.wishSeal.textContent = wish.seal || 'Bình An';
  els.wishTitleSub.textContent = `Thư chúc số ${String(wish.id).padStart(2, '0')} / 13 · ${wish.title}`;
  els.wishText.textContent = wish.text;
  els.wishSign.textContent = `— Gửi từ ${state.config?.hostName || 'Selina'} · Mùng Một Tết Đinh Mùi 2027`;
  els.btnCloseWish.textContent = state.revisitMode ? 'Gấp Thư & Quay Lại Pháo Hoa' : 'Gấp Thư & Xem Ảnh Kỷ Niệm →';
}

/* ==========================================================================
   STAGE 5A: Slower, Suspenseful 3.9s Temple Fortune Ritual (Req #10!)
   ========================================================================== */
function renderFortunePanel() {
  const f = state.session?.fortune;
  els.fortuneError.classList.add('hidden');
  els.fortuneStatusLive.textContent = '';

  if (f) {
    els.fortuneShakerView.classList.add('hidden');
    els.fortuneResultView.classList.remove('hidden');
    els.fortuneNumber.textContent = `QUẺ SỐ ${String(f.number).padStart(2, '0')}`;
    els.fortuneRank.textContent = f.rank;
    els.fortuneRank.className = `temple-rank-stamp tier-${f.tier || 'thuong-cat'}`;
    els.fortuneTitle.textContent = f.title;

    els.fortunePoem.innerHTML = '';
    (f.poem || []).forEach((line, i) => {
      els.fortunePoem.appendChild(document.createTextNode(line));
      if (i < f.poem.length - 1) els.fortunePoem.appendChild(document.createElement('br'));
    });

    els.fortuneSummary.textContent = f.summary;
    els.aspectCongDanh.textContent = f.aspects?.congDanh || '';
    els.aspectTaiLoc.textContent = f.aspects?.taiLoc || '';
    els.aspectTinhDuyen.textContent = f.aspects?.tinhDuyen || '';
    els.aspectSucKhoe.textContent = f.aspects?.sucKhoe || '';
    els.fortuneAdvice.textContent = f.advice || '';
    els.fortuneColor.textContent = f.luckyColor || '';
    els.fortuneLuckyNum.textContent = f.luckyNumber || '';

    els.btnGoLixi.textContent = state.session?.lixi
      ? 'Xem Phiếu Lộc Lì Xì Của Cậu →'
      : 'Thỉnh Lộc Xuân · Rút Bao Lì Xì →';
    els.fortuneTitle.focus();
  } else {
    els.fortuneShakerView.classList.remove('hidden');
    els.fortuneResultView.classList.add('hidden');
    els.bambooShaker.classList.remove('shaking', 'crescendo', 'slip-ejected');
    els.btnShakeFortune.focus();
  }
}

async function triggerFortuneShake() {
  if (state.shakingInProgress || state.session?.fortune) return;
  state.shakingInProgress = true;
  els.fortuneError.classList.add('hidden');
  els.btnShakeFortune.disabled = true;

  // Beat 1A: Calm rhythmic rattle start
  els.fortuneStatusLive.textContent = 'Đang thành tâm lắc ống xăm cầu duyên đầu xuân…';
  els.bambooShaker.classList.add('shaking');
  audio.playBambooRattle();
  navigator.vibrate?.([22, 48, 26, 48]);

  // Deliberate, suspenseful 4.1s fortune ritual pacing (Req #10)
  const beat1AMs = 1300;
  const beat1BMs = 1300;
  const beat2Ms = 1500;

  try {
    const drawPromise = fetchJson('/api/fortune/draw', { method: 'POST', body: '{}' });

    await new Promise((resolve) => setTimeout(resolve, beat1AMs));

    // Beat 1B: Crescendo suspenseful rattle!
    els.bambooShaker.classList.add('crescendo');
    els.fortuneStatusLive.textContent = 'Các thẻ xăm đang chuyển mình… sắp lộ diện quẻ của cậu!';
    audio.playBambooRattle();
    navigator.vibrate?.([28, 36, 32, 36, 40]);

    const [res] = await Promise.all([
      drawPromise,
      new Promise((resolve) => setTimeout(resolve, beat1BMs))
    ]);

    // Beat 2: Slow-motion luminous bamboo slip ejection & suspenseful hold!
    els.bambooShaker.classList.remove('shaking', 'crescendo');
    const slipText = document.getElementById('drawn-slip-number');
    if (slipText) {
      slipText.textContent = `Số ${String(res.fortune.number).padStart(2, '0')}`;
    }
    els.bambooShaker.classList.add('slip-ejected');
    els.fortuneStatusLive.textContent = `Đã thỉnh được Thẻ Xăm Số ${String(res.fortune.number).padStart(2, '0')} — Đang mở lá sớ…`;
    audio.playLuckyReveal();
    navigator.vibrate?.(65);

    await new Promise((resolve) => setTimeout(resolve, beat2Ms));

    // Beat 3: Unroll the Decorated Temple Manuscript
    state.session.fortune = res.fortune;
    renderFortunePanel();
    announce(`Bạn nhận được Quẻ số ${res.fortune.number}: ${res.fortune.title}, hạng ${res.fortune.rank}.`);
  } catch (err) {
    console.error('Fortune draw error:', err);
    els.bambooShaker.classList.remove('shaking', 'crescendo', 'slip-ejected');
    els.fortuneStatusLive.textContent = '';
    els.fortuneError.textContent = `Kết nối hơi chậm nên thẻ xăm chưa kịp rơi (${err.message}). Hãy bấm thử lại nhé!`;
    els.fortuneError.classList.remove('hidden');
  } finally {
    els.btnShakeFortune.disabled = false;
    state.shakingInProgress = false;
  }
}

/* ==========================================================================
   STAGE 5B: Zero-Conflict Stationary-Slot Fan Spread of 6 Envelopes (Req #12!)
   ========================================================================== */
function buildEnvelopeFan() {
  els.envelopeGrid.innerHTML = '';
  LIXI_ENVELOPES.forEach((env, idx) => {
    const arcD = FAN_ARC_DESKTOP[idx] || { rot: 0, y: 0 };
    const arcM = FAN_ARC_MOBILE[idx] || { rot: 0, y: 0 };

    // Stationary hitbox slot guarantees zero edge hover oscillation!
    const slotBtn = document.createElement('button');
    slotBtn.type = 'button';
    slotBtn.className = 'lixi-slot';
    slotBtn.dataset.index = String(idx);
    slotBtn.setAttribute('aria-label', `Chọn bao lì xì số ${idx + 1}: ${env.word} — họa tiết ${env.motifName}`);

    const card = document.createElement('span');
    card.className = 'lixi-envelope';
    card.style.setProperty('--env-bg', env.gradient);
    card.style.setProperty('--fan-rot', `${arcD.rot}deg`);
    card.style.setProperty('--fan-y', `${arcD.y}px`);
    card.style.setProperty('--mobile-rot', `${arcM.rot}deg`);
    card.style.setProperty('--mobile-y', `${arcM.y}px`);

    card.innerHTML = `
      <span class="envelope-flap" aria-hidden="true"><span class="envelope-clasp"></span></span>
      <span class="envelope-art" aria-hidden="true">${env.svgArt}</span>
      <span class="envelope-word">${env.word}</span>
    `;

    slotBtn.appendChild(card);
    slotBtn.addEventListener('click', () => drawLixiEnvelope(idx, slotBtn));
    els.envelopeGrid.appendChild(slotBtn);
  });
}

function renderLixiPanel() {
  const lixi = state.session?.lixi;
  els.lixiError.classList.add('hidden');
  els.lixiStatusLive.textContent = '';

  if (lixi) {
    els.lixiPickView.classList.add('hidden');
    els.lixiResultView.classList.remove('hidden');
    els.lixiAmount.textContent = lixi.label;
    els.lixiBlessing.textContent = lixi.blessing;
    els.lixiTicketCode.textContent = lixi.ticketCode;
    els.lixiPreviewStrip.classList.toggle('hidden', !lixi.isPreview);
    els.lixiNote.textContent = lixi.isPreview
      ? 'Đang ở chế độ xem thử trước giao thừa — mã DEMO dùng để test. Khi Tết chính thức, chụp phiếu này & bấm nút Facebook trên để nhận lì xì nhé!'
      : 'Chụp màn hình phiếu lộc này và bấm nút trên để nhắn Facebook liên hệ trực tiếp nhận lì xì cho tiện và an toàn nhé!';
    els.btnGoFinale.textContent = state.revisitMode
      ? 'Quay Lại Đêm Hội Pháo Hoa 2027 →'
      : 'Mở Đêm Hội Pháo Hoa 2027 →';
    els.lixiAmount.focus();
  } else {
    els.lixiPickView.classList.remove('hidden');
    els.lixiResultView.classList.add('hidden');
    els.envelopeGrid.querySelectorAll('.lixi-slot').forEach((b) => {
      b.disabled = false;
      b.classList.remove('is-chosen', 'is-dimmed', 'is-unsealing');
    });
  }
}

async function drawLixiEnvelope(envelopeIndex, clickedSlot) {
  if (state.lixiDrawing || state.session?.lixi) return;
  state.lixiDrawing = true;
  els.lixiError.classList.add('hidden');
  els.lixiStatusLive.textContent = 'Đang mở niêm phong bao lì xì…';
  audio.playPaperRustle();

  const allSlots = Array.from(els.envelopeGrid.querySelectorAll('.lixi-slot'));
  allSlots.forEach((s) => {
    s.disabled = true;
    if (s === clickedSlot) s.classList.add('is-chosen');
    else s.classList.add('is-dimmed');
  });

  const beat1Ms = state.reducedMotion ? 80 : 380;
  const beat2Ms = state.reducedMotion ? 80 : 580;

  try {
    const drawPromise = fetchJson('/api/lixi/draw', {
      method: 'POST',
      body: JSON.stringify({ envelopeIndex })
    });

    await new Promise((resolve) => setTimeout(resolve, beat1Ms));

    clickedSlot.classList.add('is-unsealing');
    audio.playPaperRustle();

    const [res] = await Promise.all([
      drawPromise,
      new Promise((resolve) => setTimeout(resolve, beat2Ms))
    ]);

    state.session.lixi = res.lixi;
    audio.playLuckyReveal();
    navigator.vibrate?.([35, 30, 50]);
    renderLixiPanel();
    if (res.ipBlocked) {
      els.lixiNote.textContent = 'Mạng Wi-Fi này đã rút 1 lần rồi — giữ nguyên phiếu lộc ban đầu và nhắn Facebook để nhận nhé!';
    }
    announce(`Chúc mừng bạn rút được bao lì xì ${res.lixi.label}.`);
  } catch (err) {
    console.error('Lì xì draw error:', err);
    allSlots.forEach((s) => {
      s.disabled = false;
      s.classList.remove('is-chosen', 'is-dimmed', 'is-unsealing');
    });
    els.lixiStatusLive.textContent = '';
    els.lixiError.textContent = `Không mở được bao lì xì lúc này (${err.message}). Chạm thử lại nhé!`;
    els.lixiError.classList.remove('hidden');
  } finally {
    state.lixiDrawing = false;
  }
}

function updateFinaleMessage() {
  const parts = [];
  if (state.session?.guestName) {
    parts.push(`Chúc ${state.session.guestName} năm Đinh Mùi Vạn Sự Như Ý`);
  } else {
    parts.push('Vạn Sự Như Ý · An Khang Thịnh Vượng');
  }
  if (state.session?.lixi) {
    parts.push(`Lộc đầu xuân: ${state.session.lixi.label} (${state.session.lixi.ticketCode})`);
  }
  els.finalePersonalMsg.textContent = parts.join(' · ');
}

function setupMobileMotion() {
  const supportsMotion = typeof window.DeviceMotionEvent !== 'undefined';
  const needsIosPerm = supportsMotion && typeof window.DeviceMotionEvent.requestPermission === 'function';

  if (supportsMotion && !needsIosPerm) {
    els.shakerDesc.textContent = 'Thành tâm nghĩ về điều cậu mong ước năm mới, bấm ống xăm hoặc lắc nhẹ điện thoại để gieo quẻ.';
  } else if (needsIosPerm) {
    els.btnEnableMotion.classList.remove('hidden');
  }

  let lastShakeTime = 0;
  window.addEventListener('devicemotion', (event) => {
    if (state.stage !== 'fortune' || state.session?.fortune || state.shakingInProgress) return;
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;
    const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
    const now = Date.now();
    if (mag > 21 && now - lastShakeTime > 1200) {
      lastShakeTime = now;
      triggerFortuneShake();
    }
  });
}

function bindEvents() {
  els.canvas.addEventListener('click', (e) => {
    const action = scene.handleCanvasClick(e.clientX, e.clientY);
    if (action === 'lantern') {
      audio.playLanternChime();
      state.lanternsReleased += 1;
      els.skyLanternHint.textContent = `${state.lanternsReleased} đèn trời ước nguyện đang bay lên bầu trời đêm`;
    } else if (action === 'firework') {
      state.userFireworksLaunched += 1;
      if (state.userFireworksLaunched >= 2) {
        els.finaleTapHint.classList.add('is-faded');
      }
    }
  });

  els.btnReleaseLantern.addEventListener('click', () => {
    const x = window.innerWidth * (0.16 + Math.random() * 0.68);
    const y = window.innerHeight * (0.28 + Math.random() * 0.28);
    scene.spawnSkyLantern(x, y);
    audio.playLanternChime();
    state.lanternsReleased += 1;
    els.skyLanternHint.textContent = `${state.lanternsReleased} đèn trời ước nguyện đang bay lên bầu trời đêm`;
  });

  els.btnSound.addEventListener('click', () => {
    audio.toggle();
    updateSoundButtonUI();
  });

  els.guestNameForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = els.guestNameInput.value.trim();
    try {
      const updated = await fetchJson('/api/guest-name', {
        method: 'POST',
        body: JSON.stringify({ name })
      });
      state.session = { ...state.session, ...updated };
      if (name) {
        els.guestNameStatus.textContent = `Đã lưu tên "${name}" — lá thư xuân sẽ gọi đúng tên cậu!`;
        updateGuestNameUI(name);
      } else {
        els.guestNameStatus.textContent = 'Đã xóa tên hiển thị.';
      }
    } catch {
      els.guestNameStatus.textContent = 'Không lưu được tên lúc này, cậu thử lại nhé!';
    }
  });

  els.btnEditGuestName.addEventListener('click', () => {
    els.guestNameSaved.classList.add('hidden');
    els.guestNameForm.classList.remove('hidden');
    els.guestNameInput.focus();
  });

  // Countdown reached 00:00:00 -> User clicks to enter Stage 2 (Dark Desolate Scene!)
  els.btnEnterMidnight.addEventListener('click', () => showStage('bloom-dark'));

  // Localhost preview fast-forward & replay -> enters Stage 2A Dark Scene!
  els.btnFastForward.addEventListener('click', () => {
    state.demoActivated = true;
    els.demoBadge.classList.remove('hidden');
    showStage('bloom-dark');
  });

  els.btnReplayBloom.addEventListener('click', () => {
    state.revisitMode = false;
    showStage('bloom-dark');
  });

  // Clicking the Glowing Tilted Letter in the Dark -> AWAKENS THE ENTIRE SPRING WORLD!
  els.btnTreeLetter.addEventListener('click', onClickGlowingTreeLetter);
  els.btnOpenLetterFallback.addEventListener('click', onClickGlowingTreeLetter);

  els.btnCloseWish.addEventListener('click', () => {
    if (state.wishLoadFailed) {
      enterWishStage();
      return;
    }
    audio.playPaperRustle();
    if (state.revisitMode) showStage('finale');
    else showStage('gallery');
  });

  els.btnDismissWish.addEventListener('click', () => {
    if (state.revisitMode) showStage('finale');
  });

  els.btnToggleMarquee.addEventListener('click', () => {
    state.marqueePaused = !state.marqueePaused;
    updateMarqueeToggleUI();
  });

  els.btnCloseGallery.addEventListener('click', () => {
    audio.playPaperRustle();
    if (state.revisitMode) showStage('finale');
    else showStage('fortune');
  });

  els.btnShakeFortune.addEventListener('click', triggerFortuneShake);
  els.bambooShaker.addEventListener('click', triggerFortuneShake);

  els.btnEnableMotion.addEventListener('click', async () => {
    try {
      const perm = await window.DeviceMotionEvent.requestPermission();
      if (perm === 'granted') {
        els.btnEnableMotion.classList.add('hidden');
        els.shakerDesc.textContent = 'Đã bật cảm biến lắc! Hãy lắc nhẹ điện thoại hoặc bấm nút bên dưới để gieo quẻ.';
      }
    } catch {
      els.btnEnableMotion.classList.add('hidden');
    }
  });

  document.querySelectorAll('.aspect-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-aspect');
      document.querySelectorAll('.aspect-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('#temple-ledger .ledger-row').forEach((row) => {
        row.classList.toggle('is-mobile-active', row.getAttribute('data-aspect') === key);
      });
    });
  });

  els.btnGoLixi.addEventListener('click', () => {
    audio.playPaperRustle();
    showStage('lixi');
  });

  els.btnGoFinale.addEventListener('click', () => {
    audio.playMidnightGong();
    showStage('finale');
  });

  els.tabRevisitFortune.addEventListener('click', () => showStage('fortune'));
  els.tabRevisitLixi.addEventListener('click', () => showStage('lixi'));
  els.btnDismissRitual.addEventListener('click', () => {
    if (state.revisitMode) showStage('finale');
  });

  els.btnReopenWish.addEventListener('click', () => {
    if (state.session?.wish) {
      renderWishModal(state.session.wish);
      showStage('wish');
    } else {
      enterWishStage();
    }
  });

  els.btnReopenGallery.addEventListener('click', () => showStage('gallery'));
  els.btnReopenFortune.addEventListener('click', () => showStage('fortune'));

  els.btnLaunchFirework.addEventListener('click', () => {
    scene.fireworks.launchRandom();
    scene.fireworks.launchRandom();
    els.finaleTapHint.classList.add('is-faded');
  });

  els.btnDownloadPostcard.addEventListener('click', async () => {
    els.downloadPostcardLabel.textContent = 'Đang tạo…';
    try {
      await downloadSouvenirPostcard({
        guestName: state.session?.guestName || '',
        hostName: state.config?.hostName || 'Selina',
        wish: state.session?.wish,
        fortune: state.session?.fortune,
        lixi: state.session?.lixi
      });
      els.downloadPostcardLabel.textContent = 'Đã lưu thiệp';
      announce('Đã tải xuống Thiệp Kỷ Niệm Tết 2027.');
      setTimeout(() => {
        els.downloadPostcardLabel.textContent = 'Lưu thiệp';
      }, 2400);
    } catch {
      els.downloadPostcardLabel.textContent = 'Lưu thiệp';
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!els.photoLightbox.classList.contains('hidden')) return;
    if (state.revisitMode && (state.stage === 'wish' || state.stage === 'fortune' || state.stage === 'lixi')) {
      showStage('finale');
    }
  });

  setupMobileMotion();
}

async function bootstrap() {
  mountHandcraftedArtworks();
  buildEnvelopeFan();
  bindEvents();
  scene.start();

  try {
    const t0 = performance.now();
    const timeInfo = await fetchJson('/api/time');
    const t1 = performance.now();
    const [session, photoRes] = await Promise.all([
      fetchJson('/api/session'),
      fetchJson('/api/photos')
    ]);

    state.config = timeInfo;
    state.session = session;
    state.photos = photoRes.photos || [];
    state.serverSyncNowMs = timeInfo.serverNowMs + (t1 - t0) / 2;
    state.serverSyncPerfMs = t1;

    document.title = timeInfo.siteTitle || document.title;
    els.countdownTargetLabel.textContent = timeInfo.targetLabel || 'Giao Thừa Tết Nguyên Đán Đinh Mùi 2027';
    if (session.guestName) {
      els.guestNameInput.value = session.guestName;
      updateGuestNameUI(session.guestName);
    }

    audio.configure({ hasCustomMusic: Boolean(timeInfo.hasCustomMusic) });
    gallery.setPhotos(state.photos, timeInfo.gallerySpeedSeconds || 42);

    if (timeInfo.isDirectLocalhost) {
      els.localhostPreviewBar.classList.remove('hidden');
    }
    if (timeInfo.previewAuthorized) {
      state.demoActivated = true;
      els.demoBadge.classList.remove('hidden');
    }

    if (timeInfo.isUnlocked) {
      if (!timeInfo.isPreviewOnly && session.lixi) {
        showStage('finale', { instant: true });
      } else {
        showStage('bloom-dark');
      }
    } else {
      showStage('countdown', { instant: true });
    }
  } catch (err) {
    console.error('Bootstrap error:', err);
    els.countdownTargetLabel.textContent = 'Không kết nối được máy chủ local. Kiểm tra lại server nhé!';
  }
}

bootstrap();
