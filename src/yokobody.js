// yokobody.js — 戦いのなかの月下の妖狐。胴・首・四つの脚・九つの尾に関節をもたせ、技ごとの構え（POSE）のあいだをなめらかに動く
// 絵の単位は yokoart.js と同じ（足もと y = 98、右向き）。まわりのものさしは、盤面では Z 倍
import { glow, poly, oval, stroke, flame, ball, puff } from './core/art.js';
import { INK, SKIN, add, line, lock, fur, robe, tail, yokoHead } from './yokoart.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => clamp((t - a) / (b - a));
// ---------- 構え ----------
// h: 腰 / c: 胸 / k: 頭 / fn ff: 前あし（手前・奥）/ bn bf: 後ろあし / ta: 尾の向き ts: ひろがり tc: 巻き tl: 長さ tw: しなり / m: 口 e: 目をとじる er: 耳を伏せる / r: 全身の傾き x y: ずれ sx sy: のびちぢみ
const BASE = { hx: -42, hy: 22, cx: 30, cy: 14, kx: 60, ky: -36, kr: 0, kt: 0.7, fnx: 46, fny: 98, ffx: 26, ffy: 95, bnx: -44, bny: 98, bfx: -64, bfy: 95, ta: -2.45, ts: 1.5, tc: 0.9, tl: 0.8, tw: 0, m: 0, e: 0, er: 0, r: 0, x: 0, y: 0, sx: 1, sy: 1, w: 0.3, g: 1 };
const KEYS = Object.keys(BASE), P = o => ({ ...BASE, ...o }), mixP = (a, b, k) => { const o = {}; for (const q of KEYS) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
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
  howl: P({ hx: -34, hy: 62, cx: 12, cy: 18, kx: 24, ky: -44, kr: -0.62, kt: 0.85, m: 0.9, e: 1, fnx: 26, ffx: 10, bnx: -14, bfx: -30, ta: -3.0, ts: 1.0, tc: 0.7, tl: 0.8, er: 0.5 }),
  // 荒ぶり: 前あしを踏みしめて吠える
  roar: P({ hx: -44, hy: 26, cx: 24, cy: 48, kx: 62, ky: 2, kr: -0.1, m: 1, fnx: 60, ffx: 36, bnx: -50, bfx: -66, ta: -1.7, ts: 2.7, tc: 1, tl: 0.96, er: 1, sx: 1.03 }),
  // ワープ: 尾にくるまってまるまり、狐火になって消える
  curl: P({ hx: -16, hy: 40, cx: 14, cy: 34, kx: 20, ky: 26, kr: 0.7, kt: 0.5, e: 1, fnx: 20, fny: 70, ffx: 6, ffy: 68, bnx: 6, bny: 74, bfx: -10, bfy: 72, ta: -2.2, ts: 1.8, tc: -2.0, tl: 0.72, er: 1, g: 0 }),
  unfurl: P({ hx: -40, hy: 16, cx: 24, cy: 6, kx: 54, ky: -44, kr: -0.16, fnx: 76, fny: 66, ffx: 58, ffy: 48, bnx: -46, bny: 74, bfx: -64, bfy: 64, ta: -2.2, ts: 2.8, tc: 0.9, tl: 0.96, sx: 1.05, w: 0.9, g: 0 }),
  // 灯がもどって力が抜けた: 伏せて、尾も垂れる
  down: P({ hx: -44, hy: 74, cx: 24, cy: 76, kx: 56, ky: 58, kr: 0.26, e: 1, m: 0.1, fnx: 74, fny: 97, ffx: 58, ffy: 94, bnx: -14, bny: 98, bfx: -70, bfy: 96, ta: -3.2, ts: 0.7, tc: 0.35, tl: 0.78, er: 1, w: 0 }),
  flinch: P({ hx: -30, hy: 38, cx: 22, cy: 20, kx: 38, ky: -30, kr: -0.34, e: 1, m: 0.4, fnx: 50, fny: 84, ffx: 30, bnx: -40, bfx: -58, ta: -2.0, ts: 2.0, er: 1, x: -6 }),
};
function trot(ph, v) { // v: 0 立つ 〜 1 駆け足。足の運びは進んだ長さに合わせる（すべらない）
  const o = P({ ta: -2.7 + 0.1 * S(ph), ts: 1.25 - 0.35 * v, tc: 0.8, tl: 0.84, kx: 60, ky: -35 + S(ph * 2 + 0.6) * 2.4 * v, hy: 23 + S(ph * 2) * 3 * v, cy: 15 + S(ph * 2 + 1.2) * 3 * v, r: S(ph * 2) * 0.02 * v, w: 0.3 + 0.5 * v });
  for (const [k, bx, q] of [['fn', 42, 0], ['bf', -58, 0.35], ['ff', 34, PI], ['bn', -46, PI + 0.35]]) { const a = ph + q, by = o[k + 'y']; o[k + 'x'] = bx + C(a) * 28 * v; o[k + 'y'] = by - Math.max(0, S(a)) * 26 * v; } return o;
}
const T_ROAR = 44, T_WARP = 38;
export const yokoTimes = { ROAR: T_ROAR, WARP: T_WARP };
// 技のようす → いまの構え。[構え, なじむ速さ]
function want(e, w) {
  const t = e.t, ph2 = e.phase >= 2;
  if (e.stunT > 0) return [mixP(Q.down, P({ ...Q.down, hy: 71, cy: 73, ky: 55 }), 0.5 + 0.5 * S(w.f * 0.07)), 0.2];
  switch (e.state) {
    case 'foxfire': { const one = [[0, Q.stand], [9, Q.tuck, quick], [12, Q.burst], [30, Q.burst]]; return [run(t, ph2 ? [...one, [44, Q.tuck, quick], [51, Q.tuck, quick], [54, Q.burst], [70, Q.burst], [82, Q.stand]] : [...one, [52, Q.stand], [80, Q.stand]]), 0.62]; }
    case 'tails': return [run(t, ph2 ? [[0, Q.stand], [22, Q.draw], [41, Q.draw, late], [47, Q.whip], [58, Q.whip], [70, Q.spin, quick], [79, Q.spin], [90, Q.stand]] : [[0, Q.stand], [24, Q.draw], [41, Q.draw, late], [47, Q.whip], [64, Q.whip], [84, Q.stand]]), 0.7];
    case 'pounce': { const n = (ph2 ? 3 : 2) * 40, u = t <= n ? (t - 1) % 40 : 40 + t - n; return [u < 39 ? run(u, [[0, t > 40 ? Q.land : Q.stand], [9, Q.crouch], [14, Q.crouch, quick], [18, Q.spring], [25, Q.fly], [31, Q.fly], [37, Q.dive]]) : run(u, [[39, Q.land], [48, Q.land], [66, Q.stand]]), 0.66]; }
    case 'nine': return [t < 132 ? { ...Q.nine, tl: 0.86 + 0.2 * Math.max(0, 1 - ((t - 14) % 26 + 26) % 26 / 9) * (t > 34 ? 1 : 0), y: -26 + S(w.f * 0.1) * 3 } : run(t, [[132, Q.nine], [146, Q.land], [156, Q.stand]]), t < 14 ? 0.22 : 0.5];
    case 'call': return [run(t, [[0, Q.stand], [10, Q.tuck], [17, Q.howl], [40, Q.howl]]), 0.4];
    case 'roar': return [run(t, [[0, Q.flinch], [9, Q.tuck], [15, Q.roar, quick], [T_ROAR - 6, Q.roar], [T_ROAR, Q.stand]]), 0.55];
    case 'warp': return [run(t, [[0, Q.stand], [10, Q.curl, quick], [28, Q.curl], [33, Q.unfurl, quick], [T_WARP, Q.stand]]), 0.6];
  }
  return [trot(w.ph, w.v), 0.24];
}
// ---------- 体を描く ----------
const tube = (g, pts) => { // [x, y, 太さ] をなめらかにつなぐ
  const n = 22, L = []; for (let i = 0; i <= n; i++) { const t = i / n * (pts.length - 1), k = Math.min(pts.length - 2, t | 0), u = t - k, p = j => pts[clamp(j, 0, pts.length - 1)], cr = d => { const a = p(k - 1)[d], b = p(k)[d], c = p(k + 1)[d], e = p(k + 2)[d]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u); }; L.push([cr(0), cr(1), Math.max(1, cr(2))]); }
  const E = s => L.map(([x, y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * w * s, y + (b[0] - a[0]) / l * w * s]; }), A = E(-1), B = E(1);
  return () => { g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (let i = 1; i <= n; i++) g.lineTo(A[i][0], A[i][1]); const [x, y, w] = L[n], [x0, y0, w0] = L[0], a = Math.atan2(y - L[n - 1][1], x - L[n - 1][0]), a0 = Math.atan2(L[1][1] - y0, L[1][0] - x0); g.arc(x, y, w, a - PI / 2, a + PI / 2); for (let i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.arc(x0, y0, w0, a0 + PI / 2, a0 + PI * 1.5); g.closePath(); };
};
const ik = (x, y, px, py, a, b, d) => { const L = clamp(Math.hypot(px - x, py - y), 6, a + b - 0.5), q = Math.atan2(py - y, px - x), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)) * d; return [x + C(q + k) * a, y + S(q + k) * a, x + C(q) * L, y + S(q) * L]; };
const W = ['#ffffff', '#f8f7ff', '#dddcf8', '#b4b2e8'], FAR = ['#d4d2f2', '#bcbae8', '#a09ed8', '#8a88c8'];
function leg(g, x, y, px, py, back, far) { // 前あしは肘が後ろへ、後ろあしは飛節が後ろへ折れる
  const cols = far ? FAR : W, [jx, jy, ex, ey] = back ? ik(x, y, px, py - 5, 38, 44, -1) : ik(x, y, px, py - 5, 38, 42, 1), a = Math.atan2(ey - jy, ex - jx), low = clamp((a - 0.2) / 1.1), mid = back ? [[x, y, 19], [(x + jx) / 2 + 3, (y + jy) / 2, 14], [jx, jy, 8], [(jx + ex) / 2, (jy + ey) / 2, 6.6], [ex, ey, 6.6]] : [[x, y, 14], [(x + jx) / 2, (y + jy) / 2, 11.4], [jx, jy, 8.4], [(jx + ex) / 2, (jy + ey) / 2, 7], [ex, ey, 6.8]];
  fur(g, tube(g, mid), [x, y, ex, ey], cols, { lw: 1.9, sh: far ? 0.1 : 0.14, sw: 6, hi: far ? 0.3 : 0.8 });
  g.save(); g.translate(ex, ey); g.rotate((a - PI / 2) * (1 - 0.55 * low)); fur(g, () => { g.beginPath(); g.moveTo(-7, -4); g.bezierCurveTo(-10, 3, -7, 6.6, -2, 6.8); g.lineTo(10, 6.8); g.bezierCurveTo(17, 6.4, 16, -2, 8, -4.6); g.closePath(); }, [0, -5, 0, 7], [cols[0], cols[1], cols[2]], { lw: 1.7, sh: 0.08, hw: 1.6 }); for (const q of [5, 10]) line(g, '#6a62a8', 1, q, 2.4, q + 0.6, 6.4); g.restore();
  g.save(); g.translate(ex - C(a) * 13, ey - S(a) * 13); g.rotate(a - PI / 2); poly(g, [-8.4, -3, 8.4, -3, 8.6, 3, -8.6, 3]); g.fillStyle = far ? '#b08a48' : '#f4c860'; g.fill(); stroke(g, '#5a3410', 1.2); if (!far) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(-5, -2, 4, 1.4); } g.restore();
}
export function yokoBody(g, f, p, o = {}) { // p: 構え、o: { v, n: 火のともる尾, wheel: 尾の輪の角度（九尾の輪） }
  const v = o.v || '', K = SKIN[v] || SKIN[''], n = o.n ?? 9, br = S(f * 0.05) * 1.2; g.save(); g.lineJoin = 'round'; g.translate(p.x, p.y + 40); g.scale(p.sx, p.sy); g.rotate(p.r); g.translate(0, -40);
  const hx = p.hx, hy = p.hy + br * 0.4, cx = p.cx, cy = p.cy + br, kx = p.kx, ky = p.ky + br * 1.3, ba = Math.atan2(cy - hy, cx - hx), up = clamp(o.wheelK || 0);
  add(g, () => glow(g, (hx + cx) / 2, (hy + cy) / 2 - 10, 130, K.lit, 0.4));
  // 尾
  const tx = (hx - C(ba) * 20) * (1 - up) + cx * up, ty = (hy - S(ba) * 20 - 5) * (1 - up) + (cy + 14) * up, tips = [], ord = [0, 8, 1, 7, 2, 6, 3, 5, 4]; for (const i of ord) { const u = (i - 4) / 4, a0 = p.ta + u * p.ts / 2, a = up > 0.02 ? a0 + (o.wheel - p.ta) * up : a0, side = i === 4 ? 0.12 : i < 4 ? -1 : 1, T = tail(g, a, (206 - Math.abs(i - 4) * 13 * (1 - up)) * p.tl, 22, side, f, i, K, tx, ty, p.tc, p.tw, p.g > 0.5 && !(o.air > 3) ? 101 - p.y : 1e9); tips.push([i, T]); }
  const lit = [4, 3, 5, 2, 6, 1, 7, 0, 8]; for (const [i, T] of tips) if (lit.indexOf(i) < n) { const x = T[0] + C(T[2]) * 6, y = T[1] + S(T[2]) * 6; add(g, () => glow(g, x, y, 22, K.lit, 0.9)); g.save(); g.translate(x, y); g.rotate(-p.r); flame(g, 0, 7, 9.4, 20, f + i * 17, K.fire); g.restore(); }
  // 奥の脚
  leg(g, hx + 4, hy + 8, p.bfx, p.bfy, true, true); leg(g, cx - 4, cy + 10, p.ffx, p.ffy, false, true);
  // 羽衣（後ろへなびく）
  { const w = p.w, wy = S(f * 0.07) * 6; robe(g, [[cx + 6, cy - 10], [cx - 26, cy - 34], [cx - 62 - w * 18, cy - 30 - w * 10 + wy], [cx - 92 - w * 34, cy - 4 - w * 30 - wy], [cx - 120 - w * 40, cy + 14 - w * 34 + wy], [cx - 142 - w * 40, cy + 2 - w * 34]], 8, f, 1.3); }
  // 胴から首
  const nx = cx + (kx - cx) * 0.55, ny = cy + (ky + 16 - cy) * 0.55, mx = (hx + cx) / 2, my = (hy + cy) / 2; fur(g, tube(g, [[hx - C(ba) * 13, hy - S(ba) * 13, 17], [hx, hy, 23.5], [mx, my - 1, 20.5], [cx, cy, 26], [nx, ny, 19], [kx - 2, ky + 12, 14]]), [mx + S(ba) * 26, my - C(ba) * 26, mx - S(ba) * 28, my + C(ba) * 28], ['#ffffff', '#ffffff', '#ecebfe', '#c6c4f0', '#a4a2de'], { lw: 2, sh: 0.18, sw: 11 });
  for (const [u, l] of [[0.16, 13], [0.36, 12], [0.56, 12], [0.76, 11]]) { const x = hx + (cx - hx) * u - S(ba) * -19, y = hy + (cy - hy) * u - C(ba) * 19; line(g, 'rgba(120,112,210,0.4)', 1.4, x, y + 4, x - C(ba) * l, y + 1 - S(ba) * l); } // 背の毛すじ
  // 手前の脚
  leg(g, hx, hy + 6, p.bnx, p.bny, true, false); leg(g, cx + 5, cy + 9, p.fnx, p.fny, false, false);
  // 胸の毛
  const na = Math.atan2(ky + 16 - cy, kx - cx), fa = na + PI / 2; for (const [q, m, l, w] of [[-4, 5, 27, 7.4], [10, 5, 25, 7], [22, 5, 21, 6.4]]) for (let i = 0; i < m; i++) { const u = (i - (m - 1) / 2) / ((m - 1) / 2), bx = cx + C(na) * q + C(fa) * (12 + 3 * u) - C(na) * u * 9, by = cy + S(na) * q + S(fa) * (12 + 3 * u) - S(na) * u * 9, a = fa + 0.55 + u * 0.5 + S(f * 0.05 + i) * 0.05 + p.w * 0.35; fur(g, () => lock(g, bx - C(fa) * 9, by - S(fa) * 9, a, l, w, 3), [bx, by, bx + C(a) * l, by + S(a) * l], ['#ffffff', '#ffffff', '#e2e1fb', '#bab8ee'], { lw: 1.4, sh: 0.08, sw: 4, hw: 2 }); }
  // しめ縄と鈴
  { const x = cx + C(na) * 27, y = cy + S(na) * 27, ax = -S(na), ay = C(na), R = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; R.push([x + ax * u * 20 - C(na) * (1 - u * u) * 8, y + ay * u * 20 - S(na) * (1 - u * u) * 8]); } const pa = () => { g.beginPath(); R.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineCap = 'round'; }; pa(); stroke(g, '#5a1020', 10); pa(); stroke(g, '#d8304c', 7.2); for (let i = 0; i < 8; i++) line(g, '#ffd98a', 1.8, R[i][0] + C(na) * 3, R[i][1] + S(na) * 3, R[i + 1][0] - C(na) * 3, R[i + 1][1] - S(na) * 3); const [bx, by] = R[8]; g.save(); g.translate(bx, by); g.rotate(-p.r + S(f * 0.13) * 0.16 + p.w * 0.4); ball(g, 0, 8, 8.4, '#ffc638', { hi: 0.8, lw: 1.7 }); line(g, '#7a4408', 1.6, -7, 9, 0, 10.6, 7, 9); g.fillStyle = '#4a2404'; oval(g, 0, 12, 1.8); g.fill(); g.restore(); }
  // 頭
  g.save(); g.translate(kx, ky); g.rotate(p.kr); g.scale(0.8, 0.8); g.translate(0, 45); yokoHead(g, f, v, K, 0, { turn: p.kt, mouth: p.m, shut: p.e > 0.6, ear: p.er }); g.restore();
  g.restore();
}
// ---------- 戦いのなかで ----------
export const Z = 0.345, BW = 580, BH = 440, OX = 335, OY = 268; const SC = 1.15; let pad = null, wht = null; const mkc = () => { const c = document.createElement('canvas'); c.width = Math.ceil(BW * SC); c.height = Math.ceil(BH * SC); return c; };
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
export const POSES = Q; void INK; void puff;
