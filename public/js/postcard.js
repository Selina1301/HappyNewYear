/**
 * Generates a downloadable 1080x1350 retro folk-painting "Thiệp Kỷ Niệm Tết 2027" PNG
 * containing the friend's name, fortune title, lì xì amount, and anti-cheat claim ticket code.
 */

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function downloadSouvenirPostcard({ guestName, hostName, wish, fortune, lixi }) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ Canvas 2D để tạo thiệp.');
  }

  // Rice-paper background
  const bg = ctx.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#f4ece0');
  bg.addColorStop(0.55, '#ede2cf');
  bg.addColorStop(1, '#e1d3bb');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle paper dots
  for (let i = 0; i < 420; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92,76,58,0.05)' : 'rgba(255,250,240,0.08)';
    ctx.fillRect((i * 197) % 1080, (i * 313) % 1350, 2.2, 2.2);
  }

  // Misty ink mountains along bottom
  ctx.fillStyle = 'rgba(130, 142, 134, 0.25)';
  ctx.beginPath();
  ctx.moveTo(40, 1260);
  ctx.quadraticCurveTo(220, 1040, 390, 1260);
  ctx.quadraticCurveTo(560, 1010, 740, 1260);
  ctx.quadraticCurveTo(890, 1070, 1040, 1260);
  ctx.closePath();
  ctx.fill();

  // Thick traditional double frame
  ctx.strokeStyle = '#1e1915';
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, 996, 1266);

  ctx.strokeStyle = '#b93527';
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, 956, 1226);

  // Corner kapok flower accents
  const drawMiniKapok = (x, y, r) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#c83a2b';
    ctx.strokeStyle = '#1e1915';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(r * 0.58, 0, r * 0.52, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#e5b142';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1915';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawMiniKapok(114, 114, 24);
  drawMiniKapok(966, 114, 24);
  drawMiniKapok(114, 1236, 22);
  drawMiniKapok(966, 1236, 22);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b93527';
  ctx.font = '700 30px "Be Vietnam Pro", sans-serif';
  ctx.fillText('XUÂN ĐINH MÙI · 2027', 540, 146, 780);

  ctx.fillStyle = '#221914';
  ctx.font = '700 72px "Charm", "Philosopher", Georgia, serif';
  ctx.fillText('Chúc Mừng Năm Mới', 540, 226, 860);

  const recipientLabel = guestName ? `Gửi tặng: ${guestName}` : 'Thiệp Kỷ Niệm Đầu Xuân';
  ctx.fillStyle = '#574234';
  ctx.font = 'italic 600 30px "Lora", Georgia, serif';
  ctx.fillText(recipientLabel, 540, 286, 860);

  // Divider line
  ctx.strokeStyle = '#c83a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(280, 318);
  ctx.lineTo(800, 318);
  ctx.stroke();

  // Section 1: Wish snippet
  ctx.fillStyle = '#fbf7ef';
  ctx.strokeStyle = '#1e1915';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(108, 354, 864, 282, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b93527';
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`LỜI CHÚC ĐẦU NĂM · ${wish?.title ? wish.title.toUpperCase() : 'AN KHANG'}`, 540, 404, 820);

  ctx.fillStyle = '#241e1a';
  ctx.font = '500 25px "Be Vietnam Pro", sans-serif';
  const allWishLines = wrapText(ctx, wish?.text || 'Chúc năm mới 2027 vạn sự bình an, tài lộc vẹn toàn!', 780);
  const wishLines = allWishLines.slice(0, 5);
  if (allWishLines.length > 5) {
    wishLines[4] = `${wishLines[4].replace(/[.…,;\s]+$/, '')}…`;
  }
  wishLines.forEach((ln, idx) => {
    ctx.fillText(ln, 540, 456 + idx * 36, 800);
  });

  // Section 2: Fortune card
  ctx.fillStyle = '#fbf7ef';
  ctx.beginPath();
  ctx.roundRect(108, 668, 864, 236, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b93527';
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    fortune
      ? `QUẺ ĐẦU XUÂN SỐ ${String(fortune.number).padStart(2, '0')} · ${String(fortune.rank || '').toUpperCase()}`
      : 'QUẺ ĐẦU XUÂN 2027',
    540,
    718,
    820
  );

  ctx.fillStyle = '#221914';
  ctx.font = '700 42px "Charm", "Philosopher", Georgia, serif';
  ctx.fillText(fortune ? fortune.title : 'Vạn Sự Cát Tường', 540, 772, 820);

  if (fortune?.advice) {
    ctx.fillStyle = '#4a3d33';
    ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
    const allAdvLines = wrapText(ctx, `Lời khuyên: ${fortune.advice}`, 780);
    const advLines = allAdvLines.slice(0, 2);
    if (allAdvLines.length > 2) {
      advLines[1] = `${advLines[1].replace(/[.…,;\s]+$/, '')}…`;
    }
    advLines.forEach((ln, idx) => {
      ctx.fillText(ln, 540, 824 + idx * 32, 800);
    });
  }

  // Section 3: Lì Xì Golden Ticket
  ctx.fillStyle = '#b93225';
  ctx.strokeStyle = '#1e1915';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(108, 938, 864, 232, 18);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#e7b54a';
  ctx.lineWidth = 3;
  ctx.strokeRect(124, 954, 832, 200);

  ctx.fillStyle = '#f8dea0';
  ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText('PHIẾU NHẬN LÌ XÌ MỪNG TUỔI 2027', 540, 998, 790);

  ctx.fillStyle = '#fff5d8';
  ctx.font = '700 70px "Philosopher", Georgia, serif';
  ctx.fillText(lixi ? lixi.label : 'Lộc Đầu Xuân', 540, 1076, 790);

  ctx.fillStyle = '#f7d586';
  ctx.font = '700 26px monospace';
  ctx.fillText(lixi ? `MÃ ĐỐI CHIẾU: ${lixi.ticketCode}` : 'ĐINH MÙI 2027', 540, 1130, 790);

  // Footer + Carved Red Seal
  const safeHostName = String(hostName || '').trim() || 'Chủ nhà';
  ctx.fillStyle = '#4c3e32';
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Từ ${safeHostName} · Gửi trao bình an năm Đinh Mùi 2027`, 540, 1236, 760);

  const rawSlug = String(lixi?.ticketCode || '2027').trim();
  const codeSlug = rawSlug.replace(/[^a-zA-Z0-9_-]/g, '') || '2027';
  const filename = `Thiep-Tet-2027-${codeSlug}.png`;

  const blob = await new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((result) => resolve(result), 'image/png');
    } else {
      resolve(null);
    }
  });

  let blobUrl = null;
  const link = document.createElement('a');
  link.download = filename;

  if (blob) {
    blobUrl = URL.createObjectURL(blob);
    link.href = blobUrl;
  } else {
    link.href = canvas.toDataURL('image/png');
  }

  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    canvas.width = 0;
    canvas.height = 0;
    if (blobUrl) {
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    }
  }
}
