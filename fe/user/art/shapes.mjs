// Bentuk isometrik sebagai string SVG. Titik (0, 0) adalah tengah lantai benda.
import { iso } from '../src/map/world.ts';

export const r = (n) => Math.round(n * 100) / 100;
export const P = (i, j, z = 0) => { const p = iso(i, j); return [r(p.x), r(p.y - z)]; };
export const at = (x, y, svg, scale = 1) => `<g transform="translate(${r(x)} ${r(y)}) scale(${scale})">${svg}</g>`;
export const poly = (pts, fill, extra = '') => `<path d="M${pts.map((p) => p.join(' ')).join('L')}Z" fill="${fill}" ${extra}/>`;
export const shade = (hex, f) => '#' + [1, 3, 5].map((k) => {
  const v = parseInt(hex.slice(k, k + 2), 16);
  return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0');
}).join('');
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

const ball = (id, light, mid, dark) => `<radialGradient id="${id}" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;
const side = (id, a, b, c) => `<linearGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
export const defs = `<defs>
${ball('crust', '#DDA45F', '#C07D3B', '#8F5526')}${ball('meat', '#B08A6C', '#8B6549', '#5F4230')}${ball('gold', '#EFC98A', '#D9A458', '#B47B35')}
${ball('rice', '#FFFFFF', '#F4F0E8', '#D8D0C2')}${ball('pink', '#F2D5CB', '#DDAEA2', '#BE8A7E')}${ball('leaf', '#A5BD8D', '#7E9B6C', '#5A774F')}
${ball('blush', '#E6C3B4', '#CBA08F', '#A97C6C')}${ball('melon', '#8DAA74', '#5F8352', '#3F6139')}${ball('skin', '#FCE3CF', '#F2CBAE', '#DDA989')}
${ball('helmet', '#A9C09A', '#809C75', '#5E7B57')}${ball('broth', '#EFC27A', '#D89C4C', '#B57A35')}${ball('red', '#E0735A', '#BF4A38', '#8E3227')}
${side('tea', '#DDA766', '#C98B49', '#A56A32')}${side('coffee', '#C9A27E', '#9C7250', '#73503A')}${side('fruit', '#F0B9A6', '#DD8F7B', '#B86B5A')}${side('boba', '#EAD3BA', '#D3B08D', '#AE8763')}
${side('steam', '#EBCB93', '#D5AC6B', '#AB8048')}${side('bowl', '#FFFDF8', '#F1E6D6', '#D3C1AB')}${side('clay', '#D08E72', '#B46A50', '#8F4E3A')}${side('tank', '#B9D0D5', '#94B2BA', '#708F98')}
</defs>`;

