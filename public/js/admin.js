const FETCH_TIMEOUT_MS = 10_000;

const DEFAULT_LIXI_TIERS = [
  { amount: 5000, weight: 15, label: '5.000đ' },
  { amount: 10000, weight: 35, label: '10.000đ' },
  { amount: 20000, weight: 35, label: '20.000đ' },
  { amount: 50000, weight: 15, label: '50.000đ' }
];

let latestOverview = null;
let wishesInitialized = false;

function formatVnd(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
}

function setStatus(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const timerId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      }
    });

    const rawText = await res.text();
    let data = null;
    let parseError = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch (err) {
        parseError = err;
      }
    }

    if (!res.ok) {
      const msg = (data && typeof data.error === 'string' && data.error) || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    if (parseError || data === null) {
      throw new Error('Phản hồi máy chủ không đúng định dạng JSON.');
    }

    return data;
  } catch (err) {
    if (timedOut) {
      throw new Error('Hết thời gian kết nối tới máy chủ.');
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }
}

async function fetchOverview() {
  try {
    return await fetchJson('/api/admin/overview');
  } catch (err) {
    if (err.status === 403) {
      throw new Error(err.message || 'Không có quyền truy cập trang /admin.');
    }
    throw err;
  }
}

function renderTierPills(lixiTiers, tierCounts = {}) {
  const row = document.getElementById('tier-row');
  const tiers = Array.isArray(lixiTiers) && lixiTiers.length > 0 ? lixiTiers : DEFAULT_LIXI_TIERS;
  const maxAmount = Math.max(...tiers.map((t) => Number(t.amount) || 0));

  row.innerHTML = '';
  for (const tier of tiers) {
    const amount = Number(tier.amount);
    const pill = document.createElement('div');
    pill.className = 'tier-pill';
    if (amount === maxAmount && maxAmount > 0) {
      pill.classList.add('highlight');
    }

    const labelText = tier.label || formatVnd(amount);
    const weightPart = Number.isFinite(Number(tier.weight)) ? ` (${tier.weight}%)` : '';
    pill.appendChild(document.createTextNode(`${labelText}${weightPart}: `));

    const strong = document.createElement('strong');
    strong.id = `tier-${amount}`;
    strong.textContent = String(tierCounts[amount] || 0);
    pill.appendChild(strong);
    row.appendChild(pill);
  }
}

function syncConfigForm(config) {
  if (!config) return;
  document.getElementById('cfg-siteTitle').value = config.siteTitle || '';
  document.getElementById('cfg-targetIso').value = config.targetIso || '';
  document.getElementById('cfg-targetLabel').value = config.targetLabel || '';
  document.getElementById('cfg-hostName').value = config.hostName || '';
  document.getElementById('cfg-contactUrl').value = config.contactUrl || '';
  document.getElementById('cfg-gallerySpeedSeconds').value = String(config.gallerySpeedSeconds ?? 42);
  document.getElementById('cfg-previewSecret').value = config.previewSecret || '';
  document.getElementById('cfg-forceUnlocked').checked = Boolean(config.forceUnlocked);
  document.getElementById('cfg-oneDrawPerIp').checked = Boolean(config.oneDrawPerIp);
}

