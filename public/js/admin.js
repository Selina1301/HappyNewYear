let latestOverview = null;
let wishesInitialized = false;

function formatVnd(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
}

function setStatus(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle('is-error', isError);
}

async function fetchOverview() {
  const res = await fetch('/api/admin/overview', { credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error('Không có quyền truy cập trang /admin.');
  }
  return res.json();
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
    delBtn.addEventListener('click', async () => {
      if (!window.confirm(`Xóa bản ghi của "${v.guestName}" (#${v.shortId})?`)) return;
      try {
        const res = await fetch('/api/admin/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId: v.id })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
  list.innerHTML = '';

  wishes.forEach((w, idx) => {
    const card = document.createElement('div');
    card.className = 'wish-edit-card';
    card.dataset.index = String(idx);

    const header = document.createElement('strong');
    header.textContent = `Lời chúc #${idx + 1}`;

    const row = document.createElement('div');
    row.className = 'wish-edit-row';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'w-title';
    titleInput.placeholder = 'Tiêu đề ngắn';
    titleInput.value = w.title || '';

    const sealInput = document.createElement('input');
    sealInput.type = 'text';
    sealInput.className = 'w-seal';
    sealInput.placeholder = 'Triện (2 chữ)';
    sealInput.value = w.seal || 'Bình An';

    row.append(titleInput, sealInput);

    const textarea = document.createElement('textarea');
    textarea.className = 'w-text';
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

    document.getElementById('tier-5000').textContent = data.stats.tierCounts[5000] || 0;
    document.getElementById('tier-10000').textContent = data.stats.tierCounts[10000] || 0;
    document.getElementById('tier-20000').textContent = data.stats.tierCounts[20000] || 0;
    document.getElementById('tier-50000').textContent = data.stats.tierCounts[50000] || 0;

    document.getElementById('cfg-targetIso').value = data.config.targetIso || '';
    document.getElementById('cfg-targetLabel').value = data.config.targetLabel || '';
    document.getElementById('cfg-hostName').value = data.config.hostName || '';
    document.getElementById('cfg-previewSecret').value = data.config.previewSecret || '';
    document.getElementById('cfg-forceUnlocked').checked = Boolean(data.config.forceUnlocked);
    document.getElementById('cfg-oneDrawPerIp').checked = Boolean(data.config.oneDrawPerIp);

    renderLedger(data.visitors, document.getElementById('search-ledger').value);
    if (!wishesInitialized || reloadWishes) {
      renderWishesEditor(data.wishes);
      wishesInitialized = true;
    }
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
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: '__ALL__', confirm: 'RESET_ALL' })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await loadAll();
  } catch (err) {
    window.alert(`Không xóa được dữ liệu: ${err.message}`);
  }
});

document.getElementById('config-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById('cfg-status');
  setStatus(statusEl, 'Đang lưu...');
  const payload = {
    targetIso: document.getElementById('cfg-targetIso').value.trim(),
    targetLabel: document.getElementById('cfg-targetLabel').value.trim(),
    hostName: document.getElementById('cfg-hostName').value.trim(),
    previewSecret: document.getElementById('cfg-previewSecret').value.trim(),
    forceUnlocked: document.getElementById('cfg-forceUnlocked').checked,
    oneDrawPerIp: document.getElementById('cfg-oneDrawPerIp').checked
  };

  try {
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatus(statusEl, '✓ Đã lưu cấu hình thành công!');
    } else {
      setStatus(statusEl, `Lỗi: ${data.error || res.status}`, true);
    }
  } catch (err) {
    setStatus(statusEl, `Lỗi mạng: ${err.message}`, true);
  }
});

document.getElementById('btn-save-wishes').addEventListener('click', async () => {
  const statusEl = document.getElementById('wishes-status');
  const cards = Array.from(document.querySelectorAll('.wish-edit-card'));
  const wishes = cards.map((card) => ({
    title: card.querySelector('.w-title').value.trim(),
    seal: card.querySelector('.w-seal').value.trim(),
    text: card.querySelector('.w-text').value.trim()
  }));

  setStatus(statusEl, 'Đang lưu 13 lời chúc...');
  try {
    const res = await fetch('/api/admin/wishes', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wishes })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setStatus(statusEl, `✓ Đã lưu ${data.wishes.length} lời chúc!`);
    } else {
      setStatus(statusEl, `Lỗi: ${data.error || res.status}`, true);
    }
  } catch (err) {
    setStatus(statusEl, `Lỗi mạng: ${err.message}`, true);
  }
});

loadAll({ reloadWishes: true });
