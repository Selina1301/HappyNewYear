import QRCode from 'qrcode';

const url = typeof process.argv[2] === 'string' ? process.argv[2].trim() : '';

if (!url) {
  console.error('Usage: node scripts/print-qr.mjs <url>');
  process.exit(1);
}

try {
  const qr = await QRCode.toString(url, { type: 'terminal', small: true });
  console.log(qr);
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Failed to render QR code: ${message}`);
  process.exit(1);
}
