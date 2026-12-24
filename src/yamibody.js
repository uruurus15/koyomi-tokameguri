// yamibody.js — 月下の妖狐の第二形態。白い毛が黒く燃え、骨の面と月の角をつけた大妖。背に隠れた月を負う
// 絵の単位は yokobody.js と同じ（足もと y = 98、右向き）。技ごとに構えがあり、灯が消えているあいだ（o.dark 0-1）は、体が闇にとけて面の目がすべて開き、尾の先にも目がひらく
import { glow, poly, oval, stroke, flame, ball, puff } from './core/art.js';
import { add, line, lock, fur } from './yokoart.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => clamp((t - a) / (b - a)), quick = x => 1 - Math.pow(1 - clamp(x), 3), late = x => { x = clamp(x); return x * x * x; };
const INK = '#07040f', COAT = ['#4c3b80', '#281d4e', '#150e2e', '#0a0617'], FAR = ['#2e2352', '#1a1335', '#0d091e'], BONE = ['#fffdf4', '#f1e6da', '#c7a9b2'], RED = '#e8213f', EMB = '#ff4a5e';
// ---------- 構え ----------
// h 腰 / c 胸 / k 頭 / fn ff 前あし / bn bf 後ろあし（x, y, 足先の傾き）/ ta ts tc tl tw 尾 / m 口 / er 耳 / r 傾き / cl 爪 / fl 炎の勢い
const BASE = { hx: -70, hy: -6, cx: 40, cy: -42, kx: 98, ky: -92, kr: 0.2, fnx: 92, fny: 98, fnr: 0, ffx: 24, ffy: 92, ffr: 0.1, bnx: -46, bny: 98, bnr: 0, bfx: -122, bfy: 91, bfr: 0.3, ta: -2.25, ts: 2.2, tc: 0.8, tl: 1, tw: 0, m: 0.12, er: 0, r: 0, x: 0, y: 0, sx: 1, sy: 1, cl: 0.4, fl: 1, e: 0 };
const KEYS = Object.keys(BASE), P = o => ({ ...BASE, ...o }), mixP = (a, b, k) => { const o = {}; for (const q of KEYS) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
const run = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L[L.length - 1][1]; return mixP(L[i][1], L[i + 1][1], (L[i][2] || sm)(seg(t, L[i][0], L[i + 1][0]))); };
const Q = {
  stand: P({}),
  // 駆ける爪: 低く沈む → 矢のようにのびて前の爪で裂く → 四つ足で踏みとどまる
  coil: P({ hx: -78, hy: 34, cx: 22, cy: 44, kx: 84, ky: 24, kr: 0.02, fnx: 74, fnr: 0, ffx: 34, bnx: -48, bfx: -104, bfy: 90, bfr: 0.5, ta: -2.75, ts: 1.0, tc: 0.5, tl: 0.98, m: 0.35, er: 0.8, cl: 1, sy: 0.96, fl: 1.4 }),
  rip: P({ hx: -84, hy: 4, cx: 40, cy: 2, kx: 112, ky: -8, kr: 0.08, fnx: 158, fny: 18, fnr: 0.75, ffx: 112, ffy: 58, ffr: 0.6, bnx: -164, bny: 52, bnr: 0.3, bfx: -146, bfy: 14, bfr: 0.4, ta: -3.1, ts: 0.55, tc: 0.2, tl: 1.12, m: 0.9, er: 1, cl: 1, sx: 1.08, sy: 0.95, fl: 2 }),
  skid: P({ hx: -62, hy: 26, cx: 34, cy: -4, kx: 94, ky: -38, kr: -0.06, fnx: 124, fnr: -0.15, ffx: 66, ffy: 93, ffr: -0.1, bnx: -12, bnr: -0.1, bfx: -96, bfy: 90, ta: -1.9, ts: 1.9, tc: 1.1, tl: 1.02, m: 0.5, er: 0.5, cl: 1, r: -0.05 }),
  // 立ちあがる → たたきつける
  rear: P({ hx: -40, hy: 34, cx: 2, cy: -66, kx: 48, ky: -124, kr: -0.22, fnx: 140, fny: -72, fnr: 0.9, ffx: 118, ffy: -118, ffr: 0.7, bnx: -10, bny: 98, bfx: -86, bfy: 92, bfr: 0.3, ta: -2.75, ts: 1.7, tc: 0.9, tl: 1.02, m: 1, er: 0.7, cl: 1, fl: 1.7 }),
  slam: P({ hx: -64, hy: 2, cx: 40, cy: 42, kx: 96, ky: 34, kr: 0.26, fnx: 112, fnr: 0, ffx: 66, ffy: 94, bnx: -56, bfx: -118, bfy: 88, bfr: 0.5, ta: -1.65, ts: 2.6, tc: 1.1, tl: 1, m: 0.8, er: 0.9, cl: 1, sy: 0.94, fl: 1.6 }),
  // 黒い火の雨: 頭を低く、尾をまっすぐ天へ
  rain: P({ hx: -62, hy: -14, cx: 36, cy: 6, kx: 96, ky: -10, kr: 0.16, fnx: 98, ffx: 30, bnx: -46, bfx: -116, ta: -1.62, ts: 1.5, tc: 0.35, tl: 1.12, m: 0.4, er: 0.6, cl: 0.7, fl: 1.6 }),
  // 渦: まるまって回る
  ball: P({ hx: -34, hy: 36, cx: 26, cy: 26, kx: 44, ky: 48, kr: 0.95, fnx: 46, fny: 78, fnr: 0.8, ffx: 14, ffy: 84, ffr: 0.6, bnx: 6, bny: 88, bnr: 0.4, bfx: -30, bfy: 86, bfr: 0.6, ta: -2.5, ts: 3.4, tc: -1.9, tl: 0.92, m: 0.3, er: 1, cl: 1, fl: 1.8 }),
  // 尾の扇: 身を伏せて、背ごしに九つの尾を前へ向ける
  fan: P({ hx: -46, hy: -30, cx: 34, cy: 26, kx: 92, ky: 12, kr: 0.12, fnx: 104, ffx: 42, bnx: -74, bny: 98, bfx: -40, bfy: 91, ta: -1.05, ts: 1.7, tc: 0.4, tl: 1.12, m: 0.7, er: 0.8, cl: 1, r: 0.04, fl: 1.5 }),
  fanUp: P({ hx: -58, hy: 10, cx: 32, cy: -6, kx: 94, ky: -38, kr: 0.02, fnx: 92, ffx: 30, ta: -2.7, ts: 0.9, tc: 0.7, tl: 1.02, m: 0.2, er: 0.7, cl: 0.6, fl: 1.2 }),
  // 尾の輪: 宙にうかび、四肢をひらく
  wheel: P({ hx: -14, hy: 40, cx: 10, cy: -20, kx: 52, ky: -74, kr: -0.05, fnx: 104, fny: 2, fnr: 0.9, ffx: -66, ffy: 14, ffr: -0.4, bnx: 34, bny: 88, bnr: 0.5, bfx: -52, bfy: 104, bfr: 0.5, ta: 0, ts: 5.585, tc: 0.1, tl: 1, m: 0.8, er: 0.6, cl: 1, y: -30, fl: 1.8 }),
  howl: P({ hx: -62, hy: 34, cx: 20, cy: -34, kx: 44, ky: -112, kr: -0.95, fnx: 66, ffx: 22, bnx: -44, bfx: -116, ta: -2.5, ts: 1.9, tc: 0.9, tl: 1, m: 1, er: 1, cl: 0.4, fl: 1.5 }),
  // 吹き消す: 胸いっぱいに吸う → 前へ吐く
  suck: P({ hx: -70, hy: 14, cx: 14, cy: -54, kx: 54, ky: -110, kr: -0.42, fnx: 74, ffx: 16, ta: -2.5, ts: 1.2, tc: 1.1, tl: 0.94, m: 0.5, er: 0.5, sx: 1.03, fl: 0.7 }),
  blow: P({ hx: -74, hy: -6, cx: 46, cy: -12, kx: 120, ky: -30, kr: 0.12, fnx: 108, ffx: 38, bfx: -130, ta: -2.9, ts: 2.0, tc: 0.4, tl: 1.12, m: 1, er: 1, cl: 1, fl: 2 }),
  roar: P({ hx: -72, hy: 2, cx: 38, cy: -20, kx: 102, ky: -62, kr: -0.16, fnx: 104, ffx: 22, bfx: -132, ta: -1.95, ts: 2.9, tc: 0.9, tl: 1.12, m: 1, er: 1, cl: 1, sx: 1.02, fl: 2 }),
  down: P({ hx: -66, hy: 64, cx: 28, cy: 62, kx: 88, ky: 62, kr: 0.34, fnx: 118, ffx: 58, bnx: -26, bfx: -140, bfy: 94, ta: -3.05, ts: 0.9, tc: 0.3, tl: 0.92, m: 0.25, er: 1, cl: 0, fl: 0.45, e: 1 }),
  flinch: P({ hx: -58, hy: 22, cx: 22, cy: -20, kx: 60, ky: -78, kr: -0.36, fnx: 74, fny: 60, fnr: 0.7, ffx: 14, m: 0.6, er: 1, x: -8 }),
  bite: P({ hx: -20, hy: 74, cx: 8, cy: 20, kx: 34, ky: -44, kr: -0.72, fnx: 84, fny: 40, fnr: 0.7, ffx: -40, ffy: 52, ffr: -0.3, bnx: 0, bny: 110, bfx: -40, bfy: 110, ta: -1.57, ts: 2.5, tc: 0.6, tl: 0.9, m: 1, er: 1, cl: 1, fl: 2 }),
};
export const YAMI_POSES = Q;
export function yamiTrot(ph, v, f = 0) { // 重い歩み。肩がしずみ、足の運びは進んだ長さに合わせる
  const o = P({ ky: -92 + 26 * v + S(ph * 2 + 0.6) * 3 * v + S(f * 0.03) * 1.2, cy: -42 + 10 * v + S(ph * 2) * 4 * v, hy: -6 + 5 * v + S(ph * 2 + 1.3) * 3 * v, ta: -2.25 - 0.2 * v + S(f * 0.017) * 0.08, ts: 2.2 - 0.4 * v, kr: 0.2 - 0.06 * v + S(ph) * 0.03 * v, m: 0.12 + 0.1 * Math.max(0, S(f * 0.02)) });
  for (const [k, bx, q, am] of [['fn', 74, 0, 38], ['bf', -92, 0.5, 36], ['ff', 44, PI, 38], ['bn', -72, PI + 0.5, 36]]) { const a = ph + q, up = Math.max(0, S(a)), x = BASE[k + 'x'], y = BASE[k + 'y'], r = BASE[k + 'r']; o[k + 'x'] = x + (bx + C(a) * am - x) * v; o[k + 'y'] = y - up * 26 * v; o[k + 'r'] = r * (1 - v) + v * up * 0.8; } return o;
}
const T_ROAR = 46, HOLD = { stun: 0 }; void HOLD;
function want(e, w) { // 技のようす → 構え。[構え, なじむ速さ]
  const t = e.t, f = w.f, ph3 = e.phase >= 3, breathe = (q, k = 1) => ({ ...q, cy: q.cy + S(f * 0.09) * 1.6 * k, ky: q.ky + S(f * 0.09 + 0.5) * 2 * k });
  if (e.stunT > 0) return [breathe(Q.down, 1.4), 0.2];
  const u = t - (e.t0 || 0);
  switch (e.state) {
    case 'kakeru': { const W = e.k ? 24 : 32; return [u < W ? run(u, [[0, e.k ? Q.skid : Q.stand], [W * 0.55, Q.coil], [W - 1, Q.coil]]) : u < W + 12 ? Q.rip : Q.skid, u >= W && u < W + 5 ? 0.85 : 0.55]; }
    case 'skid': return [run(t, [[0, Q.skid], [14, Q.skid], [30, Q.stand]]), 0.5];
    case 'tsume': return [run(t, [[0, Q.stand], [8, Q.coil], [22, Q.rear, quick], [31, Q.rear], [36, Q.slam, late], [46, Q.slam], [56, Q.rear], [62, Q.slam, late], [82, Q.slam], [102, Q.stand]]), 0.75];
    case 'ame': return [t < 118 ? breathe({ ...run(t, [[0, Q.stand], [14, Q.rain, quick], [20, Q.rain]]), tl: Q.rain.tl * (1 + 0.1 * Math.max(0, 1 - (t % 8) / 5)) }, 2) : run(t, [[118, Q.rain], [136, Q.stand]]), 0.5];
    case 'uzu': return [t < 143 ? run(t, [[0, Q.stand], [10, Q.coil], [24, Q.ball], [138, Q.ball]]) : run(t, [[143, Q.slam], [152, Q.slam], [166, Q.stand]]), 0.6];
    case 'moguri': { const n = (e.k ? 34 : 62) + 20; return [u < 20 ? run(u, [[0, Q.stand], [9, Q.coil], [20, Q.ball]]) : u < n + 34 ? Q.bite : run(u, [[n + 34, Q.bite], [n + 46, Q.bite], [n + 62, Q.stand]]), u > 20 && u < 24 ? 1 : 0.5]; }
    case 'ogi': { const c = t < 76 || ph3 ? t % 25 : 25, L = (t / 25 | 0) * 25; return [t > (ph3 ? 116 : 92) ? Q.stand : t - L < 12 && t < 90 ? { ...Q.fanUp, tw: S(t) * 0.1 } : { ...Q.fan, tw: 0.35 * S(c * 0.24) }, 0.42]; }
    case 'nine': return [t < 142 ? { ...Q.wheel, y: Q.wheel.y + S(f * 0.1) * 4 } : run(t, [[142, Q.wheel], [152, Q.slam], [162, Q.stand]]), t < 14 ? 0.24 : 0.5];
    case 'yobu': { const o = run(t, [[0, Q.stand], [9, Q.coil], [17, Q.howl, quick], [46, Q.howl], [54, Q.stand]]), k = clamp((t - 16) / 5) * S(t * 0.6); return [{ ...o, kr: o.kr + k * 0.05, ky: o.ky - k * 2.6 }, 0.5]; }
    case 'fuki': return [run(t, [[0, Q.stand], [18, Q.suck], [40, { ...Q.suck, sx: 1.06, cx: 22, ky: -76 }, sm], [46, Q.blow, quick], [64, Q.blow], [76, Q.stand]]), 0.6];
    case 'roar': return [run(t, [[0, Q.flinch], [8, Q.coil], [14, Q.roar, quick], [T_ROAR - 6, Q.roar], [T_ROAR, Q.stand]]), 0.55];
    case 'hen': return [run(t, [[176, Q.ball], [184, Q.roar, quick], [250, Q.roar], [262, Q.stand]]), 0.5];
  }
  return [yamiTrot(w.ph, w.v, f), 0.24];
}
// ---------- 部品 ----------
const tube = (g, pts) => { const n = 22, L = []; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), k = Math.min(pts.length - 2, t | 0), u = t - k, p = j => pts[clamp(j, 0, pts.length - 1)], cr = d => { const a = p(k - 1)[d], b = p(k)[d], c = p(k + 1)[d], e = p(k + 2)[d]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u); }; L.push([cr(0), cr(1), Math.max(1, cr(2))]); }
  const E = s => L.map(([x, y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * w * s, y + (b[0] - a[0]) / l * w * s]; }), A = E(-1), B = E(1);
  return () => { g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (let i = 1; i <= n; i++) g.lineTo(A[i][0], A[i][1]); const [x, y, w] = L[n], [x0, y0, w0] = L[0], a = Math.atan2(y - L[n - 1][1], x - L[n - 1][0]), a0 = Math.atan2(L[1][1] - y0, L[1][0] - x0); g.arc(x, y, w, a - PI / 2, a + PI / 2); for (let i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.arc(x0, y0, w0, a0 + PI / 2, a0 + PI * 1.5); g.closePath(); }; };
