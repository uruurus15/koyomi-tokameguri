// yokobody.js — 戦いのなかの月下の妖狐。胴・首・四つの脚・九つの尾に関節をもたせ、技ごとの構え（POSE）のあいだをなめらかに動く
// 絵の単位は yokoart.js と同じ（足もと y = 98、右向き）。まわりのものさしは、盤面では Z 倍
import { glow, poly, oval, stroke, flame, ball, puff } from './core/art.js';
import { INK, SKIN, add, line, lock, fur, robe, tail } from './yokoart.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => clamp((t - a) / (b - a));
// ---------- 構え ----------
// h: 腰 / c: 胸 / k: 頭 / fn ff: 前あし（手前・奥）/ bn bf: 後ろあし / ta: 尾の向き ts: ひろがり tc: 巻き tl: 長さ tw: しなり / m: 口 e: 目をとじる er: 耳を伏せる / r: 全身の傾き x y: ずれ sx sy: のびちぢみ
const BASE = { hx: -42, hy: 22, cx: 30, cy: 14, kx: 60, ky: -36, kr: 0, kt: 0.7, fnx: 46, fny: 98, ffx: 26, ffy: 95, bnx: -44, bny: 98, bfx: -64, bfy: 95, ta: -2.12, ts: 2.05, tc: 0.95, tl: 0.94, tw: 0, m: 0, e: 0, er: 0, r: 0, x: 0, y: 0, sx: 1, sy: 1, w: 0.3, g: 1, fnr: 0, ffr: 0, bnr: 0, bfr: 0, cl: 0 };
const big = o => { const cx = o.cx * 1.2 + 2, cy = o.cy < 30 ? o.cy - 18 : 12 + (o.cy - 30) * 0.95; return { ...o, hx: o.hx * 1.34 - 4, hy: o.hy < 30 ? o.hy - 12 : 18 + (o.hy - 30) * 0.92, cx, cy, kx: cx + (o.kx - o.cx) * 1.5 + 4, ky: cy + (o.ky - o.cy) * 1.16 - 2, kr: o.kr + 0.12, fnx: o.fnx * 1.24 + 4, ffx: o.ffx * 1.2 - 2, bnx: o.bnx * 1.3 - 2, bfx: o.bfx * 1.3 - 4, tl: o.tl * 1.06 }; }; // 構えの表は細身のころの寸法なので、大妖の体つきに直す
const KEYS = Object.keys(BASE), P0 = o => ({ ...BASE, ...o }), P = o => big(P0(o)), mixP = (a, b, k) => { const o = {}; for (const q of KEYS) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
const run = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L[L.length - 1][1]; return mixP(L[i][1], L[i + 1][1], (L[i][2] || sm)(seg(t, L[i][0], L[i + 1][0]))); }; // [コマ, 構え, 進み方]
const quick = x => 1 - Math.pow(1 - clamp(x), 3), late = x => { x = clamp(x); return x * x * x; };
const Q = {
  stand: P({}),
  // 跳ぶ: 腰を上げて伏せる → のびあがる → 弓なり → 前あしから落ちる → 沈む
  crouch: P({ hx: -42, hy: 40, cx: 20, cy: 62, kx: 54, ky: 26, kr: 0.12, fnx: 52, ffx: 36, bnx: -30, bfx: -46, ta: -1.85, ts: 1.1, tl: 0.74, er: 0.9, sy: 0.96 }),
  spring: P({ hx: -36, hy: 38, cx: 32, cy: -8, kx: 66, ky: -58, kr: -0.3, fnx: 108, fny: -26, ffx: 92, ffy: -46, bnx: -62, bny: 100, bfx: -76, bfy: 96, ta: -3.53, ts: 0.6, tc: 0.35, tl: 0.95, r: -0.32, sx: 1.06, w: 1 }),
  fly: P({ hx: -44, hy: 10, cx: 32, cy: 6, kx: 72, ky: -30, kr: -0.06, fnx: 116, fny: 20, ffx: 108, ffy: -2, bnx: -122, bny: 34, bfx: -118, bfy: 10, ta: -3.0, ts: 0.62, tc: 0.3, tl: 1, er: 0.7, sx: 1.08, sy: 0.96, w: 1.2 }),
  dive: P({ hx: -34, hy: -12, cx: 28, cy: 24, kx: 60, ky: 10, kr: 0.3, m: 0.7, fnx: 76, fny: 98, ffx: 58, ffy: 94, bnx: -74, bny: -34, bfx: -84, bfy: -14, ta: -2.2, ts: 0.7, tc: 0.35, tl: 1, er: 0.8, r: 0.3, w: 1.2 }),
  land: P({ hx: -44, hy: 22, cx: 26, cy: 66, kx: 60, ky: 30, kr: 0.16, m: 0.35, fnx: 58, ffx: 40, bnx: -52, bfx: -70, ta: -1.5, ts: 2.2, tc: 1.1, tl: 0.86, er: 0.6, sx: 1.08, sy: 0.9 }),
  // 狐火: 身を丸めて溜め、のけぞって放つ
  tuck: P({ hx: -30, hy: 52, cx: 18, cy: 48, kx: 34, ky: 24, kr: 0.34, kt: 0.5, e: 1, fnx: 28, ffx: 12, bnx: -22, bfx: -38, ta: -1.25, ts: 0.9, tc: -0.9, tl: 0.78, er: 0.8, tw: 0.8, sx: 0.96 }),
  burst: P({ hx: -30, hy: 42, cx: 14, cy: -4, kx: 32, ky: -60, kr: -0.34, m: 1, fnx: 84, fny: -22, ffx: 66, ffy: -46, bnx: -20, bfx: -44, ta: -1.75, ts: 3.3, tc: 0.7, tl: 0.98, r: -0.08, w: 0.9 }),
  // 尾の薙ぎ: 尾を束ねて後ろへ引き、逆立ちのように腰を跳ね上げて前へ打つ
  draw: P({ hx: -34, hy: 48, cx: 28, cy: 54, kx: 62, ky: 14, kr: 0.08, fnx: 56, ffx: 38, bnx: -24, bfx: -44, ta: -3.24, ts: 0.34, tc: 0.5, tl: 0.94, tw: 0.5, er: 0.7, x: -8, sx: 0.98 }),
  whip: P({ hx: -14, hy: -26, cx: 26, cy: 40, kx: 58, ky: 34, kr: 0.18, m: 0.6, fnx: 46, ffx: 26, bnx: -64, bny: -34, bfx: -52, bfy: -58, ta: -0.42, ts: 1.0, tc: 0.35, tl: 1.12, tw: 0.75, er: 0.8, r: 0.12, x: 6, w: -0.6 }),
  spin: P({ hx: -36, hy: 34, cx: 24, cy: 44, kx: 48, ky: 6, kr: 0.05, m: 0.4, fnx: 46, ffx: 24, bnx: -54, bny: 86, bfx: -58, bfy: 80, ta: -3.3, ts: 1.5, tc: 1.1, tl: 1.08, tw: -0.8, er: 0.6, w: 1.2 }),
  // 九尾の輪: 宙に立ち、尾を日輪のようにひろげる
  nine: P({ hx: -4, hy: 44, cx: 6, cy: -4, kx: 10, ky: -56, kr: 0, kt: 0.15, m: 0.5, fnx: 74, fny: -16, ffx: -58, ffy: -12, bnx: 18, bny: 92, bfx: -16, bfy: 88, ta: 0, ts: 5.585, tc: 0.12, tl: 0.86, y: -26, w: 0, g: 0 }),
  // 呼び声: 腰をおろして、月へ長く鳴く
  howl: P({ hx: -38, hy: 58, cx: 14, cy: 16, kx: 18, ky: -52, kr: -1.02, kt: 0.9, m: 1, e: 1, ta: -2.62, ts: 1.75, tc: 0.95, tl: 0.92, er: 0.75, r: -0.05, w: 0.7 }),
  // 荒ぶり: 前あしを踏みしめて吠える
  roar: P({ hx: -44, hy: 26, cx: 24, cy: 48, kx: 62, ky: 2, kr: -0.1, m: 1, fnx: 60, ffx: 36, bnx: -50, bfx: -66, ta: -1.7, ts: 2.7, tc: 1, tl: 0.96, er: 1, sx: 1.03 }),
  // ワープ: 尾にくるまってまるまり、狐火になって消える
  curl: P({ hx: -16, hy: 40, cx: 14, cy: 34, kx: 20, ky: 26, kr: 0.7, kt: 0.5, e: 1, fnx: 20, fny: 70, ffx: 6, ffy: 68, bnx: 6, bny: 74, bfx: -10, bfy: 72, ta: -2.2, ts: 1.8, tc: -2.0, tl: 0.72, er: 1, g: 0 }),
  unfurl: P({ hx: -40, hy: 16, cx: 24, cy: 6, kx: 54, ky: -44, kr: -0.16, fnx: 76, fny: 66, ffx: 58, ffy: 48, bnx: -46, bny: 74, bfx: -64, bfy: 64, ta: -2.2, ts: 2.8, tc: 0.9, tl: 0.96, sx: 1.05, w: 0.9, g: 0 }),
  // 灯がもどって力が抜けた: 伏せて、尾も垂れる
  down: P({ hx: -44, hy: 74, cx: 24, cy: 76, kx: 56, ky: 58, kr: 0.26, e: 1, m: 0.1, fnx: 74, fny: 97, ffx: 58, ffy: 94, bnx: -14, bny: 98, bfx: -70, bfy: 96, ta: -3.2, ts: 0.7, tc: 0.35, tl: 0.78, er: 1, w: 0 }),
  flinch: P({ hx: -30, hy: 38, cx: 22, cy: 20, kx: 38, ky: -30, kr: -0.34, e: 1, m: 0.4, fnx: 50, fny: 84, ffx: 30, bnx: -40, bfx: -58, ta: -2.0, ts: 2.0, er: 1, x: -6 }),
};
// 四本の脚の役割: [x, y, 足先の傾き]。fn ff: 前あし（手前・奥）/ bn bf: 後ろあし。踏む・浮かせる・伸ばす・たたむを、構えごとに変える。cl: 手前の前あしの指をひらいて爪を出す
const FEET = {
  stand: { fn: [66, 98, 0], ff: [12, 92, 0.1], bn: [-34, 98, 0], bf: [-98, 91, 0.3] },
  crouch: { fn: [84, 98, 0], ff: [24, 91, 0.25], bn: [-30, 98, 0], bf: [-98, 88, 0.55] },
  spring: { fn: [122, 0, 1], ff: [84, 44, 0.8], bn: [-72, 104, 0.35], bf: [-18, 78, 0.8], cl: 1 },
  fly: { fn: [124, 14, 1.15], ff: [78, 38, 0.8], bn: [-142, 20, 0.2], bf: [-88, 56, 0.4], cl: 1 },
  dive: { fn: [90, 98, -0.1], ff: [48, 70, 0.7], bn: [-98, -52, 0], bf: [-86, 22, 0.5], cl: 1 },
  land: { fn: [92, 98, 0], ff: [18, 91, 0.1], bn: [-34, 98, 0], bf: [-118, 87, 0.5], cl: 0.5 },
  tuck: { fn: [54, 72, 0.9], ff: [6, 92, 0], bn: [-14, 98, 0], bf: [-78, 91, 0.25] },
  burst: { fn: [104, -6, 0.95], ff: [58, 52, 0.6], bn: [-4, 98, 0], bf: [-94, 90, 0.4], cl: 1 },
  draw: { fn: [96, 98, 0], ff: [34, 91, 0], bn: [-88, 98, 0.2], bf: [-10, 90, 0], cl: 0.5 },
  whip: { fn: [78, 98, 0], ff: [8, 91, 0.2], bn: [-88, -66, 0], bf: [-68, 4, 0.6] },
  spin: { fn: [70, 98, 0], ff: [0, 88, 0.4], bn: [-112, 62, 0.3], bf: [-34, 91, 0] },
  nine: { fn: [96, 12, 1.05], ff: [-62, 26, -0.5], bn: [40, 70, 0.5], bf: [-44, 104, 0.5], cl: 1 },
  howl: { fn: [50, 98, 0], ff: [84, 34, 0.55], bn: [-36, 98, 0], bf: [-116, 91, 0.5], cl: 0 },
  roar: { fn: [90, 98, 0], ff: [6, 91, 0.1], bn: [-36, 98, 0], bf: [-122, 88, 0.45], cl: 1 },
  curl: { fn: [48, 62, 0.8], ff: [20, 82, 0.5], bn: [0, 88, 0.3], bf: [-46, 70, 0.6] },
  unfurl: { fn: [102, 40, 0.8], ff: [46, 72, 0.7], bn: [-26, 92, 0], bf: [-120, 54, 0.4], cl: 1 },
  down: { fn: [100, 98, 0], ff: [44, 92, 0], bn: [-16, 98, 0], bf: [-124, 93, 0.5] },
  flinch: { fn: [74, 54, 0.7], ff: [4, 92, 0], bn: [-20, 98, 0], bf: [-98, 90, 0.35] },
};
for (const k in FEET) { const F = FEET[k]; for (const q of ['fn', 'ff', 'bn', 'bf']) [Q[k][q + 'x'], Q[k][q + 'y'], Q[k][q + 'r']] = F[q]; Q[k].cl = F.cl || 0; }
function trot(ph, v, f = 0) { // v: 0 立つ 〜 1 駆け足。足の運びは進んだ長さに合わせる（すべらない）
  const o = P({ ta: -2.2 - 0.24 * v + 0.08 * S(ph), ts: 2.05 - 0.6 * v, tc: 0.95, tl: 0.94, kx: 60, ky: -35 + S(ph * 2 + 0.6) * 2.4 * v, hy: 23 + S(ph * 2) * 3 * v, cy: 15 + S(ph * 2 + 1.2) * 3 * v, r: S(ph * 2) * 0.02 * v, w: 0.3 + 0.5 * v });
  const paw = Math.pow(Math.max(0, S(f * 0.021)), 6) * (1 - v); // 立ちどまると、ときどき前あしを浮かせて水面をなでる
  for (const [k, bx, q, am] of [['fn', 58, 0, 36], ['bf', -78, 0.5, 34], ['ff', 34, PI, 36], ['bn', -60, PI + 0.5, 34]]) { const F = FEET.stand[k], a = ph + q, up = Math.max(0, S(a)); o[k + 'x'] = F[0] + (bx + C(a) * am - F[0]) * v; o[k + 'y'] = F[1] - up * 30 * v; o[k + 'r'] = F[2] * (1 - v) + v * (up * 0.85 + Math.max(0, -C(a)) * (up > 0 ? 0.2 : 0.3)); } o.fny -= paw * 24; o.fnr += paw * 0.8; o.fnx += paw * 8; return o;
}
const T_ROAR = 44, T_WARP = 38;
export const yokoTimes = { ROAR: T_ROAR, WARP: T_WARP };
// 技のようす → いまの構え。[構え, なじむ速さ]
function want(e, w) {
  const t = e.t, ph2 = e.phase >= 2;
  if (e.stunT > 0) return [mixP(Q.down, { ...Q.down, hy: Q.down.hy - 3, cy: Q.down.cy - 3, ky: Q.down.ky - 3 }, 0.5 + 0.5 * S(w.f * 0.07)), 0.2];
  switch (e.state) {
    case 'foxfire': { const one = [[0, Q.stand], [9, Q.tuck, quick], [12, Q.burst], [30, Q.burst]]; return [run(t, ph2 ? [...one, [44, Q.tuck, quick], [51, Q.tuck, quick], [54, Q.burst], [70, Q.burst], [82, Q.stand]] : [...one, [52, Q.stand], [80, Q.stand]]), 0.62]; }
    case 'tails': return [run(t, ph2 ? [[0, Q.stand], [22, Q.draw], [41, Q.draw, late], [47, Q.whip], [58, Q.whip], [70, Q.spin, quick], [79, Q.spin], [90, Q.stand]] : [[0, Q.stand], [24, Q.draw], [41, Q.draw, late], [47, Q.whip], [64, Q.whip], [84, Q.stand]]), 0.7];
    case 'pounce': { const n = (ph2 ? 3 : 2) * 40, u = t <= n ? (t - 1) % 40 : 40 + t - n; return [u < 39 ? run(u, [[0, t > 40 ? Q.land : Q.stand], [9, Q.crouch], [14, Q.crouch, quick], [18, Q.spring], [25, Q.fly], [31, Q.fly], [37, Q.dive]]) : run(u, [[39, Q.land], [48, Q.land], [66, Q.stand]]), 0.66]; }
    case 'nine': return [t < 132 ? { ...Q.nine, tl: 0.86 + 0.2 * Math.max(0, 1 - ((t - 14) % 26 + 26) % 26 / 9) * (t > 34 ? 1 : 0), y: -26 + S(w.f * 0.1) * 3 } : run(t, [[132, Q.nine], [146, Q.land], [156, Q.stand]]), t < 14 ? 0.22 : 0.5];
    case 'call': { const o = run(t, [[0, Q.stand], [10, Q.tuck], [17, Q.howl, quick], [40, Q.howl]]), k = clamp((t - 16) / 5) * S(t * 0.55); return [{ ...o, kr: o.kr + k * 0.05, ky: o.ky - k * 2.4, cy: o.cy - k * 1.4 }, 0.5]; } // 鳴くあいだ、のどと胸がふるえる
    case 'hen': return [run(t, [[0, Q.flinch], [18, Q.flinch], [38, Q.down], [96, Q.down], [112, { ...Q.roar, e: 1 }]]), 0.4]; // たおれて、黒い火にのまれる
    case 'roar': return [run(t, [[0, Q.flinch], [9, Q.tuck], [15, Q.roar, quick], [T_ROAR - 6, Q.roar], [T_ROAR, Q.stand]]), 0.55];
    case 'warp': return [run(t, [[0, Q.stand], [10, Q.curl, quick], [28, Q.curl], [33, Q.unfurl, quick], [T_WARP, Q.stand]]), 0.6];
  }
  return [trot(w.ph, w.v, w.f), 0.24];
}
// ---------- 体を描く ----------
const tube = (g, pts) => { // [x, y, 太さ] をなめらかにつなぐ
  const n = 22, L = []; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), k = Math.min(pts.length - 2, t | 0), u = t - k, p = j => pts[clamp(j, 0, pts.length - 1)], cr = d => { const a = p(k - 1)[d], b = p(k)[d], c = p(k + 1)[d], e = p(k + 2)[d]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u); }; L.push([cr(0), cr(1), Math.max(1, cr(2))]); }
  const E = s => L.map(([x, y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * w * s, y + (b[0] - a[0]) / l * w * s]; }), A = E(-1), B = E(1);
  return () => { g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (let i = 1; i <= n; i++) g.lineTo(A[i][0], A[i][1]); const [x, y, w] = L[n], [x0, y0, w0] = L[0], a = Math.atan2(y - L[n - 1][1], x - L[n - 1][0]), a0 = Math.atan2(L[1][1] - y0, L[1][0] - x0); g.arc(x, y, w, a - PI / 2, a + PI / 2); for (let i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.arc(x0, y0, w0, a0 + PI / 2, a0 + PI * 1.5); g.closePath(); };
};
const ik = (x, y, px, py, a, b, d) => { const L = clamp(Math.hypot(px - x, py - y), 6, a + b - 0.5), q = Math.atan2(py - y, px - x), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)) * d; return [x + C(q + k) * a, y + S(q + k) * a, x + C(q) * L, y + S(q) * L]; };
const W = ['#ffffff', '#f4f3ff', '#cfcdf4', '#9a97da'], FAR = ['#bab7e6', '#9f9cd6', '#7f7cc0', '#625fa6'];
const mane = (g, x, y, a, l, w, b, soft) => fur(g, () => lock(g, x, y, a, l, w, b), [x, y, x + C(a) * l, y + S(a) * l], ['#ffffff', '#fbfaff', '#dcdaf7', '#a9a6e4'], { lw: soft ? 1.2 : 2, ink: soft ? '#9a95d2' : INK, sh: 0.1, sw: 6, hw: 2.4 });
const tuft = (g, x, y, a, l, w, b, far) => fur(g, () => lock(g, x, y, a, l, w, b), [x, y, x + C(a) * l, y + S(a) * l], far ? ['#a9a6dc', '#8d8aca', '#6d6ab2'] : ['#ffffff', '#f1f0ff', '#bcb9ee'], { lw: 1.6, sh: 0.1, sw: 4, hw: 2, hi: far ? 0.2 : 0.8 });
function leg(g, x, y, px, py, back, far, K, f, tilt = 0, lean = 0, open = 0) { // 太い腿と前腕、大きな足。肘とかかとに房毛
  const cols = far ? FAR : W, [jx, jy, ex, ey] = back ? ik(x, y, px - 2, py - 12, 40, 38, -1) : ik(x, y, px - 2, py - 12, 36, 38, 1), a = Math.atan2(ey - jy, ex - jx), low = clamp((a - 0.2) / 1.1);
  for (const [k, l, w] of back ? [[0.05, 19, 6], [0.4, 15, 5]] : [[0, 20, 6], [0.3, 17, 5.4], [0.6, 14, 5]]) tuft(g, jx + (ex - jx) * k + S(a) * 9, jy + (ey - jy) * k - C(a) * 9, a + (back ? 0.9 : 1.05) + S(f * 0.05 + k * 5) * 0.06, l, w, -2, far);
  const mid = back ? [[x, y - 4, 29], [x + (jx - x) * 0.45 + 3, y + (jy - y) * 0.45, 26], [jx, jy, 14.5], [(jx + ex) / 2, (jy + ey) / 2, 11.4], [ex, ey, 12]] : [[x, y, 26], [(x + jx) / 2, (y + jy) / 2, 21], [jx, jy, 15.4], [(jx + ex) / 2, (jy + ey) / 2, 12.6], [ex, ey, 12.4]];
  fur(g, tube(g, mid), [x + 6, y - 20, ex, ey], cols, { lw: 2.1, sh: far ? 0.1 : 0.17, sw: 11, hi: far ? 0.25 : 0.8 });
  if (!far) for (const [u, v, l] of back ? [[0.1, -8, 17], [0.35, 4, 16], [0.6, -4, 13]] : [[0.2, -6, 15], [0.5, 4, 13]]) { const X = x + (jx - x) * u + v, Y = y + (jy - y) * u + 6; line(g, 'rgba(120,112,210,0.45)', 1.5, X, Y, X - 3, Y + l * 0.5, X - 9, Y + l); }
  g.save(); g.translate(ex, ey); { const air = clamp((88 - py) / 24); g.rotate((a - PI / 2) * (1 - 0.4 * low) * air + tilt - lean * (1 - air)); } // 足: 三つに割れた指と、太い爪
  fur(g, () => { g.beginPath(); g.moveTo(-13, -5); g.bezierCurveTo(-17, 6, -14, 13.4, -7, 13.6); g.lineTo(19, 13.6); g.bezierCurveTo(29, 13, 27, 0, 14, -6); g.closePath(); }, [0, -7, 0, 14], [cols[0], cols[1], cols[2]], { lw: 2, sh: 0.1, hw: 2 }); if (open > 0.3) for (const [q, r] of [[2, 0.62], [12, 0.2], [20, -0.3]]) { g.save(); g.translate(q, 4); g.rotate(r * open); fur(g, () => { g.beginPath(); g.moveTo(-6, -4); g.bezierCurveTo(6, -8, 19, -4, 19, 3); g.bezierCurveTo(19, 9, 6, 10, -6, 7); g.closePath(); }, [0, -6, 0, 9], [cols[0], cols[1], cols[2]], { lw: 1.7, sh: 0.1, hw: 1.6 }); g.beginPath(); g.moveTo(14, -2); g.quadraticCurveTo(27, -3, 33, 7); g.quadraticCurveTo(22, 6, 14, 6); g.closePath(); g.fillStyle = K.claw; g.fill(); stroke(g, '#1c1438', 1.2); g.restore(); } else for (const [q, w] of [[8, 0], [16, 0]]) line(g, INK, 1.5, q, 5, q + 1.6, 9, q + 1, 13); if (!(open > 0.3)) for (const q of [6, 14, 22]) { g.beginPath(); g.moveTo(q - 3, 9.6); g.quadraticCurveTo(q + 5, 8.6, q + 8, 15.4); g.quadraticCurveTo(q + 1, 14.8, q - 3, 13.4); g.closePath(); g.fillStyle = far ? '#4a3a70' : K.claw; g.fill(); stroke(g, '#1c1438', 1.1); } g.restore();
  g.save(); g.translate(ex - C(a) * 14, ey - S(a) * 14); g.rotate(a - PI / 2); g.beginPath(); g.moveTo(-14, -4.6); g.quadraticCurveTo(0, -1, 14, -4.6); g.lineTo(14, 4); g.quadraticCurveTo(0, 7.6, -14, 4); g.closePath(); const q = g.createLinearGradient(-14, 0, 14, 0); q.addColorStop(0, '#8a5414'); q.addColorStop(0.35, far ? '#b08a48' : '#ffe08a'); q.addColorStop(1, '#a06a1c'); g.fillStyle = q; g.fill(); stroke(g, '#4a2a0c', 1.4); if (!far) ball(g, 1, 1.4, 3, '#e8304c', { lw: 0.8 }); g.restore();
}
// 顔: 長い鼻づらの横顔。まん中 (0,0) が頭の骨、鼻先は x = 74
function bigHead(g, f, v, K, o) {
  const m = clamp(o.mouth), red = '#d42646', fw = S(f * 0.06) * 0.05, er = o.ear || 0;
  const ear = far => { g.save(); g.translate(far ? 4 : -12, -20); g.rotate(-0.52 - er * 0.5 + (far ? 0.2 : 0) + S(f * 0.021 + (far ? 1 : 0)) * 0.03); const e = () => { g.beginPath(); g.moveTo(-15, 9); g.bezierCurveTo(-22, -14, -14, -38, 3, -58); g.bezierCurveTo(15, -36, 22, -14, 17, 6); g.closePath(); }; fur(g, e, [0, 6, 3, -58], far ? ['#a9a6dc', '#7d7abf', '#2c2670'] : ['#ffffff', '#e2e0fa', '#8a87d2', '#2a2468'], { lw: 2.2, sh: 0.14 }); if (!far) { fur(g, () => { g.beginPath(); g.moveTo(-5, 5); g.bezierCurveTo(-9, -12, -4, -28, 4, -43); g.bezierCurveTo(11, -26, 14, -10, 11, 3); g.closePath(); }, [0, 4, 4, -43], ['#e88aa4', '#a8386c', '#4a1850'], { lw: 1.2, sh: 0.2, hi: 0.2, ink: '#5a2050' }); for (const [x, a, l] of [[-7, -1.75, 28], [-1, -1.6, 23], [6, -1.4, 17]]) tuft(g, x, 7, a, l, 4.6, 1); } g.restore(); };
  ear(true);
  // 頬のたてがみ（顔のうしろ）
  for (const [x, y, a, l, w] of [[-20, -10, -2.7, 40, 12], [-20, 4, -3.05, 52, 14], [-14, 14, 2.8, 52, 14], [-4, 22, 2.35, 44, 13]]) mane(g, x + 8, y, a + fw, l, w, 5);
  // 下あご
  g.save(); g.translate(-2, 12); g.rotate(0.62 * m); if (m > 0.1) { g.beginPath(); g.moveTo(0, -8); g.lineTo(58, -8 - 20 * m); g.lineTo(56, 2); g.lineTo(4, 8); g.closePath(); g.fillStyle = '#5a0c28'; g.fill(); }
  fur(g, () => { g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(24, 5, 54, -2); g.bezierCurveTo(63, -1, 60, 9, 50, 10); g.quadraticCurveTo(26, 19, -6, 17); g.closePath(); }, [20, -4, 20, 18], ['#ffffff', '#dcdaf6', '#a8a5e0'], { lw: 2, sh: 0.14, sw: 6 }); if (m > 0.1) { g.beginPath(); g.moveTo(8, -1); g.quadraticCurveTo(30, -9 - 5 * m, 50, -4); g.quadraticCurveTo(30, 4, 8, 3); g.closePath(); g.fillStyle = '#e8587c'; g.fill(); stroke(g, '#6a1434', 1.1); for (const [x, h] of [[51, 12], [40, 5], [32, 5], [24, 5]]) { poly(g, [x - 3, 0, x + 3, -0.6, x + 0.6, -h]); g.fillStyle = '#fffdf2'; g.fill(); stroke(g, '#4a2a50', 0.9); } } g.restore();
  // 上あごから額、うなじ
  const top = () => { g.beginPath(); g.moveTo(-30, 10); g.bezierCurveTo(-34, -14, -20, -32, 2, -31); g.bezierCurveTo(16, -30, 24, -23, 32, -16); g.bezierCurveTo(44, -10, 58, -9, 70, -5); g.bezierCurveTo(78, -2, 77, 7, 70, 10); g.bezierCurveTo(60, 14, 40, 10, 22, 13); g.bezierCurveTo(12, 15, 2, 19, -4, 27); g.bezierCurveTo(-18, 30, -28, 22, -30, 10); g.closePath(); };
  if (m > 0.1) for (const [x, h] of [[64, 14], [53, 6], [45, 6], [37, 6], [29, 5]]) { poly(g, [x - 3.4, 8, x + 3.4, 8, x + 0.4, 9 + h]); g.fillStyle = '#fffdf2'; g.fill(); stroke(g, '#4a2a50', 0.9); }
  fur(g, top, [4, -32, 12, 26], ['#ffffff', '#ffffff', '#eceafc', '#b9b6ea'], { lw: 2.2, sh: 0.17, sw: 9, tex: () => { line(g, 'rgba(120,112,210,0.35)', 1.6, 30, -10, 44, -3, 60, -2); line(g, 'rgba(120,112,210,0.3)', 1.5, -22, 4, -10, 10, -2, 20); for (const [x, y] of [[50, 4], [56, 5.4], [61, 3.6]]) { g.fillStyle = 'rgba(90,80,170,0.55)'; oval(g, x, y, 1); g.fill(); } } });
  g.beginPath(); g.moveTo(62, -8); g.bezierCurveTo(72, -10, 80, -5, 77, 2); g.bezierCurveTo(72, 5, 66, 0, 62, -8); g.closePath(); g.fillStyle = '#1c1434'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; oval(g, 71, -5.4, 2.6, 1.1, 0.3); g.fill();
  if (m <= 0.1) { line(g, '#2c2050', 2.2, 72, 9, 48, 14, 24, 13, 4, 8); poly(g, [58, 11, 63, 10.6, 61, 18]); g.fillStyle = '#fffdf2'; g.fill(); stroke(g, '#4a2a50', 0.9); } // 耳のほうまで裂けた口
  for (const [x, y, a, l, w] of [[-18, 8, 2.95, 34, 10], [-8, 18, 2.5, 34, 10]]) mane(g, x, y, a + fw, l, w, 3, 1);
  // 目: 細く長い切れこみ。瞳は針のよう、目じりの朱は耳もとまで
  g.beginPath(); g.moveTo(2, -17); g.bezierCurveTo(-8, -21, -18, -25, -28, -36); g.bezierCurveTo(-24, -20, -14, -11, 4, -10); g.closePath(); g.fillStyle = red; g.fill(); line(g, red, 2.6, 34, -3, 28, 4, 16, 6); line(g, red, 2, 8, 0, 0, 4, -8, 3); line(g, red, 2, 4, 7, -3, 11, -11, 11);
  if (o.shut) line(g, '#1c1438', 3.2, 31, -5, 18, -5, 2, -15); else { add(g, () => { glow(g, 16, -11, 30, K.lit, 1); for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(8, -20 + i * 3); g.bezierCurveTo(-14, -34 + i * 4, -34, -40 + S(f * 0.09 + i) * 5, -60 - i * 12, -34 + S(f * 0.07 + i) * 8); g.lineCap = 'round'; g.globalAlpha *= 0.55; stroke(g, K.lit, 3.4 - i * 1.4); } }); const eye = () => { g.beginPath(); g.moveTo(33, -4.6); g.bezierCurveTo(24, -15, 12, -19, 0, -18.4); g.bezierCurveTo(6, -8.6, 18, -4, 33, -4.6); g.closePath(); }; eye(); const q = g.createLinearGradient(0, -18, 30, -4); q.addColorStop(0, K.iris[1]); q.addColorStop(0.45, K.iris[0]); q.addColorStop(1, K.iris[1]); g.fillStyle = q; g.fill(); g.save(); eye(); g.clip(); oval(g, 16.6, -11, 1.7, 8, -0.3); g.fillStyle = '#0c0628'; g.fill(); g.restore(); eye(); stroke(g, '#170f34', 1.7); g.beginPath(); g.moveTo(37, -3); g.bezierCurveTo(26, -18, 12, -25, -6, -23.4); g.bezierCurveTo(8, -19, 22, -14, 37, -3); g.closePath(); g.fillStyle = '#170f34'; g.fill(); }
  // 額の月のしるし
  add(g, () => glow(g, 12, -25, 12, K.lit, 0.6)); g.save(); g.translate(13, -23); g.rotate(0.55); g.beginPath(); g.arc(0, 0, 6.4, -0.3, PI + 0.3); g.arc(0, -3, 5.8, PI + 0.06, -0.06, true); g.closePath(); g.fillStyle = red; g.fill(); g.restore();
  ear(false);
}
function halo(g, x, y, r, K, v) { // 頭のうしろにかかる、大きな三日月
  g.save(); g.translate(x, y); g.rotate(1.42); add(g, () => glow(g, 0, 0, r * 1.5, K.moon, 0.3)); g.beginPath(); g.arc(0, 0, r, -0.34, PI + 0.34); g.arc(0, -r * 0.24, r * 0.94, PI + 0.1, -0.1, true); g.closePath(); const q = g.createLinearGradient(0, -r * 0.3, 0, r); q.addColorStop(0, '#fffde8'); q.addColorStop(0.5, v === 'ikari' ? '#ffb08a' : '#ffe07a'); q.addColorStop(1, v === 'ikari' ? '#b82c24' : '#c07c18'); g.fillStyle = q; g.fill(); stroke(g, '#5a300a', 2); g.beginPath(); g.arc(0, -1.4, r * 0.93, 0.5, PI - 0.5); stroke(g, 'rgba(255,255,255,0.75)', 1.5); g.restore();
}
export function yokoBody(g, f, p, o = {}) { // p: 構え、o: { v, n: 火のともる尾, wheel: 尾の輪の角度（九尾の輪） }
  const v = o.v || '', K = { ...(SKIN[v] || SKIN['']), claw: v === 'ikari' ? '#c02440' : '#3a3478' }, n = o.n ?? 9, br = S(f * 0.045) * 1.6; g.save(); g.lineJoin = 'round'; g.translate(p.x, p.y + 40); g.scale(p.sx, p.sy); g.rotate(p.r); g.translate(0, -40);
  const hx = p.hx, hy = p.hy + br * 0.4, cx = p.cx, cy = p.cy + br, kx = p.kx, ky = p.ky + br * 1.2, ba = Math.atan2(cy - hy, cx - hx), up = clamp(o.wheelK || 0), bc = C(ba), bs = S(ba);
  add(g, () => glow(g, (hx + cx) / 2 - 20, (hy + cy) / 2 - 30, 190, K.lit, 0.42));
  // 尾: 体より大きく、背のうしろに立つ
  const tx = (hx - bc * 30) * (1 - up) + cx * 0.6 * up, ty = (hy - bs * 30) * (1 - up) + (cy + 16) * up, tips = [], ord = [0, 8, 1, 7, 2, 6, 3, 5, 4]; for (const i of ord) { const u = (i - 4) / 4, a0 = p.ta + u * p.ts / 2, a = up > 0.02 ? a0 + (o.wheel - p.ta) * up : a0, side = i === 4 ? 0.12 : i < 4 ? -1 : 1, T = tail(g, a, (262 - Math.abs(i - 4) * 12 * (1 - up)) * p.tl, 31, side, f, i, K, tx, ty, p.tc, p.tw, p.g > 0.5 && !(o.air > 3) ? 101 - p.y : 1e9); tips.push([i, T]); }
  const lit = [4, 3, 5, 2, 6, 1, 7, 0, 8]; for (const [i, T] of tips) if (lit.indexOf(i) < n) { const x = T[0] + C(T[2]) * 6, y = T[1] + S(T[2]) * 6; add(g, () => glow(g, x, y, 30, K.lit, 0.9)); g.save(); g.translate(x, y); g.rotate(-p.r); flame(g, 0, 9, 12, 27, f + i * 17, K.fire); g.restore(); }
  for (let i = 0; i < 7; i++) { const u = i / 6, q = f * 0.02 + i * 1.9; puff(g, hx - 40 + (cx - hx + 90) * u + S(q) * 9, 84 - p.y * 0.6 + C(q * 0.8) * 6 - (i % 2) * 12, 26 + 7 * S(q * 1.3), v === 'ikari' ? '#4a0c30' : '#1c1250', p.g > 0.5 ? 0.5 : 0.24, i % 3); } // 妖気
  // 奥の脚
  leg(g, hx + 8, hy + 8, p.bfx, p.bfy, true, true, K, f, p.bfr, p.r); leg(g, cx - 6, cy + 12, p.ffx, p.ffy, false, true, K, f, p.ffr, p.r);
  // 羽衣（肩から後ろへなびく）
  { const w = p.w, wy = S(f * 0.07) * 7; robe(g, [[cx + 2, cy - 26], [cx - 40, cy - 56], [cx - 88 - w * 18, cy - 54 - w * 10 + wy], [cx - 128 - w * 34, cy - 24 - w * 30 - wy], [cx - 164 - w * 40, cy - 2 - w * 34 + wy], [cx - 192 - w * 40, cy - 18 - w * 34]], 11, f, 1.3); }
  const na = Math.atan2(ky + 10 - cy, kx - 12 - cx), nc = C(na), ns = S(na), nl = Math.hypot(kx - 12 - cx, ky + 10 - cy), mx = (hx + cx) / 2, my = (hy + cy) / 2;
  halo(g, kx - 20 + S(p.kr) * 16, ky - 20, 56, K, v);
  // 腹の房毛 → 胴 → 首
  for (let i = 0; i < 5; i++) { const u = 0.2 + i * 0.16, x = hx + (cx - hx) * u - bs * 27, y = hy + (cy - hy) * u + bc * 27; tuft(g, x, y - 4, ba + PI / 2 + 0.65 + S(f * 0.05 + i) * 0.05, 19, 7, 2); }
  fur(g, tube(g, [[hx - bc * 40, hy - bs * 40 + 6, 13], [hx - bc * 18, hy - bs * 18 + 2, 27], [hx + bc * 6, hy + bs * 6, 34], [mx, my + 1, 32], [cx - bc * 8, cy - bs * 8, 41], [cx + bc * 6, cy + bs * 6, 39], [cx + nc * nl * 0.5, cy + ns * nl * 0.5, 31], [kx - 12, ky + 8, 23]]), [mx + bs * 40, my - bc * 40, mx - bs * 42, my + bc * 42], ['#ffffff', '#ffffff', '#e6e4fc', '#b3b0e8', '#8a87d0'], { lw: 2.3, sh: 0.2, sw: 16 });
  for (let i = 0; i < 6; i++) { const u = 0.06 + i * 0.15, x = hx + (cx - hx) * u + bs * 33, y = hy + (cy - hy) * u - bc * 33; tuft(g, x + bc * 8, y + 5 + bs * 8, ba + PI + 0.2 + S(f * 0.05 + i) * 0.06 - p.w * 0.1, 30, 8, 3); } // 背の逆毛
  // 手前の脚
  leg(g, hx + 2, hy + 6, p.bnx, p.bny, true, false, K, f, p.bnr, p.r); leg(g, cx + 6, cy + 14, p.fnx, p.fny, false, false, K, f, p.fnr, p.r, p.cl);
  // たてがみ: 首のうしろ（背へ流れる）→ 胸（前へ垂れる）
  const px = -ns, py = nc; // 首に直角（のど側が正）
  const row = (u0, side, m, l, w, a0, soft) => { for (let i = 0; i < m; i++) { const u = u0 + i * (0.86 - u0) / (m - 1), d = side * (17 + 12 * (1 - u)), x = cx + nc * nl * u + px * d, y = cy + ns * nl * u + py * d, a = a0 + (i % 2 ? 0.14 : -0.1) + S(f * 0.045 + i * 1.3 + side) * 0.06 - p.w * 0.12 * side; mane(g, x, y, a, l * (1.08 - 0.26 * u), w, side * -7, soft); } };
  row(-0.2, -1, 5, 66, 17, na + PI + 0.42); row(0, 1, 5, 44, 16, na + PI - 0.62); row(-0.12, -0.5, 5, 58, 17, na + PI + 0.16, 1); row(-0.02, 0.55, 5, 46, 16, na + PI - 0.4, 1); row(0.1, 0.02, 4, 48, 17, na + PI - 0.12, 1);
  // しめ縄と大鈴
  { const u = 0.4, x = cx + nc * nl * u, y = cy + ns * nl * u, R = []; for (let i = 0; i <= 10; i++) { const k = i / 5 - 1; R.push([x + px * k * 33 - nc * (1 - k * k) * 13, y + py * k * 33 - ns * (1 - k * k) * 13]); } const pa = () => { g.beginPath(); R.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineCap = 'round'; }; pa(); stroke(g, '#4a0c1a', 14); pa(); stroke(g, '#c8283f', 10.4); for (let i = 0; i < 10; i++) line(g, '#ffd98a', 2.4, R[i][0] + nc * 4.4, R[i][1] + ns * 4.4, R[i + 1][0] - nc * 4.4, R[i + 1][1] - ns * 4.4); const [bx, by] = R[9]; g.save(); g.translate(bx, by); g.rotate(-p.r + S(f * 0.13) * 0.16 + p.w * 0.4); ball(g, 0, 12, 12, '#ffc638', { hi: 0.8, lw: 2 }); line(g, '#7a4408', 2.2, -10.6, 13.6, 0, 16, 10.6, 13.6); g.fillStyle = '#4a2404'; oval(g, 0, 18, 2.5); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; oval(g, -4, 7.6, 3, 2, -0.5); g.fill(); g.restore(); }
  g.save(); g.translate(kx, ky); g.rotate(p.kr); g.scale(0.96, 1.04); bigHead(g, f, v, K, { mouth: p.m, shut: p.e > 0.6, ear: p.er }); g.restore();
  g.restore();
}
// ---------- 戦いのなかで ----------
export const Z = 0.365, BW = 860, BH = 640, OX = 470, OY = 390; const SC = 1.1; let pad = null, wht = null; const mkc = () => { const c = document.createElement('canvas'); c.width = Math.ceil(BW * SC); c.height = Math.ceil(BH * SC); return c; };
export function yokoStep(e, s, f) { // 目に見える体のようす（位置の動きから、足の運びと向きをきめる）
  let w = e.yk; if (!w || w.f > f + 2) w = e.yk = { f, x: e.x, y: e.y, ph: 0, v: 0, dir: 1, face: 1, p: { ...Q.stand }, wheel: e.ang || 0, wk: 0, ghosts: [], key: -1 }; if (w.f === f) return w; const n = Math.min(4, f - w.f); w.f = f;
  const dx = e.x - w.x, dy = e.y - w.y, d = Math.min(8, Math.hypot(dx, dy)); w.x = e.x; w.y = e.y; w.ph += d / Z / 112 * 2 * PI; w.v += (clamp(d / n / 0.7) - w.v) * 0.12;
  const px = s.p.x - e.x, act = e.state !== 'idle' && !(e.stunT > 0); if (e.state === 'pounce' && e.hx !== undefined && e.tx !== undefined && Math.abs(e.tx - e.hx) > 4) w.dir = Math.sign(e.tx - e.hx); else if (act) { if (Math.abs(px) > 8 && e.t < 30) w.dir = Math.sign(px); } else { w.mx = (w.mx || 0) * 0.92 + dx * 0.08; if (Math.abs(w.mx) > 0.22) w.dir = Math.sign(w.mx); }
  if (e.state === 'tails' && e.phase >= 2 && e.t > 58 && e.t < 82) w.face = C((e.t - 58) / 24 * PI * 2) * w.dir; else w.face += (w.dir - w.face) * 0.26; // 二の太刀は、ひとまわりして薙ぐ
  const [q, k] = want(e, w); w.p = mixP(w.p, q, 1 - Math.pow(1 - k, n)); w.wk += ((e.state === 'nine' && e.t < 134 ? 1 : 0) - w.wk) * 0.14; { let a = (e.ang || 0) - PI / 9 - w.wheel; a = Math.atan2(S(a), C(a)); w.wheel += a * 0.24; }
  const air = (e.z || 0) > 3 || e.state === 'warp'; if (air && f % 3 === 0) w.ghosts.push({ x: e.x, y: e.y - (e.z || 0), t: f, fc: w.face }); w.ghosts = w.ghosts.filter(o => f - o.t < 15); return w;
}
function paper(e, w, f) { if (!pad) { pad = mkc(); pad.g = pad.getContext('2d'); } const fast = e.state !== 'idle' || e.stunT > 0, key = fast ? f >> 1 : f / 3 | 0; if (w.key === key && pad.own === w) return pad; w.key = key; pad.own = w; const g = pad.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pad.width, pad.height); g.setTransform(SC, 0, 0, SC, OX * SC, OY * SC); const fl = w.face < 0; yokoBody(g, f, w.p, { v: e.phase === 3 ? 'ikari' : '', n: e.phase === 3 ? 9 : e.phase === 2 ? 6 : 3, wheel: fl ? PI - w.wheel : w.wheel, wheelK: w.wk, air: e.z || 0 }); return pad; }
const put = (g, c, x, y, z, fx, sy = 1) => { g.save(); g.translate(x, y); g.scale(z * fx, z * sy); g.imageSmoothingQuality = 'high'; g.drawImage(c, -OX, -OY - 98, BW, BH); g.restore(); };
const thin = q => (Math.abs(q) < 0.3 ? 0.3 * (q < 0 ? -1 : 1) : q);
export function yokoMirror(g, e, s, f) { const w = yokoStep(e, s, f), c = paper(e, w, f); g.globalAlpha = 0.2 * warpA(e); put(g, c, e.x + S(f * 0.06) * 1.2, e.y + 13 + (e.z || 0) * 0.8, Z, thin(w.face), -0.86); }
const warpA = e => (e.state !== 'warp' ? 1 : e.t < 8 ? 1 : e.t < 15 ? 1 - (e.t - 8) / 7 : e.t < 28 ? 0 : clamp((e.t - 28) / 5));
export function yokoFight(g, e, s, f) {
  const white = e.flash > 0; // 当たりの光は薄く、なめらかに消す（塗りつぶすと体の動きが見えない）
  const w = yokoStep(e, s, f), z = e.z || 0, y = e.y + 13 - z, c = paper(e, w, f), al = g.globalAlpha, K = SKIN[e.phase === 3 ? 'ikari' : ''], fx = thin(w.face), wa = warpA(e);
  for (const o of w.ghosts) { const k = 1 - (f - o.t) / 15; if (Math.hypot(o.x - e.x, o.y - e.y + z) < 5) continue; g.globalAlpha = al * 0.24 * k * wa; put(g, c, o.x, o.y + 13, Z, thin(o.fc)); } g.globalAlpha = al;
  if (e.state === 'pounce' && z < 2 && (e.t % 40 > 4 && e.t % 40 < 15)) add(g, () => { const k = (e.t % 40 - 4) / 11; for (const q of [-1, 1]) { oval(g, e.x, e.y + 12, 12 + 20 * (1 - k), 4 + 6 * (1 - k)); stroke(g, `rgba(190,220,255,${0.6 * k})`, 1); } }); // 足もとに力がこもる
  if (e.state === 'warp') { const t = e.t, k = t < 28 ? clamp((t - 5) / 9) : clamp(1 - (t - 28) / 12); if (k > 0) { add(g, () => { glow(g, e.x, e.y - 14, 34 * k + 8, K.lit, 0.9 * k); glow(g, e.x, e.y - 14, 14, '#ffffff', k); }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + f * 0.24, r = (t < 28 ? 30 * (1 - clamp((t - 5) / 12)) : 34 * clamp((t - 28) / 10)) + 5; flame(g, e.x + C(a) * r, e.y - 10 + S(a) * r * 0.62, 3.6, 8, f + i * 9, K.fire); } } if (t > 12 && t < 30) flame(g, e.x, e.y - 2, 9 + S(f * 0.6) * 1.4, 24, f, K.fire); }
  if (wa > 0) { g.globalAlpha = al * wa; const q = e.state === 'warp' ? (e.t < 16 ? 1 - 0.7 * clamp((e.t - 6) / 9) : 0.55 + 0.45 * clamp((e.t - 28) / 8)) : 1; if (white) { if (!wht) { wht = mkc(); wht.g = wht.getContext('2d'); } const q2 = wht.g; q2.globalCompositeOperation = 'copy'; q2.drawImage(c, 0, 0); q2.globalCompositeOperation = 'source-atop'; q2.fillStyle = `rgba(255,255,255,${0.55 * Math.min(1, e.flash / 6)})`; q2.fillRect(0, 0, wht.width, wht.height); } put(g, white ? wht : c, e.x, y - (1 - q) * 14, Z * q, fx); g.globalAlpha = al; }
  after(g, e, f, K, y, w);
}
function after(g, e, f, K, y, w) { // 技の気配: 溜めの火、鳴き声の輪、尾の軌跡
  const t = e.t, D = w.face < 0 ? -1 : 1; if (e.stunT > 0) return;
  if (e.state === 'foxfire') { const u = t > 34 ? t - 40 : t, two = e.phase >= 2; if (u < 12 && u >= 0 && (t < 34 || two)) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + f * 0.12, r = 36 - u * 2.1; flame(g, e.x + C(a) * r, e.y - 12 + S(a) * r * 0.6, 3, 7, f + i * 7, K.fire); } else if (u < 26 && (t < 34 || two)) add(g, () => { const k = (u - 12) / 14; oval(g, e.x, e.y - 8, 16 + k * 46, 10 + k * 30); stroke(g, `rgba(150,205,255,${0.8 * (1 - k)})`, 3 * (1 - k) + 0.4); }); }
  if (e.state === 'call' && t > 15 || e.state === 'roar' && t > 14) add(g, () => { const hx = e.x + D * (e.state === 'call' ? 12 : 24), hy = y - (e.state === 'call' ? 58 : 34); for (let i = 0; i < 3; i++) { const k = ((t - 15) * 0.05 + i / 3) % 1; g.beginPath(); g.arc(hx, hy, 6 + k * 40, 0, PI * 2); stroke(g, e.state === 'call' ? `rgba(190,220,255,${0.7 * (1 - k)})` : `rgba(255,150,170,${0.8 * (1 - k)})`, 1.6 * (1 - k) + 0.3); } });
  if (e.state === 'tails') for (const [a, b, up] of [[41, 52, 1], [66, 82, 0]]) if (t > a && t < b && (up || e.phase >= 2)) add(g, () => { const k = (t - a) / (b - a); for (let i = 0; i < 4; i++) { g.beginPath(); if (up) g.arc(e.x + D * 4, y - 18, 40 + i * 7, D > 0 ? -PI + 0.2 : 0 - 0.2, D > 0 ? -PI + 0.2 + 2.9 * k : -0.2 - 2.9 * k, D < 0); else g.ellipse(e.x, y - 14, 46 + i * 6, 16 + i * 3, 0, k * 6, k * 6 + 2.4); g.lineCap = 'round'; stroke(g, i % 2 ? `rgba(255,255,255,${0.7 * (1 - k)})` : K.fire[1], (3 - i * 0.6) * (1 - k * 0.6)); } });
}
export const POSES = Q, yokoTrot = trot; void INK; void puff;
