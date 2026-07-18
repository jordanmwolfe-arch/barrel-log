// One-off script to generate placeholder PWA icons (a target/reticle motif)
// without pulling in an image-processing dependency. Run with: node scripts/generate-icons.cjs
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const CRC_TABLE = (() => {
  const table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createPng(width, height, pixelFn) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  let offset = 0;
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0; // filter type: none
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y);
      raw[offset++] = r;
      raw[offset++] = g;
      raw[offset++] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const BG = [17, 24, 39]; // slate-900
const ACCENT = [217, 119, 6]; // amber-600
const RING = [251, 191, 36]; // amber-400

function reticlePixel(x, y, size, scale = 1) {
  const cx = size / 2;
  const cy = size / 2;
  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const outerR = size * 0.36 * scale;
  const ringWidth = size * 0.035 * scale;
  const crossHalf = size * 0.42 * scale;
  const crossWidth = size * 0.03 * scale;
  const gap = size * 0.08 * scale;

  // outer ring
  if (Math.abs(dist - outerR) < ringWidth) return RING;
  // crosshair lines (with center gap)
  const onHorizontal = Math.abs(dy) < crossWidth && Math.abs(dx) > gap && Math.abs(dx) < crossHalf;
  const onVertical = Math.abs(dx) < crossWidth && Math.abs(dy) > gap && Math.abs(dy) < crossHalf;
  if (onHorizontal || onVertical) return RING;
  // center dot
  if (dist < size * 0.045 * scale) return ACCENT;
  return BG;
}

const outDir = path.resolve(__dirname, '..', 'public');

// Standard icons (used as "any" purpose, also fine for favicons/taskbars).
for (const size of [192, 512]) {
  const png = createPng(size, size, (x, y) => reticlePixel(x, y, size));
  const filePath = path.join(outDir, `pwa-${size}x${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log('wrote', filePath);
}

// Maskable icons: Android may crop to a circle/squircle, so keep the design
// well inside the ~80% "safe zone" by shrinking it (scale 0.65 instead of 1).
for (const size of [192, 512]) {
  const png = createPng(size, size, (x, y) => reticlePixel(x, y, size, 0.65));
  const filePath = path.join(outDir, `pwa-maskable-${size}x${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log('wrote', filePath);
}

// apple-touch-icon (iOS applies its own rounded-square mask automatically,
// so the full-bleed non-maskable design works fine here).
const appleSize = 180;
const applePng = createPng(appleSize, appleSize, (x, y) => reticlePixel(x, y, appleSize));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), applePng);
console.log('wrote apple-touch-icon.png');
