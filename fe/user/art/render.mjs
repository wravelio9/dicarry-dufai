// Menggambar ulang semua ilustrasi ke assets/art: `npm run art`.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { iso, me, place, WORLD } from '../src/map/world.ts';
import { shops } from '../src/shops/data.ts';
import { apartment, at, bush, buyer, defs, foodArt, house, lamp, P, planter, poly, shopArt, tree } from './shapes.mjs';

const PERIOD = 250; // satu blok 190 ditambah jalan 60
const LOTS = [78, 172];

function scene() {
  // Acak tetapi selalu sama, supaya render ulang tidak mengubah peta.
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const key = (i, j) => `${i},${j}`;
  const byLot = new Map(shops.map((s) => [key(...s.lot), s]));

  let ground = '';
  const items = [];
  const put = (i, j, svg) => { const p = iso(i, j); items.push([i + j, at(p.x, p.y, svg)]); };
  const N = 4;
  for (let m = -N; m < N; m++) for (let n = -N; n < N; n++) {
    const a = m * PERIOD + 30, b = n * PERIOD + 30;
    const pad = (g, color, line) => poly([P(a + g, b + g), P(a + 190 - g, b + g), P(a + 190 - g, b + 190 - g), P(a + g, b + 190 - g)], color, `stroke="${line}" stroke-width="12" stroke-linejoin="round"`);
    ground += at(0, 3, pad(6, '#CDBBAA', '#CDBBAA')) + pad(6, '#FBF5EB', '#FBF5EB') + pad(17, (m + n) % 2 ? '#D3DDC3' : '#EDE3D3', (m + n) % 2 ? '#D3DDC3' : '#EDE3D3');
    for (const x of LOTS) for (const y of LOTS) {
      const i = m * PERIOD + x, j = n * PERIOD + y;
      const shop = byLot.get(key(i, j));
      const hidesShop = [[94, 0], [0, 94], [94, 94], [156, 0], [0, 156]].some(([p, q]) => byLot.has(key(i - p, j - q)));
      const roll = rand();
      if (shop) put(i, j, shopArt[shop.id]);
      else if (hidesShop && roll < 0.5) { put(i, j, planter); put(i + 24, j - 30, tree('leaf', 0.8)); put(i - 30, j + 24, bush); }
      else if (hidesShop || roll < 0.55) put(i, j, house(pick(['#EBD9BF', '#E6CBB9', '#D5DEC5', '#E3D3C0']), pick(['#B4705A', '#A9624E', '#C18468']), 28));
      else if (roll < 0.8) put(i, j, apartment(pick(['#B9CDD1', '#DCC7B2', '#C9D3BC'])));
      else { put(i - 20, j - 20, tree('leaf', 1.15)); put(i + 22, j - 14, tree('blush')); put(i - 12, j + 24, tree('leaf', 0.9)); put(i + 20, j + 22, bush); }
    }
    for (const [x, y] of [[125, 42], [42, 125], [208, 125], [125, 208]]) if (rand() < 0.6) put(m * PERIOD + x, n * PERIOD + y, tree(rand() < 0.7 ? 'leaf' : 'blush', 0.62));
    // Lampu di petak ini akan menutupi pembeli.
    if (m !== 0 || n !== 0) put(m * PERIOD + 38, n * PERIOD + 38, lamp);
  }
  const mark = (i, j, w, d) => poly([P(i, j), P(i + w, j), P(i + w, j + d), P(i, j + d)], '#FFF8EE', 'opacity=".9"');
  for (let m = -N; m <= N; m++) for (let n = -N; n < N; n++) {
    for (let k = 62; k < 200; k += 32) ground += mark(n * PERIOD + k, m * PERIOD - 1.5, 18, 3) + mark(m * PERIOD - 1.5, n * PERIOD + k, 3, 18);
    for (const k of [30, PERIOD - 48]) for (let s = -24; s < 24; s += 10) ground += mark(n * PERIOD + k, m * PERIOD + s, 18, 5) + mark(m * PERIOD + s, n * PERIOD + k, 5, 18);
  }
  // Lingkaran radius di lantai, lalu pembelinya.
  ground += '<ellipse rx="128" ry="74" fill="#FFF" fill-opacity=".22" stroke="#FFF" stroke-width="2"/><ellipse rx="49" ry="28" fill="#FFF" fill-opacity=".45" stroke="#5E714E" stroke-width="2"/>';
  put(0, 0, buyer);
  items.sort((a, b) => a[0] - b[0]);
  return `<rect width="100%" height="100%" fill="#EBDACC"/>` + at(me.x, me.y, ground + items.map((i) => i[1]).join(''));
}

for (const s of shops) {
  if (!shopArt[s.id]) throw new Error(`Toko ${s.id} belum punya gambar di shapes.mjs`);
  const p = place(s.lot);
  if (p.x < 60 || p.x > WORLD.width - 60 || p.y < 140 || p.y > WORLD.height - 60) throw new Error(`Toko ${s.id} di luar peta`);
}

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`;
const jobs = [
  // Sisi terpanjang harus di bawah 2048 px, batas bitmap di Android.
  ['map', WORLD.width, WORLD.height, 1.55, scene()],
  ['buyer', 64, 96, 4, at(32, 86, buyer)],
  ...shops.map((s) => [`shops/${s.id}`, 168, 192, 3.5, at(82, 142, shopArt[s.id])]),
  ...Object.entries(foodArt).map(([name, body]) => [`food/${name.toLowerCase()}`, 104, 80, 3, at(52, 58, body)]),
];

const out = new URL('../assets/art/', import.meta.url);
for (const dir of ['shops', 'food']) mkdirSync(new URL(dir, out), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, w, h, scale, body] of jobs) {
  const data = await page.evaluate(async ({ source, w, h, scale }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: w * scale, height: h * scale });
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.86).split(',')[1];
  }, { source: svg(w, h, body), w, h, scale });
  writeFileSync(new URL(`${name}.webp`, out), Buffer.from(data, 'base64'));
}
await browser.close();