const ik = (x, y, px, py, a, b, d) => { const L = clamp(Math.hypot(px - x, py - y), 6, a + b - 0.5), q = Math.atan2(py - y, px - x), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)) * d; return [x + C(q + k) * a, y + S(q + k) * a, x + C(q) * L, y + S(q) * L]; };
const coat = (g, path, ax, cols, o = {}) => { fur(g, path, ax, cols, { ink: INK, lw: 2.2, sh: 0, hi: 0.1, hw: 2.4, ...o }); if (o.rim !== 0) { g.save(); path(); g.clip(); g.save(); g.translate(1.6, 2.4); path(); g.restore(); stroke(g, o.rimc || 'rgba(176,140,255,0.42)', o.rimw || 3); g.restore(); } };
// 黒く燃える毛束: 根もとは毛、先は炎のようにゆれて赤くすける
const burnLock = (g, x, y, a, l, w, f, i, K, k = 1) => { const q = a + S(f * 0.11 + i * 1.7) * 0.12 * k, L = l * (0.92 + 0.16 * S(f * 0.17 + i * 2.3) * k), tx = x + C(q) * L, ty = y + S(q) * L, c = g.createLinearGradient(x, y, tx, ty); c.addColorStop(0, '#1a1238'); c.addColorStop(0.55, '#2a1650'); c.addColorStop(0.82, K.hem); c.addColorStop(1, K.tip); lock(g, x, y, q, L, w, S(f * 0.13 + i) * 5 * k); g.fillStyle = c; g.fill(); g.lineJoin = 'round'; stroke(g, INK, 1.5); lock(g, x, y, q, L * 0.6, w * 0.34, S(f * 0.13 + i) * 3 * k); g.fillStyle = 'rgba(146,112,230,0.38)'; g.fill(); };
const crack = (g, f, pts, K, w = 2) => { const a = 0.6 + 0.4 * S(f * 0.08 + pts[0]); add(g, () => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.lineCap = 'round'; g.globalAlpha *= a; stroke(g, K.hem, w * 2.4); stroke(g, K.lit, w); stroke(g, '#fff0dc', w * 0.36); }); };
function leg(g, x, y, px, py, back, far, K, f, tilt, lean, open) {
  const cols = far ? FAR : COAT, [jx, jy, ex, ey] = back ? ik(x, y, px - 2, py - 13, 58, 54, -1) : ik(x, y, px - 2, py - 13, 60, 60, 1), a = Math.atan2(ey - jy, ex - jx), low = clamp((a - 0.2) / 1.1);
  for (const [k, l, w] of back ? [[0, 30, 8], [0.4, 24, 6.4]] : [[0, 34, 8.4], [0.3, 28, 7], [0.62, 21, 6]]) burnLock(g, jx + (ex - jx) * k + S(a) * 9, jy + (ey - jy) * k - C(a) * 9, a + (back ? 1.05 : 1.25), l, w, f, k * 9 + (far ? 4 : 0) + (back ? 2 : 0), K);
  const mid = back ? [[x, y - 4, 32], [x + (jx - x) * 0.45 + 3, y + (jy - y) * 0.45, 28], [jx, jy, 16.4], [(jx + ex) / 2, (jy + ey) / 2, 12.4], [ex, ey, 14]] : [[x, y, 30], [(x + jx) / 2, (y + jy) / 2, 24], [jx, jy, 18.6], [(jx + ex) / 2, (jy + ey) / 2, 15.6], [ex, ey, 15]];
  coat(g, tube(g, mid), [x + 6, y - 22, ex, ey], cols, { rim: far ? 0 : 1 }); if (!far) crack(g, f, [x + (jx - x) * 0.35 + 5, y + (jy - y) * 0.35 - 5, x + (jx - x) * 0.6 - 3, y + (jy - y) * 0.6, jx + 2, jy - 3, (jx + ex) / 2 - 2, (jy + ey) / 2, ex, ey - 9], K, 1.7);
  g.save(); g.translate(ex, ey); { const air = clamp((88 - py) / 24); g.rotate((a - PI / 2) * (1 - 0.4 * low) * air + tilt - lean * (1 - air)); }
  // 足: 骨のように白い、長い鎌の爪
  coat(g, () => { g.beginPath(); g.moveTo(-15, -6); g.bezierCurveTo(-20, 7, -16, 14.4, -8, 14.6); g.lineTo(20, 14.6); g.bezierCurveTo(31, 14, 29, 0, 15, -7); g.closePath(); }, [0, -8, 0, 15], cols, { rim: far ? 0 : 1, rimw: 2.4 });
  for (const [q, r, z] of [[4, 0.34, 0.86], [14, 0.1, 1], [23, -0.14, 0.94]]) { g.save(); g.translate(q, 7); g.rotate(r * (0.6 + open) - 0.5 * open); g.scale(z, z); g.beginPath(); g.moveTo(-5, -5.4); g.bezierCurveTo(8, -10, 24, -6, 31, 9); g.bezierCurveTo(20, 2, 8, 3.4, -4, 5.4); g.closePath(); const c = g.createLinearGradient(0, -6, 24, 8); c.addColorStop(0, far ? '#7c6c8c' : '#fffaf0'); c.addColorStop(0.7, far ? '#5a4a70' : '#dcc6c4'); c.addColorStop(1, K.lit); g.fillStyle = c; g.fill(); g.lineJoin = 'round'; stroke(g, INK, 1.6); g.restore(); }
  g.restore();
  // ちぎれた輪と鎖
  g.save(); g.translate(ex - C(a) * 16, ey - S(a) * 16); g.rotate(a - PI / 2); g.beginPath(); g.moveTo(-17, -5); g.quadraticCurveTo(0, -1, 17, -5); g.lineTo(17, 5); g.quadraticCurveTo(0, 9, -17, 5); g.closePath(); const q = g.createLinearGradient(-17, 0, 17, 0); q.addColorStop(0, '#4a2c1c'); q.addColorStop(0.35, far ? '#6a5040' : '#d8a050'); q.addColorStop(1, '#54301c'); g.fillStyle = q; g.fill(); stroke(g, INK, 1.5); if (!far) for (let i = 0; i < 3; i++) { oval(g, -15 - S(f * 0.09 + i) * 1.6 * i, 9 + i * 7, 2.4, 4.2, i % 2 ? 0 : 0.5); stroke(g, INK, 3.4); stroke(g, '#c08c48', 1.8); } g.restore();
}
const TN = 20;
function kuroo(g, a, L, W, side, f, i, K, ox, oy, cv, wp, gy, dark) { // 黒い尾: 蛇のようにうねり、先は三つに裂けて燃える
  const Pt = [[ox, oy, a]]; let h = a; for (let k = 1; k <= TN; k++) { const t = k / TN; h = a + side * cv * (-0.5 + 1.8 * t * t - 0.9 * t * t * t * t) + wp * t * t + S(f * 0.045 + i * 0.9 - t * 3.6) * 0.3 * t; const q = Pt[k - 1]; Pt.push([q[0] + C(h) * L / TN, Math.min(gy - 8 * S(PI * t) - i % 3 * 2, q[1] + S(h) * L / TN), h]); }
  const wd = t => W * Math.pow(S(PI * Math.min(1, 0.1 + 0.9 * Math.pow(t, 0.92))), 0.7), at = (k, s, z = 0) => { const [x, y, q] = Pt[k], w = (wd(k / TN) + z) * s; return [x - S(q) * w, y + C(q) * w]; }, T = Pt[TN - 1];
  // ふちの炎
  for (let k = 6; k < TN - 1; k += 3) for (const s of [-1, 1]) { const j = k + (s > 0 ? 1 : 0), [x, y] = at(Math.min(TN - 1, j), s * 0.7), q = Pt[j][2]; burnLock(g, x, y, q + s * (0.36 + 0.1 * S(k + i)), 24 + j * 1.5, 7, f, i * 3 + k * s, K, 1.2); }
  for (const [q, l] of [[-0.38, 50], [0.38, 46], [0, 78]]) burnLock(g, T[0], T[1], T[2] + q, l, 11, f, i * 5 + q * 9, K, 1.4);
  const path = () => { g.beginPath(); const A = [], B = []; for (let k = 0; k < TN; k++) { A.push(at(k, -1)); B.push(at(k, 1)); } g.moveTo(A[0][0], A[0][1]); for (const [x, y] of A) g.lineTo(x, y); g.lineTo(T[0] + C(T[2]) * 8, T[1] + S(T[2]) * 8); for (const [x, y] of B.reverse()) g.lineTo(x, y); g.closePath(); };
  coat(g, path, [ox, oy, T[0], T[1]], ['#0d0820', '#1e1540', '#2c1c58', '#3a1a5c', K.hem], { lw: 1.9, rimw: 2.6 });
  { const L2 = []; for (let k = 3; k < TN; k += 2) { const [x, y] = at(k, (k % 4 === 1 ? 0.3 : -0.3)); L2.push(x, y); } crack(g, f + i * 11, L2, K, 1.4); }
  if (dark > 0.02) { const [x, y, q] = Pt[TN - 5]; eye(g, x, y, 11 * dark, q + S(f * 0.03 + i) * 0.2, K, clamp(1.4 * S(f * 0.017 + i * 1.3) + 1.4)); }
  return T;
}
function eye(g, x, y, r, a, K, op = 1) { // つりあがった切れ長の目
  if (op < 0.05) return; g.save(); g.translate(x, y); g.rotate(a); add(g, () => glow(g, 0, 0, r * 2.2, K.lit, 0.75 * op)); const p = () => { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.92 * op, r, 0); g.quadraticCurveTo(0, r * 0.62 * op, -r, 0); g.closePath(); }; p(); const c = g.createLinearGradient(-r, 0, r, 0); c.addColorStop(0, K.lit); c.addColorStop(0.5, '#fff2c0'); c.addColorStop(1, K.lit); g.fillStyle = c; g.fill(); g.save(); p(); g.clip(); oval(g, 0, -r * 0.08, r * 0.15, r * 0.7); g.fillStyle = '#12040e'; g.fill(); g.restore(); p(); g.lineJoin = 'round'; stroke(g, INK, 1.7); g.restore();
}
function sun(g, x, y, r, f, K, dark) { // 背に負う、隠れた月。灯が消えているほど、ふちの炎が長い
  add(g, () => { glow(g, x, y, r * 2.3, K.lit, 0.34 + 0.2 * dark); glow(g, x, y, r * 1.45, '#ffd8c0', 0.28 + 0.3 * dark); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + f * 0.006 + S(i * 5) * 0.06, l = r * (1.06 + (0.16 + 0.3 * dark) * (0.35 + 0.65 * Math.abs(S(f * 0.05 + i * 2.7)))), w = 0.05; g.beginPath(); g.moveTo(x + C(a - w) * r, y + S(a - w) * r); g.lineTo(x + C(a + 0.05) * l, y + S(a + 0.05) * l); g.lineTo(x + C(a + w) * r, y + S(a + w) * r); g.closePath(); { const q = g.createLinearGradient(x + C(a) * r, y + S(a) * r, x + C(a) * l, y + S(a) * l); q.addColorStop(0, '#ffc09a'); q.addColorStop(0.4, K.lit); q.addColorStop(1, 'rgba(160,20,60,0)'); g.fillStyle = q; } g.globalAlpha = 0.6 + 0.35 * dark; g.fill(); } g.globalAlpha = 1; });
  oval(g, x, y, r); const q = g.createRadialGradient(x, y, r * 0.3, x, y, r); q.addColorStop(0, '#05030c'); q.addColorStop(0.86, '#0c0618'); q.addColorStop(1, '#3a0e2c'); g.fillStyle = q; g.fill(); stroke(g, K.lit, 3.4); stroke(g, '#fff0dc', 1.4); g.beginPath(); g.arc(x, y, r, -0.9, 0.25); g.lineCap = 'round'; stroke(g, '#ffffff', 2.6 + 1.6 * dark);
}
// 顔: 骨の面。まんなか (0,0) が頭の骨、鼻先は x = 88
function head(g, f, K, o) {
  const m = clamp(o.mouth), D = o.dark, er = o.ear;
  const ear = far => { g.save(); g.translate(far ? 0 : -18, -22); g.rotate(-0.75 - er * 0.45 + (far ? 0.24 : 0)); coat(g, () => { g.beginPath(); g.moveTo(-16, 10); g.bezierCurveTo(-24, -16, -14, -44, 4, -68); g.bezierCurveTo(16, -40, 23, -16, 17, 7); g.closePath(); }, [0, 6, 3, -68], far ? FAR : COAT, { rim: far ? 0 : 1 }); if (!far) { g.beginPath(); g.moveTo(-5, 4); g.bezierCurveTo(-9, -14, -4, -32, 4, -50); g.bezierCurveTo(11, -30, 13, -12, 10, 2); g.closePath(); const q = g.createLinearGradient(0, 4, 4, -50); q.addColorStop(0, K.hem); q.addColorStop(1, '#1a0a26'); g.fillStyle = q; g.fill(); } g.restore(); };
  const horn = far => { g.save(); g.translate(far ? 20 : 4, -26); g.rotate(far ? 0.5 : 0.3); g.beginPath(); g.moveTo(-9, 6); g.bezierCurveTo(-20, -30, -46, -58, -96, -58); g.bezierCurveTo(-54, -76, -4, -54, 11, 2); g.closePath(); const q = g.createLinearGradient(0, 4, -92, -60); q.addColorStop(0, far ? '#5a3c34' : '#8a4c20'); q.addColorStop(0.35, far ? '#a07840' : '#ffd070'); q.addColorStop(0.75, far ? '#c0a070' : '#fff6d0'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.fill(); g.lineJoin = 'round'; stroke(g, INK, 2.2); if (!far) { for (let i = 0; i < 5; i++) { const k = 0.1 + i * 0.13; line(g, 'rgba(120,64,30,0.6)', 1.5, -10 - k * 52, 0 - k * 74, 6 - k * 44, -4 - k * 78); } add(g, () => glow(g, -92, -58, 18, K.lit, 0.6 + 0.4 * D)); } g.restore(); };
  horn(true); ear(true);
  for (const [x, y, a, l, w] of [[-18, -14, -2.6, 70, 14], [-22, 0, -2.95, 84, 16], [-18, 14, 2.95, 80, 16], [-8, 24, 2.5, 64, 14]]) burnLock(g, x + 8, y, a, l, w, f, x + y, K, 1.2);
  // 下あご
  g.save(); g.translate(0, 13); g.rotate(0.72 * m); g.beginPath(); g.moveTo(0, -10); g.lineTo(66, -9 - 24 * m); g.lineTo(62, 3); g.lineTo(2, 9); g.closePath(); g.fillStyle = '#3a0418'; g.fill(); if (m > 0.2) add(g, () => { glow(g, 10, -4, 36 * m, K.lit, 0.9 * m); glow(g, 8, -4, 16 * m, '#fff0c0', 0.8 * m); });
  coat(g, () => { g.beginPath(); g.moveTo(-16, -4); g.quadraticCurveTo(28, 6, 60, -2); g.bezierCurveTo(71, -1, 68, 11, 56, 12); g.quadraticCurveTo(28, 23, -10, 19); g.closePath(); }, [20, -5, 20, 20], COAT, { rimw: 2.4 }); for (const [x, h] of [[58, 19], [47, 8], [38, 10], [29, 7], [20, 8]]) { poly(g, [x - 3.8, 1, x + 3.8, 0, x + 1, -h]); g.fillStyle = BONE[0]; g.fill(); g.lineJoin = 'round'; stroke(g, INK, 1.2); } g.restore();
  for (const [x, h] of [[74, 22], [63, 9], [54, 11], [45, 8], [36, 9], [27, 7]]) { poly(g, [x - 4, 7, x + 4, 7, x + 0.6, 8 + h]); g.fillStyle = BONE[0]; g.fill(); g.lineJoin = 'round'; stroke(g, INK, 1.2); }
  // 骨の面
  const mask = () => { g.beginPath(); g.moveTo(-30, -4); g.bezierCurveTo(-30, -26, -14, -40, 10, -37); g.bezierCurveTo(24, -35, 34, -25, 44, -17); g.bezierCurveTo(58, -13, 72, -12, 83, -6); g.bezierCurveTo(92, 0, 88, 11, 78, 13); g.bezierCurveTo(62, 14, 44, 9, 26, 13); g.bezierCurveTo(10, 16, 2, 24, -10, 36); g.bezierCurveTo(-14, 20, -30, 14, -30, -4); g.closePath(); };
  fur(g, mask, [6, -38, 14, 34], BONE, { ink: INK, lw: 2.5, sh: 0.16, sw: 9, hi: 0.9, hw: 3, tex: () => { g.fillStyle = `rgba(20,6,40,${0.62 * D})`; g.fillRect(-60, -60, 180, 120); // 闇: 面の下半分から黒くそまる
    line(g, 'rgba(120,80,110,0.55)', 1.6, 48, -13, 62, -5, 80, -6); line(g, 'rgba(120,80,110,0.45)', 1.5, -20, 10, -8, 14, 4, 10); } });
  g.save(); mask(); g.clip(); g.beginPath(); g.moveTo(-26, -34); g.bezierCurveTo(-8, -26, 6, -24, 20, -24); g.bezierCurveTo(4, -18, -14, -16, -32, -18); g.closePath(); g.fillStyle = RED; g.fill(); g.beginPath(); g.moveTo(40, 0); g.bezierCurveTo(26, 6, 8, 6, -8, 18); g.lineTo(-13, 32); g.bezierCurveTo(-2, 18, 14, 10, 40, 6); g.closePath(); g.fill(); line(g, RED, 2.6, 78, -1, 66, 2, 54, 0); g.restore(); // 隈取り
  for (const L of [[12, -36, 16, -28, 11, -22, 17, -15], [54, -13, 50, -6, 56, 0, 52, 9], [-24, 6, -14, 4, -12, 12]]) { line(g, INK, 2.2, ...L); if (D > 0.05) crack(g, f, L, K, 1.2 * D); } // ひび
  g.beginPath(); g.moveTo(74, -9); g.bezierCurveTo(84, -10, 92, -5, 88, 3); g.bezierCurveTo(82, 5, 77, 0, 74, -9); g.closePath(); g.fillStyle = INK; g.fill();
  // 目: 大きな切れこみの奥で燃える。闇のあいだは、額と頬の目もひらく
  const slit = () => { g.beginPath(); g.moveTo(38, -3); g.bezierCurveTo(26, -17, 10, -23, -6, -23); g.bezierCurveTo(2, -9, 18, -1, 38, -3); g.closePath(); }; slit(); g.fillStyle = '#14040e'; g.fill(); stroke(g, INK, 2.4);
  if (o.shut) line(g, K.lit, 2.4, 32, -5, 18, -8, 4, -17); else { g.save(); g.translate(17, -11.4); g.scale(1, 1.15); eye(g, 0, 0, 14, 0.42, K, 1); g.restore(); add(g, () => { for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(4, -20 + i * 3); g.bezierCurveTo(-20, -36 + i * 4, -46, -42 + S(f * 0.09 + i) * 6, -78 - i * 14, -34 + S(f * 0.07 + i) * 9); g.lineCap = 'round'; g.globalAlpha = 0.5; stroke(g, K.lit, 4 - i * 1.6); } }); }
  if (D > 0.02) { eye(g, 2, -31, 9 * D, 0.2, K, D); eye(g, 0, 7, 8 * D, -0.5, K, D); eye(g, 47, -9, 6 * D, 0.3, K, D); }
  horn(false); ear(false);
}
export const YAMI_K = { '': { lit: '#ff4a5e', hem: '#a01c50', tip: '#ff6a58', fire: ['#5a0c3c', '#e02c50', '#ffd0a0'] }, dark: { lit: '#ff3448', hem: '#c0142c', tip: '#ffb060', fire: ['#1a0420', '#c01838', '#fff0c8'] } };
export function yamiBody(g, f, p, o = {}) { // o: { dark 0-1, wheel, wheelK, air }
  const D = clamp(o.dark || 0), K = YAMI_K[D > 0.5 ? 'dark' : ''], br = S(f * 0.05) * 1.8, fl = p.fl * (1 + 0.35 * D); g.save(); g.lineJoin = 'round'; g.translate(p.x, p.y + 40); g.scale(p.sx, p.sy); g.rotate(p.r); g.translate(0, -40);
  const hx = p.hx, hy = p.hy + br * 0.4, cx = p.cx, cy = p.cy + br, kx = p.kx, ky = p.ky + br * 1.2, ba = Math.atan2(cy - hy, cx - hx), bc = C(ba), bs = S(ba), up = clamp(o.wheelK || 0);
  add(g, () => { glow(g, (hx + cx) / 2, (hy + cy) / 2 - 30, 230, K.lit, 0.3 + 0.16 * D); glow(g, (hx + cx) / 2, 90 - p.y, 190, '#7a2cff', 0.3, 50); });
  sun(g, cx + 6, cy - 78, 92 + 8 * D, f, K, D);
  // 尾
  const tx = (hx - bc * 32) * (1 - up) + cx * 0.6 * up, ty = (hy - bs * 32) * (1 - up) + (cy + 24) * up; for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) { const u = (i - 4) / 4, a0 = p.ta + u * p.ts / 2, a = up > 0.02 ? a0 + (o.wheel - p.ta) * up : a0, side = i === 4 ? 0.15 : i < 4 ? -1 : 1; const T = kuroo(g, a, (262 - Math.abs(i - 4) * 10 * (1 - up)) * p.tl, 18, side, f, i, K, tx, ty, p.tc, p.tw, o.air > 3 || p.y < -8 ? 1e9 : 101 - p.y, D); add(g, () => glow(g, T[0], T[1], 34, K.lit, 0.55)); }
  for (let i = 0; i < 9; i++) { const u = i / 8, q = f * 0.02 + i * 1.9; puff(g, hx - 50 + (cx - hx + 120) * u + S(q) * 10, 88 - p.y * 0.6 + C(q * 0.8) * 6 - (i % 2) * 14, 30 + 8 * S(q * 1.3), i % 3 ? '#0c0618' : '#3a0c30', 0.5, i % 3); }
  leg(g, hx + 8, hy + 8, p.bfx, p.bfy, true, true, K, f, p.bfr, p.r, p.cl); leg(g, cx - 8, cy + 14, p.ffx, p.ffy, false, true, K, f, p.ffr, p.r, p.cl);
  const na = Math.atan2(ky + 10 - cy, kx - 14 - cx), nc = C(na), ns = S(na), nl = Math.hypot(kx - 14 - cx, ky + 10 - cy), mx = (hx + cx) / 2, my = (hy + cy) / 2, px = -ns, py = nc;
  // 背の炎（胴のうしろ）
  for (let i = 0; i < 9; i++) { const u = i / 8, x = hx + (cx - hx) * u + bs * 30, y = hy + (cy - hy) * u - bc * 30; burnLock(g, x, y + 6, ba - PI / 2 - 0.75 + S(i * 2.1) * 0.16, (44 + 16 * S(i * 1.7)) * (0.7 + 0.3 * fl), 11, f, i * 1.3, K, 1.3); }
  coat(g, tube(g, [[hx - bc * 44, hy - bs * 44 + 6, 14], [hx - bc * 18, hy - bs * 18 + 2, 31], [hx + bc * 8, hy + bs * 8, 36], [mx, my + 2, 32], [cx - bc * 10, cy - bs * 10, 47], [cx + bc * 8, cy + bs * 8, 45], [cx + nc * nl * 0.5, cy + ns * nl * 0.5, 36], [kx - 14, ky + 8, 26]]), [mx + bs * 44, my - bc * 44, mx - bs * 46, my + bc * 46], ['#5a4694', '#2e2058', '#170f34', '#0a0618'], { lw: 2.5, rimw: 4.4, tex: () => { g.save(); g.globalAlpha = 0.5 * D; g.fillStyle = '#04020a'; g.fillRect(-260, -260, 520, 460); g.restore(); } });
  // 肋の光
  for (let i = 0; i < 5; i++) { const u = 0.36 + i * 0.13, x = hx + (cx - hx) * u, y = hy + (cy - hy) * u, h = 24 + 4 * S(i * 1.4); crack(g, f + i * 9, [x - bs * -14 - bc * 3, y - bc * 14, x + bc * 7, y + bs * 7 + 2, x - bs * h - bc * 3, y + bc * h], K, 1.9); }
  leg(g, hx + 2, hy + 6, p.bnx, p.bny, true, false, K, f, p.bnr, p.r, p.cl); for (const [a, b, q, l] of [[-22, -14, 2.7, 44], [-6, -20, 2.45, 40], [-26, 6, 2.5, 40], [-8, 2, 2.2, 38], [12, -8, 2.1, 34], [6, 18, 1.95, 32]]) burnLock(g, hx + a + 14, hy + b, q + ba, l, 11, f, a + b, K, 0.7); leg(g, cx + 8, cy + 16, p.fnx, p.fny, false, false, K, f, p.fnr, p.r, p.cl);
  // たてがみ（首の背へ → 胸へ）
  const row = (u0, side, n, l, w, a0, z) => { for (let i = 0; i < n; i++) { const u = u0 + i * (0.92 - u0) / (n - 1), d = side * (20 + 14 * (1 - u)); burnLock(g, cx + nc * nl * u + px * d, cy + ns * nl * u + py * d, a0 + (i % 2 ? 0.16 : -0.1), l * (1.12 - 0.3 * u) * (0.8 + 0.2 * fl), w, f, i * 2.1 + z, K, 1.3); } };
  row(-0.25, -1, 6, 86, 18, na + PI + 0.5, 1); row(0, 1, 5, 56, 17, na + PI - 0.7, 5); row(-0.15, -0.45, 5, 74, 18, na + PI + 0.2, 9); row(0, 0.5, 5, 58, 17, na + PI - 0.4, 13);
  // ちぎれたしめ縄と、焼けた札
  { const u = 0.32, x = cx + nc * nl * u, y = cy + ns * nl * u, R = []; for (let i = 0; i <= 8; i++) { const k = i / 4 - 1; R.push([x + px * k * 38 - nc * (1 - k * k) * 15, y + py * k * 38 - ns * (1 - k * k) * 15]); } const pa = () => { g.beginPath(); R.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineCap = 'round'; }; pa(); stroke(g, INK, 14); pa(); stroke(g, '#8a1c34', 10); for (let i = 0; i < 8; i++) line(g, '#e0a860', 2.2, R[i][0] + nc * 4.4, R[i][1] + ns * 4.4, R[i + 1][0] - nc * 4.4, R[i + 1][1] - ns * 4.4);
    for (const i of [3, 5, 7]) { const [bx, by] = R[i]; g.save(); g.translate(bx, by); g.rotate(-p.r + 0.2 + S(f * 0.1 + i) * 0.22); g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(7, 25); g.lineTo(2, 21); g.lineTo(-1, 28); g.lineTo(-7, 22); g.closePath(); g.fillStyle = '#efe0cc'; g.fill(); stroke(g, INK, 1.5); line(g, RED, 1.9, 0, 4, 0.5, 11, 0, 18); add(g, () => glow(g, 0, 25, 10, K.lit, 0.9)); g.restore(); } }
  g.save(); g.translate(kx, ky); g.rotate(p.kr); g.scale(1.06, 1.06); head(g, f, K, { mouth: p.m, ear: p.er, dark: D, shut: p.e > 0.6 }); g.restore();
  g.restore(); void ball; void EMB; void flame;
}
// ---------- 戦いのなかで ----------
export const Z = 0.42, BW = 940, BH = 730, OX = 500, OY = 480; const SC = 1.2, mkc = () => { const c = document.createElement('canvas'); c.width = Math.ceil(BW * SC); c.height = Math.ceil(BH * SC); c.g = c.getContext('2d'); return c; }; let pad = null, wht = null;
export function yamiStep(e, s, f) {
  let w = e.ym; if (!w || w.f > f + 2) w = e.ym = { f, x: e.x, y: e.y, ph: 0, v: 0, dir: e.yk ? e.yk.dir : 1, face: e.yk ? e.yk.dir : 1, p: { ...Q.ball }, wheel: e.ang || 0, wk: 0, ghosts: [], key: -1, dark: s.eclipse ? 1 : 0, rot: 0 }; if (w.f === f) return w; const n = Math.min(4, f - w.f); w.f = f;
  const dx = e.x - w.x, dy = e.y - w.y, d = Math.min(8, Math.hypot(dx, dy)); w.x = e.x; w.y = e.y; w.ph += d / Z / 118 * 2 * PI; w.v += (clamp(d / n / 0.8) - w.v) * 0.12; w.dark += ((s.eclipse ? 1 : 0) - w.dark) * 0.06;
  const qx = s.p.x - e.x, u = e.t - (e.t0 || 0); if (e.state === 'kakeru' && u > 1) { if (Math.abs(e.tx - e.hx) > 4) w.dir = Math.sign(e.tx - e.hx); } else if (!(e.stunT > 0) && Math.abs(qx) > 10 && (e.state === 'idle' || e.t < 30 || e.state === 'moguri' || e.state === 'hen')) w.dir = Math.sign(qx); w.face += (w.dir - w.face) * 0.24;
  const [q, k] = want(e, w); w.p = mixP(w.p, q, 1 - Math.pow(1 - k, n)); w.wk += ((e.state === 'nine' && e.t < 144 ? 1 : 0) - w.wk) * 0.14; { let a = (e.ang || 0) - PI / 9 - w.wheel; a = Math.atan2(S(a), C(a)); w.wheel += a * 0.24; }
  if (e.state === 'uzu' && e.t > 16 && e.t < 143) w.rot += 0.3 * n * (e.t < 80 ? 1 : -1); else w.rot *= 0.6; // 渦は体ごと回る
  if ((e.state === 'kakeru' && u >= (e.k ? 24 : 32) && u < (e.k ? 38 : 46)) || (w.dark > 0.5 && f % 6 === 0 && d > 0.4)) { if (f % 2 === 0) w.ghosts.push({ x: e.x, y: e.y - (e.z || 0), t: f, fc: w.face }); } w.ghosts = w.ghosts.filter(o => f - o.t < 16); return w;
}
function paper(e, w, f) { pad = pad || mkc(); const fast = e.state !== 'idle' || e.stunT > 0, key = fast ? f >> 1 : f / 3 | 0; if (w.key === key && pad.own === w) return pad; w.key = key; pad.own = w; const g = pad.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pad.width, pad.height); g.setTransform(SC, 0, 0, SC, OX * SC, OY * SC); if (Math.abs(w.rot) > 0.02) { g.translate(0, 40); g.rotate(w.rot); g.translate(0, -40); } yamiBody(g, f, w.p, { dark: w.dark, wheel: w.face < 0 ? PI - w.wheel : w.wheel, wheelK: w.wk, air: e.z || 0 }); return pad; }
const put = (g, c, x, y, z, fx, sy = 1) => { g.save(); g.translate(x, y); g.scale(z * fx, z * sy); g.imageSmoothingQuality = 'high'; g.drawImage(c, -OX, -OY - 98, BW, BH); g.restore(); }, thin = q => (Math.abs(q) < 0.3 ? 0.3 * (q < 0 ? -1 : 1) : q);
const sink = e => { if (e.state !== 'moguri') return 0; const C2 = e.k ? 34 : 62, u = e.t - (e.t0 || 0); return u < 6 ? 0 : u < 20 ? (u - 6) / 14 : u < C2 + 50 ? 1 : u < C2 + 58 ? 1 - (u - C2 - 50) / 8 : 0; }; // 影にしずんだ深さ
export function yamiMirror(g, e, s, f) { const w = yamiStep(e, s, f), c = paper(e, w, f), a = 1 - sink(e); if (a < 0.05) return; g.globalAlpha = 0.2 * a; put(g, c, e.x + S(f * 0.06) * 1.4, e.y + 13 + (e.z || 0) * 0.8, Z, thin(w.face), -0.8); }
export function yamiFight(g, e, s, f) {
  const w = yamiStep(e, s, f), z = e.z || 0, y = e.y + 13 - z, k = sink(e), al = g.globalAlpha, K = YAMI_K[w.dark > 0.5 ? 'dark' : ''], fx = thin(w.face);
  if (k > 0) { // 影のぬま
    const r = 34 + 5 * S(f * 0.14), u = e.t - (e.t0 || 0); g.save(); for (const [m, a] of [[1.3, 0.35], [1, 0.8]]) { oval(g, e.x, e.y + 10, r * m * (0.4 + 0.6 * Math.min(1, k * 1.4)), r * 0.5 * m * (0.4 + 0.6 * Math.min(1, k * 1.4))); g.fillStyle = `rgba(6,2,16,${a})`; g.fill(); } add(g, () => { for (let i = 0; i < 3; i++) { const q = (f * 0.03 + i / 3) % 1; oval(g, e.x, e.y + 10, r * q * 1.2, r * 0.5 * q * 1.2); stroke(g, `rgba(255,70,100,${0.6 * (1 - q) * k})`, 1.1); } }); if (k > 0.98) { for (const q of [-1, 1]) eyeAt(g, e.x + q * 9 * (1 + 0.1 * S(f * 0.2)), e.y + 9, 6, q * 0.35, K); for (let i = 0; i < 5; i++) { const a = f * 0.05 + i * 1.257, x = e.x + C(a) * r * 0.8, yy = e.y + 10 + S(a) * r * 0.36; flame(g, x, yy + 3, 5, 9 + S(f * 0.3 + i) * 3, f + i * 7, ['#14062a', '#5a1440', '#ff5a68']); } } g.restore(); if (u < 0) return;
  }
  if (k >= 0.99) return; const c = paper(e, w, f);
  for (const o of w.ghosts) { const q = 1 - (f - o.t) / 16; if (Math.hypot(o.x - e.x, o.y - e.y + z) < 4) continue; g.globalAlpha = al * 0.32 * q; put(g, c, o.x, o.y + 13, Z, thin(o.fc)); } g.globalAlpha = al;
  g.save(); if (k > 0) { g.beginPath(); g.rect(e.x - 220, e.y - 260, 440, 260 + 12); g.clip(); } const yy = y + k * 92, white = e.flash > 0; if (white) { wht = wht || mkc(); const q = wht.g; q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(255,190,190,${0.34 * Math.min(1, e.flash / 6)})`; q.fillRect(0, 0, wht.width, wht.height); } put(g, white ? wht : c, e.x, yy, Z, fx); g.restore();
  after(g, e, f, K, y, w);
}
const eyeAt = (g, x, y, r, a, K) => eye(g, x, y, r, a, K, 1);
function after(g, e, f, K, y, w) {
  const t = e.t, D = w.face < 0 ? -1 : 1, u = t - (e.t0 || 0); if (e.stunT > 0) return;
  if (e.state === 'kakeru') { const W = e.k ? 24 : 32; if (u >= W && u < W + 18) add(g, () => { const k = (u - W) / 18, an = Math.atan2(e.ty - e.hy, e.tx - e.hx); for (const q of [-9, 0, 9]) { g.beginPath(); g.moveTo(e.hx - S(an) * q, e.hy + C(an) * q); g.quadraticCurveTo((e.hx + e.x) / 2 - S(an) * q * 1.9, (e.hy + e.y) / 2 + C(an) * q * 1.9, e.x - S(an) * q * 0.7, e.y + C(an) * q * 0.7); g.lineCap = 'round'; stroke(g, `rgba(255,70,96,${0.8 * (1 - k)})`, 4.4 * (1 - k) + 0.4); stroke(g, `rgba(255,236,220,${0.9 * (1 - k)})`, 1.6 * (1 - k) + 0.2); } }); }
  if ((e.state === 'yobu' || e.state === 'roar') && t > 15 || e.state === 'hen' && t > 184) add(g, () => { const hx = e.x + D * (e.state === 'yobu' ? 24 : 48), hy = y - (e.state === 'yobu' ? 78 : 50); for (let i = 0; i < 4; i++) { const k = (t * 0.05 + i / 4) % 1; g.beginPath(); g.arc(hx, hy, 6 + k * 62, 0, PI * 2); stroke(g, `rgba(255,110,120,${0.7 * (1 - k)})`, 2.2 * (1 - k) + 0.3); } });
  if (e.state === 'fuki') { const hx = e.x + D * (t < 44 ? 34 : 60), hy = y - (t < 44 ? 66 : 38); if (t < 44) for (let i = 0; i < 14; i++) { const k = (t * 0.035 + i / 14) % 1, a = i * 2.4, r = 74 * (1 - k); puff(g, hx + C(a) * r, hy + S(a) * r * 0.8, 4 + 6 * (1 - k), i % 2 ? '#ffc890' : '#9a80d8', 0.6 * k, i % 3); } else for (let i = 0; i < 20; i++) { const k = ((t - 44) * 0.05 + i / 20) % 1, a = (i - 9.5) * 0.07; puff(g, hx + D * C(a) * k * 230, hy + 30 * k + S(a) * k * 230, 8 + k * 30, i % 3 ? '#160a2c' : '#5a1440', 0.8 * (1 - k) * clamp((78 - t) / 14), i % 3); } }
  if (e.state === 'uzu' && t > 20 && t < 143) add(g, () => { for (let i = 0; i < 3; i++) { const a = w.rot + i * 2.094; g.beginPath(); g.ellipse(e.x, y - 26, 46 + i * 7, 34 + i * 5, 0, a, a + 1.7); g.lineCap = 'round'; stroke(g, i % 2 ? 'rgba(255,220,200,0.6)' : 'rgba(255,70,100,0.6)', 2.6); } });
  if (e.state === 'tsume' && ((t > 34 && t < 48) || (t > 60 && t < 74))) add(g, () => { const k = ((t > 60 ? t - 60 : t - 34)) / 14; oval(g, e.x + D * 34, e.y + 12, 20 + k * 52, 9 + k * 22); stroke(g, `rgba(255,120,120,${0.9 * (1 - k)})`, 4 * (1 - k) + 0.4); });
}
