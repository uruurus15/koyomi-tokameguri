// shigoto.js — 里の守人の仕事ぶりと、段を越えるたびに直っていく里の景色。見た目だけで、進み具合には関わらない
import { glow, puff, shadow, poly, rr, oval, blob, body, ball, stroke, flame, h2, clamp01, smooth } from './core/art.js';

const S = Math.sin, ease = {};
const CYCLE = 420, WORK = 330; // 仕事して、ひと息
// 仕事の進み: k 仕事の濃さ（こよみが近いと 0 へ）、t この回りの中のコマ、w 仕事中か
function state(p, f, close) { const o = ease[p] ??= { k: 1 }; o.k += ((close ? 0 : 1) - o.k) * 0.12; const n = f + { shokudo: 0, niwa: 90, kairou: 200, horiba: 40, koudou: 270 }[p], t = n % CYCLE, rest = smooth(WORK - 14, WORK, t) * (1 - smooth(CYCLE - 14, CYCLE, t)); return { k: o.k * (1 - rest), t, n, rest }; }
const seg = (a, b, v) => clamp01((v - a) / (b - a));

export const TOOLX = { shokudo: 25, niwa: 27, kairou: 24, horiba: 26 }; // 守人の手もとの道具の横位置
// 体の動き: { x, y, rot, sx, sy }。足もとを軸に傾ける
export function pose(p, f, close) {
  const { k, n, rest } = state(p, f, close), br = 1 + S(f * 0.05) * 0.012; let x = 0, y = 0, rot = 0;
  if (p === 'shokudo') { rot = (0.05 + S(n * 0.09) * 0.045) * k; x = S(n * 0.09 + 0.8) * 1.4 * k; } // 鍋をかきまぜる
  if (p === 'niwa') { const c = n % 44; rot = (0.1 + (c < 8 ? S(c / 8 * Math.PI) * 0.07 : 0)) * k; x = 2 * k; } // ちょきん
  if (p === 'kairou') { const c = n % 60; rot = 0.09 * k; y = c < 10 ? -S(c / 10 * Math.PI) * 1.2 * k : 0; } // 帳面をのぞきこむ
  if (p === 'horiba') { const c = n % 58, up = smooth(0, 30, c), hit = seg(30, 36, c), back = smooth(40, 58, c); rot = (-0.2 * up * (1 - hit) + 0.24 * hit * (1 - back)) * k; y = -1.6 * up * (1 - hit) * k; } // つるはし
  if (p === 'koudou') { x = S(n * 0.022) * 7 * k; y = -Math.abs(S(n * 0.11)) * 0.9 * k; rot = S(n * 0.11) * 0.025 * k; } // 灯の見まわり
  return { x, y, rot, sy: br - rest * 0.02, sx: 2 - br };
}
// 手もとの道具（体のうしろ）
export function toolBack(g, p, x, y) {
  if (p === 'shokudo') { const q = x + 25; shadow(g, q, y, 11, 2.6, 0.4); for (const s of [-1, 1]) { rr(g, q + s * 7 - 1.4, y - 7, 2.8, 7, 0.6); body(g, '#6a5a58', y - 7, y, { lw: 0.6 }); } }
  if (p === 'niwa') { const q = x + 27; shadow(g, q, y, 11, 2.6, 0.4); rr(g, q - 5, y - 7, 10, 7, 1.4); body(g, '#b8683c', y - 7, y, { lw: 0.7 }); rr(g, q - 6.4, y - 9, 12.8, 3, 1); body(g, '#c87848', y - 9, y - 6, { lw: 0.7 }); }
  if (p === 'horiba') { const q = x + 29; shadow(g, q, y, 14, 3, 0.45); blob(g, [q - 13, y + 1, q - 11, y - 8, q - 3, y - 14, q + 6, y - 11, q + 13, y - 3, q + 12, y + 1]); body(g, '#8a8494', y - 14, y + 1, { hi: 0.36, lw: 0.9 }); }
}
export function toolFront(g, p, x, y, f, close) {
  const { k, n } = state(p, f, close);
  if (p === 'shokudo') {
    const q = x + 25; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q, y - 2, 12, '#ff8a30', 0.5); g.restore(); for (let i = -1; i < 2; i++) flame(g, q + i * 3.6, y - 0.6, 2.2, 5, f + i * 17);
    g.beginPath(); g.moveTo(q - 11, y - 14); g.quadraticCurveTo(q - 11, y - 5, q, y - 5); g.quadraticCurveTo(q + 11, y - 5, q + 11, y - 14); g.closePath(); body(g, '#4a4450', y - 14, y - 5, { hi: 0.4, lw: 0.9 }); oval(g, q, y - 14, 11, 2.8); g.fillStyle = '#c88a48'; g.fill(); stroke(g, '#2c2630', 1); for (let i = 0; i < 4; i++) { oval(g, q - 6 + i * 4 + S(n * 0.09 + i) * 0.8 * k, y - 14 + S(i * 2) * 0.8, 1.3, 0.8); g.fillStyle = ['#f6f0e0', '#e08050', '#8ab858', '#f6f0e0'][i]; g.fill(); }
    for (let i = 0; i < 4; i++) { const t = (f * 0.009 + i / 4) % 1; puff(g, q + S(t * 5 + i * 2) * 3, y - 17 - t * 24, 3 + t * 6, '#ffffff', 0.5 * (1 - t) * Math.min(1, t * 5), i % 4); }
  }
  if (p === 'niwa') { // 鉢の松を刈る
    const q = x + 27, c = n % 44; g.beginPath(); g.moveTo(q, y - 9); g.quadraticCurveTo(q + 4, y - 15, q - 1, y - 21); stroke(g, '#3c2418', 3); g.beginPath(); g.moveTo(q, y - 9); g.quadraticCurveTo(q + 4, y - 15, q - 1, y - 21); stroke(g, '#8a5a38', 1.8); const j = c < 8 ? S(c * 2.4) * 0.7 * k : 0;
    for (const [a, b, r] of [[6, -16, 5.4], [-7, -20, 5.6], [1, -27, 6.6]]) { blob(g, [q + a - r + j, y + b + 1.6, q + a - r * 0.6 + j, y + b - r * 0.55, q + a + j, y + b - r * 0.72, q + a + r * 0.6 + j, y + b - r * 0.5, q + a + r + j, y + b + 1.6, q + a + j, y + b + 2.6]); body(g, '#4a8a48', y + b - r * 0.7, y + b + 2.6, { hi: 0.45, lw: 0.7 }); }
    if (k > 0.3) for (let i = 0; i < 4; i++) { const t = (c - 6 - i) / 34; if (t <= 0 || t >= 1) continue; const a = h2(i, Math.floor(n / 44), 5) - 0.5; g.save(); g.globalAlpha = k * Math.min(1, (1 - t) * 3); g.translate(q - 9 + a * 16 + S(t * 8 + i) * 2, y - 20 + t * 20); g.rotate(t * 5 + i); oval(g, 0, 0, 1.7, 0.8); g.fillStyle = '#7cc05c'; g.fill(); g.restore(); }
  }
  if (p === 'kairou') { // 帳場づくえ: 帳面と、積みあがる銭
    const q = x + 24, c = n % 60, m = Math.floor(n / 60) % 6; shadow(g, q, y, 14, 2.8, 0.4); for (const s of [-1, 1]) { rr(g, q + s * 10 - 1.2, y - 9, 2.4, 9, 0.4); body(g, '#6a3e2a', y - 9, y, { lw: 0.6 }); } rr(g, q - 13.5, y - 12, 27, 3.6, 0.8); body(g, '#94583a', y - 12, y - 8.4, { hi: 0.4, lw: 0.8 });
    poly(g, [q - 11, y - 12.4, q - 1, y - 12.4, q - 2, y - 15.4, q - 10, y - 15.4]); g.fillStyle = '#fff6e0'; g.fill(); stroke(g, '#4a3028', 0.7); g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(q - 9 + i * 2.4, y - 14.8); g.lineTo(q - 9.2 + i * 2.4, y - 13); } stroke(g, 'rgba(60,40,60,0.7)', 0.5);
    const coin = (cx, cy, a = 1) => { g.save(); g.globalAlpha *= a; oval(g, cx, cy, 3, 1.2); g.fillStyle = '#f0c040'; g.fill(); stroke(g, '#6a4410', 0.6); g.restore(); }; for (let i = 0; i < 3; i++) coin(q + 10, y - 13 - i * 1.3); for (let i = 0; i < m; i++) coin(q + 4, y - 13 - i * 1.3); if (c < 22 && k > 0.2) { const t = c / 22; coin(q + 4, y - 13 - m * 1.3 - (1 - t) * (1 - t) * 16, k * Math.min(1, t * 4)); }
  }
  if (p === 'horiba') { // 岩を割る
    const q = x + 24, c = n % 58, t = (c - 35) / 23; g.beginPath(); g.moveTo(q + 2, y - 11); g.lineTo(q + 5, y - 7); g.lineTo(q + 3, y - 4); stroke(g, 'rgba(40,34,52,0.8)', 0.9); for (const [a, b, r, col] of [[9, -6, 2, '#7ae0ff'], [13, -3, 1.5, '#ffd860']]) { ball(g, q + a - 2, y + b, r, col, { lw: 0.5 }); }
    if (t > 0 && t < 1 && k > 0.3) { g.save(); g.globalAlpha = k * (1 - t); g.globalCompositeOperation = 'lighter'; glow(g, q + 1, y - 12, 12 * (1 - t * 0.5), '#ffd070', 0.9 * (1 - t)); g.restore(); for (let i = 0; i < 5; i++) { const a = -0.5 - h2(i, Math.floor(n / 58), 8) * 2.2, v = 10 + h2(i, 3, 8) * 9; g.save(); g.globalAlpha = k * (1 - t); g.fillStyle = i % 2 ? '#c8c0d0' : '#7a7486'; oval(g, q + 1 + Math.cos(a) * v * t, y - 12 + S(a) * v * t + t * t * 18, 1.3 * (1 - t * 0.4)); g.fill(); g.restore(); } }
  }
  if (p === 'koudou') for (let i = 0; i < 5; i++) { // 寄ってくる灯の粒
    const t = (n * 0.006 + i / 5) % 1, a = i * 1.9 + n * 0.01, r = (1 - t) * 30, q = x + 13; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q + Math.cos(a) * r, y - 14 + S(a) * r * 0.7, 3.6, '#ffd890', 0.9 * k * S(t * Math.PI)); g.restore(); }
}

