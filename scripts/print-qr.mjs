import QRCode from 'qrcode';

const url = process.argv[2];
if (!url) {
  process.exit(0);
}

const qr = await QRCode.toString(url, { type: 'terminal', small: true });
console.log(qr);
