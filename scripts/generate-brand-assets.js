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

// ---- NazarSaathi 2.0 identity ----
// EAS runs this file BEFORE native prebuild so launcher and splash images update.
// Deep jade + mint vision mark + warm amber iris, no text baked into small icons.
function roundRect(x, y, l, t, r, b, radius) {
  let nx = Math.max(l + radius, Math.min(x, r - radius));
  let ny = Math.max(t + radius, Math.min(y, b - radius));
  return Math.hypot(x - nx, y - ny) <= radius;
}
function color(x, y, size, transparent, splash) {
  let px = x * 1024 / size, py = y * 1024 / size;
  const out = transparent ? [0, 0, 0, 0] : (() => {
    const z = .35 * px / 1024 + .65 * py / 1024;
    return [Math.round(2 + z * 9), Math.round(104 - z * 53), Math.round(92 - z * 41), 255];
  })();
  function put(rgb, a = 255) {
    const fa = a / 255, ba = out[3] / 255, mix = fa + ba * (1 - fa);
    if (!mix) return;
    out[0] = Math.round((rgb[0] * fa + out[0] * ba * (1 - fa)) / mix);
    out[1] = Math.round((rgb[1] * fa + out[1] * ba * (1 - fa)) / mix);
    out[2] = Math.round((rgb[2] * fa + out[2] * ba * (1 - fa)) / mix);
    out[3] = Math.round(255 * mix);
  }
  // A large, soft glowing emerald disc supports the icon without overcrowding.
  if (!transparent) {
    const d = Math.hypot(px - 500, py - 470);
    if (d < 480) put([4, 155, 133], Math.round(28 * (1 - d / 480)));
    if (roundRect(px, py, 24, 24, 1000, 1000, 236) &&
        !roundRect(px, py, 36, 36, 988, 988, 226)) put([105, 239, 200], 75);
  }
  // Distinctive eye-shaped field of view.
  const rx = (px - 498) / 356, ry = (py - 512) / 188;
  const inside = Math.abs(rx) <= 1 && Math.abs(ry) <= Math.sqrt(Math.max(0, 1 - rx * rx));
  // almond eye shape with pointed corners and a smooth upper/lower curve.
  const eyeTop = 512 - 240 * Math.pow(Math.max(0, 1 - Math.pow((px - 480) / 377, 2)), .65);
  const eyeBot = 512 + 240 * Math.pow(Math.max(0, 1 - Math.pow((px - 480) / 377, 2)), .65);
  const eye = Math.abs(px - 480) <= 377 && py >= eyeTop && py <= eyeBot;
  if (eye) put(splash ? [236, 255, 249] : [243, 255, 250]);
  // Iris and central dark core.
  const d = Math.hypot(px - 480, py - 512);
  if (d < 162) put([255, 181, 113]);
  if (d < 86) put([9, 61, 60]);
  if (Math.hypot(px - 440, py - 460) < 28) put([255, 255, 255]);
  // Mint sonar arcs outside the right edge, broken into separate rings.
  const wx = px - 470, wy = py - 512;
  const rad = Math.hypot(wx, wy);
  const angle = Math.atan2(wy, wx) * 180 / Math.PI;
  if (Math.abs(angle) < 46) {
    for (const radius of [428, 476]) {
      if (Math.abs(rad - radius) < 12) put(splash ? [155, 255, 219] : [167, 255, 224]);
    }
  }
  return out;
}

function draw(size, transparent, splash = false, supersample = 1) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sums = [0,0,0,0];
    for (let iy = 0; iy < supersample; iy++) for (let ix = 0; ix < supersample; ix++) {
      const c = color(x + (ix + .5) / supersample, y + (iy + .5) / supersample,
        size, transparent, splash);
      for (let k = 0; k < 4; k++) sums[k] += c[k];
    }
    const pos = (y * size + x) * 4;
    for (let k = 0; k < 4; k++) rgba[pos + k] = sums[k] / (supersample ** 2);
  }
  return encodePNG(size, size, rgba);
}

const outDir = path.join(__dirname, '..', 'assets', 'images');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon.png'), draw(1024, false));
fs.writeFileSync(path.join(outDir, 'splash-logo.png'), draw(512, true, true, 2));
fs.writeFileSync(path.join(outDir, 'adaptive-icon.png'), draw(512, true, true));
fs.writeFileSync(path.join(outDir, 'favicon.png'), draw(64, false, false, 2));
console.log('NazarSaathi identity regenerated: icon, splash, adaptive icon, favicon');