export function box(i, j, z, w, d, h, color, { top = shade(color, 0.25), left = color, right = shade(color, -0.14) } = {}) {
  return poly([P(i, j + d, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i, j + d, z + h)], left)
    + poly([P(i + w, j, z), P(i + w, j + d, z), P(i + w, j + d, z + h), P(i + w, j, z + h)], right)
    + poly([P(i, j, z + h), P(i + w, j, z + h), P(i + w, j + d, z + h), P(i, j + d, z + h)], top);
}
/** Panel di sisi kiri-depan (j tetap) dan kanan-depan (i tetap). */
const onLeft = (J, a, b, z0, z1, fill, extra) => poly([P(a, J, z0), P(b, J, z0), P(b, J, z1), P(a, J, z1)], fill, extra);
const onRight = (I, a, b, z0, z1, fill, extra) => poly([P(I, a, z0), P(I, b, z0), P(I, b, z1), P(I, a, z1)], fill, extra);
const rounded = (c, w = 2.5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;

export const shadow = (w, d = w, dx = 10) => poly([P(-w + dx, -d - dx), P(w + dx, -d - dx), P(w + dx, d), P(-w + dx, d)], '#5B4A3C', 'opacity=".16" stroke="#5B4A3C" stroke-width="8" stroke-linejoin="round"');

/** Tenda bergaris di dua sisi depan, dengan tepi melengkung. */
function awning(h, z, color, { out = 13, drop = 15, flap = 8, n = 7 } = {}) {
  const cream = '#FBF4E8';
  const stripe = (inner, outer, k, dark) => {
    const [a, b, c, d] = [inner(k / n), inner((k + 1) / n), outer((k + 1) / n), outer(k / n)];
    const fill = k % 2 ? cream : color;
    const low = (p) => [p[0], r(p[1] + flap * 0.55)];
    const [c2, d2] = [low(c), low(d)];
    const mid = [(c2[0] + d2[0]) / 2, (c2[1] + d2[1]) / 2 + flap];
    return poly([a, b, c, d], dark ? shade(fill, -0.09) : fill)
      + path(`M${c.join(' ')}L${c2.join(' ')}Q${r(mid[0])} ${r(mid[1])} ${d2.join(' ')}L${d.join(' ')}Z`, shade(fill, dark ? -0.2 : -0.1));
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  let s = '';
  for (let k = 0; k < n; k++) s += stripe((t) => P(lerp(-h, h, t), h, z), (t) => P(lerp(-h, h + out, t), h + out, z - drop), k, false);
  for (let k = 0; k < n; k++) s += stripe((t) => P(h, lerp(h, -h, t), z), (t) => P(h + out, lerp(h + out, -h, t), z - drop), k, true);
  return s;
}

const wheel = (i, j) => { const [x, y] = P(i, j, 8); return ell(x, y, 7, 8.4, '#4A3F39') + ell(x - 0.6, y, 4.2, 5.3, '#F4EBDD') + ell(x - 0.6, y, 1.8, 2.4, '#4A3F39'); };

export function cart(color, topper) {
  const h = 27;
  return shadow(h)
    + wheel(h - 8, -h + 8) + wheel(h + 1, h - 12)
    + box(-h, -h, 9, h * 2, h * 2, 27, color)
    + wheel(-h + 11, h + 1) + wheel(h - 11, h + 1)
    + onLeft(h, -h + 7, h - 7, 17, 29, '#FBF4E8', rounded('#FBF4E8', 3))
    + box(-h - 3, -h - 3, 36, h * 2 + 6, h * 2 + 6, 4, '#C79A72')
    + box(-h + 5, -h + 5, 40, h * 2 - 10, h * 2 - 10, 20, '#F0DEC2', { left: '#F0DEC2', right: '#DCC4A2' })
    + onLeft(h - 5, -h + 10, h - 10, 42, 53, '#E4BE78') + onRight(h - 5, -h + 10, h - 10, 42, 53, '#CFA661')
    + [[-h, h], [h, h], [h, -h]].map(([i, j]) => line(`M${P(i, j, 40).join(' ')}L${P(i, j, 66).join(' ')}`, '#9A7150', 2.6)).join('')
    + awning(h + 2, 72, color, { out: 9, drop: 11, flap: 7 })
    + box(-h - 2, -h - 2, 70, h * 2 + 4, h * 2 + 4, 4, '#F6EDDF', { top: '#FFFAF1' })
    + at(0, -74, topper);
}

export function stall(wall, color, topper) {
  const h = 35;
  const glass = '#A9C6CC';
  return shadow(h)
    + box(-h - 4, -h - 4, 0, h * 2 + 8, h * 2 + 8, 3, '#E5D8C6')
    + box(-h, -h, 3, h * 2, h * 2, 52, wall)
    + onLeft(h, -h + 6, h - 24, 15, 34, '#F3D08C', rounded('#FFF9EE', 3)) + onLeft(h, -h + 3, h - 21, 11, 14, '#C79A72')
    + onLeft(h, h - 16, h - 4, 3, 33, '#A8694F', rounded(shade(wall, 0.4), 1.5))
    + onRight(h, -h + 8, -2, 14, 33, glass, rounded('#FFF9EE', 3)) + onRight(h, 7, h - 8, 14, 33, glass, rounded('#FFF9EE', 3))
    + poly([P(h, -h + 10, 14), P(h, -h + 18, 14), P(h, -h + 26, 33), P(h, -h + 18, 33)], '#FFFFFF', 'opacity=".35"')
    + awning(h, 57, color, { out: 9, drop: 9, flap: 7 })
    + box(-h - 1, -h - 1, 55, h * 2 + 2, h * 2 + 2, 5, '#F3E9DA', { top: '#FFFAF1' })
    + at(0, -59, topper, 1.15);
}

const WIN = '#9DBBC3';
function windows(h, height, rows, cols) {
  let s = '';
  const step = (h * 2 - 8) / cols;
  for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) {
    const z = 12 + a * ((height - 14) / rows);
    const i = -h + 8 + b * step;
    s += onLeft(h, i, i + step - 8, z, z + 15, WIN, rounded('#FFF9EE', 2.4)) + onRight(h, i, i + step - 8, z, z + 15, shade(WIN, -0.1), rounded('#F1E7D8', 2.4));
  }
  return s;
}

export function house(wall, roof, height = 34) {
  const h = 34, e = h + 8;
  const peak = P(0, 0, height + 32);
  return shadow(h) + box(-h, -h, 0, h * 2, h * 2, height, wall) + windows(h, height + 4, 1, 3)
    + poly([P(-e, e, height - 2), P(e, e, height - 2), P(e, -e, height - 2), P(-e, -e, height - 2)], shade(roof, -0.3))
    + poly([P(-e, -e, height), P(-e, e, height), peak], shade(roof, 0.12)) + poly([P(-e, -e, height), P(e, -e, height), peak], shade(roof, -0.1))
    + poly([P(-e, e, height), P(e, e, height), peak], roof) + poly([P(e, e, height), P(e, -e, height), peak], shade(roof, -0.17));
}

export function apartment(wall, height = 66) {
  const h = 32;
  return shadow(h) + box(-h, -h, 0, h * 2, h * 2, height, wall) + windows(h, height, 2, 3)
    + box(-h - 3, -h - 3, height, h * 2 + 6, h * 2 + 6, 5, '#D9B9A6') + box(-h + 3, -h + 3, height + 4, h * 2 - 6, h * 2 - 6, 1, '#E3CDBD')
    + at(-12, -height - 8, path('M-12 -20V0A12 6 0 0 0 12 0V-20Z', 'url(#tank)') + ell(0, -20, 12, 6, '#C9DCDF'));
}

export const tree = (kind = 'leaf', s = 1) => at(0, 0, ell(6, 2, 17, 7, '#5B4A3C', 'opacity=".15"') + path('M-2.5 0L-2 -18H2L2.5 0Z', '#94705A')
  + ell(0, -25, 17, 16, `url(#${kind})`) + ell(1, -40, 12.5, 12.5, `url(#${kind})`), s);
export const bush = at(0, 0, ell(2, 1, 17, 6, '#5B4A3C', 'opacity=".12"') + ell(-7, -5, 9, 8, 'url(#leaf)') + ell(7, -5, 10, 9, 'url(#leaf)') + ell(0, -10, 10, 9, 'url(#leaf)'));
export const lamp = ell(2, 1, 7, 3, '#5B4A3C', 'opacity=".2"') + ell(0, 0, 4, 2, '#7C6F66') + line('M0 0V-52', '#7C6F66', 2.6) + path('M-7 -52Q0 -62 7 -52Z', '#5F554E') + ell(0, -51, 6, 2.6, '#F8DD9F');
export const planter = shadow(22) + box(-22, -22, 0, 44, 44, 9, '#A8694F') + [[-11, -4], [0, -10], [11, -4], [-5, 3], [6, 3]].map(([x, y]) => ell(x, y - 13, 8.5, 8.5, 'url(#melon)')).join('');

const leaf = (x, y, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0 0Q6 -7 14 0Q6 6 0 0Z" fill="#7E9B6C"/>`;
const chili = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0Q8 -9 22 -3Q12 8 0 0Z" fill="#B8443A"/><path d="M1 0Q-4 -1 -6 -5" stroke="#6F8F5F" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
const lemon = (x, y) => ell(x, y, 11, 11, '#E6B84F') + ell(x, y, 9, 9, '#FAE9B0') + [0, 60, 120].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 8} ${y}H${x + 8}" stroke="#E6B84F" stroke-width="1.5"/>`).join('');

const chicken = `<g transform="rotate(-14)">${path('M-28 -8L-46 2', 'none', 'stroke="#F3E3C6" stroke-width="9" stroke-linecap="round"')}${ell(-48, -2, 6, 6, '#F6E8CE')}${ell(-45, 7, 6, 6, '#E8D3AE')}
${path('M-34 -4C-34 -30 -12 -48 10 -46C34 -44 42 -24 36 -8C31 6 10 8 -6 6C-20 5 -33 4 -34 -4Z', 'url(#crust)')}
${[[-16, -14, 4], [-6, -30, 5], [8, -18, 4.5], [20, -32, 5], [26, -14, 4.5], [4, -4, 3.5], [-22, -3, 3], [8, -39, 3.5], [31, -24, 3]].map(([x, y, q]) => ell(x, y, q, q * 0.9, '#E2B268', 'opacity=".85"')).join('')}</g>${chili(-34, -18, 8)}${chili(0, 2, -12)}`;

const bowlOf = (fill, inside, rim = 'url(#bowl)') => path('M-34 -22C-32 -2 -16 4 0 4C16 4 32 -2 34 -22Z', rim) + ell(0, 3, 13, 4, '#C98F78') + ell(0, -22, 34, 12, '#FFFDF8') + ell(0, -22, 29.5, 9.5, fill) + inside;
const meatball = (x, y, q = 9.5) => ell(x, y, q, q, 'url(#meat)');
const meatballs = bowlOf('url(#broth)', leaf(-24, -24, -20) + meatball(-10, -27) + meatball(10, -27) + meatball(0, -35) + leaf(12, -35, -35)
  + line('M14 -30L38 -56M20 -28L44 -52', '#A97545', 2.6), 'url(#gold)');
const riceBowl = bowlOf('#F4F0E8', path('M-28 -23C-26 -50 26 -50 28 -23C14 -14 -14 -14 -28 -23Z', 'url(#rice)') + leaf(-1, -42, -35), 'url(#clay)');

const cup = (fill, extra) => path('M-25 -60L-19 0A19 6 0 0 0 19 0L25 -60Z', `url(#${fill})`) + path('M-19 -52L-14 -4', 'none', 'stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".28"')
  + ell(0, -60, 25, 8.5, '#F4E4CC') + ell(0, -59.5, 22.5, 7, `url(#${fill})`) + extra;
const ice = (x, y, rot) => `<rect transform="translate(${x} ${y}) rotate(${rot})" x="-6" y="-6" width="12" height="12" rx="3" fill="#FFFBF2" opacity=".93"/>`;
const straw = (c) => line('M6 -58L12 -84L24 -87', c, 4.5);
const iceTea = straw('#B5614C') + cup('tea', ice(-7, -62, 18) + ice(6, -59, -14)) + lemon(-22, -66);
const coffee = cup('coffee', ell(0, -60, 21, 6.5, '#F1E0CB') + line('M-9 -61Q0 -65 8 -60Q0 -56 -5 -59', '#A57B58', 2)) + path('M-23.3 -43L-20 -15A19 6 0 0 0 20 -15L23.3 -43A23 7 0 0 1 -23.3 -43Z', '#F4E8D6');
const bubble = straw('#7E9B6C') + cup('boba', ice(-5, -60, 15)) + [[-12, -4], [-4, -1], [5, -1], [13, -5], [-8, -11], [1, -9], [10, -12], [-14, -16]].map(([x, y]) => ell(x, y, 4, 4, '#5B4034')).join('');
const fruit = straw('#7E9B6C') + cup('fruit', ell(-10, -64, 7, 7, 'url(#red)') + ell(3, -62, 7, 6, 'url(#gold)') + path('M2 -66L24 -70A14 14 0 0 1 8 -54Z', '#C9533F') + path('M24 -70A14 14 0 0 1 8 -54', 'none', 'stroke="#7E9B6C" stroke-width="3"'));

const cupcake = path('M-22 -24L-16 2A17 5 0 0 0 16 2L22 -24Z', 'url(#clay)') + [-10, 0, 10].map((x) => line(`M${x * 1.2} -18L${x * 0.9} 4`, '#8F4E3A', 1.6, 'opacity=".5"')).join('')
  + ell(0, -26, 31, 14, 'url(#pink)') + ell(0, -38, 24, 13, 'url(#pink)') + ell(1, -49, 15, 10, 'url(#pink)') + ell(1, -59, 5, 5, 'url(#red)')
  + [[-16, -30, '#7E9B6C'], [4, -33, '#FFF9EE'], [18, -28, '#E6B84F'], [-8, -44, '#E6B84F'], [11, -43, '#7E9B6C']].map(([x, y, c]) => ell(x, y, 2.4, 2.4, c)).join('');
const steamer = [0, 1].map((k) => at(0, -k * 15, path('M-35 -16V-2A35 12 0 0 0 35 -2V-16Z', 'url(#steam)') + line('M-35 -7A35 12 0 0 0 35 -7', '#9C7440', 1.5) + ell(0, -16, 35, 12, '#EFD5A4'))).join('')
  + ell(0, -31, 29, 9.5, '#6A4634') + ell(0, -32, 27, 8, '#7F5742') + [[-12, -34, '#FFF9EE'], [0, -37, '#E6B84F'], [11, -33, '#FFF9EE'], [-3, -30, '#DDAEA2'], [18, -35, '#E6B84F'], [-19, -31, '#DDAEA2']].map(([x, y, c]) => ell(x, y, 3, 2.7, c)).join('');
const plate = ell(0, 1, 37, 13, '#D9CBB8') + ell(0, -2, 37, 13, '#FFFDF8') + ell(0, -2, 28, 9, '#F3EBDE');
const dumplings = plate + [[-15, -8], [15, -8], [0, -3], [-7, -19], [9, -19]].map(([x, y]) => ell(x, y, 11, 9.5, 'url(#gold)')).join('') + path('M-8 -25Q2 -33 13 -24Q7 -18 3 -20Q-3 -16 -8 -25Z', '#8E4A35') + leaf(0, -27, -40);
const cube = (x, y) => at(x, y, box(-8.5, -8.5, 0, 17, 17, 14, '#D29A50', { top: '#F0CC8C' }));
const tofu = plate + cube(0, -12) + cube(-17, -5) + cube(17, -5) + cube(0, 3) + cube(0, -24) + chili(-8, -35, 0);
const eggDish = plate + path('M-26 -6C-30 -18 -8 -20 0 -17C12 -20 24 -14 20 -5C16 4 -18 5 -26 -6Z', '#FFFFFF', 'stroke="#E9DFD0" stroke-width="1"') + ell(-4, -9, 9, 6.5, 'url(#gold)') + ell(23, -12, 10, 12, 'url(#rice)') + leaf(-6, -17, -25) + chili(-4, 0, 0);
const chickenDish = plate + at(2, -8, chicken, 0.66);

/** Gambar per toko, id-nya sama dengan src/shops/data.ts. */
export const shopArt = {
  geprek: cart('#B5533F', chicken),
  esteh: shadow(26) + ell(0, 0, 47, 27, '#E5D8C6') + ell(0, -4, 47, 27, '#FBF4E8') + at(0, -6, iceTea, 1.42)
    + at(-26, 8, box(-9, -9, 0, 18, 18, 16, '#F0DEC2') + awning(9, 26, '#6F8F65', { out: 9, drop: 8, flap: 5, n: 4 }) + poly([P(-9, -9, 26), P(9, -9, 26), P(9, 9, 26), P(-9, 9, 26)], '#FFFAF1')),
  bakso: stall('#D9A58C', '#B5533F', meatballs),
  kuecubit: stall('#E9CFC2', '#C5806F', cupcake),
  martabak: stall('#E3C79A', '#80593F', steamer),
  buah: stall('#D5DEC5', '#6F8F65', at(0, -2, fruit, 0.82)),
  batagor: cart('#7B9A6C', dumplings),
  kopi: cart('#8A6650', at(0, 0, coffee, 0.85)),
  uduk: stall('#EBD9BF', '#6F8F65', riceBowl),
  tahu: cart('#CC9450', tofu),
  boba: stall('#E9CFC2', '#8A6650', at(0, -2, bubble, 0.82)),
  dapur: stall('#D5DEC5', '#B5533F', at(0, 0, riceBowl + at(18, -24, chicken, 0.4))),
  pecel: stall('#DCC7B2', '#CA7D58', chickenDish),
  bakwan: cart('#6E8FA0', dumplings),
};

/** Gambar makanan, namanya sama dengan MenuArt di src/shops/menus.ts. */
export const foodArt = {
  Ayam: chickenDish, Telur: eggDish, Minuman: at(0, 8, iceTea, 0.74), Nasi: at(0, 2, riceBowl, 0.95), Gorengan: tofu,
  Bakso: at(0, 4, meatballs, 0.95), KueCubit: at(0, 8, cupcake, 0.95), Martabak: at(0, 6, steamer, 1.05), Batagor: dumplings,
  Kopi: at(0, 8, coffee, 0.95), Boba: at(0, 8, bubble, 0.74), EsBuah: at(0, 8, fruit, 0.74),
};

/** Pembeli, tinggi sekitar 78, berdiri di (0, 0). */
export const buyer = ell(0, 0, 17, 6, '#5B4A3C', 'opacity=".22"')
  + path('M-9 -20H-1V-4H-9ZM1 -20H9V-4H1Z', '#5F7D59') + path('M-11 -5Q-5 -9 0 -5V-1H-11ZM0 -5Q6 -9 11 -5V-1H0Z', '#FFF9EE')
  + path('M-10 -38Q-20 -32 -18 -20L-13 -19Q-13 -28 -8 -32ZM10 -38Q20 -32 18 -20L13 -19Q13 -28 8 -32Z', '#BD775C') + ell(-15.5, -18, 3.4, 3.4, 'url(#skin)') + ell(15.5, -18, 3.4, 3.4, 'url(#skin)')
  + path('M-11 -40H11Q15 -28 13 -17Q0 -13 -13 -17Q-15 -28 -11 -40Z', '#D08A6E') + line('M-9 -39L9 -20', '#7A5644', 2.2) + `<rect x="4" y="-24" width="11" height="14" rx="2.5" fill="#FFF9EE"/><rect x="7" y="-20" width="5" height="5" rx="1.5" fill="#B5533F"/>`
  + ell(0, -52, 20, 17, 'url(#skin)') + ell(-20, -51, 3.5, 4.5, '#EFC3A5') + ell(20, -51, 3.5, 4.5, '#EFC3A5')
  + path('M-19 -55Q-18 -66 0 -66Q18 -66 19 -55Q12 -61 4 -59Q-8 -62 -19 -55Z', '#4B362C')
  + ell(-7.5, -50, 2.5, 3.2, '#3A2C25') + ell(7.5, -50, 2.5, 3.2, '#3A2C25') + ell(-6.7, -51.2, 0.8, 0.9, '#FFF') + ell(8.3, -51.2, 0.8, 0.9, '#FFF')
  + ell(-12.5, -45, 3.4, 2.1, '#EBA58D', 'opacity=".65"') + ell(12.5, -45, 3.4, 2.1, '#EBA58D', 'opacity=".65"') + line('M-3 -44.5Q0 -41.5 3 -44.5', '#8E4A35', 1.5)
  + path('M-21 -61C-21 -85 21 -85 21 -61Q0 -68 -21 -61Z', 'url(#helmet)') + path('M-25 -58Q0 -71 25 -58Q23 -63 20 -65Q0 -72 -20 -65Q-23 -63 -25 -58Z', '#5E7B57');
