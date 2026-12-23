// kamabody.js — 鎌入道。左右の大鎌・首・羽・四本の脚を別々に動かす（土台は rig.js）
import { oval } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, both } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, niwaRig } from './rig.js';
// x y r sy: 全身 / hx hy hr: 首 / ax ay aa: 前の鎌の手首と角 bx by ba: 奥の鎌（向きは右むきのまま） / wg: 羽のひらき / kn: 脚の折れ lf: 脚の流れ（跳ぶとき） / ey: 目 m: 口 / br: 数珠のゆれ
const BASE = { x: 0, y: 0, r: 0, sy: 1, hx: 0, hy: 0, hr: 0, ax: 68, ay: -10, aa: 0, bx: -68, by: -10, ba: 0, wg: 0, kn: 0, lf: 0, ey: 1, m: 0, br: 0 }, P = poser(BASE);
const Q = {
  stand: P({}),
  pray: P({ sy: 0.97, hy: 4, hr: 0.08, ax: 26, ay: -14, aa: -0.35, bx: -24, by: -12, ba: 0.35, ey: 0.3 }),
  wind: P({ x: -10, r: -0.26, hx: 4, hr: 0.2, ax: -34, ay: -78, aa: -1.5, bx: -84, by: -34, ba: -1.9, wg: 0.35, kn: 0.25, ey: 0.75 }),
  coil: P({ x: -16, r: -0.36, sy: 0.92, hx: 6, hy: 2, hr: 0.3, ax: -46, ay: -70, aa: -1.8, bx: -86, by: -20, ba: -2.2, wg: 0.5, kn: 0.45, ey: 0.65, m: 0.3 }),
  cut: P({ x: 16, r: 0.34, sy: 0.96, hx: 8, hy: 2, hr: -0.16, ax: 88, ay: 34, aa: 1.7, bx: 62, by: 52, ba: 1.9, wg: 0.7, kn: 0.3, m: 1, br: 1 }),
  thru: P({ x: 14, r: 0.4, sy: 0.9, hx: 6, hy: 6, hr: -0.1, ax: 72, ay: 48, aa: 2.15, bx: 30, by: 54, ba: 2.4, wg: 0.4, kn: 0.5, m: 0.4, br: 0.6 }),
  low: P({ x: -14, r: -0.1, sy: 0.88, hx: 10, hr: 0.1, ax: -46, ay: 52, aa: 3.6, bx: -84, by: 34, ba: 3.4, wg: 0.5, kn: 0.5, ey: 0.7, m: 0.3 }),
  rise: P({ x: 14, y: -4, r: 0.1, sy: 1.08, hx: 4, hy: -4, hr: -0.26, ax: 92, ay: -52, aa: 0.7, bx: 46, by: -76, ba: 0.5, wg: 0.9, kn: 0, m: 1, br: -1 }),
  crouch: P({ y: 14, sy: 0.72, hx: 6, hy: 6, hr: 0.1, ax: 58, ay: 30, aa: -0.7, bx: -52, by: 30, ba: -0.7, wg: 0.25, kn: 1, ey: 0.7 }),
  leap: P({ y: -6, r: 0.26, sy: 1.08, hx: 8, hr: -0.2, ax: 58, ay: -74, aa: -0.5, bx: -20, by: -86, ba: -0.8, wg: 1.5, lf: 1, m: 0.7, br: -0.7 }),
  drop: P({ y: -4, r: 0.36, hx: 10, hr: -0.1, ax: 84, ay: 8, aa: 1.5, bx: 40, by: 26, ba: 1.7, wg: 1.7, lf: 0.6, m: 1, br: -1.2 }),
  land: P({ y: 14, r: 0.16, sy: 0.74, hx: 10, hy: 8, hr: 0.16, ax: 78, ay: 46, aa: 2.5, bx: -56, by: 50, ba: 2.9, wg: 0.8, kn: 1, m: 0.3, br: 1 }),
  roar: P({ y: -4, r: -0.08, sy: 1.08, hy: -6, hr: -0.2, ax: 82, ay: -56, aa: 0.25, bx: -82, by: -54, ba: -0.35, wg: 1.6, m: 1 }),
  flinch: P({ x: -8, r: -0.3, sy: 0.94, hr: -0.2, ax: 74, ay: 20, aa: 0.8, bx: -76, by: 14, ba: -0.9, wg: 0.6, kn: 0.3, ey: 0, m: 0.7 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, sh = (q, k = 1.2) => ({ ...q, x: q.x + S(f * 1.9) * k });
  switch (r.st) {
    case 'cut': return [t > 16 ? { ...Q.wind, r: Q.wind.r + S(f * 0.12) * 0.02 } : sh(Q.coil), u < 14 ? 0.2 : 0.26];
    case 'back': return [u < 3 ? Q.cut : u < 7 ? Q.thru : t > 9 ? Q.low : sh(Q.low, 1.6), u < 7 ? 0.7 : 0.3];
    case 'leapPrep': return [t > 10 ? Q.crouch : { ...sh(Q.crouch, 1), y: 18, sy: 0.66 }, 0.24];
    case 'leap': return [t > 9 ? Q.leap : Q.drop, t > 22 ? 0.6 : 0.34];
  }
  const k = w.v, q = S(w.ph * 2), rest = r.e.at > 60 && r.e.at < 110; if (rest && !r.e.rage) return [{ ...Q.pray, r: q * 0.02 * k, br: q * 0.3 }, 0.12];
  return [P({ y: -Math.abs(S(w.ph * 2)) * 2 * k, r: q * 0.045 * k, hx: S(f * 0.05) * 3, hr: -q * 0.05 * k + S(f * 0.04) * 0.04, ay: -10 + S(f * 0.07) * 4, aa: S(f * 0.05) * 0.08, by: -10 + S(f * 0.07 + 1.4) * 4, ba: S(f * 0.05 + 1) * 0.08, br: q * 0.4 * k }), 0.22];
}
export function kamaBody(g, f, p, o = {}) {
  g.lineJoin = 'round'; g.translate(p.x, 0); const br = S(f * 0.07), ph = o.ph || 0, v = (o.v || 0) * (1 - clamp(p.lf)), T = (x, y) => { const X = x, Y = (y - 96) * p.sy; return [C(p.r) * X - S(p.r) * Y, 96 + p.y + S(p.r) * X + C(p.r) * Y]; };
  const leg = (q, x, y, c, far) => { const [hx, hy] = T(q * (c ? 10 : 16), c ? 70 : 60), a = ph * 2 + (q > 0 ? 0 : PI) + c * PI * 0.5, lift = Math.max(0, S(a)) * 12 * v, fx = lerp(q * x * (1 + p.kn * 0.16) + C(a) * 9 * v, hx - 40 + q * 10 - c * 14, clamp(p.lf)), fy = lerp(y - lift, hy + 44 + c * 10, clamp(p.lf)), [kx, ky, ex, ey] = ik(hx, hy, fx, fy, 30 + c * 2, 34, q > 0 ? -1 : 1), cc = far ? '#6e9c38' : '#8cc444'; line(g, '#2c4a14', 8.4, hx, hy, kx, ky, ex, ey); line(g, cc, 5, hx, hy, kx, ky, ex, ey); line(g, '#2c4a14', 5, ex, ey, ex + 9, ey + 1); O(g, '#a8d860', kx, ky, 4, 4, 0, { lw: 1.4, rim: 0 }); };
  g.save(); g.translate(0, 96 + p.y); g.rotate(p.r); g.scale(1, p.sy); g.translate(0, -96); // 羽
  for (const q of [-1, 1]) { if (p.wg > 0.15) { g.save(); g.translate(q * 6, 4); g.rotate(-q * (0.3 + p.wg * 0.95) + S(f * 1.3) * 0.07 * p.wg); g.scale(q, 1); const gr = g.createLinearGradient(0, 0, 40, 100); gr.addColorStop(0, 'rgba(240,255,210,0.75)'); gr.addColorStop(1, 'rgba(190,240,190,0.35)'); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(46, 14, 66, 66, 40, 112); g.bezierCurveTo(16, 96, 2, 56, 0, 0); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = '#4a7a3a'; g.lineWidth = 1.8; g.stroke(); for (let i = 0; i < 5; i++) line(g, 'rgba(70,120,60,0.5)', 1.2, 4, 10 + i * 6, 50 - i * 6, 50 + i * 13); g.restore(); }
    g.save(); g.translate(q * 6, 4); g.rotate(-q * p.wg * 0.62); g.scale(q, 1); g.translate(-6, -4); form(g, () => { g.beginPath(); g.moveTo(8, 6); g.bezierCurveTo(48, 10, 66, 56, 52, 98); g.bezierCurveTo(34, 88, 16, 60, 8, 6); g.closePath(); }, '#5c9a34', [8, 6, 62, 98], { hi: 0.4, lo: 0.5, lw: 2.4, rw: 3 }); for (let i = 0; i < 4; i++) line(g, 'rgba(210,250,150,0.45)', 1.3, 14 + i * 2, 20 + i * 8, 44 - i * 2, 60 + i * 9); g.restore(); } g.restore();
  for (const q of [-1, 1]) { leg(q, 58, 98, 0, 1); leg(q, 38, 104, 1, 0); }
  // 鎌の腕: 肩 → ひじ → 手首、その先に鎌
  const scythe = (q, wx, wy, a) => { const [sx, sy] = T(q * 23, -2), [kx, ky, ex, ey] = ik(sx, sy, wx, wy + p.y, 44, 44, wy < sy - 40 ? (wx > sx ? 1 : -1) : wx > sx ? 1 : -1); limb(g, '#9ad04c', [sx, sy, (sx + kx) / 2, (sy + ky) / 2, kx, ky, (kx + ex) / 2, (ky + ey) / 2, ex, ey], 8.4, 6, { hi: 0.55, lw: 2.2 }); O(g, '#7ab43c', kx, ky, 7.4, 7.4, 0, { hi: 0.5, lw: 1.8 });
    g.save(); g.translate(ex, ey); g.rotate(a); if (q < 0 && Math.abs(a) < 0.6) g.scale(-1, 1); g.translate(-44, 13); O(g, '#7ab43c', 44, -13, 8.4, 8.4, 0, { hi: 0.5, lw: 2 });
    form(g, () => { g.beginPath(); g.moveTo(37, -14); g.bezierCurveTo(40, -48, 58, -82, 92, -92); g.bezierCurveTo(76, -72, 66, -44, 54, -8); g.closePath(); }, '#7ab43c', [37, -92, 92, -8], { hi: 0.5, lo: 0.4, lw: 2.6, rw: 3 });
    form(g, () => { g.beginPath(); g.moveTo(54, -12); g.bezierCurveTo(66, -46, 78, -72, 92, -92); g.bezierCurveTo(90, -60, 78, -26, 62, -4); g.closePath(); }, '#e8f0f4', [54, -92, 92, -4], { hi: 0.9, lo: 0.3, lw: 2, rw: 2.4 }); for (let i = 0; i < 5; i++) Y(g, '#f8ffe8', [50 + i * 5.4, -22 - i * 12, 57 + i * 5.2, -20 - i * 12, 53 + i * 5.6, -29 - i * 12], { lw: 0.9, rim: 0 }); g.restore(); };
  const over = p.ax > 0 || p.ay > 0; scythe(-1, p.bx, p.by, p.ba); if (!over) scythe(1, p.ax, p.ay, p.aa);
  g.save(); g.translate(0, 96 + p.y); g.rotate(p.r); g.scale(1, p.sy); g.translate(0, -96);
  form(g, () => { g.beginPath(); g.moveTo(-19, -14); g.bezierCurveTo(-34, 20, -34, 62, -22, 92); g.quadraticCurveTo(0, 102, 22, 92); g.bezierCurveTo(34, 62, 34, 20, 19, -14); g.closePath(); }, '#3a3444', [-34, -14, 34, 100], { hi: 0.4, lo: 0.5, lw: 2.6, rw: 3.6 }); const hem = p.br * 5;
  form(g, () => { g.beginPath(); g.moveTo(-20, -12); g.quadraticCurveTo(-32, 24, -30, 48); g.quadraticCurveTo(6, 60, 32 + hem, 78); g.quadraticCurveTo(34, 60, 32, 44); g.quadraticCurveTo(6, 28, -4, -12); g.closePath(); }, '#d8942c', [-32, -12, 34, 78], { hi: 0.5, lo: 0.45, lw: 2.2, rw: 3, tex: () => { for (let i = 0; i < 4; i++) line(g, 'rgba(120,64,14,0.6)', 1.8, -34, 4 + i * 16, 36, 34 + i * 16); line(g, 'rgba(120,64,14,0.6)', 1.8, -16, -12, -4, 56); line(g, 'rgba(120,64,14,0.6)', 1.8, 4, 6, 18, 70); } });
  for (let i = 0; i <= 10; i++) { const a = 0.12 + i / 10 * 2.9, k = S(a); O(g, i === 5 ? '#e0402c' : '#6a3a1c', C(a) * 25 + p.br * 9 * k, -8 + k * 33 - Math.abs(p.br) * 5 * k, i === 5 ? 6 : 4.4, i === 5 ? 6 : 4.4, 0, { hi: 0.7, lw: 1.4, rim: 0 }); }
  // 頭
  g.translate(p.hx, -16 + p.hy + br * 0.8); g.rotate(p.hr); g.scale(1, 1 / Math.sqrt(p.sy)); g.translate(0, -32); both(g, q => { const w = S(f * 0.08 + q) * 5 - p.r * 14 * q; line(g, '#2c4a14', 4, 8, -30, 18, -54, 38 + w, -62); line(g, '#a8d860', 2, 8, -30, 18, -54, 38 + w, -62); });
  form(g, () => { g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(28, -38, 48, -28, 47, -10); g.bezierCurveTo(44, 10, 18, 26, 0, 34); g.bezierCurveTo(-18, 26, -44, 10, -47, -10); g.bezierCurveTo(-48, -28, -28, -38, 0, -34); g.closePath(); }, '#8ec846', [-48, -38, 48, 34], { hi: 0.55, lo: 0.45, lw: 2.8, rw: 4.4 });
  g.fillStyle = 'rgba(240,255,200,0.55)'; oval(g, -13, -27, 10, 3.6, -0.1); g.fill(); for (const [x, y] of [[-6, -20], [6, -20], [-6, -12], [6, -12]]) { g.fillStyle = 'rgba(70,110,30,0.75)'; oval(g, x, y, 1.9); g.fill(); }
  both(g, () => { if (p.ey > 0.45) { O(g, '#f4ffd8', 30, -9, 16, 14, 0.42, { hi: 0.3, lo: 0.2, lw: 2.4, rim: 0 }); O(g, '#3c6a1c', 27, -6, 7.4, 8, 0, { hi: 0.5, lw: 1.2, rim: 0 }); g.fillStyle = '#10200a'; oval(g, 26.6, -5.4, 3.6, 5); g.fill(); g.fillStyle = '#fff'; oval(g, 30, -10, 2.4, 2.8); g.fill(); } else { O(g, '#7ab43c', 30, -9, 16, 14, 0.42, { lw: 2, rim: 0 }); line(g, '#1c3410', 3, 18, -6, 30, -2, 42, -9); } const d = (1 - p.ey) * 8; line(g, '#1c3410', 6.4, 9, -13 + d * 0.4, 24, -25 + d, 43, -28 + d); g.fillStyle = 'rgba(255,140,90,0.45)'; oval(g, 28, 9, 5.4, 3); g.fill(); });
  if (p.m > 0.2) { const m = p.m; B(g, '#6a1c24', [-10, 13, 0, 10, 10, 13, 7, 18 + m * 7, 0, 21 + m * 8, -7, 18 + m * 7], { lw: 2, rim: 0 }); } else line(g, '#1c3410', 3, -9, 15, 0, 11, 9, 15); const jaw = p.m * 6; both(g, () => { g.save(); g.translate(3, 19); g.rotate(-p.m * 0.5); g.translate(-3, -19); Y(g, '#5a8a28', [3 + p.m * 3, 19 + jaw, 10 + p.m * 3, 21 + jaw, 3, 30 + jaw], { lw: 1.6, rim: 0 }); g.restore(); }); B(g, '#f4f0e4', [-8, 24 + jaw, 0, 21 + jaw, 8, 24 + jaw, 5 - p.br * 4, 40 + jaw, -p.br * 9, 48 + jaw, -5 - p.br * 4, 40 + jaw], { lw: 1.8, lo: 0.2 }); g.restore();
  if (over) scythe(1, p.ax, p.ay, p.aa);
  for (let i = 0; i < 6; i++) { const t = (f * 0.008 + i / 6) % 1, x = S(i * 2.3) * 74 + S(f * 0.03 + i) * 9; g.save(); g.globalAlpha = 1 - t; g.translate(x, -90 + t * 180); g.rotate(f * 0.04 + i); Y(g, i % 2 ? '#a8d860' : '#6cae3a', [-6, 0, 0, -2.4, 7, 0, 0, 2.4], { lw: 1, rim: 0 }); g.restore(); }
}
export const kama = niwaRig({ base: Q.stand, body: kamaBody, want, opt: (e, w) => ({ ph: w.ph, v: w.v }), box: [440, 420, 220, 240], Z: 0.27, SC: 1.1, roar: Q.roar, flinch: Q.flinch, turn: (r, w) => { const c = C(r.st === 'cut' || r.st === 'back' && r.t < 26 ? r.e.fa || 0 : r.st === 'back' ? (r.e.fa || 0) + PI : r.e.ang || 0); if (w.hold > 0) return w.dir; return Math.abs(c) < 0.12 ? w.dir : c < 0 ? -1 : 1; }, stride: 0.09, beat: 0.02, hold: { cut: [n => run(n, [[0, Q.cut], [4, Q.cut, quick], [12, Q.thru], [22, Q.thru], [38, Q.stand]]), 38], back: [n => run(n, [[0, Q.rise], [12, Q.rise], [30, Q.stand]]), 30], leap: [n => run(n, [[0, Q.land], [16, Q.land], [32, Q.stand]]), 32] }, ghost: r => r.st === 'leap' });
export const POSES = Q; void late;
