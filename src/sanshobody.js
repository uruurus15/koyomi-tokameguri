// sanshobody.js — 晶背の大山椒魚（横から）。頭・あご・ほお・胴のそり・四本の脚・尾・背の水晶を別々に動かす（土台は rig.js）
import { glow, oval, poly } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, add } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, sideRig } from './rig.js';
// x y r sx sy: 全身 / ar: 背のそり / hd: 頭の角（負で上） hx hy: 頭ののび / jw: あご ck: ほお / tl: 尾のつけ根の角 tc: 尾の巻き / cr: 水晶の立ち（1 ふつう） / ga: 歩み sp: 脚のひらき lu: 脚をたたむ dg: 前脚でかく / ey: 0 ひらく 1 とじる 2 目まわし
const BASE = { x: 0, y: 0, r: 0, sx: 1, sy: 1, ar: 0, hd: 0, hx: 0, hy: 0, jw: 0, ck: 0, tl: 0, tc: 0, cr: 1, ga: 0, sp: 0, lu: 0, dg: 0, ey: 0 }, P = poser(BASE);
const Q = {
  stand: P({}),
  draw: P({ x: -12, r: 0.04, hx: -18, hd: -0.12, ck: 1, tl: -0.3, tc: 0.4, sp: 0.4, cr: 1.06 }),
  lash: P({ x: 8, r: 0.03, hx: 16, hd: 0.05, hy: 3, jw: 1, tl: 0.2, tc: -0.4, sp: 0.5, sx: 1.05, sy: 0.97 }),
  arch: P({ y: -5, ar: 22, hd: 0.5, hx: -10, hy: 6, tl: -0.8, tc: -0.9, cr: 1.5, sp: -0.4, sx: 0.92, ck: 0.3, ey: 1 }),
  burst: P({ y: 5, ar: -9, sx: 1.08, sy: 0.88, hd: -0.55, jw: 0.9, tl: 0.3, tc: 0.5, cr: 0.36, sp: 0.8 }),
  dig: P({ y: 3, r: 0.32, hd: 0.5, hx: 4, dg: 1, tl: -0.7, tc: -0.6, sp: 0.3, ey: 1, cr: 0.8 }),
  shoot: P({ r: -1.05, ar: 4, hd: -0.22, hx: 10, jw: 1, tl: 0.16, tc: 0.2, lu: 0.6, sx: 1.1, sy: 0.92 }),
  arc: P({ r: -0.3, ar: 14, hd: 0.2, jw: 0.7, tl: 0.3, tc: 0.6, lu: 0.4, sp: 0.5 }),
  flop: P({ r: 0.42, ar: 6, hd: 0.1, jw: 0.8, tl: -0.4, tc: -0.8, lu: 0.1, sp: 0.8 }),
  splat: P({ y: 6, sx: 1.16, sy: 0.72, ar: -8, hd: -0.12, jw: 0.6, tl: -0.5, tc: -0.4, sp: 1, cr: 1.12, ey: 1 }),
  pant: P({ y: 4, sy: 0.92, hd: 0.12, hy: 8, jw: 0.4, tl: 0.12, sp: 0.6, cr: 0.92 }),
  roar: P({ r: -0.2, ar: 6, hd: -0.6, hx: 6, jw: 1.1, tl: -0.6, tc: -0.7, cr: 1.4, sp: 0.4 }),
  flinch: P({ x: -10, r: -0.1, hd: 0.3, hx: -12, tl: -0.6, tc: 0.6, ey: 1 }),
  down: P({ y: 7, sx: 1.08, sy: 0.82, ar: -10, hd: 0.2, hy: 9, jw: 0.5, tl: 0.2, tc: 0.1, sp: 1.1, cr: 0.7, ey: 2 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, e = r.e, sh = q => ({ ...q, x: q.x + S(f * 1.9) * 1.4 });
  switch (r.st) {
    case 'lickPrep': return [t < 14 ? sh(Q.draw) : Q.draw, 0.24];
    case 'lick': return [t > 7 ? Q.lash : Q.stand, t > 7 ? 0.7 : 0.4];
    case 'quillPrep': return [u > 18 ? sh(Q.arch) : Q.arch, 0.18];
    case 'quill': return [run(u, [[0, Q.burst], [9, Q.burst, quick], [24, { ...Q.pant, hd: -0.3 }], [54, { ...Q.stand, cr: 0.8 }], [74, Q.stand]]), 0.6];
    case 'divePrep': case 'Gprep': return [{ ...Q.dig, x: S(f * 0.9) * 2 }, 0.3];
    case 'leap': case 'Gjump': { const v = e.great && e.great.k !== 'broken' ? e.great.v || 0 : e.vy; return [v < -2.6 ? Q.shoot : v < 1.2 ? Q.arc : Q.flop, 0.4]; }
    case 'rest': return [u < 9 && w.pst === 'leap' ? Q.splat : { ...Q.pant, sy: 0.92 + S(f * 0.18) * 0.03, jw: 0.35 + S(f * 0.18) * 0.2 }, 0.34];
  }
  const v = w.v, a = w.ph; return [P({ y: -Math.abs(S(a)) * 2 * v, r: S(a * 2) * 0.02 * v, ga: v, ar: S(f * 0.06) * 1.6, hd: S(a + 1) * 0.07 * v + S(f * 0.05) * 0.03, hx: C(a) * 4 * v, tl: S(a) * 0.24 * v + S(f * 0.05) * 0.08, tc: S(a - 1.1) * 0.6 * v + S(f * 0.05 - 1) * 0.3, ey: f % 170 < 7 ? 1 : 0, ck: 0.1 + 0.1 * S(f * 0.08) }), 0.34];
}
const SK = '#b87858', SD = '#8a5040', BL = '#f4d4a8', CR = ['#7ad4fa', '#a898ff', '#8af0e4', '#9cc0ff'];
const cry = (g, x, y, h, w, a, i) => { g.save(); g.translate(x, y); g.rotate(a); Y(g, CR[i % 4], [-w / 2, 6, -w / 2, -h + w * 0.7, -w * 0.05, -h, w / 2, -h + w * 0.95, w / 2, 6], { hi: 0.75, lo: 0.42, lw: 2, rw: 2 }); g.fillStyle = 'rgba(20,50,130,0.22)'; poly(g, [w * 0.08, 2, w * 0.08, -h + w * 0.6, w * 0.42, -h + w, w * 0.42, 2]); g.fill(); line(g, 'rgba(255,255,255,0.85)', 1.5, -w * 0.26, 0, -w * 0.26, -h + w); g.restore(); };
const spot = (g, L) => { for (const [x, y, r] of L) { g.fillStyle = 'rgba(92,44,40,0.5)'; oval(g, x, y, r, r * 0.62, 0.2); g.fill(); } };
function leg(g, f, p, hx, hy, bx, far, i, ph) { const a = ph + (i ? PI : 0) + (far ? PI : 0), q = bx > 0 ? 1 : -1; let x = hx + bx * (1 + p.sp * 0.8) + (far ? 8 : 0) + C(a) * 11 * p.ga, y = 95 - Math.max(0, S(a)) * 12 * p.ga; if (i === 0 && p.dg) { const k = f * 0.42 + (far ? PI : 0); x += p.dg * (14 + C(k) * 18); y -= p.dg * (6 + Math.max(0, S(k)) * 20); } x = lerp(x, hx - 22, p.lu); y = lerp(y, hy + 24, p.lu);
  const c = far ? SD : SK, [kx, ky, ex, ey] = ik(hx, hy, x, y, 14, 14, q); limb(g, c, [hx, hy, kx, ky, ex, ey], 10, 7.6, { lw: 2.3 }); for (let j = -1.5; j <= 1.5; j++) O(g, c, ex + 3 + j * 6.4, ey + 2, 5, 3.8, 0, { lw: 1.7, rim: 0.2 }); }
export function sanshoBody(g, f, p, o = {}) {
  const ph = o.ph || 0, A = p.ar; g.lineJoin = 'round'; g.translate(p.x, p.y + 100); g.scale(p.sx, p.sy); g.translate(0, -30); g.rotate(p.r); g.translate(0, -70);
  // 尾: 五つの節で巻く
  const T = [-38, 72], tp = [...T]; let an = PI + 0.08 - p.tl; for (let i = 1; i <= 5; i++) { an -= p.tc * 0.24 + S(f * 0.06 - i * 0.6) * 0.04; T.push(T[T.length - 2] + C(an) * 18, T[T.length - 1] + S(an) * 18); } void tp;
  { const n = T.length / 2, U = [], D = []; for (let i = 0; i < n; i++) { const x = T[i * 2], y = T[i * 2 + 1], x2 = T[Math.min(n - 1, i + 1) * 2], y2 = T[Math.min(n - 1, i + 1) * 2 + 1], x1 = T[Math.max(0, i - 1) * 2], y1 = T[Math.max(0, i - 1) * 2 + 1], a = Math.atan2(y2 - y1, x2 - x1), w = [17, 18, 19, 18, 14, 3][i]; U.push(x + S(a) * w * 0.9, y - C(a) * w * 0.9); D.unshift(x - S(a) * w * 1.15, y + C(a) * w * 1.15); } B(g, SD, [...U, ...D], { hi: 0.42, lo: 0.4, lw: 2.6, rw: 3.2 }); for (let i = 1; i < 5; i++) { const x = T[i * 2], y = T[i * 2 + 1]; line(g, 'rgba(70,30,30,0.45)', 1.8, x + 4, y - 10, x - 3, y, x + 2, y + 10); } }
  leg(g, f, p, -28, 74, -14, 1, 1, ph); leg(g, f, p, 38, 74, 12, 1, 0, ph);
  for (const [x, h, W, a, i] of [[-46, 30, 13, -0.42, 1], [-28, 50, 17, -0.24, 0], [-6, 66, 21, -0.06, 3], [16, 52, 18, 0.12, 1], [32, 32, 13, 0.3, 2], [-16, 34, 12, -0.4, 2], [6, 38, 12, 0.3, 0]]) { const y = 57 - A * (1 - (x / 56) ** 2); cry(g, x, y, h * p.cr, W * (0.8 + 0.2 * p.cr), a * (0.6 + 0.4 * p.cr) + S(f * 1.7 + i) * (p.cr > 1.2 ? 0.03 : 0), i); }
  form(g, () => { g.beginPath(); g.moveTo(-56, 72); g.bezierCurveTo(-50, 46 - A * 0.5, -20, 40 - A * 1.2, 4, 41 - A * 1.25); g.bezierCurveTo(30, 41 - A * 1.1, 50, 48 - A * 0.4, 58, 62); g.lineTo(54, 90); g.bezierCurveTo(22, 98 - A * 0.9, -26, 98 - A * 0.9, -48, 91); g.closePath(); }, SK, [-56, 38 - A, 58, 98], { hi: 0.5, lo: 0.4, lw: 2.8, rw: 4, tex: () => { g.fillStyle = BL; oval(g, 2, 98 - A * 0.8, 56, 11); g.fill(); spot(g, [[-34, 60 - A * 0.6, 9], [-12, 54 - A, 7], [10, 60 - A, 10], [-22, 76, 6], [34, 58 - A * 0.6, 7], [-2, 74 - A * 0.6, 5]]); } });
  for (let i = 0; i < 6; i++) { const x = -42 + i * 15; O(g, SK, x, 87 - A * 0.72 * (1 - (x / 56) ** 2) + S(f * 0.1 + i) * 0.8, 8, 4.6, 0.1, { lw: 1.4, rim: 0.2 }); }
  leg(g, f, p, -24, 78, -14, 0, 1, ph); leg(g, f, p, 42, 78, 12, 0, 0, ph);
  // 平たい大きな頭（首のつけ根まわり）
  g.save(); g.translate(46 + p.hx, 66 + p.hy); g.rotate(p.hd); g.translate(-46, -66); const j = p.jw * 15, c = p.ck * 7;
  if (j > 1) { B(g, '#7a2438', [50, 64, 80, 62, 110, 68 - j * 0.2, 108, 76 + j, 76, 84 + j, 50, 82], { lw: 2.4, hi: 0.15 }); O(g, '#e8607c', 80, 77 + j * 0.72, 22, 4 + j * 0.1, 0.03, { lw: 1.4, rim: 0 }); }
  if (c > 1) O(g, '#d8a078', 62, 78 + c * 0.6, 20 + c * 0.6, 8 + c, 0, { hi: 0.6, lo: 0.3, lw: 2.4 });
  form(g, () => { g.beginPath(); g.moveTo(40, 70); g.bezierCurveTo(42 - c * 0.4, 90 + c, 86, 94 + j + c, 110, 78 + j); g.lineTo(108, 72 + j); g.quadraticCurveTo(76, 80 + j, 46, 72); g.closePath(); }, BL, [40, 70, 112, 98 + j], { hi: 0.4, lo: 0.3, lw: 2.4, rw: 2 });
  form(g, () => { g.beginPath(); g.moveTo(38, 76); g.bezierCurveTo(28, 50, 54, 38, 78, 41 - j * 0.3); g.bezierCurveTo(102, 45 - j * 0.35, 118, 60 - j * 0.35, 113, 74 - j * 0.35); g.bezierCurveTo(96, 80 - j * 0.3, 66, 80 + c * 0.4, 38, 76); g.closePath(); }, SK, [36, 38, 116, 82], { hi: 0.55, lo: 0.36, lw: 2.8, rw: 4, tex: () => spot(g, [[56, 52, 7], [92, 50, 5], [46, 66, 5], [100, 62, 4]]) });
  if (j < 2) line(g, '#5a2a24', 2.6, 48, 77 + c * 0.4, 82, 84, 112, 73); const ey = 48 - j * 0.3; O(g, SK, 80, ey, 9.4, 8.4, 0, { lw: 2, hi: 0.5 });
  if (p.ey > 1.5) for (const q of [-4, 4]) line(g, '#2a1416', 2.6, 80 + q, ey - 4, 80 - q, ey + 4); else if (p.ey > 0.5) line(g, '#2a1416', 2.6, 74, ey, 80, ey + 4, 87, ey); else { O(g, '#24141a', 82, ey, 5.2, 5.2, 0, { lw: 1, hi: 0.1, rim: 0 }); g.fillStyle = '#fff'; oval(g, 80.4, ey - 2, 1.9); g.fill(); } g.fillStyle = 'rgba(255,120,100,0.5)'; oval(g, 70, 66 - j * 0.2, 6, 3.4); g.fill(); g.fillStyle = '#6a3830'; oval(g, 108, 62 - j * 0.35, 1.8, 1.3); g.fill(); g.restore(); void glow; void add;
}
export const sansho = sideRig({ base: Q.stand, body: sanshoBody, want, box: [420, 380, 210, 200], Z: 0.33, SC: 1.25, foot: 1, read: b => ({ x: b.x + b.w / 2, y: b.y + b.h + (b.sink || 0) * 46, st: b.great && b.great.k !== 'broken' ? 'G' + b.great.k : b.state, t: b.great ? b.great.t : b.t, ph: b.hp <= b.maxHp / 2 ? 2 : 1, stun: !!b.broken, flash: b.flash > 0 && b.flash % 4 < 2 ? 6 : 0 }), stun: (r, w, f) => ({ ...Q.down, tc: 0.1 + S(f * 0.1) * 0.4, jw: 0.5 + S(f * 0.09) * 0.1 }), roar: Q.roar, flinch: Q.flinch, busy: r => r.st !== 'crawl', rest: 'crawl', pace: 0.9, beat: 0, stride: 0.17, opt: (r, w) => ({ ph: w.ph }) });
export const POSES = Q; void clamp; void late;
