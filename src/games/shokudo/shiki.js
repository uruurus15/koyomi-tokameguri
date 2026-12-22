// shiki.js — 食堂の四季。周回ごとの里の季節（season.js）を、店の外の景色・奥の壁・お客さんの通り・棚の花に出す（見た目だけ）
import { OX, OY, VW, VH } from './data.js';
import { h2, css, mix, dark, lite, glow, shadow, blob, poly, rr, oval, body, ball, stroke } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, X = VW - OX, W = OX - 3.4;
const L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); }, fill = (g, c) => { g.fillStyle = c; g.fill(); };
const MOMI = ['#e0482c', '#f07830', '#f4b03c', '#d03c34'];
// 0 春 / 1 秋 / 2 冬 / 3 夏 … 木の葉・草・道の色
const TONE = [null, { leaf: '#e07030', ground: ['#c8a854', '#946c38'], path: '#d8b484', near: ['#a86c40', '#c89850'], far: '#a88468' }, { leaf: '#eef4fc', ground: ['#f4f8ff', '#b4c8e0'], path: '#c8ccd8', near: ['#90a4b8', '#d0dcec'], far: '#b0c0d8' }, { leaf: '#3c9c44', ground: ['#7cc44c', '#38843c'], path: '#e8d4a8', near: ['#3c8c50', '#64b060'], far: '#6cac94' }];
export function tone(q, ix) { // 春の景色 q を、その季節の色へ。夜は控えめにまぜる
  const T = TONE[ix]; if (!T) return q; const n = q.stars || q.moon ? 1 : 0, k = n ? 0.36 : q.lit ? 0.55 : 0.82, m = (a, b, r = k) => css(mix(a, b, r));
  return { ...q, leaf: m(q.leaf, T.leaf, n ? 0.6 : 0.85), ground: q.ground.map((c, i) => m(c, T.ground[i])), path: m(q.path, T.path, k * 0.7), near: q.near.map((c, i) => m(c, T.near[i], k * 0.7)), far: q.far.map(c => m(c, T.far, k * 0.4)) };
}
export function roofs(g, q, ix) { // 屋根の雪・柿の木の実の前に描くもの
  if (ix !== 2) return; const c = q.stars || q.moon ? '#c4d0ec' : q.lit ? '#f8dce0' : '#fbfdff';
  for (const [x, y, s] of [[11, 206, 1], [37, 201, 0.82]]) { g.save(); g.translate(x, y); g.scale(s, s); blob(g, [-9.4, -20.4, 0, -22.4, 9.4, -20.4, 12.6, -14.6, 9, -13.2, 5.4, -15, 1.4, -13, -3, -15, -7, -13.2, -12.6, -14.6]); body(g, c, -22, -13, { hi: 0.4, lo: 0.16, lw: 0.5, line: 0.5 }); g.restore(); }
}
const momiji = (g, x, y, r, c, a = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10, z = i % 2 ? r * 0.42 : r; i ? g.lineTo(x + C(q) * z, y + S(q) * z) : g.moveTo(x + z * C(q), y + z * S(q)); } g.closePath(); fill(g, c); };
const petal = (g, x, y, r, c, a) => { oval(g, x, y, r, r * 0.62, a); fill(g, c); };
export function near(g, q, ix) { // 木と灯籠の手前: 実・積もった雪・落ち葉・ひまわり
  const n = q.stars || q.moon, d = c => n ? css(mix(c, '#1c2048', 0.34)) : c;
  if (ix === 1) { for (const [a, b] of [[-3, 208], [2, 212], [8, 206], [12, 211], [5, 200]]) ball(g, a, b, 1.9, d('#f08428'), { hi: 0.6, lw: 0.5 }); for (let i = 0; i < 26; i++) momiji(g, h2(i, 81) * W, 214 + h2(i, 82) * 54, 1.5 + h2(i, 83) * 0.8, d(MOMI[i % 4]), h2(i, 84) * 6); }
  if (ix === 2) { const w = d('#fbfdff'); blob(g, [-6, 200, 0, 194.4, 9, 194.6, 15, 200, 11, 203, 6, 200.6, 1, 203, -3, 200.8]); body(g, w, 194, 203, { hi: 0.4, lo: 0.14, lw: 0.4, line: 0.45 }); blob(g, [34.6, 217.6, 37, 214, 41, 212.8, 45, 214, 47.4, 217.6, 43, 216.6, 39, 217.8]); body(g, w, 212, 218, { hi: 0.4, lo: 0.14, lw: 0.4, line: 0.45 }); // 雪だるま
    shadow(g, 26, 262, 9, 2.4, 0.3); ball(g, 26, 256, 6.6, w, { hi: 0.4, lo: 0.2, lw: 0.6 }); ball(g, 26, 246.4, 4.8, w, { hi: 0.4, lo: 0.18, lw: 0.6 }); for (const k of [-1.6, 1.6]) { oval(g, 26 + k, 245.8, 0.6, 0.8); fill(g, '#2c2030'); } poly(g, [25.4, 247, 29.6, 248, 25.6, 248.4]); fill(g, '#f08030'); rr(g, 21.6, 249.8, 8.8, 2, 0.9); body(g, d('#d8443c'), 249, 252, { lw: 0.5 }); rr(g, 28, 251, 2.2, 5, 0.6); body(g, d('#d8443c'), 250, 256, { lw: 0.5 }); poly(g, [21.8, 243.4, 23, 239.4, 29, 239.4, 30.2, 243.4]); body(g, d('#4c74a8'), 239, 244, { hi: 0.4, lw: 0.55 }); }
  if (ix === 3) for (const [x, y, h] of [[17, 262, 24], [27, 266, 19], [9, 266, 15]]) { L(g, d('#4c9438'), 1.2, x, y, x + 0.6, y - h); for (const k of [-1, 1]) { blob(g, [x, y - h * 0.4, x + k * 4, y - h * 0.62, x + k * 6, y - h * 0.44, x + k * 3, y - h * 0.34]); fill(g, d('#58a840')); } const cy = y - h; for (let i = 0; i < 11; i++) { const a = i * TAU / 11; petal(g, x + 0.6 + C(a) * 3.6, cy + S(a) * 3.6, 1.9, d(i % 2 ? '#ffd034' : '#ffbc20'), a); } ball(g, x + 0.6, cy, 2.5, d('#8c5424'), { lw: 0.5 }); }
}
export function street(g, ix, st) { // 右の通りの石畳に、落ちたもの
  const n = st > 2, d = c => n ? css(mix(c, '#201c44', 0.3)) : c; g.save(); g.beginPath(); g.rect(X + 4, 0, OX, VH); g.clip();
  if (ix === 0) for (let i = 0; i < 26; i++) petal(g, X + 4 + h2(i, 91) ** 0.6 * 44, h2(i, 92) * VH, 1.3, d(i % 3 ? '#ffc4d8' : '#ffe4ee'), h2(i, 93) * 6);
  if (ix === 1) for (let i = 0; i < 30; i++) momiji(g, X + 4 + h2(i, 91) ** 0.6 * 44, h2(i, 92) * VH, 1.7 + h2(i, 94), d(MOMI[i % 4]), h2(i, 93) * 6);
  if (ix === 2) { // 通りのはしに寄せた雪。足あとと、石のすきまの雪
    const edge = y => VW - 9 - S(y * 0.05) * 3.4 - S(y * 0.13 + 1) * 2 - h2(Math.floor(y / 9), 95) * 1.6; for (const [o, c] of [[-2.4, d('#8ca0c0')], [0, d('#dbe6f6')], [3, d('#fbfdff')]]) { g.beginPath(); g.moveTo(VW + 2, -4); for (let y = -4; y <= VH + 4; y += 4) g.lineTo(edge(y) + o, y); g.lineTo(VW + 2, VH + 4); g.closePath(); fill(g, c); }
    for (let i = 0; i < 34; i++) { oval(g, X + 5 + h2(i, 91) * 34, h2(i, 92) * VH, 0.8 + h2(i, 93) * 2, 0.6 + h2(i, 94) * 0.8, h2(i, 97)); fill(g, d(i % 3 ? '#dfe8f6' : '#ffffff')); }
  }
  if (ix === 3) for (let i = 0; i < 4; i++) { const y = 40 + i * 62; g.beginPath(); g.ellipse(X + 34, y, 11, 3.6, 0.2, 0, TAU); fill(g, 'rgba(120,170,210,0.34)'); g.beginPath(); g.ellipse(X + 31, y - 1, 5, 1, 0.2, 0, TAU); fill(g, 'rgba(255,255,255,0.4)'); } // 打ち水
  g.restore();
}
// 奥の壁につるす季節の飾り（注文の札の合い間に見える）
export function wall(g, ix) {
  const y = OY - 17.4, x0 = OX + 4, x1 = VW - OX - 4;
  if (ix === 0) for (let i = 0; i < 8; i++) { const x = x0 + 26 + i * 47; L(g, '#6c4634', 1.1, x - 13, y - 6, x - 4, y - 3.4, x + 6, y - 5, x + 13, y - 2.6); for (let k = 0; k < 7; k++) { const a = x - 12 + k * 4, b = y - 4.6 + S(k * 1.7) * 1.8; for (let j = 0; j < 5; j++) petal(g, a + C(j * 1.257) * 1.4, b + S(j * 1.257) * 1.4, 1.2, k % 2 ? '#ffb8d0' : '#ffdce8', j * 1.257); oval(g, a, b, 0.6); fill(g, '#e8587c'); } }
  if (ix === 1) for (let i = 0; i < 8; i++) { const x = x0 + 26 + i * 47; for (const a of [-6, 0, 6]) { L(g, '#e8d8a8', 0.6, x + a, y - 8, x + a, y + 7); for (let j = 0; j < 3; j++) { ball(g, x + a, y - 4 + j * 5, 2.3, j % 2 ? '#e87428' : '#f08c34', { hi: 0.5, lw: 0.5 }); L(g, '#5c7030', 0.8, x + a - 1.2, y - 5.8 + j * 5, x + a + 1.2, y - 5.8 + j * 5); } } momiji(g, x + 13, y - 3, 3.2, MOMI[i % 4], i); momiji(g, x + 17, y + 1, 2.4, MOMI[(i + 1) % 4], i * 2); }
  if (ix === 2) { for (let i = 0; i < 8; i++) { const x = x0 + 26 + i * 47; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, y - 9); g.quadraticCurveTo(x + s * 8, y - 8, x + s * 10, y + 5); stroke(g, '#7c5838', 0.7); for (let k = 1; k < 5; k++) { const t = k / 4.4, a = x + s * (16 * t * (1 - t) + 10 * t * t), b = y - 9 + (2 * t * (1 - t) + 14 * t * t); ball(g, a, b, 1.7, k % 2 ? '#fffdf8' : '#ff9cb4', { hi: 0.5, lw: 0.4 }); } } } }
  if (ix === 3) for (let i = 0; i < 8; i++) { const x = x0 + 26 + i * 47, c = ['#a8e0f0', '#ffc8d8', '#c8f0c0', '#ffe8a0'][i % 4]; L(g, '#e8e0d0', 0.5, x, y - 9, x, y - 5); g.save(); g.globalAlpha = 0.86; g.beginPath(); g.arc(x, y - 0.6, 4.4, 2.6, 6.82); g.closePath(); body(g, c, y - 5, y + 2, { hi: 0.7, lo: 0.1, lw: 0.6 }); g.restore(); oval(g, x + 1, y - 2, 1.2, 1); fill(g, ['#e84858', '#4878d0'][i % 2]); L(g, '#e8e0d0', 0.45, x, y + 1.4, x, y + 5); rr(g, x - 1.5, y + 5, 3, 7, 0.3); body(g, '#fffaf0', y + 5, y + 12, { lw: 0.4 }); }
}
// 下の棚の三か所に置く、季節の寄せ植え
export function pot(g, x, y, ix) {
  const cx = x + 12; shadow(g, cx, y + 14, 9, 2.6, 0.45); g.save(); g.translate(cx, y + 8); g.scale(1.45, 1.45);
  if (ix === 0) { for (const [a, b, c, r] of [[-5, -7, -9.4, -0.1], [0, -9, -13, 0], [5, -7, -9, 0.1]]) { L(g, '#4c9440', 1, a * 0.4, -1, a, b); for (const k of [-1, 1]) { blob(g, [a * 0.4, -1, a * 0.4 + k * 3, -5, a * 0.5 + k * 3.4, -8, a * 0.4 + k * 1.2, -4]); fill(g, '#6cb450'); } blob(g, [a - 2, b, a - 2.2, b - 4, a - 0.9, b - 2.8, a, b - 4.8, a + 0.9, b - 2.8, a + 2.2, b - 4, a + 2, b]); body(g, a < 0 ? '#ff6c80' : a ? '#ffd048' : '#ff9cc0', b - 5, b, { hi: 0.45, lw: 0.45 }); void c; void r; } } else vase(g, 0, -4, ix);
  poly(g, [-5.4, -2.4, 5.4, -2.4, 4.2, 4.4, -4.2, 4.4]); body(g, ['#5c94c4', '#a8583c', '#2c4c84', '#4c9c98'][ix], -3, 5, { hi: 0.45, lw: 0.55 }); rr(g, -6, -3.6, 12, 2.2, 0.7); body(g, ['#74acd8', '#c06c4c', '#3c60a0', '#60b4ac'][ix], -4, -1, { hi: 0.45, lw: 0.5 }); g.restore();
}
// 棚の花: 春の花 / 菊とすすき / 椿 / 朝顔
export function vase(g, cx, y, ix) {
  if (ix === 1) { for (const a of [-6, 6.6]) { g.beginPath(); g.moveTo(cx, y + 3); g.quadraticCurveTo(cx + a * 0.3, y - 6, cx + a, y - 11); stroke(g, '#a89048', 0.7); for (let i = 0; i < 5; i++) L(g, '#fff0c4', 0.7, cx + a * (0.74 + i * 0.06), y - 7 - i, cx + a * (0.74 + i * 0.06) + (a < 0 ? -2 : 2), y - 5 - i); } for (const [a, b, c] of [[-3.4, -2.6, '#ffd040'], [3.6, -2.4, '#f0884c'], [0, -6, '#fff4d0']]) { L(g, '#4c8a3c', 0.8, cx, y + 3, cx + a, y + b); for (let i = 0; i < 10; i++) { const q = i * TAU / 10; petal(g, cx + a + C(q) * 1.8, y + b + S(q) * 1.6, 1.1, c, q); } oval(g, cx + a, y + b, 0.9); fill(g, '#d89020'); } return true; }
  if (ix === 2) { for (const [a, b] of [[-4, -2], [4.2, -2.6], [0, -6.6]]) { L(g, '#5c4030', 0.9, cx, y + 3, cx + a, y + b); for (const k of [-1, 1]) { blob(g, [cx + a, y + b + 1, cx + a + k * 3.4, y + b - 1.4, cx + a + k * 5, y + b + 0.8, cx + a + k * 3, y + b + 2.4]); fill(g, '#2c6c3c'); } for (let i = 0; i < 5; i++) { const q = i * 1.257; petal(g, cx + a + C(q) * 1.4, y + b + S(q) * 1.3, 1.5, i % 2 ? '#e03448' : '#c82438', q); } oval(g, cx + a, y + b, 1); fill(g, '#ffe070'); } return true; }
  if (ix === 3) { for (const a of [-3, 3]) L(g, '#c89c54', 0.7, cx + a, y + 3, cx + a, y - 10); for (const [a, b] of [[-5, -1], [5, -4], [-4, -8]]) { blob(g, [cx + a - 2.4, y + b, cx + a, y + b - 2.2, cx + a + 2.4, y + b, cx + a, y + b + 2.4]); fill(g, '#5ca84c'); } for (const [a, b, c] of [[-2, -4, '#5c70e8'], [3, -0.6, '#d868b8'], [1.4, -8.6, '#8c70e8']]) { oval(g, cx + a, y + b, 2.8, 2.6); fill(g, c); oval(g, cx + a, y + b, 1.1, 1); fill(g, '#ffffff'); } return true; }
  return false;
}
// 舞うもの。外の景色と通りだけに降らせ、台所の中へは入れない
export function falling(g, f, ix, st, ev, add) {
  if (ev === 'ame' || (ix === 0 && st === 4)) return; g.save(); g.beginPath(); g.rect(0, 0, W, VH); g.rect(X + 4, 0, OX, VH); g.clip(); const n = ix === 2 ? 34 : ix === 3 ? 0 : 9, dim = st > 2 ? 0.75 : 0.95;
  for (let i = 0; i < n; i++) { const right = i % 2, v = (ix === 2 ? 0.34 : 0.42) + h2(i, 61) * 0.3, y = (f * v + h2(i, 62) * 300) % 290 - 10, x = (right ? X + 2 : -4) + (h2(i, 63) * 52 + S(f * 0.016 + i * 1.9) * 7 + 52) % 52, a = f * 0.03 + i; g.globalAlpha = dim;
    if (ix === 2) { oval(g, x, y, 0.6 + h2(i, 64) * 0.8); fill(g, '#ffffff'); } else { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.4 + 0.6 * Math.abs(S(a * 1.7))); if (ix === 1) momiji(g, 0, 0, 2.3, MOMI[i % 4]); else petal(g, 0, 0, 1.6, i % 2 ? '#ffc8dc' : '#fff0f6', 0); g.restore(); } }
  if (ix === 1 && st < 3) for (let i = 0; i < 2; i++) { const x = 24 + S(f * 0.011 + i * 2.6) * 19, y = 190 + i * 26 + S(f * 0.027 + i) * 9, k = C(f * 0.011 + i * 2.6) > 0 ? 1 : -1, w = S(f * 0.9 + i) * 0.5; for (const b of [-1.4, 0.6]) for (const s of [-1, 1]) { oval(g, x + k * b, y + s * 2.2, 0.8, 2.6, s * (0.2 + w * 0.3)); fill(g, 'rgba(235,245,255,0.72)'); } L(g, '#d8402c', 1.1, x + k * 2, y, x - k * 5, y + 0.6); ball(g, x + k * 2.6, y, 1.1, '#a82c20', { lw: 0.3 }); } // 赤とんぼ
  if (ix === 3 && st > 1) add(() => { for (let i = 0; i < 6; i++) { const k = 0.5 + 0.5 * S(f * 0.045 + i * 1.7); glow(g, X + 8 + h2(i, 65) * 40 + S(f * 0.009 + i) * 6, 60 + h2(i, 66) * 190, 5, '#d8ff70', k * 0.8); } });
  g.restore();
}
void lite; void dark;
