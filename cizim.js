// Bütün resimler burada, düşük çözünürlükte piksel piksel çiziliyor.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

// Dikey, noktalı (dither) renk geçişi
function sky(c, W, y0, y1, cols) {
  const H = y1 - y0, im = c.createImageData(W, H), pal = cols.map(rgb);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H * (pal.length - 1), i = Math.floor(v);
    const k = v - i > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? i + 1 : i;
    im.data.set([...pal[k], 255], (y * W + x) * 4);
  }
  c.putImageData(im, 0, y0);
}
function box(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function disc(c, col, x, y, r) {
  for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); box(c, col, x - w, y + j, w * 2 + 1, 1); }
}
function line(c, col, x0, y0, x1, y1, t = 1) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
  for (let i = 0; i <= n; i++) box(c, col, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, t);
}
function hills(c, W, H, base, amp, len, ph, col, lit) {
  for (let x = 0; x < W; x++) {
    const y = Math.round(base - amp * (Math.sin(x / len + ph) * .6 + Math.sin(x / len * 2.3 + ph * 2) * .3 + .4));
    box(c, col, x, y, 1, H - y); box(c, lit, x, y, 1, 1);
  }
}
function cloud(c, x, y, w, top, low, seed) {
  const r = rnd(seed);
  for (let j = 0; j < 7; j++) {
    const k = [.3, .55, .8, 1, .9, .6, .35][j], ww = w * k * (.85 + r() * .15);
    box(c, j < 4 ? top : low, x + (w - ww) * (.3 + r() * .4), y + j, ww, 1);
  }
}
function branch(c, col, x, y, a, len, t, r) {
  const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
  line(c, col, x, y, x1, y1, t);
  if (len < 4) return;
  branch(c, col, x1, y1, a + .25 + r() * .5, len * .66, 1, r);
  branch(c, col, x1, y1, a - .25 - r() * .5, len * .7, 1, r);
}
function wheel(c, x, y, r) {
  disc(c, '#1d0a12', x, y, r); disc(c, '#3b1a20', x, y, r - 2);
  disc(c, '#b4482a', x, y, Math.round(r * .55)); disc(c, '#e2753c', x - 1, y - 1, Math.round(r * .3)); disc(c, '#3b1a20', x, y, 1);
}
// Işık arkadan, ufuktaki güneşten geliyor: üst kenarlar parlak
function tractor(c, x, y) {
  const b = (col, a, d, w, h) => box(c, col, x + a, y + d, w, h);
  b('#2b1018', 8, -21, 34, 5);
  b('#7c2f2a', 4, -36, 34, 16); b('#a8472f', 4, -36, 34, 5); b('#ffb35c', 4, -37, 34, 1);
  b('#5a2023', 8, -29, 18, 1); b('#5a2023', 8, -26, 18, 1); b('#5a2023', 8, -23, 18, 1);
  b('#421820', 2, -35, 3, 14); b('#ffd98a', 0, -33, 3, 4);
  b('#2b1018', 12, -52, 3, 16); b('#2b1018', 11, -53, 5, 2); b('#ff9a4a', 11, -54, 5, 1);
  line(c, '#1d0a12', x + 38, y - 36, x + 43, y - 43, 2); line(c, '#1d0a12', x + 40, y - 46, x + 46, y - 40, 2);
  // sürücü ve yanındaki
  b('#40263a', 50, -31, 17, 5);
  b('#d8c3b4', 55, -47, 11, 17); b('#d8c3b4', 54, -45, 13, 14); b('#a98a88', 62, -46, 4, 16); b('#a98a88', 66, -44, 1, 13); b('#fff0c0', 56, -48, 7, 1);
  line(c, '#e0a27a', x + 55, y - 42, x + 46, y - 37, 2);
  b('#d99670', 57, -50, 4, 3);
  b('#3b1620', 56, -60, 8, 11); b('#3b1620', 55, -59, 10, 9); b('#64292a', 56, -59, 5, 6); b('#ffb35c', 57, -61, 6, 1); b('#e0a27a', 54, -56, 2, 4);
  b('#f1d3b3', 46, -36, 6, 9); b('#4a1c22', 46, -42, 6, 6); b('#4a1c22', 45, -41, 8, 4); b('#ffb35c', 47, -43, 4, 1);
  b('#2b1018', 48, -27, 24, 3); b('#2b1018', 69, -37, 3, 12);
  wheel(c, x + 58, y - 14, 15); wheel(c, x + 11, y - 9, 9);
}

