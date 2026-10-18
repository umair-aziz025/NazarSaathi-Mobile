// Generates NazarSaathi brand assets: app icon, splash logo, favicon.
// Pure Node (zlib + manual PNG encoding) — no native image tooling needed.
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- Design parameters ----
const CX = 512, CY = 512;
const EYE_R = 420, EYE_D = 200; // eye formed by two circular arcs
const OUTLINE = 24;
const IRIS_R = 150, PUPIL_R = 68;
const WAVES = [[430, 458], [486, 514]];

function topArcY(x) {
  return CY + EYE_D - Math.sqrt(EYE_R * EYE_R - (x - CX) ** 2);
}
function botArcY(x) {
  return CY - EYE_D + Math.sqrt(EYE_R * EYE_R - (x - CX) ** 2);
}
function inEye(x, y, grow) {
  const dx = x - CX;
  if (Math.abs(dx) > EYE_R) return false;
  const t = topArcY(x), b = botArcY(x);
  // grow expands the almond outward by `grow` px (approx via vertical offset)
  return y >= t - grow && y <= b + grow;
}

function waveAlpha(x, y) {
  const dx = x - CX, dy = y - CY;
  const d = Math.sqrt(dx * dx + dy * dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const inRange = (ang >= -42 && ang <= 42) || (ang >= 138 && ang <= 222);
  if (!inRange) return 0;
  for (const [r1, r2] of WAVES) {
    if (d >= r1 && d <= r2) return 1;
  }
  return 0;
}

// returns [r,g,b,a] for canvas coordinate (x, y) on a `size` canvas
function sample(x, y, size, withBackground) {
  const s = size / 1024;
  const px = x / s, py = y / s;

  if (withBackground) {
    const t = y / size;
    const r = Math.round(16 + (7 - 16) * t);
    const g = Math.round(130 + (84 - 130) * t);
    const b = Math.round(124 + (80 - 124) * t);
    var base = [r, g, b, 255];
  } else {
    var base = [0, 0, 0, 0];
  }

  let col = base;
  const blend = (fg, alpha) => {
    const a = alpha / 255;
    col = [
      Math.round(fg[0] * a + col[0] * (1 - a)),
      Math.round(fg[1] * a + col[1] * (1 - a)),
      Math.round(fg[2] * a + col[2] * (1 - a)),
      Math.max(col[3], Math.round(alpha)),
    ];
  };

  const WHITE = [245, 250, 250];
  const IRIS = [242, 166, 90];
  const PUPIL = [11, 18, 32];

  // sound waves (behind eye)
  const w = waveAlpha(px, py);
  if (w > 0) blend(WHITE, 235);

  // eye white fill
  if (inEye(px, py, 0)) blend(WHITE, 255);

  // iris
  const dx = px - CX, dy = py - CY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist <= IRIS_R) blend(IRIS, 255);
  if (dist <= PUPIL_R) blend(PUPIL, 255);
  // highlight
  const hx = px - (CX - 44), hy = py - (CY - 44);
  if (Math.sqrt(hx * hx + hy * hy) <= 22) blend(WHITE, 255);

  // eye outline ring: between eye and eye+OUTLINE
  const inOuter = inEye(px, py, OUTLINE);
  const inInner = inEye(px, py, 0);
  if (inOuter && !inInner) blend(WHITE, 255);

  return col;
}

function render(size, withBackground, supersample) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < supersample; sy++) {
        for (let sx = 0; sx < supersample; sx++) {
          const u = x + (sx + 0.5) / supersample;
          const v = y + (sy + 0.5) / supersample;
          const c = sample(u, v, size, withBackground);
          r += c[0]; g += c[1]; b += c[2]; a += c[3];
        }
      }
      const n = supersample * supersample;
      const i = (y * size + x) * 4;
      rgba[i] = Math.round(r / n);
      rgba[i + 1] = Math.round(g / n);
      rgba[i + 2] = Math.round(b / n);
      rgba[i + 3] = Math.round(a / n);
    }
  }
  return rgba;
}

const outDir = path.join(__dirname, '..', 'assets', 'images');
fs.mkdirSync(outDir, { recursive: true });

process.stdout.write('Rendering icon (1024)…\n');
fs.writeFileSync(path.join(outDir, 'icon.png'), encodePNG(1024, 1024, render(1024, true, 3)));

process.stdout.write('Rendering splash logo (512, transparent)…\n');
fs.writeFileSync(path.join(outDir, 'splash-logo.png'), encodePNG(512, 512, render(512, false, 3)));

process.stdout.write('Rendering favicon (48)…\n');
fs.writeFileSync(path.join(outDir, 'favicon.png'), encodePNG(48, 48, render(48, true, 4)));

process.stdout.write('Done.\n');
