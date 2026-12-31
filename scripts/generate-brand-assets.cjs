/**
 * Deterministic offline brand asset generator using Electron's built-in Chromium canvas.
 * Generates pixel-exact PNGs, multi-resolution Windows ICO (16/24/32/48/64/128/256),
 * splash screens, Play Store 512x512 icon, Android adaptive/legacy mipmaps,
 * and a visual verification contact sheet. Zero extra npm dependencies required.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const electronPath = require('electron');

const script = `
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { app, BrowserWindow } = require('electron');

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tag = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([tag, data])), 0);
  return Buffer.concat([len, tag, data, crc]);
}
function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
}
function toRgb24Png(rgbaBuf) {
  let pos = 8, w = 0, h = 0, ct = 0;
  const idats = [];
  while (pos < rgbaBuf.length) {
    const length = rgbaBuf.readUInt32BE(pos);
    const type = rgbaBuf.subarray(pos + 4, pos + 8).toString('ascii');
    const data = rgbaBuf.subarray(pos + 8, pos + 8 + length);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    else if (type === 'IDAT') idats.push(data);
    else if (type === 'IEND') break;
    pos += 12 + length;
  }
  if (ct === 2) return rgbaBuf;
  if (ct !== 6) throw new Error('Expected RGBA PNG, got colorType=' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const bpp = 4, stride = w * bpp;
  const recon = Buffer.alloc(h * stride);
  let src = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[src++];
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[src + x];
      const a = x >= bpp ? recon[row + x - bpp] : 0;
      const b = y > 0 ? recon[row - stride + x] : 0;
      const c = (y > 0 && x >= bpp) ? recon[row - stride + x - bpp] : 0;
      if (f === 0) recon[row + x] = v;
      else if (f === 1) recon[row + x] = (v + a) & 0xff;
      else if (f === 2) recon[row + x] = (v + b) & 0xff;
      else if (f === 3) recon[row + x] = (v + ((a + b) >> 1)) & 0xff;
      else recon[row + x] = (v + paeth(a, b, c)) & 0xff;
    }
    src += stride;
  }
  const rgbRaw = Buffer.alloc(h * (1 + w * 3));
  let dst = 0;
  for (let y = 0; y < h; y++) {
    rgbRaw[dst++] = 0; // filter None
    const row = y * stride;
    for (let x = 0; x < w; x++) {
      rgbRaw[dst++] = recon[row + x * 4];
      rgbRaw[dst++] = recon[row + x * 4 + 1];
      rgbRaw[dst++] = recon[row + x * 4 + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colorType = RGB (24-bit, no alpha channel)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(rgbRaw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const ROOT = ${JSON.stringify(path.resolve(__dirname, '..'))};
const BRAND_DIR = path.join(ROOT, 'assets', 'brand');
const ANDROID_RES = path.join(ROOT, 'assets', 'android', 'res');
const ART_DIR = ${JSON.stringify(
  'C:\\\\Users\\\\SATHAN\\\\.gemini\\\\antigravity\\\\brain\\\\1ccc9945-3956-4a68-9c20-cab7d4d726a5\\\\branding-verification',
)};

const OBSIDIAN = '#0D0B0A';

function buildIcoBuffer(entries) {
  // Standard Windows ICO format storing PNG-compressed frames (supported Vista+).
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = icon
  header.writeUInt16LE(entries.length, 4);

  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  for (let i = 0; i < entries.length; i++) {
    const { size, png } = entries[i];
    const base = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, base);     // width (0 = 256)
    dir.writeUInt8(size >= 256 ? 0 : size, base + 1); // height (0 = 256)
    dir.writeUInt8(0, base + 2); // palette colors
    dir.writeUInt8(0, base + 3); // reserved
    dir.writeUInt16LE(1, base + 4); // planes
    dir.writeUInt16LE(32, base + 6); // bpp
    dir.writeUInt32LE(png.length, base + 8);
    dir.writeUInt32LE(offset, base + 12);
    offset += png.length;
  }
  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

function pngDimensions(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

app.whenReady().then(async () => {
  const logoSvg = fs.readFileSync(path.join(BRAND_DIR, 'muraiko-logo.svg'), 'utf8');
  const wordmarkSvg = fs.readFileSync(path.join(BRAND_DIR, 'muraiko-wordmark.svg'), 'utf8');
  const logoDataUri = 'data:image/svg+xml;base64,' + Buffer.from(logoSvg).toString('base64');
  const wordmarkDataUri = 'data:image/svg+xml;base64,' + Buffer.from(wordmarkSvg).toString('base64');

  fs.mkdirSync(ART_DIR, { recursive: true });

  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    useContentSize: true,
    show: false,
    webPreferences: { sandbox: true },
  });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<!doctype html><html><body style="margin:0;overflow:hidden"></body></html>'));

  const renderPng = async (opts) => {
    const dataUrl = await win.webContents.executeJavaScript(\`new Promise((resolve, reject) => {
      const cfg = \${JSON.stringify(opts)};
      const canvas = document.createElement('canvas');
      canvas.width = cfg.width;
      canvas.height = cfg.height;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, cfg.width, cfg.height);
      if (cfg.background) {
        if (cfg.round) {
          ctx.beginPath();
          ctx.arc(cfg.width / 2, cfg.height / 2, cfg.width / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = cfg.background;
          ctx.fill();
          ctx.clip();
        } else if (cfg.roundedRect) {
          const r = cfg.roundedRect;
          ctx.beginPath();
          ctx.moveTo(r, 0);
          ctx.lineTo(cfg.width - r, 0);
          ctx.quadraticCurveTo(cfg.width, 0, cfg.width, r);
          ctx.lineTo(cfg.width, cfg.height - r);
          ctx.quadraticCurveTo(cfg.width, cfg.height, cfg.width - r, cfg.height);
          ctx.lineTo(r, cfg.height);
          ctx.quadraticCurveTo(0, cfg.height, 0, cfg.height - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.closePath();
          ctx.fillStyle = cfg.background;
          ctx.fill();
          ctx.clip();
        } else {
          ctx.fillStyle = cfg.background;
          ctx.fillRect(0, 0, cfg.width, cfg.height);
        }
      }
      const img = new Image();
      img.onload = () => {
        const scale = cfg.scale ?? 1;
        const drawW = cfg.drawWidth ?? (cfg.width * scale);
        const drawH = cfg.drawHeight ?? (cfg.height * scale);
        const dx = (cfg.width - drawW) / 2;
        const dy = (cfg.height - drawH) / 2;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = (e) => reject(new Error('Image load failed'));
      img.src = cfg.src;
    })\`);
    return Buffer.from(dataUrl.replace(/^data:image\\/png;base64,/, ''), 'base64');
  };

  const inventory = [];
  const savePng = (filePath, buf) => {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, buf);
    const dims = pngDimensions(buf);
    inventory.push({ file: path.relative(ROOT, filePath), ...dims, bytes: buf.length });
  };

  // 1. Primary high-res transparent logo (1024x1024)
  savePng(path.join(BRAND_DIR, 'muraiko-logo.png'), await renderPng({
    width: 1024, height: 1024, scale: 0.94, src: logoDataUri,
  }));

  // 2. Google Play Store icon (512x512 24-bit RGB PNG, opaque obsidian, NO wordmark/glow/badge)
  savePng(path.join(BRAND_DIR, 'muraiko-icon-512.png'), toRgb24Png(await renderPng({
    width: 512, height: 512, scale: 0.78, background: OBSIDIAN, src: logoDataUri,
  })));

  // 3. Windows multi-resolution ICO (16, 24, 32, 48, 64, 128, 256)
  const icoSizes = [16, 24, 32, 48, 64, 128, 256];
  const icoEntries = [];
  for (const size of icoSizes) {
    const png = await renderPng({
      width: size,
      height: size,
      scale: size <= 24 ? 0.94 : 0.84,
      roundedRect: size >= 32 ? Math.round(size * 0.18) : 0,
      background: size >= 32 ? OBSIDIAN : undefined,
      src: logoDataUri,
    });
    icoEntries.push({ size, png });
  }
  const icoBuf = buildIcoBuffer(icoEntries);
  const icoPath = path.join(BRAND_DIR, 'muraiko.ico');
  fs.writeFileSync(icoPath, icoBuf);
  inventory.push({ file: path.relative(ROOT, icoPath), sizes: icoSizes, bytes: icoBuf.length });

  // 4. Desktop splash artwork (1280x720, 24-bit RGB PNG, tight 630x128 MURAIKAL wordmark ratio)
  savePng(path.join(BRAND_DIR, 'muraiko-splash.png'), toRgb24Png(await renderPng({
    width: 1280, height: 720, drawWidth: 532, drawHeight: 108, background: OBSIDIAN, src: wordmarkDataUri,
  })));

  // 5. Android adaptive launcher foregrounds (strict 66/108 safe zone -> ~0.62 scale)
  const fgDensities = [
    ['mipmap-mdpi', 108],
    ['mipmap-hdpi', 162],
    ['mipmap-xhdpi', 216],
    ['mipmap-xxhdpi', 324],
    ['mipmap-xxxhdpi', 432],
  ];
  for (const [folder, size] of fgDensities) {
    savePng(path.join(ANDROID_RES, folder, 'ic_launcher_foreground.png'), await renderPng({
      width: size, height: size, scale: 0.62, src: logoDataUri,
    }));
  }

  // 6. Android legacy launcher icons (square + round)
  const legacyDensities = [
    ['mipmap-mdpi', 48],
    ['mipmap-hdpi', 72],
    ['mipmap-xhdpi', 96],
    ['mipmap-xxhdpi', 144],
    ['mipmap-xxxhdpi', 192],
  ];
  for (const [folder, size] of legacyDensities) {
    savePng(path.join(ANDROID_RES, folder, 'ic_launcher.png'), await renderPng({
      width: size, height: size, scale: 0.78, background: OBSIDIAN, roundedRect: Math.round(size * 0.18), src: logoDataUri,
    }));
    savePng(path.join(ANDROID_RES, folder, 'ic_launcher_round.png'), await renderPng({
      width: size, height: size, scale: 0.72, background: OBSIDIAN, round: true, src: logoDataUri,
    }));
  }

  // 7. Android splash screen (1080x1920, 24-bit RGB PNG, tight 630x128 MURAIKAL wordmark ratio)
  savePng(path.join(ANDROID_RES, 'drawable', 'splash.png'), toRgb24Png(await renderPng({
    width: 1080, height: 1920, drawWidth: 728, drawHeight: 148, background: OBSIDIAN, src: wordmarkDataUri,
  })));

  // 8. Mirror SVG to src/assets/brand/ & public/favicon.svg
  fs.mkdirSync(path.join(ROOT, 'src', 'assets', 'brand'), { recursive: true });
  fs.copyFileSync(path.join(BRAND_DIR, 'muraiko-logo.svg'), path.join(ROOT, 'src', 'assets', 'brand', 'muraiko-logo.svg'));
  fs.copyFileSync(path.join(BRAND_DIR, 'muraiko-wordmark.svg'), path.join(ROOT, 'src', 'assets', 'brand', 'muraiko-wordmark.svg'));
  fs.mkdirSync(path.join(ROOT, 'public'), { recursive: true });
  fs.copyFileSync(path.join(BRAND_DIR, 'muraiko-logo.svg'), path.join(ROOT, 'public', 'favicon.svg'));

  // 9. Contact sheet preview (16, 24, 32, 48, 256 px + circle/squircle adaptive mask preview)
  const sheetDataUrl = await win.webContents.executeJavaScript(\`new Promise((resolve) => {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 420;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#191614';
    ctx.fillRect(0, 0, 960, 420);
    const img = new Image();
    img.onload = () => {
      const sizes = [16, 24, 32, 48, 256];
      let x = 40;
      ctx.fillStyle = '#F2F4F7';
      ctx.font = 'bold 14px Inter, Segoe UI, sans-serif';
      ctx.fillText('MURAIKAL Interlock — Scale & Adaptive Mask Verification', 40, 32);
      for (const s of sizes) {
        const y = 70 + (256 - s) / 2;
        ctx.fillStyle = '#0D0B0A';
        ctx.fillRect(x, y, s, s);
        ctx.drawImage(img, x + s * 0.08, y + s * 0.08, s * 0.84, s * 0.84);
        ctx.fillStyle = '#A89E95';
        ctx.font = '12px Inter, Segoe UI, sans-serif';
        ctx.fillText(s + 'px', x, 354);
        x += Math.max(s + 36, 72);
      }
      // Circle adaptive mask preview
      const cx = 680, cy = 198, r = 74;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#0D0B0A';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(img, cx - 54, cy - 54, 108, 108);
      ctx.restore();
      ctx.fillStyle = '#A89E95';
      ctx.fillText('Android Circle', cx - 44, 304);

      // Squircle mask preview
      const sx = 810, sy = 124, ss = 148, sr = 36;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx + sr, sy);
      ctx.lineTo(sx + ss - sr, sy);
      ctx.quadraticCurveTo(sx + ss, sy, sx + ss, sy + sr);
      ctx.lineTo(sx + ss, sy + ss - sr);
      ctx.quadraticCurveTo(sx + ss, sy + ss, sx + ss - sr, sy + ss);
      ctx.lineTo(sx + sr, sy + ss);
      ctx.quadraticCurveTo(sx, sy + ss, sx, sy + ss - sr);
      ctx.lineTo(sx, sy + sr);
      ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
      ctx.fillStyle = '#0D0B0A';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(img, sx + 20, sy + 20, 108, 108);
      ctx.restore();
      ctx.fillStyle = '#A89E95';
      ctx.fillText('Android Squircle', sx + 22, 304);
      resolve(c.toDataURL('image/png'));
    };
    img.src = \${JSON.stringify(logoDataUri)};
  })\`);
  const sheetPath = path.join(ART_DIR, 'icon_scale_and_mask_sheet.png');
  fs.writeFileSync(sheetPath, Buffer.from(sheetDataUrl.replace(/^data:image\\/png;base64,/, ''), 'base64'));

  console.log('BRAND_ASSETS_GENERATED ' + JSON.stringify({ inventory, sheetPath }, null, 2));
  win.destroy();
  app.exit(0);
});
`;

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const tmp = path.join(require('node:os').tmpdir(), 'muraiko-gen-brand.cjs');
fs.writeFileSync(tmp, script, 'utf8');
try {
  const res = spawnSync(electronPath, [tmp], { env, encoding: 'utf8', timeout: 60000 });
  process.stdout.write(res.stdout || '');
  process.stderr.write(res.stderr || '');
  process.exit(res.status ?? 1);
} finally {
  fs.rmSync(tmp, { force: true });
}