function renderLedger(visitors, filter = '') {
  const tbody = document.getElementById('ledger-body');
  const q = filter.trim().toLowerCase();
  const rows = visitors.filter((v) => {
    if (!q) return true;
    return (
      (v.guestName || '').toLowerCase().includes(q) ||
      (v.lixi?.ticketCode || '').toLowerCase().includes(q) ||
      (v.ip || '').toLowerCase().includes(q)
    );
  });

  tbody.innerHTML = '';
  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'empty';
    td.textContent = 'Chưa có bản ghi nào khớp bộ lọc.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const v of rows) {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    const strongName = document.createElement('strong');
    strongName.textContent = v.guestName;
    const br = document.createElement('br');
    const smallId = document.createElement('small');
    smallId.textContent = `#${v.shortId}`;
    tdName.append(strongName, br, smallId);

    const tdWish = document.createElement('td');
    tdWish.textContent = v.wish ? `#${v.wish.id} · ${v.wish.title}` : '—';

    const tdFortune = document.createElement('td');
    tdFortune.textContent = v.fortune ? `Quẻ ${v.fortune.number} (${v.fortune.rank})` : '—';

    const tdLixi = document.createElement('td');
    if (v.lixi) {
      const strongVal = document.createElement('strong');
      strongVal.textContent = v.lixi.label;
      tdLixi.appendChild(strongVal);
    } else {
      tdLixi.textContent = '—';
    }

    const tdCode = document.createElement('td');
    if (v.lixi) {
      const span = document.createElement('span');
      span.className = 'code-badge';
      span.textContent = v.lixi.ticketCode;
      tdCode.appendChild(span);
    } else {
      tdCode.textContent = '—';
    }

    const tdIp = document.createElement('td');
    tdIp.textContent = v.ip;
    if (v.duplicateIpLixi) {
      const warn = document.createElement('span');
      warn.className = 'warn-badge';
      warn.textContent = 'Trùng IP';
      tdIp.appendChild(warn);
    }

    const tdAct = document.createElement('td');
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-mini';
    delBtn.textContent = 'Xóa';
    delBtn.setAttribute('aria-label', `Xóa bản ghi của ${v.guestName}`);
    delBtn.addEventListener('click', async () => {
      if (!window.confirm(`Xóa bản ghi của "${v.guestName}" (#${v.shortId})?`)) return;
      try {
        await fetchJson('/api/admin/reset', {
          method: 'POST',
          body: JSON.stringify({ visitorId: v.id })
        });
        await loadAll();
      } catch (err) {
        window.alert(`Không xóa được bản ghi: ${err.message}`);
      }
    });
    tdAct.appendChild(delBtn);

    tr.append(tdName, tdWish, tdFortune, tdLixi, tdCode, tdIp, tdAct);
    tbody.appendChild(tr);
  }
}

function renderWishesEditor(wishes) {
  const list = document.getElementById('wishes-list');
  const heading = document.getElementById('wishes-heading');
  const saveBtn = document.getElementById('btn-save-wishes');
  const safeWishes = Array.isArray(wishes) ? wishes : [];

  if (heading) {
    heading.textContent = `Quản Lý ${safeWishes.length} Lời Chúc Tết`;
  }
  if (saveBtn) {
    saveBtn.textContent = `Lưu ${safeWishes.length} lời chúc`;
  }

  list.innerHTML = '';

  safeWishes.forEach((w, idx) => {
    const stableId = Number.isInteger(w?.id) && w.id > 0 ? w.id : idx + 1;
    const displayNum = idx + 1;

    const card = document.createElement('div');
    card.className = 'wish-edit-card';
    card.dataset.wishId = String(stableId);
    card.dataset.index = String(idx);

    const header = document.createElement('strong');
    header.textContent = `Lời chúc #${stableId}`;

    const row = document.createElement('div');
    row.className = 'wish-edit-row';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'field-input w-title';
    titleInput.maxLength = 60;
    titleInput.placeholder = 'Tiêu đề ngắn';
    titleInput.setAttribute('aria-label', `Tiêu đề lời chúc số ${displayNum}`);
    titleInput.value = w.title || '';

    const sealInput = document.createElement('input');
    sealInput.type = 'text';
    sealInput.className = 'field-input w-seal';
    sealInput.maxLength = 16;
    sealInput.placeholder = 'Triện (2 chữ)';
    sealInput.setAttribute('aria-label', `Dấu triện lời chúc số ${displayNum}`);
    sealInput.value = w.seal || 'Bình An';

    row.append(titleInput, sealInput);

    const textarea = document.createElement('textarea');
    textarea.className = 'field-input w-text';
    textarea.maxLength = 800;
    textarea.setAttribute('aria-label', `Nội dung lời chúc số ${displayNum}`);
    textarea.value = w.text || '';

    card.append(header, row, textarea);
    list.appendChild(card);
  });
}