// Üstteki büyük manzara. Dönen fonksiyon rüzgârı oynatır.
function field(c, W, H) {
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const g = bg.getContext('2d'), hz = Math.round(H * .56), top = hz + 12, r = rnd(77), small = W < 190;
  sky(g, W, 0, hz + 4, ['#ffeeb8', '#ffe09a', '#ffc76d', '#ff9f50', '#f5733f', '#e5533a']);
  const sx = Math.round(W * (small ? .3 : .42));
  disc(g, '#ffb35c', sx, hz - 12, 23); disc(g, '#ffd98a', sx, hz - 12, 19); disc(g, '#fff3cc', sx, hz - 12, 15);
  cloud(g, W * .62, hz * .5, W * .34, '#c65a45', '#ffd48a', 5); cloud(g, W * .5, hz * .63, W * .42, '#b04a42', '#ffb35c', 9);
  cloud(g, -W * .08, hz * .66, W * .36, '#c65a45', '#ffd48a', 12); cloud(g, W * .72, hz * .77, W * .36, '#9c3c3f', '#ff9a4a', 31);
  hills(g, W, H, hz - 4, 12, 34, 1, '#d2553d', '#f58a4e');
  hills(g, W, H, hz + 2, 9, 23, 4, '#a93f39', '#d9643f');
  hills(g, W, H, hz + 6, 5, 41, 2, '#7c2c33', '#b04a39');
  for (let i = 0; i < 26; i++) box(g, i % 3 ? '#ffb35c' : '#ffe09a', sx - 34 + r() * 68 + i, hz + 4 + r() * 5, 4 + r() * 12, 1);
  for (let x = 0; x < W; x += 1) { box(g, '#4a1724', x, top - 6, 1, 1); box(g, '#4a1724', x, top - 1, 1, 1); if (x % 4 === 0) box(g, '#5e2029', x, top - 6, 1, 8); if (x % 22 === 3) box(g, '#2f0d18', x, top - 10, 2, 14); }
  const tx = Math.round(W * (small ? .1 : .94));
  branch(g, '#2f0d18', tx, top + 4, -1.62, 17, 3, rnd(42));
  sky(g, W, top + 2, H, ['#d98a45', '#b9653a', '#8f452f', '#642a28', '#451823', '#2a0a15']);
  const dx = Math.round(W * (small ? .44 : .66)), dy = Math.round(small ? H * .73 : H * .8);
  const cols = [['#f3b45c', '#c9793f'], ['#d98a45', '#a35333'], ['#a9572f', '#74342b'], ['#743329', '#4b1b25']];
  const back = [], front = [];
  for (let y = top + 1; y < H + 8; y += 3) {
    const d = (y - top) / (H - top), p = cols[Math.min(3, Math.floor(d * 4))];
    for (let x = -2; x < W + 2; x += 2 + Math.floor(r() * 3)) (y > dy + 1 ? front : back).push([x, y + Math.floor(r() * 3), 3 + Math.floor(d * 9 + r() * 3), p[r() < .4 ? 0 : 1], r() * 1.5]);
  }
  const blades = (list, t) => { for (const [x, y, h, col, ph] of list) {
    const s = Math.round((Math.sin(t * 1.6 - x / 19 + y / 31 + ph) + 1) * Math.min(1.6, h / 6));
    c.fillStyle = col; c.fillRect(x, y - (h >> 1), 1, h >> 1); c.fillRect(x + (s >> 1), y - h, 1, (h >> 1) + 1); if (h > 5) c.fillRect(x + s, y - h - 1, 1, 2);
  } };
  return t => { c.drawImage(bg, 0, 0); blades(back, t); tractor(c, dx, dy + 2); blades(front, t); };
}

// Türkiye sınırı: Natural Earth 1:50m verisinden 96x41 ızgara. Her satır [başlangıç, uzunluk].
const TR = [[],[[5,4],[11,1],[38,5],[46,1]],[[4,8],[35,13]],[[4,9],[33,16],[50,2]],[[5,8],[31,21],[79,1],[81,1],[84,2]],[[5,10],[29,24],[55,1],[78,9]],[[4,16],[23,1],[29,28],[76,13]],[[4,8],[15,46],[66,4],[74,15]],[[3,6],[18,72]],[[2,6],[19,71]],[[6,1],[16,74]],[[4,1],[6,3],[11,1],[13,1],[17,73]],[[1,1],[3,1],[5,85]],[[4,86]],[[3,91]],[[3,91]],[[3,91]],[[6,87]],[[5,87]],[[6,86]],[[6,86]],[[7,86]],[[6,87]],[[4,1],[6,87]],[[4,90]],[[4,89]],[[7,86]],[[8,85]],[[8,86]],[[8,86]],[[8,87]],[[10,72],[83,2],[89,2],[92,3]],[[8,67],[77,2],[93,1]],[[12,61]],[[10,3],[15,10],[29,16],[46,5],[53,2],[56,5],[65,6]],[[17,8],[31,12],[48,2],[52,3]],[[18,6],[32,11],[51,3]],[[18,6],[33,9],[51,4]],[[34,5],[51,3]],[[51,2]]];
// İstanbul, Anıtkabir, Kapadokya, Aspendos, Nemrut, İshak Paşa, Efes, Sümela [boylam, enlem]
const YER = [[28.98, 41.01], [32.84, 39.93], [34.83, 38.64], [31.17, 36.94], [38.74, 37.98], [44.13, 39.52], [27.34, 37.94], [39.66, 40.69]];

