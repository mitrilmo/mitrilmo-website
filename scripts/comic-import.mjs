// Comic importieren:  node scripts/comic-import.mjs <Quelle: PDF, PNG oder JPG> <slug> [--force]
// Holt bei PDFs das eingebettete Bild, hängt unten den Absenderstreifen (Logo und mitrilmo.com) an und speichert
// nach src/assets/images/comics/<slug>.jpg (ohne Metadaten). Den Eintrag src/content/comics/<slug>.md legt man selbst an.
import { existsSync, mkdirSync, readFileSync, unlinkSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import sharp from 'sharp';
import { importImage } from './lib/image.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const [src, slug] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!src || !slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Aufruf: node scripts/comic-import.mjs <Quelle> <slug (a-z, 0-9, Bindestrich)> [--force]');
  process.exit(1);
}
const dest = join(root, 'src', 'assets', 'images', 'comics', `${slug}.jpg`);
if (existsSync(dest) && !process.argv.includes('--force')) { console.error(`Ziel existiert schon: ${dest} (mit --force überschreiben)`); process.exit(1); }

// PNG-Zeilenfilter zurückrechnen (Bilder in PDFs sind oft so gepackt)
function unpng(d, n, h) {
  const o = Buffer.alloc(n * h);
  for (let y = 0; y < h; y++) {
    const f = d[y * (n + 1)];
    for (let x = 0; x < n; x++) {
      const a = x >= 3 ? o[y * n + x - 3] : 0;
      const b = y ? o[(y - 1) * n + x] : 0;
      const c = x >= 3 && y ? o[(y - 1) * n + x - 3] : 0;
      let p = 0;
      if (f === 1) p = a;
      else if (f === 2) p = b;
      else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) {
        const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      o[y * n + x] = (d[y * (n + 1) + 1 + x] + p) & 255;
    }
  }
  return o;
}

// Größtes farbiges Bild aus dem PDF
function ausPdf(file) {
  const buf = readFileSync(file), s = buf.toString('latin1');
  const re = /<<((?:(?!endobj)[\s\S])*?\/Subtype\s*\/Image(?:(?!endobj)[\s\S])*?)>>\s*stream\r?\n/g;
  let m, best;
  while ((m = re.exec(s))) {
    const d = m[1], w = +d.match(/\/Width (\d+)/)[1], h = +d.match(/\/Height (\d+)/)[1];
    const start = m.index + m[0].length;
    if (!d.includes('DeviceGray') && (!best || w * h > best.w * best.h)) best = { d, w, h, data: buf.subarray(start, s.indexOf('endstream', start)) };
  }
  if (!best) throw new Error('Kein Bild im PDF gefunden');
  let { d, w, h, data } = best;
  if (d.includes('FlateDecode')) data = zlib.inflateSync(data);
  if (d.includes('DCTDecode')) return sharp(data);
  if (data.length === h * (w * 3 + 1)) data = unpng(data, w * 3, h);
  return sharp(data, { raw: { width: w, height: h, channels: 3 } });
}

const bild = extname(src).toLowerCase() === '.pdf' ? ausPdf(src) : sharp(src).rotate();
const comic = await bild.resize({ width: 1350 }).png().toBuffer();
const { width, height } = await sharp(comic).metadata();

// Absenderstreifen: rundes Kanal-Logo und Adresse, mittig auf Dunkel
const streifen = 120, logo = 88;
const rund = await sharp(join(root, 'public', 'images', 'channel-logo.jpg'))
  .resize(logo, logo)
  .composite([{ input: Buffer.from(`<svg width="${logo}" height="${logo}"><circle cx="${logo / 2}" cy="${logo / 2}" r="${logo / 2}" fill="#fff"/></svg>`), blend: 'dest-in' }])
  .png()
  .toBuffer();
const schrift = Buffer.from(
  `<svg width="${width}" height="${streifen}"><text x="${width / 2 - 170}" y="80" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="700" fill="#ffffff"><tspan fill="#7bbf6a">mitril</tspan>mo.com</text></svg>`,
);
const tmp = join(tmpdir(), `comic-${slug}.png`);
await sharp({ create: { width, height: height + streifen, channels: 3, background: '#16252b' } })
  .composite([
    { input: comic, top: 0, left: 0 },
    { input: rund, top: height + (streifen - logo) / 2, left: width / 2 - 170 - logo - 24 },
    { input: schrift, top: height, left: 0 },
  ])
  .png()
  .toFile(tmp);
mkdirSync(join(root, 'src', 'assets', 'images', 'comics'), { recursive: true });
const r = await importImage(tmp, dest, { max: 2520 });
unlinkSync(tmp);
console.log(`Importiert: comics/${slug}.jpg  ${r.width}×${r.height} px, ${Math.round(statSync(dest).size / 1024)} KB`);
