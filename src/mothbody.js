// mothbody.js — 銀粉の大蛾。上の翅・下の翅・腹・触角・脚を別々に動かす（土台は rig.js）
import { glow, oval, stroke } from './core/art.js';
import { form, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, TAU, clamp, late, quick, lerp, poser, run, sideRig } from './rig.js';
// x y r: 全身 / ua us: 上の翅の角（負で上げる）と幅 la ls: 下の翅 / ab: 腹のしなり cl: 腹のちぢみ / an: 触角（負で後ろへ） / lg: 脚をのばす / ey: まぶた / gl: 銀粉の光
const BASE = { x: 0, y: 0, r: 0, ua: 0, us: 1, la: 0, ls: 1, ab: 0, cl: 1, an: 0, lg: 0, ey: 0, gl: 0.3 }, P = poser(BASE);
const Q = {
  up: P({ y: 5, ua: -0.52, us: 0.86, la: -0.36, ls: 0.9 }),
  mid: P({}),
  low: P({ y: -7, ua: 0.5, us: 0.9, la: 0.4, ls: 0.94, lg: 0.3 }),
  gather: P({ y: 4, ua: 1.12, us: 0.4, la: -0.36, ls: 0.44, cl: 0.72, an: 0.6, lg: 1, gl: 1 }),
  flare: P({ y: -12, ua: -0.66, us: 1.16, la: 0.34, ls: 1.2, cl: 1.12, an: -0.5, lg: 0.6, gl: 1 }),
  cock: P({ y: 6, ua: -0.7, us: 0.6, la: -0.8, ls: 0.6, cl: 0.84, an: -0.4, ey: 0.35, gl: 0.7 }),
  dart: P({ ua: 1.22, us: 0.94, la: 0.86, ls: 0.62, cl: 1.24, an: -1.1, ey: 0.4, gl: 0.8 }),
  brake: P({ y: -6, ua: -0.4, us: 1.18, la: 0.5, ls: 1.2, cl: 0.9, an: 0.5, lg: 1 }),
  shed: P({ y: -14, ua: -0.3, us: 1.1, la: 0.2, ls: 1.12, cl: 1.08, an: 0.3, lg: 0.5, ey: 0.6, gl: 1 }),
  whirl: P({ y: -6, ua: -0.12, us: 1.12, la: 0.26, ls: 1.16, cl: 0.94, an: -0.8, lg: 0.2, gl: 1 }),
  limp: P({ r: 0.35, ua: -0.72, us: 0.52, la: -0.9, ls: 0.6, cl: 1.14, an: -1.2, lg: 1, ey: 0.8, gl: 0 }),
  down: P({ y: -38, r: 0.12, ua: 0.42, us: 1.06, la: -0.14, ls: 1.04, cl: 0.62, an: 1.3, lg: 0.8, ey: 1, gl: 0 }),
  flinch: P({ x: -8, r: -0.3, ua: 0.2, us: 0.7, la: -0.3, ls: 0.7, an: 0.8, ey: 1, lg: 1 }),
};
const beat = (a, q = 1) => { const s = S(a), k = S(a - 0.8), y = S(a - 0.5); return { ...BASE, y: y * -6 * q, ua: s * 0.5 * q, us: 0.94 - Math.abs(s) * 0.1, la: k * 0.42 * q, ls: 0.96 - Math.abs(k) * 0.08, lg: 0.2 + 0.2 * y, ab: S(a * 0.5) * 0.1 }; };
const head = (vx, vy, fc) => Math.atan2(vx * fc, -vy); // 飛ぶ先へ頭を向ける角
function want(r, w, f) {
  const u = f - w.t0, t = r.t, e = r.e, fc = w.dir;
  switch (r.st) {
    case 'fanPrep': return [t > 9 ? { ...Q.gather, x: S(f * 1.6) * (u > 14 ? 1.6 : 0), ua: Q.gather.ua + S(f * 0.9) * 0.05 } : t > 4 ? { ...Q.gather, us: 0.36, cl: 0.62 } : Q.flare, t > 9 ? 0.2 : 0.62];
    case 'swoopPrep': { const d = e.dive, a = d ? head(d[0], d[1], fc) : 0; return [{ ...Q.cock, r: a * 0.85, x: u > 20 ? S(f * 1.8) * 1.6 : 0 }, 0.22]; }
    case 'swoop': { const sp = Math.hypot(e.vx || 0, e.vy || 0); if (t < 8 || sp < 0.6) return [Q.brake, 0.36]; return [{ ...Q.dart, r: head(e.vx, e.vy, fc), ua: Q.dart.ua + S(f * 0.9) * 0.08 }, 0.5]; }
    case 'rain': return [u < 6 ? Q.low : { ...Q.shed, ua: -0.3 + S(f * 1.9) * 0.2, la: 0.2 - S(f * 1.9) * 0.16, r: S(f * 0.2) * 0.12 }, 0.7];
    case 'Gprep': return [t > 10 ? { ...Q.gather, x: S(f * 1.6) * 2 } : Q.flare, t > 10 ? 0.16 : 0.5];
    case 'Gspin': return [{ ...Q.whirl, ua: -0.12 + S(f * 0.3) * 0.14, y: -6 + S(f * 0.1) * 4 }, 0.4];
    case 'Gsink': return [{ ...Q.limp, ua: -0.72 + S(f * 0.8) * 0.14, r: S(f * 0.24) * 0.5 }, 0.3];
  }
  return [{ ...beat(f * (0.2 + w.v * 0.08)), r: w.lead * 0.2 * w.v }, 0.7];
}
const veins = (g, L, c) => { for (const [x, y, u, v] of L) line(g, c, 1.3, 10, 6, u, v, x, y); };
function lower(g) { form(g, () => { g.beginPath(); g.moveTo(8, 14); g.bezierCurveTo(40, 12, 76, 26, 80, 52); g.bezierCurveTo(82, 70, 72, 78, 66, 92); g.quadraticCurveTo(58, 78, 48, 84); g.quadraticCurveTo(30, 76, 8, 30); g.closePath(); }, '#6f8fdc', [8, 12, 82, 92], { hi: 0.5, lo: 0.4, lw: 2.4, rw: 3.4, tex: () => { veins(g, [[72, 50, 40, 26], [66, 82, 36, 40], [46, 80, 26, 44]], 'rgba(220,240,255,0.5)'); for (const [r, c] of [[12, '#25306e'], [8.4, '#f4dc98'], [4.6, '#3a2a60']]) { oval(g, 58, 54, r, r * 0.86); g.fillStyle = c; g.fill(); } } }); }
function upper(g, gl) { form(g, () => { g.beginPath(); g.moveTo(6, -4); g.bezierCurveTo(20, -50, 62, -88, 112, -84); g.bezierCurveTo(120, -70, 104, -52, 108, -36); g.bezierCurveTo(98, -28, 100, -12, 92, -2); g.bezierCurveTo(74, 22, 32, 28, 6, 18); g.closePath(); }, '#a8d4f6', [6, -88, 116, 26], { hi: 0.6, lo: 0.42, lw: 2.8, rw: 4, tex: () => { veins(g, [[108, -80, 50, -52], [104, -38, 54, -28], [90, -4, 50, -2], [56, 20, 32, 14]], 'rgba(50,80,170,0.42)'); g.beginPath(); g.moveTo(112, -84); g.quadraticCurveTo(84, -66, 84, -36); g.quadraticCurveTo(80, -10, 62, 20); stroke(g, 'rgba(48,72,160,0.5)', 7); g.beginPath(); g.moveTo(104, -82); g.quadraticCurveTo(76, -62, 76, -34); g.quadraticCurveTo(72, -10, 54, 20); stroke(g, 'rgba(255,255,255,0.55)', 2); for (const [r, c] of [[17, '#2a3a86'], [13, '#ffe9a0'], [8.6, '#5a3a90'], [4, '#120a30']]) { oval(g, 60, -36, r, r * 0.92, -0.3); g.fillStyle = c; g.fill(); } g.fillStyle = '#fff'; oval(g, 56, -41, 2.8, 2.2); g.fill(); } }); if (gl > 0.05) add(g, () => { glow(g, 60, -36, 34, '#9ad8ff', gl * 0.7); glow(g, 100, -70, 24, '#e8f6ff', gl * 0.6); }); }
export function mothBody(g, f, p, o = {}) {
  const tw = o.tw || 0, back = C(tw) < 0, k = Math.max(0.16, Math.abs(C(tw))); g.lineJoin = 'round'; g.translate(p.x, p.y); g.rotate(p.r); g.scale(k, 1); add(g, () => glow(g, 0, 0, 110, '#5aa8ff', 0.3 + p.gl * 0.3));
  const wings = () => both(g, q => { g.save(); g.translate(8, 16); g.rotate(p.la); g.scale(p.ls, 1); g.translate(-8, -16); lower(g); g.restore(); g.save(); g.translate(8, 4); g.rotate(p.ua); g.scale(p.us, 1); g.translate(-8, -4); upper(g, p.gl); g.restore(); void q; });
  if (!back) wings();
  for (let i = 5; i >= 0; i--) O(g, i % 2 ? '#5a6cb4' : '#8ea6e4', S(p.ab * i * 0.5) * i * 8, 24 + i * 11 * p.cl, 15 - i * 1.7, 9, p.ab * i * 0.3, { hi: 0.4, lw: 1.8 });
  both(g, q => { for (const [i, y, x2, y2] of [[0, 10, 30, 34], [1, 18, 26, 50]]) { const n = p.lg, s = S(f * 0.3 + i * 2 + q) * 3 * n; limb(g, '#4a5a9c', [8, y, x2 + n * 4, y + 6 - n * 5, lerp(x2 - 6, 18 - i * 4, n) + s, lerp(y2, 40 + i * 22, n)], 4, 2, { lw: 1.4, rim: 0 }); } });
  if (back) wings();
  O(g, '#e4eefc', 0, 2, 17, 13, 0, { lw: 1.6 }); const br = S(f * 0.1); for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const a = 0.05 + i / 12 * 3.04, R = 30 - r * 9; Y(g, r ? '#f6faff' : '#d4e4fa', [C(a) * 9, -2 + S(a) * 6, C(a - 0.12) * R * 0.9, -1 + S(a - 0.12) * R * 0.76, C(a) * (R + 4 + br), 1 + S(a) * (R + 4) * 0.8, C(a + 0.12) * R * 0.9, -1 + S(a + 0.12) * R * 0.76], { lw: 1.2, rim: 0, lo: 0.2 }); }
  both(g, q => { g.save(); g.translate(7, -42); g.rotate(p.an * 0.6 + S(f * 0.08 + q) * 0.05); g.translate(-7, 42); const t = -p.an * 8; line(g, '#2a3466', 4, 7, -42, 20, -68, 44, -80 + t); line(g, '#e8f4ff', 2, 7, -42, 20, -68, 44, -80 + t); for (let i = 0; i < 9; i++) { const v = i / 8, x = 11 + v * 32, y = -50 - S(v * 1.57) * 30 + t * v, l = 12 * S(0.35 + v * 2.5); line(g, '#e8f4ff', 1.4, x, y, x + l * 0.7, y + l * 0.6); line(g, '#e8f4ff', 1.4, x, y, x - l * 0.25, y - l * 0.8); } g.restore(); });
  O(g, back ? '#b4c8ee' : '#eef5ff', 0, -26, 27, 23, 0, { hi: back ? 0.45 : 0.7, lo: 0.3, lw: 2.6, rw: 3 }); if (back) for (let i = -3; i <= 3; i++) line(g, i % 2 ? '#7e98d4' : '#dfeafc', 3, i * 3, -47, i * 7, -30, i * 6, -8);
  if (!back) { both(g, () => { const h = 11 * (1 - p.ey * 0.6); if (p.ey > 0.85) { line(g, '#1c2a66', 3, 5, -24, 14, -18, 23, -25); } else { O(g, '#1c2a66', 13.6, -25, 9.6, h, 0.14, { hi: 0.2, lo: 0.1, lw: 1.8, rim: 0 }); add(g, () => glow(g, 13.6, -20, 8 + p.gl * 6, p.gl > 0.6 ? '#ff9ad0' : '#6ad0ff', 0.8)); g.fillStyle = '#fff'; oval(g, 10.6, -25 - h * 0.42, 3, 3.6 * (1 - p.ey * 0.5)); g.fill(); oval(g, 16.8, -25 + h * 0.45, 1.6); g.fill(); } g.fillStyle = 'rgba(255,150,180,0.45)'; oval(g, 21, -13, 4.6, 2.6); g.fill(); line(g, '#26325e', 2.4, 7, -36 - p.gl * 2, 20, -38 + p.ey * 5 - p.gl * 3); }); line(g, '#26325e', 1.8, -4, -13, 0, -10.6, 4, -13); }
  both(g, () => Y(g, '#c8dcf8', [6, -46, 12, -52, 1, -58, 0, -47], { lw: 1.2, rim: 0 }));
  if (p.gl > 0.5) add(g, () => { for (let i = 0; i < 14; i++) { const t = (f * 0.02 + i / 14) % 1; glow(g, S(i * 2.7) * 104, -60 + t * 120, 6, i % 3 ? '#a8e0ff' : '#fff0b0', (1 - t) * p.gl); } });
}
export const moth = sideRig({ base: Q.mid, body: mothBody, want, box: [360, 340, 180, 170], Z: 0.27, SC: 1.25, foot: 15, stun: (r, w, f) => ({ ...Q.down, ua: 0.42 + Math.max(0, S(f * 0.12)) * S(f * 0.9) * 0.12, r: 0.12 + S(f * 0.05) * 0.03 }), roar: Q.flare, flinch: Q.flinch, busy: r => r.st !== 'move', rest: 'move', hold: { fanPrep: [n => run(n, [[0, Q.flare], [6, Q.flare, quick], [13, Q.low], [22, Q.up]]), 22], swoop: [n => run(n, [[0, Q.brake], [8, Q.brake], [16, Q.mid]]), 16], rain: [Q.low, 8] }, pace: 1.6, ghost: r => r.st === 'swoop' || r.st === 'Gsink', opt: (r, w, f) => { const n = Math.min(4, f - (w.tf ?? f)); w.tf = f; if (r.st === 'Gspin') w.tw = (w.tw || 0) + n * 0.17; else if (w.tw) { w.tw = w.tw % TAU; w.tw += (TAU - w.tw) * 0.25; if (TAU - w.tw < 0.05) w.tw = 0; } return { tw: w.tw || 0 }; } });
export const POSES = Q; void late; void clamp; void PI;