// 段を越えた所から、里の景色が直っていく。n = 越えた段の数（灯がともれば満ちる）
export const LAMPS = [-47, 47, -86]; // 参道の灯（狐火回廊の入口からの横位置）
export function mended(g, p, x, y, n, f, night, petals, winter) {
  if (n <= 0) return;
  if (p === 'niwa') { // 門の前の花だんと、蝶
    for (const s of [-1, 1]) for (let i = 0; i < 4 + n * 2; i++) { const q = x + s * (30 + i * 5.2), h = 6 + h2(i, s + 2, 71) * 5, w = S(f * 0.03 + i) * 0.7, P = petals || ['#ff8aa8', '#ffd45a', '#ffffff', '#b49aff'], c = P[(i + (s > 0 ? 1 : 0)) % P.length]; g.beginPath(); g.moveTo(q, y + 3); g.quadraticCurveTo(q, y - h * 0.5, q + w, y - h); stroke(g, '#4a8a3c', 0.9); for (let j = 0; j < 5; j++) { const a = j * 1.257; oval(g, q + w + Math.cos(a) * 1.7, y - h + S(a) * 1.7, 1.4); g.fillStyle = c; g.fill(); } oval(g, q + w, y - h, 1); g.fillStyle = '#ffb030'; g.fill(); }
    if (night < 0.6 && !winter) for (let i = 0; i < n + 1; i++) { const q = x - 40 + i * 44 + S(f * 0.013 + i * 2) * 22, u = y - 22 + S(f * 0.031 + i * 3) * 9, w = Math.abs(S(f * 0.24 + i)); for (const s of [-1, 1]) { oval(g, q + s * 1.9 * w, u, 2 * w + 0.3, 2.3); g.fillStyle = i % 2 ? '#fff2a8' : '#ffc0e0'; g.fill(); stroke(g, 'rgba(90,50,70,0.7)', 0.4); } }
  }
  if (p === 'kairou') for (let i = 0; i < Math.min(LAMPS.length, 1 + n); i++) { // 参道の灯（道しるべの灯と番頭をよけて並べる）
    const q = x + LAMPS[i], h = 19, s = i % 2; rr(g, q - 0.9, y - h, 1.8, h + 3, 0.4); body(g, '#7a3a28', y - h, y + 3, { lw: 0.6 }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q, y - h - 4, 15, '#ff9a48', 0.35 + 0.35 * night + S(f * 0.07 + i * 2 + s) * 0.05); g.restore(); rr(g, q - 4, y - h - 8.6, 8, 9.6, 1.6); body(g, '#ffe6b0', y - h - 8.6, y - h + 1, { lo: 0.16, lw: 0.8 }); rr(g, q - 4.8, y - h - 10, 9.6, 2.2, 0.6); body(g, '#b8382a', y - h - 10, y - h - 7.8, { lw: 0.6 }); flame(g, q, y - h - 1, 1.8, 4.6, f + i * 9); }
  if (p === 'horiba') { // 掘り出した石の箱
    const y0 = y; for (let j = 0; j < Math.min(2, n); j++) { const q = x + 36 + j, w = 19, y = y0 - j * 10.4; if (!j) shadow(g, q, y + 3, 12, 2.6, 0.4); for (let i = 0; i < 6; i++) { const c = ['#7ae0ff', '#ffd860', '#ff9ac0', '#a0f0a0', '#c8a8ff', '#7ae0ff'][(i + j * 2) % 6], a = q - 7 + i * 2.8, b = y - 9 - (i % 3 === 1 ? 3 : 0.4); poly(g, [a - 2.6, b + 2, a - 1.4, b - 2.4, a + 1.4, b - 2.4, a + 2.6, b + 2, a, b + 4]); body(g, c, b - 2.4, b + 4, { hi: 0.6, lw: 0.6 }); } rr(g, q - w / 2, y - 7.6, w, 10.4, 0.8); body(g, '#a8703e', y - 8, y + 3, { hi: 0.34, lw: 0.9 }); for (const u of [-4.2, -0.6]) { g.fillStyle = 'rgba(60,30,16,0.45)'; g.fillRect(q - w / 2 + 1, y + u, w - 2, 0.7); } const t = (f * 0.012 + j * 0.5) % 1; if (t < 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q - 6 + ((f * 0.012 + j * 0.5) | 0) * 7 % 13, y - 11, 6 * S(t / 0.3 * Math.PI), '#ffffff', 0.9); g.restore(); } }
  }
  if (p === 'koudou') { // トロッコに山もりの光る石
    const q = x, b = y + 1; shadow(g, q, b, 15, 2.6, 0.5); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q, b - 16, 20 + n * 3, '#50e0e0', 0.35 + 0.25 * night + S(f * 0.05) * 0.05); g.restore();
    for (let i = 0; i < 3 + n * 2; i++) { const a = q - 10 + (i * 20) / (2 + n * 2), h = 5 + h2(i, 4, 77) * 5 + n; poly(g, [a - 2.6, b - 11, a - 1.8, b - 11 - h * 0.7, a, b - 11 - h, a + 1.8, b - 11 - h * 0.7, a + 2.6, b - 11]); body(g, i % 3 === 1 ? '#8af0d0' : i % 3 ? '#a8a0ff' : '#6ad4f4', b - 11 - h, b - 11, { hi: 0.6, lw: 0.6 }); }
    poly(g, [q - 15, b - 13, q + 15, b - 13, q + 11, b - 4, q - 11, b - 4]); body(g, '#7c5a44', b - 13, b - 4, { hi: 0.34, lw: 1 }); g.fillStyle = '#5c6478'; g.fillRect(q - 15, b - 13.4, 30, 1.8); for (const s of [-1, 1]) { ball(g, q + s * 7, b - 3, 3.2, '#5c6070', { lw: 0.8 }); oval(g, q + s * 7, b - 3, 1); g.fillStyle = '#c0c8d8'; g.fill(); }
  }
  if (p === 'shokudo') { // 店先の縁台とお茶
    const q = x - 92, b = y + 3; shadow(g, q, b, 17, 2.8, 0.4); for (const s of [-1, 1]) { rr(g, q + s * 12 - 1.2, b - 8, 2.4, 8, 0.4); body(g, '#6a4430', b - 8, b, { lw: 0.6 }); } rr(g, q - 16, b - 11, 32, 3.6, 0.8); body(g, '#c23a2e', b - 11, b - 7.4, { hi: 0.36, lw: 0.8 }); for (const [a, c] of [[-6, '#7aa8c8'], [4, '#e8d8b8']]) { rr(g, q + a - 2, b - 15, 4, 4.2, 1); body(g, c, b - 15, b - 11, { lw: 0.6 }); const t = (f * 0.01 + a) % 1; puff(g, q + a + S(t * 6) * 1, b - 17 - ((t + 1) % 1) * 9, 2.2, '#ffffff', 0.4 * (1 - ((t + 1) % 1))); } for (let i = 0; i < 3; i++) ball(g, q + 11, b - 12.4 - i * 2.2, 1.6, ['#8ac070', '#fff6f0', '#ff9ab0'][i], { lw: 0.5 });
  }
}
