// tengubody.js — 戦いのなかの大天狗。翼・腕・羽うちわ・袴の脚・顔に関節をもたせ、技ごとの構えのあいだを動く（考え方は yokobody.js と同じ）
// 絵の単位は portraits.js と同じ（足もと y = 100、右向き）。盤面では Z 倍
import { glow, rr, oval, stroke } from './core/art.js';
import { form, Bf as B, Of as O, line, add, both, limb } from './portraits.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const quick = x => 1 - Math.pow(1 - clamp(x), 3), late = x => { x = clamp(x); return x * x * x; };
// ---------- 構え ----------
// fx fy fa: うちわの手と、うちわの向き（0 が上） / ox oy: あいた手 / ax ay bx by: 足（手前・奥） / wo: 翼のひらき 0〜1 wr: 翼の上げ下げ wl: 翼の長さ
// kr kx ky: 頭 / m: 口 e: 目をとじる / r: 全身の傾き x y: ずれ sx sy: のびちぢみ / h: すその流れ
const BASE = { fx: 58, fy: 34, fa: 0.5, ox: -48, oy: 44, ax: 16, ay: 100, bx: -16, by: 96, wo: 0.8, wr: 0, wl: 1, kr: 0, kx: 0, ky: 0, m: 0, e: 0, r: 0, x: 0, y: -14, sx: 1, sy: 1, h: 0 };
const KEYS = Object.keys(BASE), P = o => ({ ...BASE, ...o }), mix = (a, b, k) => { const o = {}; for (const q of KEYS) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
const run = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L[L.length - 1][1]; return mix(L[i][1], L[i + 1][1], (L[i][2] || sm)((t - L[i][0]) / (L[i + 1][0] - L[i][0]))); };
const Q = {
  hover: P({}),
  // 三度のあおぎ: 上から打ちおろす → 下から払いあげる → 身をひねって横へ薙ぐ
  up1: P({ fx: 6, fy: -62, fa: -0.7, ox: -30, oy: 58, r: -0.2, kr: -0.1, wo: 1, wr: -0.35, ax: 26, bx: -26, y: -12 }),
  hit1: P({ fx: 84, fy: 46, fa: 2.1, ox: -60, oy: 20, r: 0.24, kr: -0.1, kx: 8, m: 0.5, wo: 0.9, wr: 0.45, ax: 30, bx: -34, by: 90, y: 0, h: -0.6 }),
  up2: P({ fx: 22, fy: 74, fa: 2.9, ox: -56, oy: 24, r: 0.2, kr: 0, kx: 6, wo: 0.7, wr: 0.3, ax: 28, bx: -28, y: 4 }),
  hit2: P({ fx: 72, fy: -48, fa: 0.55, ox: -42, oy: 66, r: -0.18, kr: -0.05, m: 0.5, wo: 1, wr: -0.45, ax: 18, bx: -22, by: 88, y: -20, h: 0.7 }),
  up3: P({ fx: -56, fy: 18, fa: -1.7, ox: 40, oy: 36, r: -0.14, kr: 0.1, kx: -5, wo: 0.55, wr: 0.1, ax: 22, bx: -30, y: -4, sx: 0.94 }),
  hit3: P({ fx: 94, fy: 4, fa: 1.5, ox: -84, oy: 0, r: 0.12, kx: 7, m: 1, wo: 1, wr: -0.1, wl: 1.12, ax: 34, bx: -38, by: 88, y: -6, sx: 1.05, h: -1 }),
  // 急降下: 翼をかつぎ上げて身をためる → うちわを先に、一本の矢になる → 翼をひろげて止まる
  coil: P({ fx: 30, fy: 60, fa: 2.4, ox: -20, oy: 60, r: -0.3, kr: 0.26, wo: 0.95, wr: -0.85, ax: 26, ay: 66, bx: -4, by: 62, y: -26, sy: 0.93 }),
  dive: P({ fx: 30, fy: -64, fa: 0.1, ox: -34, oy: 56, wo: 0.16, wr: 0.2, wl: 1.15, m: 0.4, ax: 12, ay: 116, bx: -12, by: 112, y: -14, sx: 0.92, sy: 1.1, h: 1 }),
  brake: P({ fx: 70, fy: -10, fa: 0.9, ox: -72, oy: -8, r: -0.32, kr: 0.2, wo: 1, wr: -0.3, wl: 1.1, ax: 44, ay: 90, bx: 14, by: 98, y: -4, h: -0.8 }),
  // つむじ風: 両手でうちわを高くかかげ、身をあずけて叩きおろす
  lift: P({ fx: 12, fy: -70, fa: -0.35, ox: -4, oy: -62, r: -0.12, kr: -0.2, wo: 1, wr: -0.6, ax: 20, bx: -20, y: -24, sy: 1.05 }),
  slam: P({ fx: 74, fy: 66, fa: 2.5, ox: 54, oy: 72, r: 0.36, kr: -0.16, kx: 10, ky: 4, m: 0.8, wo: 0.75, wr: 0.55, ax: 36, bx: -40, by: 94, y: 6, sy: 0.95, h: -0.8 }),
  // 羽の輪: 翼で身をくるんで → 一気に打ちひらく
  wrap: P({ fx: 30, fy: 30, fa: 0.1, ox: -24, oy: 34, kr: 0.2, ky: 8, e: 1, wo: 0, wr: 0.42, wl: 0.98, ax: 8, ay: 84, bx: -8, by: 80, y: -12, sx: 0.92, sy: 0.96 }),
  open: P({ fx: 78, fy: -22, fa: 0.9, ox: -78, oy: -22, kr: -0.16, m: 1, wo: 1, wr: -0.42, wl: 1.22, ax: 26, bx: -26, by: 92, y: -22, sx: 1.05, h: 0.5 }),
  // 羽の大渦: 宙でうちわをのばし、独楽のように回る
  storm: P({ fx: 88, fy: 0, fa: 1.45, ox: -82, oy: -4, kr: 0, m: 0.7, wo: 1, wr: 0.12, wl: 1.18, ax: 10, ay: 104, bx: -10, by: 102, y: -42, h: -1 }),
  roar: P({ fx: 70, fy: 30, fa: 1.2, ox: -66, oy: 30, kr: -0.22, m: 1, wo: 1, wr: -0.55, wl: 1.15, ax: 30, bx: -30, by: 98, y: 0, sx: 1.04, h: 0.4 }),
  flinch: P({ fx: 40, fy: 66, fa: 2.2, ox: -20, oy: 10, r: -0.26, kr: -0.2, e: 1, m: 0.5, wo: 0.5, wr: 0.2, ax: 26, bx: -10, y: -2 }),
  down: P({ fx: 58, fy: 92, fa: 1.9, ox: -34, oy: 84, r: 0.22, kr: 0.34, kx: 8, ky: 10, e: 1, wo: 0.3, wr: 0.75, ax: 42, ay: 86, bx: -36, by: 86, y: 14, sy: 0.96 }),
};
const HOLD = { fan: [Q.hit3, 16], swoop: [Q.brake, 18], ring: [Q.open, 16], gust: [Q.slam, 6], storm: [Q.brake, 14] }; // 技を終えたあとの、決めの間
function want(e, w) { // 技のようす → いまの構え
  const t = e.t, f = w.f; if (e.stunT > 0) return [{ ...Q.down, ky: Q.down.ky + S(f * 0.08) * 2 }, 0.22];
  switch (e.state) {
    case 'fan': return [run(t, [[0, Q.hover], [16, Q.up1], [18, Q.up1, late], [22, Q.hit1], [30, Q.hit1], [38, Q.up2], [40, Q.up2, late], [44, Q.hit2], [51, Q.hit2], [60, Q.up3], [62, Q.up3, late], [66, Q.hit3]]), 0.66];
    case 'swoopAim': { const q = run(t, [[0, Q.hover], [16, Q.coil]]); return [t > 26 ? { ...q, x: q.x + S(f * 2.1) * 1.6 } : q, 0.4]; }
    case 'swoop': return [Q.dive, 0.6];
    case 'gust': return [run(t, [[0, Q.hover], [13, Q.lift], [17, Q.lift, late], [21, Q.slam], [34, Q.slam], [40, Q.hover]]), 0.66];
    case 'ring': return [run(t, [[0, Q.hover], [14, Q.wrap], [18, Q.wrap, quick], [22, Q.open], [32, Q.open], [41, Q.wrap], [44, Q.wrap, quick], [48, Q.open]]), 0.66];
    case 'storm': return [run(t, [[0, Q.hover], [16, Q.wrap], [22, Q.storm], [124, Q.storm]]), 0.5];
  }
  if (w.roar > 0) return [w.roar > 30 ? Q.flinch : Q.roar, 0.5]; if (w.hold > 0) return [w.hq, 0.6];
  const v = w.v, fl = S(w.ph); return [P({ wr: fl * 0.42, wo: 0.82 + 0.12 * C(w.ph), y: -9 - S(w.ph - 0.9) * 5, r: 0.2 * v * w.lead, kr: -0.12 * v * w.lead, h: v * 0.7 * w.lead, ax: 16 - 12 * v * w.lead, bx: -16 - 14 * v * w.lead, by: 96 - 6 * v, fy: 34 + S(w.ph - 1.4) * 3, oy: 44 + S(w.ph - 1.7) * 3, fa: 0.5 + S(f * 0.05) * 0.1 }), 0.24];
}
// ---------- 体を描く ----------
const ik = (x, y, px, py, a, b, d) => { const L = clamp(Math.hypot(px - x, py - y), 6, a + b - 0.5), q = Math.atan2(py - y, px - x), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)) * d; return [x + C(q + k) * a, y + S(q + k) * a, x + C(q) * L, y + S(q) * L]; };
function wing(g, q, p, far) { // 羽を三段に重ねる。wo でひらき、とじると下へそろう
  g.save(); g.scale(q, 1); g.translate(24, -10); g.rotate(p.wr); g.scale(1.22, 1.22); if (far) g.scale(0.94, 0.94);
  for (let r = 2; r >= 0; r--) for (let i = 7; i >= 0; i--) { const a = (0.98 + i * 0.1) * (1 - p.wo) + (-1.18 + i * 0.27) * p.wo, len = (104 - Math.abs(i - 2.4) * 7) * (1 - r * 0.27) * p.wl, c = r === 0 ? '#4a5278' : i % 2 ? '#20243a' : '#2c3250'; g.save(); g.rotate(a); form(g, () => { g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(len * 0.6, -11, len, -1); g.quadraticCurveTo(len * 0.72, 9, 0, 6); g.closePath(); }, c, [0, -10, len, 9], { hi: 0.4, lw: 1.5, rim: r ? 0 : 0.42, rw: 1.8 }); line(g, 'rgba(170,186,236,0.4)', 0.9, 8, 0, len * 0.6, -2.4, len * 0.92, -1); g.restore(); } g.restore();
}
function leg(g, x, y, px, py, far) { // 袴のすそをしぼり、一本歯の下駄をはく
  const [jx, jy, ex, ey] = ik(x, y, px, py - 14, 28, 30, -1), c = far ? '#3e2660' : '#5a387f'; limb(g, far ? '#a87850' : '#d89a66', [jx, jy, (jx + ex) / 2, (jy + ey) / 2, ex, ey], 5.4, 4.2, { lw: 1.8, rim: 0 });
  limb(g, c, [x, y, (x + jx) / 2 + 2, (y + jy) / 2, jx, jy, jx + (ex - jx) * 0.5, jy + (ey - jy) * 0.5], 18, 11, { lw: 2, rw: 2.4 }); line(g, '#f0d070', 2.4, jx + (ex - jx) * 0.5 - 7, jy + (ey - jy) * 0.5, jx + (ex - jx) * 0.5 + 7, jy + (ey - jy) * 0.5 + 1);
  form(g, () => rr(g, ex - 9, ey + 2, 22, 5, 2), '#7a4a22', [ex - 9, ey + 2, ex + 13, ey + 7], { lw: 1.6, rim: 0 }); form(g, () => rr(g, ex - 1, ey + 6, 6, 9, 1), '#5a3416', [ex - 1, ey + 6, ex + 5, ey + 15], { lw: 1.5, rim: 0 }); line(g, '#c8321e', 2, ex - 4, ey + 2, ex + 4, ey - 3, ex + 9, ey + 2);
}
function arm(g, x, y, px, py, far, d) { // 大きな袖から、赤い手が出る
  const [jx, jy, ex, ey] = ik(x, y, px, py, 38, 39, d), c = far ? '#cbbd9c' : '#e8dbbd', a = Math.atan2(ey - jy, ex - jx); limb(g, far ? '#a82a1c' : '#d4301f', [jx, jy, (jx + ex) / 2, (jy + ey) / 2, ex, ey], 5.6, 4.8, { lw: 1.8, rim: 0 });
  const wx = jx + (ex - jx) * 0.74, wy = jy + (ey - jy) * 0.74, dn = clamp(1 - Math.abs(S(a))) * 9; form(g, () => { g.beginPath(); g.moveTo(x - 6, y - 12); g.quadraticCurveTo(jx + S(a) * 13, jy - C(a) * 13 - 3, wx + S(a) * 12, wy - C(a) * 12); g.lineTo(wx - S(a) * 17 - C(a) * 3, wy + C(a) * 17 + dn); g.quadraticCurveTo(jx - S(a) * 16, jy + C(a) * 8 + 14, x - 6, y + 18); g.closePath(); }, c, [Math.min(x, wx) - 12, Math.min(y, wy) - 12, Math.max(x, wx) + 12, Math.max(y, wy) + 18], { lw: 2, rw: 2.6 });
  line(g, '#54347a', 3, wx + S(a) * 10.5 - C(a) * 1.5, wy - C(a) * 10.5 - S(a) * 1.5, wx - S(a) * 15 - C(a) * 4, wy + C(a) * 15 + dn - 1); O(g, far ? '#a82a1c' : '#e0402c', ex, ey, 7.4, 6.6, a, { lw: 1.7, rim: 0 }); return [ex, ey];
}
function uchiwa(g, x, y, a, z = 1.24) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); line(g, '#4a2c14', 5, 0, 12, 0, -14); for (let i = 0; i < 7; i++) { g.save(); g.translate(0, -12); g.rotate((i - 3) * 0.4); form(g, () => { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-10, -22, 0, -42); g.quadraticCurveTo(10, -22, 0, 2); g.closePath(); }, i % 2 ? '#3e8a5c' : '#5cb074', [-8, -42, 8, 2], { hi: 0.46, lw: 1.5, rim: 0 }); line(g, 'rgba(235,255,220,0.6)', 0.9, 0, 0, 0, -36); g.restore(); } O(g, '#e0a83c', 0, -10, 5.4, 5.4, 0, { lw: 1.4 }); g.restore();
}
function head(g, f, p) {
  const sw = S(f * 0.07) * 2 - p.h * 9; g.save(); g.translate(p.kx, p.ky - 10); g.translate(0, -10); g.rotate(p.kr); g.scale(0.8, 0.8); g.translate(0, 14);
  B(g, '#ece6e4', [-38, -20, -48 - Math.abs(p.h) * 5, -46, -42, -76, -16, -90, 16, -90, 42, -76, 48, -46, 38, -20, 40 + sw, 2, 22, -8, 0, -2, -26, -8, -44 + sw, 4], { lo: 0.36, lw: 2.2, rw: 3.4, tex: () => { for (let i = 0; i < 9; i++) both(g, () => line(g, 'rgba(120,110,140,0.35)', 1.4, 8 + i * 2.6, -90, 26 + i * 3.4, -50, 24 + i * 2.8, 4)); } });
  B(g, '#d4301f', [-31, -34, -30, -60, -14, -74, 14, -74, 30, -60, 31, -34, 17, -15, 0, -10, -17, -15], { hi: 0.42, lo: 0.5, lw: 2.3, rw: 3.2 });
  both(g, () => { line(g, 'rgba(110,8,4,0.5)', 1.6, 12, -28, 19, -26, 24, -33); if (p.e > 0.6) line(g, '#5a0c08', 2.6, 6, -45, 14, -40, 23, -46); else { add(g, () => glow(g, 14, -46, 14, '#ffd24a', 0.6)); O(g, '#fff4c0', 14, -46, 8.4, 6, -0.14, { hi: 0.8, lo: 0.2, lw: 1.7, rim: 0 }); g.fillStyle = '#d88a10'; oval(g, 12.6, -45.4, 3.9); g.fill(); g.fillStyle = '#180604'; oval(g, 12.2, -45.4, 1.9, 2.6); g.fill(); g.fillStyle = '#fff'; oval(g, 14, -47.6, 1.2); g.fill(); }
    form(g, () => { g.beginPath(); g.moveTo(4, -52); g.quadraticCurveTo(14, -65, 37, -68); g.quadraticCurveTo(33, -60, 37, -57); g.quadraticCurveTo(18, -55, 5, -47); g.closePath(); }, '#fffaf2', [4, -68, 37, -47], { lo: 0.25, lw: 1.6, rw: 1.6 }); });
  form(g, () => { g.beginPath(); g.moveTo(-22, -25); g.quadraticCurveTo(0, -12, 22, -25); g.quadraticCurveTo(25 + sw * 0.4, 6, 9 + sw, 22); g.quadraticCurveTo(5 + sw, 32, -1 + sw * 1.8, 42); g.quadraticCurveTo(-5 + sw, 30, -11 + sw * 0.8, 20); g.quadraticCurveTo(-25, 4, -22, -25); g.closePath(); }, '#fffaf2', [-24, -26, 24, 44], { lo: 0.3, lw: 2, rw: 2.6, tex: () => { for (let i = -3; i <= 3; i++) line(g, 'rgba(130,116,140,0.4)', 1.3, i * 5.6, -18, i * 5 + sw * 0.4, 6, i * 1.6 + sw * 1.4, 34); } });
  if (p.m > 0.15) { form(g, () => oval(g, 0, -18 + p.m * 4, 11, 3 + p.m * 8), '#5a0c10', [-11, -24, 11, -4], { lw: 2, rim: 0 }); both(g, () => { g.fillStyle = '#fff8e8'; g.beginPath(); g.moveTo(4, -21); g.lineTo(9, -20); g.lineTo(6.4, -13); g.fill(); }); } else line(g, '#5a0c08', 3, -11, -22, 0, -17, 11, -22);
  form(g, () => { g.beginPath(); g.moveTo(-6, -46); g.quadraticCurveTo(3, -52, 13, -47); g.quadraticCurveTo(46, -47, 65, -56); g.quadraticCurveTo(75, -56, 72, -46); g.quadraticCurveTo(44, -27, 6, -28); g.quadraticCurveTo(-8, -30, -6, -46); g.closePath(); }, '#ee4228', [-8, -58, 74, -26], { hi: 0.55, lo: 0.42, lw: 2.2, rw: 2.8 }); g.fillStyle = 'rgba(255,240,220,0.6)'; oval(g, 40, -45, 18, 2.2, -0.16); g.fill();
  form(g, () => { g.beginPath(); g.moveTo(-14, -76); g.lineTo(-10, -92); g.lineTo(0, -99); g.lineTo(10, -92); g.lineTo(14, -76); g.closePath(); }, '#1c1c2a', [-14, -99, 14, -76], { hi: 0.5, lw: 1.9 }); both(g, () => line(g, '#b8301f', 2.2, 13, -77, 28, -72, 39, -56)); g.restore();
}
export function tenguBody(g, f, p) {
  g.save(); g.lineJoin = 'round'; g.translate(p.x, p.y + 30); g.scale(p.sx, p.sy); g.rotate(p.r); g.translate(0, -30); const front = p.wo < 0.3 && p.wr > 0.3; // 身をくるむときは、翼が手前にくる
  if (!front) { wing(g, -1, p, true); wing(g, 1, p, false); }
  leg(g, -14, 50, p.bx * 1.25, p.by + 8, true); g.save(); g.scale(-1, 1); arm(g, 37, 4, 8 - p.ox, p.oy, true, -1); g.restore(); leg(g, 15, 50, p.ax * 1.25, p.ay + 8, false);
  // 装束: 胸・腰帯・短いすそ
  const h = p.h * 12; form(g, () => { g.beginPath(); g.moveTo(-26, -14); g.bezierCurveTo(-52, -8, -50, 18, -34, 44); g.lineTo(-40 + h, 62); g.quadraticCurveTo(-18 + h, 57, h, 65); g.quadraticCurveTo(20 + h, 57, 40 + h, 62); g.lineTo(34, 44); g.bezierCurveTo(50, 18, 52, -8, 26, -14); g.closePath(); }, '#efe4ca', [-50, -14, 50, 68], { hi: 0.5, lo: 0.42, lw: 2.4, rw: 3.4, tex: () => { for (let i = 0; i < 6; i++) line(g, 'rgba(110,88,60,0.3)', 2, -34 + i * 13.6 + h, 70, -28 + i * 11, 58, -18 + i * 7, 40); } });
  both(g, () => line(g, '#b8301f', 7, 32, -10, 8, 18, -18, 42)); for (const [x, y] of [[-14, 10], [14, 10], [-8, 29], [8, 29]]) O(g, '#ffa63a', x, y, 7, 7, 0, { hi: 0.6, lw: 1.5, rim: 0 }); form(g, () => rr(g, -36, 44, 72, 13, 5), '#54347a', [-36, 44, 36, 57], { lw: 2 }); for (let i = 0; i < 6; i++) line(g, 'rgba(255,220,130,0.6)', 1.4, -29 + i * 11, 47, -24 + i * 11, 54);
  const hand = () => { const [, , ex, ey] = ik(37, 4, p.fx + 10, p.fy, 38, 39, -1); uchiwa(g, ex, ey, p.fa); arm(g, 37, 4, p.fx + 10, p.fy, false, -1); }, high = p.fy < -28 && p.fx < 62; if (high || front) hand();
  head(g, f, p); if (front) { wing(g, -1, p, true); wing(g, 1, p, false); }
  if (!high && !front) hand(); g.restore();
}
// ---------- 戦いのなかで ----------
export const Z = 0.345; const BW = 520, BH = 470, OX = 260, OY = 250, SC = 1.3; let pad = null, wht = null; const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil(BW * SC); c.height = Math.ceil(BH * SC); c.g = c.getContext('2d'); return c; };
function step(e, s, f) {
  let w = e.tb; if (!w || w.f > f + 2) w = e.tb = { f, x: e.x, y: e.y, ph: 0, v: 0, lead: 1, dir: 1, face: 1, p: { ...Q.hover }, st: e.state, phs: e.phase, hold: 0, hq: Q.hover, roar: 0, ghosts: [], spin: 0, rot: 0, key: -1 }; if (w.f === f) return w; const n = Math.min(4, f - w.f); w.f = f;
  if (w.st !== e.state) { if (e.state === 'idle' && HOLD[w.st]) [w.hq, w.hold] = HOLD[w.st]; w.st = e.state; } else if (w.hold > 0) w.hold -= n; if (w.phs !== e.phase) { if (e.phase > w.phs) w.roar = 38; w.phs = e.phase; } else if (w.roar > 0) w.roar -= n;
  const dx = e.x - w.x, dy = e.y - w.y, d = Math.min(8, Math.hypot(dx, dy)) / n; w.x = e.x; w.y = e.y; w.v += (clamp(d / 1.2) - w.v) * 0.12; w.ph += (0.13 + 0.07 * w.v) * n; // 動くほど、羽ばたきがはやい
  if (e.state === 'swoop') w.dir = C(e.ang) < 0 ? -1 : 1; else if (!(e.stunT > 0) && !(w.hold > 0) && Math.abs(s.p.x - e.x) > 6 && !(e.state === 'swoopAim' && e.t > 4)) w.dir = Math.sign(s.p.x - e.x);
  const L = clamp(dx * w.dir / n, -1, 1); w.lead += (L - w.lead) * 0.1;
  if (e.state === 'storm' && e.t > 20) { w.spin += 0.3 * n; w.face = C(w.spin); } else { w.spin = w.face < 0 ? PI : 0; w.face += (w.dir - w.face) * 0.3; }
  const [q, k] = want(e, w); w.p = mix(w.p, q, 1 - Math.pow(1 - k, n));
  const aim = e.state === 'swoop' && !(e.stunT > 0) ? Math.atan2(S(e.ang), Math.abs(C(e.ang))) + PI / 2 : 0; w.rot += (aim - w.rot) * (aim ? 0.55 : 0.34); // 急降下では、頭を進む向きへ
  if ((e.state === 'swoop' || e.state === 'storm') && f % 3 === 0) w.ghosts.push({ x: e.x, y: e.y, t: f, r: w.rot, fc: w.face }); w.ghosts = w.ghosts.filter(o => f - o.t < 14); return w;
}
function paper(w, f) { if (!pad) pad = mk(); const key = f >> 1; if (w.key === key && pad.own === w) return pad; w.key = key; pad.own = w; const g = pad.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pad.width, pad.height); g.setTransform(SC, 0, 0, SC, OX * SC, OY * SC); const p = { ...w.p, r: w.p.r + w.rot, kr: w.p.kr - w.rot * 0.72 }; tenguBody(g, f, p); return pad; }
const put = (g, c, x, y, fx) => { g.save(); g.translate(x, y); g.scale(Z * fx, Z); g.imageSmoothingQuality = 'high'; g.drawImage(c, -OX, -OY - 98, BW, BH); g.restore(); }, thin = q => (Math.abs(q) < 0.3 ? 0.3 * (q < 0 ? -1 : 1) : q);
export function tenguFight(g, e, s, f) {
  if (typeof document === 'undefined') return; const w = step(e, s, f), y = e.y + 13, c = paper(w, f), al = g.globalAlpha, white = e.flash > 0, t = e.t;
  for (const o of w.ghosts) { if (Math.hypot(o.x - e.x, o.y - e.y) < 5 && e.state !== 'storm') continue; g.globalAlpha = al * 0.2 * (1 - (f - o.t) / 14); put(g, c, o.x, o.y + 13, thin(o.fc)); } g.globalAlpha = al;
  let q = c; if (white) { if (!wht) wht = mk(); const h = wht.g; h.globalCompositeOperation = 'copy'; h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = `rgba(255,255,255,${0.55 * Math.min(1, e.flash / 6)})`; h.fillRect(0, 0, wht.width, wht.height); q = wht; } put(g, q, e.x, y, thin(w.face));
  const D = w.face < 0 ? -1 : 1, cy = e.y - 18; if (e.stunT > 0) return; // うちわの軌跡
  const arc = (a, b, k, r = 34) => add(g, () => { for (let i = 0; i < 3; i++) { g.beginPath(); const u = a + (b - a) * Math.max(0, k - 0.5), v = a + (b - a) * Math.min(1, k * 1.5); g.arc(e.x, cy, r + i * 5, D > 0 ? Math.min(u, v) : PI - Math.max(u, v), D > 0 ? Math.max(u, v) : PI - Math.min(u, v)); g.lineCap = 'round'; stroke(g, i % 2 ? `rgba(255,255,255,${0.7 * (1 - k)})` : `rgba(190,240,170,${0.8 * (1 - k)})`, (3 - i * 0.7) * (1 - k * 0.6)); } });
  if (e.state === 'fan') { if (t > 19 && t < 30) arc(-2.2, 0.9, (t - 19) / 11); if (t > 41 && t < 52) arc(1.5, -1, (t - 41) / 11); } if (e.state === 'idle' && w.hq === Q.hit3 && w.hold > 5) arc(-2.9, 0.4, (16 - w.hold) / 11, 38); if (e.state === 'gust' && t > 18 && t < 32) arc(-1.9, 1.2, (t - 18) / 14, 40);
  if (e.state === 'storm' && t > 20) add(g, () => { for (let i = 0; i < 4; i++) { const u = f * 0.22 + i * 1.6; oval(g, e.x, e.y + 12 - i * 13, 15 + i * 6, 5 + i * 2); g.save(); g.setLineDash([26 + i * 8, 30]); g.lineDashOffset = -u * 26; stroke(g, 'rgba(214,250,190,0.45)', 1.4); g.restore(); } });
}
export const POSES = Q, tenguWant = want;