async function loadAll({ reloadWishes = false } = {}) {
  try {
    const data = await fetchOverview();
    latestOverview = data;

    document.getElementById('stat-visitors').textContent = data.stats.totalVisitors;
    document.getElementById('stat-lixi-count').textContent = data.stats.totalLixiDraws;
    document.getElementById('stat-lixi-total').textContent = formatVnd(data.stats.totalLixiAmount);
    document.getElementById('stat-photos').textContent = data.photoCount;

    renderTierPills(data.lixiTiers, data.stats.tierCounts);
    syncConfigForm(data.config);

    renderLedger(data.visitors, document.getElementById('search-ledger').value);
    if (!wishesInitialized || reloadWishes) {
      renderWishesEditor(data.wishes);
      wishesInitialized = true;
    }
    return true;
  } catch (err) {
    const tbody = document.getElementById('ledger-body');
    tbody.innerHTML = '';
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'empty';
    td.textContent = err.message;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return false;
  }
}

document.getElementById('btn-refresh').addEventListener('click', () => loadAll());
document.getElementById('search-ledger').addEventListener('input', (e) => {
  if (latestOverview) renderLedger(latestOverview.visitors, e.target.value);
});

document.getElementById('btn-reset-all').addEventListener('click', async () => {
  const ok = window.confirm('Xóa toàn bộ lịch sử test (lời chúc đã chia, quẻ và lì xì)?');
  if (!ok) return;
  try {
    await fetchJson('/api/admin/reset', {
      method: 'POST',
      body: JSON.stringify({ visitorId: '__ALL__', confirm: 'RESET_ALL' })
    });
    await loadAll();
  } catch (err) {
    window.alert(`Không xóa được dữ liệu: ${err.message}`);
  }
});

document.getElementById('config-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('cfg-status');
  const speedVal = Number(document.getElementById('cfg-gallerySpeedSeconds').value);

  setStatus(statusEl, 'Đang lưu...');
  const payload = {
    siteTitle: document.getElementById('cfg-siteTitle').value.trim(),
    targetIso: document.getElementById('cfg-targetIso').value.trim(),
    targetLabel: document.getElementById('cfg-targetLabel').value.trim(),
    hostName: document.getElementById('cfg-hostName').value.trim(),
    contactUrl: document.getElementById('cfg-contactUrl').value.trim(),
    gallerySpeedSeconds: Number.isFinite(speedVal) ? speedVal : 42,
    previewSecret: document.getElementById('cfg-previewSecret').value.trim(),
    forceUnlocked: document.getElementById('cfg-forceUnlocked').checked,
    oneDrawPerIp: document.getElementById('cfg-oneDrawPerIp').checked
  };

  try {
    const data = await fetchJson('/api/admin/config', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    if (data.config) {
      syncConfigForm(data.config);
    }
    setStatus(statusEl, '✓ Đã lưu cấu hình thành công!');
    await loadAll();
  } catch (err) {
    setStatus(statusEl, `Lỗi: ${err.message}`, true);
  }
});

document.getElementById('btn-reload-wishes').addEventListener('click', async () => {
  const statusEl = document.getElementById('wishes-status');
  setStatus(statusEl, 'Đang tải lại danh sách lời chúc...');
  const ok = await loadAll({ reloadWishes: true });
  if (ok) {
    setStatus(statusEl, '✓ Đã tải lại danh sách lời chúc mới nhất.');
  } else {
    setStatus(statusEl, 'Không tải lại được lời chúc lúc này.', true);
  }
});

document.getElementById('btn-save-wishes').addEventListener('click', async () => {
  const statusEl = document.getElementById('wishes-status');
  const cards = Array.from(document.querySelectorAll('.wish-edit-card'));
  const wishes = cards.map((card, idx) => {
    const parsedId = Number.parseInt(card.dataset.wishId || '', 10);
    return {
      id: Number.isInteger(parsedId) && parsedId > 0 ? parsedId : idx + 1,
      title: card.querySelector('.w-title').value.trim(),
      seal: card.querySelector('.w-seal').value.trim(),
      text: card.querySelector('.w-text').value.trim()
    };
  });

  setStatus(statusEl, `Đang lưu ${wishes.length} lời chúc...`);
  try {
    const data = await fetchJson('/api/admin/wishes', {
      method: 'PUT',
      body: JSON.stringify({ wishes })
    });
    if (Array.isArray(data.wishes)) {
      renderWishesEditor(data.wishes);
    }
    setStatus(statusEl, `✓ Đã lưu ${data.wishes.length} lời chúc!`);
    await loadAll();
  } catch (err) {
    setStatus(statusEl, `Lỗi: ${err.message}`, true);
  }
});

loadAll({ reloadWishes: true });