const CIZ = {
  harita(c, W, H) {
    const r = rnd(8); box(c, '#0b6fae', 0, 0, W, H);
    for (let i = 0; i < W * H / 90; i++) box(c, r() < .5 ? '#1c86c6' : '#0a629b', r() * W, r() * H, 3 + r() * 5, 1);
    const s = Math.max(1, Math.min(Math.floor((W - 6) / 96), Math.floor((H - 8) / 41))), ox = Math.round((W - 96 * s) / 2), oy = Math.round((H - 41 * s) / 2);
    const draw = (col, dx, dy) => TR.forEach((row, j) => row.forEach(([a, n]) => box(c, col, ox + a * s + dx, oy + j * s + dy, n * s, s)));
    for (const [x, y] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) draw('#5cc0ea', x, y);
    draw('#07507f', 0, 4); draw('#f3d58a', 0, 1); draw('#fff0bd', 0, 0);
    TR.forEach((row, j) => row.forEach(([a, n]) => { for (let i = 0; i < n * s; i++) for (let k = 0; k < s; k++) {
      const X = a * s + i, Y = j * s + k, v = Math.sin(X / s / 7) + Math.sin(Y / s / 4 + X / s / 11) + Math.sin((X + Y) / s / 5);
      const b = (BAYER[(Y & 3) * 4 + (X & 3)] - 8) / 14;
      if (v + b > 1.5) box(c, '#c98f52', ox + X, oy + Y, 1, 1); else if (v + b > .7) box(c, '#e6be74', ox + X, oy + Y, 1, 1); else if (v + b < -1.3) box(c, '#8fbf6a', ox + X, oy + Y, 1, 1);
    } }));
    for (const [lon, lat] of YER) {
      const x = ox + Math.round((lon - 25.6) / 19.3 * 96 * s), y = oy + Math.round((42.2 - lat) / 6.45 * 41 * s);
      box(c, '#7a4a2a', x - 1, y, 4, 1); box(c, '#8f1220', x, y - 4, 1, 4); disc(c, '#8f1220', x, y - 7, 4); disc(c, '#e3202f', x, y - 7, 3); box(c, '#fff', x - 1, y - 8, 2, 2);
    }
  },
  yildiz(c, W, H) {
    sky(c, W, 0, H, ['#7a5bd6', '#a58bea', '#cdbdf8', '#e4dafc']);
    const cx = W >> 1, cy = Math.round(H * .5);
    const card = (x, y, col, dark) => { box(c, '#4a339a', x + 2, y + 3, 25, 36); box(c, '#fff', x, y, 25, 36); box(c, col, x + 2, y + 2, 21, 21); box(c, dark, x + 2, y + 18, 21, 5); box(c, '#1d1440', x + 4, y + 26, 14, 2); box(c, '#b9a9ea', x + 4, y + 30, 9, 2); };
    const w = Math.min(38, (W >> 1) - 16);
    card(cx - w - 22, cy - 14, '#4ce0b3', '#0b8f6a'); disc(c, '#fff', cx - w - 10, cy - 4, 5); box(c, '#1d1440', cx - w - 11, cy - 5, 3, 3);
    card(cx + w - 3, cy - 14, '#ff6b9a', '#d92d68'); box(c, '#fff', cx + w + 4, cy - 7, 11, 6); box(c, '#1d1440', cx + w + 6, cy - 5, 2, 2); box(c, '#1d1440', cx + w + 11, cy - 5, 2, 2);
    const star = (R, dy, col, half) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const a = Math.atan2(x, -y), m = Math.abs(((a / (Math.PI * .4)) % 1 + 1.5) % 1 - .5) * Math.PI * .4, k = .46, d = Math.hypot(x, y);
      const e = R * k * Math.sin(Math.PI / 5) / (Math.sin(Math.PI / 5 - m) * k + Math.sin(m));
      if (d <= e && (!half || x > 0 && m < 9 && ((a / (Math.PI * .4)) % 1 + 1) % 1 < .5)) box(c, col, cx + x, cy + y + dy, 1, 1);
    } };
    const R = Math.min(31, Math.floor(H * .47)); star(R, 3, '#4a339a'); star(R, 0, '#c98a00'); star(R - 2, 0, '#ffc61a');
    const G = { $: ['.###.', '#.#..', '.###.', '..#.#', '.###.'], 2: ['###.', '...#', '.##.', '#...', '####'], 0: ['.##.', '#..#', '#..#', '#..#', '.##.'] };
    let x = cx - 13; for (const ch of '$20') { G[ch].forEach((row, j) => [...row].forEach((p, i) => p === '#' && box(c, '#2b1d00', x + i * 2, cy - 3 + j * 2, 2, 2))); x += G[ch][0].length * 2 + 1; }
  },
  muzik(c, W, H) {
    sky(c, W, 0, H, ['#ffd98a', '#ffb35c', '#f5844a', '#e2552f']);
    const cx = W >> 1, y = H - 12;
    const speaker = x => { box(c, '#2a0a15', x, y - 46, 26, 46); box(c, '#5a1a2c', x + 2, y - 44, 22, 42); box(c, '#8c2e3a', x + 2, y - 44, 22, 1); disc(c, '#2a0a15', x + 13, y - 35, 5); disc(c, '#ffb35c', x + 13, y - 35, 2); disc(c, '#2a0a15', x + 13, y - 15, 9); disc(c, '#8c2e3a', x + 13, y - 15, 6); disc(c, '#ffb35c', x + 13, y - 15, 2); };
    const off = Math.min(62, cx - 4); speaker(cx - off); speaker(cx + off - 26);
    disc(c, '#2a0a15', cx, y - 24, 24); [20, 16, 12].forEach(r => { disc(c, '#5a1a2c', cx, y - 24, r); disc(c, '#2a0a15', cx, y - 24, r - 1); });
    disc(c, '#e3202f', cx, y - 24, 8); disc(c, '#ffe6a3', cx, y - 24, 2);
    line(c, '#ffe6a3', cx + 24, y - 45, cx + 17, y - 26, 2); line(c, '#ffe6a3', cx + 17, y - 26, cx + 11, y - 18, 2);
    box(c, '#8c2e2a', 0, y, W, 12); box(c, '#ffb35c', 0, y, W, 1);
    const note = (x, y) => { box(c, '#8c1d2c', x, y, 2, 9); box(c, '#8c1d2c', x + 7, y - 1, 2, 9); box(c, '#8c1d2c', x, y - 1, 9, 2); disc(c, '#8c1d2c', x - 1, y + 9, 2); disc(c, '#8c1d2c', x + 6, y + 8, 2); };
    if (H > 58) { note(cx - 34, 4); note(cx + 28, 3); }
  },
  kilic(c, W, H) {
    const cx = Math.round(W * .5), r = rnd(19);
    sky(c, W, 0, H, ['#2a0a15', '#4a1526', '#7c2430', '#b83c35']);
    const m = Math.min(20, H * .32); disc(c, '#e2553a', cx, Math.round(H * .42), Math.round(m) + 3); disc(c, '#ff8a50', cx, Math.round(H * .42), Math.round(m));
    hills(c, W, H, H * .72, 10, 19, 3, '#6e2130', '#9c3438'); hills(c, W, H, H * .84, 7, 27, 1, '#4a1526', '#7c2a35');
    const g = Math.round(H * .8);
    // taşa saplı kılıç
    const t = Math.max(4, g - 48);
    box(c, '#e8e2e0', cx - 3, t + 15, 3, g - t - 14); box(c, '#a79aa3', cx, t + 15, 3, g - t - 14); box(c, '#6d5c69', cx - 1, t + 17, 2, g - t - 18);
    box(c, '#2a0a15', cx - 11, t + 11, 22, 5); box(c, '#ffc76d', cx - 10, t + 11, 20, 3); box(c, '#b8742f', cx - 10, t + 14, 20, 1);
    box(c, '#4a1c22', cx - 2, t + 3, 4, 8); box(c, '#8c3a34', cx - 2, t + 5, 4, 1); box(c, '#8c3a34', cx - 2, t + 8, 4, 1); disc(c, '#ffc76d', cx, t + 1, 2);
    for (let j = 0; j < 16; j++) { const w = 13 + Math.round(j * .9 + Math.sin(j) * 1.2); box(c, '#33111d', cx - w, g - 4 + j, w * 2, 1); box(c, j < 2 ? '#c4574a' : '#5e2733', cx - w + 1, g - 4 + j, w * .9, 1); }
    line(c, '#1d0710', cx + 2, g - 3, cx + 6, g + 4); line(c, '#1d0710', cx + 6, g + 4, cx + 4, g + 8);
    hills(c, W, H, H - 3, 3, 9, 5, '#2a0a15', '#4a1526');
    for (let i = 0; i < 34; i++) box(c, r() < .5 ? '#ff8a50' : '#ffd98a', r() * W, r() * H * .85, 1, 1);
  },
};
