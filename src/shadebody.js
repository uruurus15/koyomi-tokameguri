// shadebody.js — 灯守の影。灯をさげる腕・長い棹の腕・ずきん・外套のすそを別々に動かす（土台は rig.js）
import { glow, puff, poly, rr, oval, stroke, flame } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, sideRig } from './rig.js';
// x y r sy: 全身 / dr: すそのたなびき（負で後ろ） cs: すその広がり / hx hy hr: ずきん / ax ay: 灯をさげる手 lw: 灯のゆれ lb: 灯の強さ / bx by: 棹の手 sa: 棹の角（0 でまっすぐ立つ） sl: 棹のずれ / ey: 目
const BASE = { x: 0, y: 0, r: 0, sy: 1, dr: 0, cs: 1, hx: 2, hy: 0, hr: 0, ax: 60, ay: -4, lw: 0, lb: 0.8, bx: -52, by: 14, sa: 0.18, sl: 0, ey: 1 }, P = poser(BASE);
const Q = {
  float: P({}),
  hush: P({ y: 8, sy: 0.94, dr: 6, hx: -8, hr: -0.16, ax: -26, ay: 16, lb: 0.35, bx: 34, by: 6, sa: 1.5, sl: 8 }),
  crouch: P({ y: 16, r: 0.12, sy: 0.84, cs: 1.2, hx: 14, hy: 6, hr: 0.14, ax: -46, ay: 20, lb: 0.4, bx: 40, by: 10, sa: 1.56, sl: 26, dr: -10 }),
  lunge: P({ r: 0.4, dr: -70, cs: 0.72, hx: 18, hr: -0.2, ax: -58, ay: -8, lw: 1.1, lb: 1.2, bx: 58, by: -8, sa: 1.3, sl: 44 }),
  skid: P({ x: -6, r: -0.28, dr: 34, cs: 1.16, hx: -4, hr: -0.1, ax: 56, ay: 10, lw: -0.7, bx: -46, by: -24, sa: 0.7, ey: 0.8 }),
  raise: P({ y: -6, r: -0.08, dr: -4, hy: -4, hr: -0.24, ax: 34, ay: -74, lb: 1.7, lw: 0.1, bx: -58, by: 18, sa: -0.2, cs: 1.08 }),
  cast: P({ y: 2, r: 0.2, dr: -22, hx: 12, hr: 0.1, ax: 82, ay: 8, lb: 1.4, lw: 0.9, bx: -64, by: -18, sa: -0.7, cs: 1.14 }),
  heave: P({ y: -12, r: -0.06, hy: -4, hr: -0.14, ax: 48, ay: 12, bx: -36, by: -56, sa: 0.05, sl: -8, cs: 0.92, lb: 0.6 }),
  plant: P({ y: 10, r: 0.1, sy: 0.9, hx: 8, hy: 6, hr: 0.2, ax: 62, ay: 6, lw: 0.3, bx: -38, by: 6, sa: 0.02, sl: 0, cs: 1.24, lb: 1.5 }),
  point: P({ r: 0.06, hx: 6, ax: 84, ay: -22, lw: 0.2, lb: 1.5, bx: -42, by: 10, sa: 0.06, cs: 1.1, dr: -8 }),
  wail: P({ y: -14, r: -0.12, hy: -6, hr: -0.3, ax: 70, ay: -56, lb: 1.7, bx: -74, by: -52, sa: 0.5, cs: 1.3, sy: 1.05 }),
  loom: P({ y: -14, r: 0.04, hx: 6, hy: 4, hr: 0.3, ax: 44, ay: -50, lb: 1.3, bx: -14, by: -66, sa: PI + 0.06, sl: 0, cs: 0.8, dr: 0 }),
  stab: P({ y: -6, r: 0, sy: 1.12, hx: 2, hy: 8, hr: 0.2, ax: -34, ay: -70, lw: 2.6, lb: 1.4, bx: 16, by: 32, sa: PI, sl: 40, cs: 0.6, dr: 0 }),
  kneel: P({ y: 6, r: 0.16, sy: 0.72, cs: 1.34, hx: 12, hy: 12, hr: 0.5, ax: 68, ay: 34, lw: 0.2, lb: 0.25, bx: -34, by: -14, sa: -0.16, sl: -26, ey: 0.25 }),
  flinch: P({ x: -8, r: -0.3, dr: 20, hr: 0.3, ax: 70, ay: -30, lw: -0.8, bx: -70, by: 0, sa: 0.6, ey: 0.4 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, G = r.e.great, sh = q => ({ ...q, x: q.x + S(f * 1.8) * 1.3 });
  switch (r.st) {
    case 'dashPrep': return [u < 12 ? { ...Q.hush, dr: -w.lead * 40 * w.v } : t < 14 ? sh(Q.crouch) : Q.crouch, 0.3];
    case 'Gaim': return [u < 10 ? Q.hush : G && G.low ? sh(Q.crouch) : { ...sh(Q.crouch), y: -10, sy: 0.96, hy: 0 }, 0.3];
    case 'dash': case 'Gdash': return [{ ...Q.lunge, dr: Q.lunge.dr + S(f * 0.7) * 8 }, 0.6];
    case 'fanPrep': return [t > 8 ? sh({ ...Q.raise, lb: 1.2 + Math.min(1, u / 30) * 0.7 }) : { ...Q.raise, ax: 18, ay: -80, r: -0.2 }, 0.22];
    case 'march': return [u < 5 ? Q.heave : u < 16 ? Q.plant : u > 54 ? Q.float : { ...Q.point, ax: 84 + S(f * 0.3) * 3, ay: -22 + S(f * 0.16) * 6 }, u < 16 ? 0.62 : 0.26];
    case 'Gprep': return [sh(Q.wail), 0.2];
    case 'Gover': return [t > 24 ? { ...Q.wail, dr: -w.lead * 40 * w.v } : sh(Q.loom), 0.3];
    case 'Gsink': return [Q.stab, 0.6];
  }
  return [P({ y: S(f * 0.08) * 5, r: w.lead * 0.16 * w.v, dr: -w.lead * 46 * w.v + S(f * 0.05) * 4, hr: S(f * 0.04) * 0.05, ax: 60 + S(f * 0.06) * 3, ay: -6 + S(f * 0.08 + 1) * 4, lw: -w.lead * 0.5 * w.v + S(f * 0.07) * 0.12, by: 14 + S(f * 0.08 + 2) * 3, sa: 0.18 + w.lead * 0.14 * w.v }), 0.3];
}
function sleeve(g, sx, sy, hx, hy, near) { const [kx, ky, ex, ey] = ik(sx, sy, hx, hy, 36, 36, hx < sx ? -1 : 1); limb(g, near ? '#5a3266' : '#40224c', [sx, sy, (sx + kx) / 2, (sy + ky) / 2, kx, ky, ex, ey], 13, 9, { lw: 2.1 }); for (let i = 0; i < 3; i++) limb(g, '#4c2a58', [lerp(kx, ex, 0.6 + i * 0.14), lerp(ky, ey, 0.6 + i * 0.14) + 4, lerp(kx, ex, 0.55 + i * 0.12) - 2, lerp(ky, ey, 0.6 + i * 0.14) + 15 + i * 2], 4, 0.8, { lw: 1.3, rim: 0 }); O(g, '#2a1634', ex, ey, 8, 7.6, 0, { lw: 1.9 }); return [ex, ey]; }
function lamp(g, f, x, y, a, k) { add(g, () => glow(g, x - S(a) * 36, y + C(a) * 36, 40 + k * 26, '#ff4a78', 0.42 * k + 0.1 * S(f * 0.2))); g.save(); g.translate(x, y); g.rotate(a); line(g, '#140a1c', 3, 0, 2, 0, 16); g.translate(0, 14); Y(g, '#5a3a4a', [-13, 10, 0, 0, 13, 10], { lw: 1.8 }); form(g, () => rr(g, -11, 10, 22, 27, 3), '#3a1428', [-11, 10, 11, 37], { lw: 2, rim: 0 }); if (k > 0.3) flame(g, 0, 35, 9 + 5 * Math.min(1.4, k), 10 + 14 * Math.min(1.6, k), f, ['#d82a68', '#ff7aa0', '#fff0f4']); else { g.fillStyle = '#ff7aa0'; oval(g, 0, 31, 3 + S(f * 0.2)); g.fill(); } for (const q of [-11, 0, 11]) line(g, '#6a4454', 2, q, 10, q, 37); form(g, () => rr(g, -13, 36, 26, 5, 2), '#5a3a4a', [-13, 36, 13, 41], { lw: 1.6 }); g.restore(); }
export function shadeBody(g, f, p) {
  const w = i => S(f * 0.09 + i * 1.3) * 4, D = p.dr, W = p.cs, rot = (x, y) => { y -= 100; y *= p.sy; return [C(p.r) * x - S(p.r) * y, 100 + S(p.r) * x + C(p.r) * y]; }; g.lineJoin = 'round'; g.translate(p.x, p.y);
  for (let i = 0; i < 9; i++) { const t = (f * 0.007 + i / 9) % 1; puff(g, S(i * 2.6 + f * 0.01) * 50 * W + D * (0.6 + t * 0.6), 98 - t * 70, 13 + t * 16, i % 2 ? '#241030' : '#3a1a48', 0.55 * (1 - t), i % 3); }
  const [s2x, s2y] = rot(-24, -16), [s1x, s1y] = rot(24, -16); // 棹（外套のうしろ）
  const pole = () => { g.save(); g.translate(p.bx, p.by); g.rotate(p.sa); g.translate(0, -p.sl); line(g, '#140a1c', 8, 0, 88, 0, -104); line(g, '#7a5464', 5, 0, 88, 0, -104); line(g, 'rgba(255,190,200,0.45)', 1.4, -1, 84, -1, -100); line(g, '#140a1c', 4.6, 0, -104, 12, -114, 20, -102); line(g, '#c8a0a8', 2.2, 0, -104, 12, -114, 20, -102); Y(g, '#c8a0a8', [-4, -104, 0, -122, 4, -104], { lw: 1.4 }); g.restore(); }; pole(); const [hx, hy] = sleeve(g, s2x, s2y, p.bx, p.by, 0); void hx; void hy;
  g.save(); g.translate(0, 100); g.rotate(p.r); g.scale(1, p.sy); g.translate(0, -100); const X = (x, k) => x * W + D * k;
  form(g, () => { g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(-40, -36, X(-46, 0.3), 14, X(-58, 1), 88 + w(0)); for (let i = 0; i < 8; i++) g.lineTo(X(-50 + i * 14.4, 1), (i % 2 ? 76 : 102) + w(i) - Math.abs(D) * 0.14); g.bezierCurveTo(X(48, 0.3), 14, 40, -36, 0, -46); g.closePath(); }, '#5c3468', [-60, -46, 60, 104], { hi: 0.42, lo: 0.5, lw: 2.8, rw: 4, tex: () => { for (let i = 0; i < 8; i++) line(g, 'rgba(16,6,24,0.5)', 2, -8 + i * 2.4, -30, X(-20 + i * 6, 0.3), 30, X(-48 + i * 14, 1), 100); for (const [x, y] of [[-30, 52], [22, 66], [30, 20]]) { const q = X(x, (y + 20) / 120); B(g, '#5e3a5c', [q - 8, y - 7, q + 7, y - 8, q + 8, y + 7, q - 7, y + 8], { lw: 1, rim: 0 }); for (let i = 0; i < 4; i++) line(g, '#c8a0a8', 1, q - 9 + i * 5, y - 10, q - 7 + i * 5, y - 5); } } });
  add(g, () => { for (let i = 0; i < 8; i++) glow(g, X(-50 + i * 14.4, 1), (i % 2 ? 76 : 102) + w(i) - Math.abs(D) * 0.14, 11, '#ff4a78', 0.42 + 0.2 * S(f * 0.08 + i)); });
  const bd = D * 0.26; line(g, '#1c0e26', 7, -40 + bd, 22, bd, 34, 42 + bd, 20); line(g, '#a87848', 4.4, -40 + bd, 22, bd, 34, 42 + bd, 20); for (const [x, y, i] of [[-24, 28, 0], [-4, 32, 1], [16, 29, 2]]) { g.save(); g.translate(x + bd, y); g.rotate(w(i) * 0.03 - D * 0.008); line(g, '#140a1c', 1.8, 0, 0, 0, 7); Y(g, '#8a7488', [-7, 12, 0, 5, 7, 12], { lw: 1.4 }); form(g, () => rr(g, -5.6, 12, 11.2, 14, 1.6), '#463a50', [-6, 12, 6, 26], { hi: 0.5, lw: 1.5 }); g.fillStyle = '#120a18'; rr(g, -3, 14.4, 6, 9, 0.8); g.fill(); if (i === 1) add(g, () => glow(g, 0, 20, 8, '#ff8aa0', 0.5 + 0.4 * S(f * 0.13))); g.restore(); }
  for (let i = 0; i < 15; i++) { const a = 0.12 + i / 14 * 2.9, v = w(i) * 0.4 + D * 0.06; line(g, '#1c0e26', 5, C(a) * 16, -34 + S(a) * 8, C(a) * 46 + v, -20 + S(a) * 26); line(g, i % 2 ? '#7a5a5e' : '#94706a', 3, C(a) * 16, -34 + S(a) * 8, C(a) * 45 + v, -20 + S(a) * 25); }
  // ずきん
  g.save(); g.translate(p.hx, -34 + p.hy); g.rotate(p.hr); g.translate(0, 34); form(g, () => { g.beginPath(); g.moveTo(-34, -30); g.bezierCurveTo(-46, -66, -28, -100, 6, -104); g.bezierCurveTo(2 + D * 0.1, -114, -10 + D * 0.24, -118, -22 + D * 0.36, -112); g.bezierCurveTo(-6, -130, 20, -120, 28, -98); g.bezierCurveTo(44, -76, 42, -50, 34, -30); g.quadraticCurveTo(0, -14, -34, -30); g.closePath(); }, '#6e4078', [-44, -122, 42, -18], { hi: 0.5, lo: 0.44, lw: 2.8, rw: 4 });
  oval(g, 4, -57, 25, 27); g.fillStyle = '#0a0410'; g.fill(); stroke(g, '#2a1434', 3); for (const [x, q] of [[-6, -1], [15, 1]]) { const k = clamp(p.ey); add(g, () => glow(g, x, -56, 16, '#ff3a5a', 0.95 * k)); if (k > 0.4) { B(g, '#ff8a98', [x - q * 7, -58, x, -62, x + q * 7, -60 - q * 0, x + q * 5, -53, x - q * 3, -52], { hi: 0.7, lo: 0.2, lw: 1.2, rim: 0 }); g.fillStyle = '#fff4f0'; oval(g, x + 1, -57, 2.3, 2.8); g.fill(); } else line(g, '#c04058', 2.4, x - 5, -57, x, -54, x + 5, -57); } g.restore(); g.restore();
  const [lx, ly] = sleeve(g, s1x, s1y, p.ax, p.ay, 1); lamp(g, f, lx, ly, p.lw, p.lb); if (p.sl > 20 || p.sa > 2) O(g, '#2a1634', hx, hy, 8, 7.6, 0, { lw: 1.9 });
  add(g, () => { for (let i = 0; i < 8; i++) { const t = (f * 0.01 + i / 8) % 1; glow(g, lx + S(i * 2.3 + f * 0.02) * 18 + D * t * 0.8, ly + 30 - t * 90, 5 * (1 - t) + 1.4, '#ff8aa8', (1 - t) * 0.8 * p.lb); } }); void poly; void both;
}
export const shade = sideRig({ base: Q.float, body: shadeBody, want, box: [420, 380, 210, 230], Z: 0.22, SC: 1.05, foot: 2, stun: (r, w, f) => ({ ...Q.kneel, hy: 12 + S(f * 0.07) * 2, r: 0.16 + S(f * 0.05) * 0.03 }), roar: Q.wail, flinch: Q.flinch, busy: r => r.st !== 'move', rest: 'move', hold: { fanPrep: [n => run(n, [[0, Q.cast], [8, Q.cast, quick], [20, Q.float]]), 20], dash: [n => run(n, [[0, Q.skid], [8, Q.skid], [18, Q.float]]), 18] }, pace: 1.6, ghost: r => r.st === 'dash' || r.st === 'Gdash' || r.st === 'Gsink' });
export const POSES = Q; void late;
