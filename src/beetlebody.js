// beetlebody.js — 岩転がしの大甲虫（横から）。六本の脚・頭と大角・翅のふた・薄羽を別々に動かし、転がるときは丸まる（土台は rig.js）
import { glow, oval, blob, stroke, ball } from './core/art.js';
import { form, Bf as B, Of as O, limb, line, add } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, sideRig } from './rig.js';
// x y r sx sy: 全身（r は腹のまん中まわり） / hd: 頭と角の上げ下げ（負で上） hx: 首ののび / wg: 翅のふた / bz: 薄羽のはばたき / ga: 歩みの大きさ sp: 脚のひらき lu: 脚をたたむ kk: 脚のばたつき pw: 前脚で地をかく / cu: 丸まり / jw: 大あご / ey: 1 怒り -1 目まわし
const BASE = { x: 0, y: 0, r: 0, sx: 1, sy: 1, hd: 0, hx: 0, wg: 0, bz: 0, ga: 0, sp: 0, lu: 0, kk: 0, pw: 0, cu: 0, jw: 0, ey: 0 }, P = poser(BASE);
const Q = {
  stand: P({}),
  rear: P({ x: -8, y: -4, r: -0.2, hd: -0.42, pw: 1, jw: 1, ey: 1 }),
  brace: P({ x: -12, r: 0.1, sy: 0.92, hd: 0.5, hx: -6, sp: 0.35, ey: 1 }),
  tuck: P({ y: 0, r: 0.3, sy: 0.96, hd: 1.0, hx: -20, lu: 0.8, cu: 0.45, ey: 1 }),
  ball: P({ cu: 1, lu: 1, hd: 1 }),
  spill: P({ y: -16, r: -0.75, hd: -0.5, sp: 0.8, kk: 1, wg: 0.35, jw: 0.6, ey: -1 }),
  sprawl: P({ y: 7, sx: 1.05, sy: 0.84, hd: 0.28, sp: 0.95, wg: 0.12, jw: 0.4, ey: -1 }),
  crouch: P({ y: 3, sx: 1.07, sy: 0.76, r: -0.06, hd: 0.12, sp: 0.6, wg: 0.22, ey: 1 }),
  spring: P({ y: -6, sx: 0.96, sy: 1.1, r: -0.52, hd: -0.3, wg: 0.8, bz: 1, sp: -0.4, ey: 1 }),
  fly: P({ y: -6, r: -0.26, hd: 0.05, wg: 1, bz: 1, lu: 0.35, kk: 0.3, ey: 1 }),
  dive: P({ r: 0.3, hd: 0.3, wg: 0.3, bz: 0.3, sp: 0.8, lu: 0.2, ey: 1 }),
  splat: P({ y: 6, sx: 1.16, sy: 0.7, hd: 0.3, sp: 1, wg: 0.3, jw: 0.8, ey: 1 }),
  dig: P({ x: -4, r: 0.16, hd: 0.62, hx: 4, sp: 0.3, jw: 0.5, ey: 1 }),
  toss: P({ x: 6, y: -3, r: -0.24, hd: -0.78, hx: 8, sp: 0.2, pw: 0.4, jw: 1, ey: 1 }),
  cling: P({ y: -14, r: PI, hd: -0.55, sp: 0.5, wg: 0.06, jw: 1, ey: 1 }),
  plunge: P({ y: -20, r: PI / 2 + 0.05, hd: 0.1, hx: 6, sp: -0.9, lu: 0.5, wg: 0.16, bz: 0.4, sx: 1.06, sy: 0.94, ey: 1 }),
  onback: P({ y: -18, r: PI, hd: -0.3, sp: 0.25, lu: 0.2, kk: 1, wg: 0.1, jw: 0.5, ey: -1 }),
  roar: P({ y: -5, r: -0.32, hd: -0.6, wg: 0.7, bz: 1, pw: 1, jw: 1, ey: 1 }),
  flinch: P({ x: -10, r: -0.1, hd: 0.5, sp: 0.5, ey: -1 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, e = r.e;
  switch (r.st) {
    case 'rollPrep': return [t > 7 ? run(u, [[0, Q.stand], [7, Q.rear], [w.n0 > 22 ? 16 : 9, Q.rear, late], [w.n0 > 22 ? 21 : 13, Q.brace]]) : t > 4 ? Q.tuck : Q.ball, t > 4 ? 0.6 : 0.95];
    case 'Gprep': return [t > 22 ? { ...Q.roar, x: S(f * 1.7) * 2 } : t > 8 ? Q.brace : t > 4 ? Q.tuck : Q.ball, t > 4 ? 0.45 : 0.95];
    case 'roll': case 'Grun': case 'Gclimb': case 'Gceil': return [Q.ball, 0.95];
    case 'dizzy': return [run(u, [[0, Q.spill], [9, Q.spill, late], [15, Q.splat], [22, Q.sprawl], [40, Q.sprawl], [50, Q.stand]]), 0.75];
    case 'leapPrep': return [{ ...Q.crouch, x: u > 12 ? S(f * 2) * 1.4 : 0 }, 0.4];
    case 'leap': return [e.vy < -3.4 ? Q.spring : e.vy < 1.4 ? Q.fly : Q.dive, 0.42];
    case 'spit': { const k = (52 - t) % 12; return [t > 44 ? Q.dig : t < 13 ? Q.stand : run(k, [[0, Q.toss], [4, Q.toss], [9, Q.dig], [12, Q.dig]]), 0.72]; }
    case 'Ghang': return [{ ...Q.cling, x: S(f * 1.5) * 1.6 }, 0.6];
    case 'Gdrop': return [Q.plunge, 0.55];
  }
  const fid = f % 220; return [P({ y: S(f * 0.07) * 0.8, sy: 1 + S(f * 0.07) * 0.012, hd: fid < 40 ? -0.24 * S(fid / 40 * PI) : S(f * 0.035) * 0.05, ga: w.v, jw: fid < 40 ? 0.8 : 0.1 + 0.1 * S(f * 0.1), wg: fid > 110 && fid < 126 ? 0.12 : 0, ey: 0 }), 0.3];
}
const SH = '#34755f', LEG = '#6a4628', HIP = [[34, 72], [0, 76], [-36, 74]], OUT = [26, -4, -28];
function leg(g, f, p, i, far, ph) { // 脚: つけ根 → ひざ（上へ折れる）→ 足先
  const [hx, hy] = HIP[i], a = ph + i * 2.1 + (far ? PI : 0), q = OUT[i], s = far ? 7 : 0, kk = p.kk * S(f * 0.62 + i * 1.9 + (far ? 1.3 : 0)); let x = hx + s + q * (1 + p.sp * 0.9) + C(a) * 10 * p.ga + kk * 13, y = 98 - Math.max(0, S(a)) * 13 * p.ga - Math.abs(kk) * 12;
  x = lerp(x, hx + q * 0.35, p.lu); y = lerp(y, 92 - i * 3, p.lu); if (i === 0 && p.pw) { x += p.pw * (10 + S(f * 0.5 + (far ? 2 : 0)) * 14); y -= p.pw * (26 + C(f * 0.5 + (far ? 2 : 0)) * 14); }
  const [kx, ky, ex, ey] = ik(hx + s, hy, x, y, 25, 27, q > 0 ? -1 : 1), c = far ? '#402a1a' : LEG; limb(g, c, [hx + s, hy, kx, ky], 6.4, 4.4, { lw: 1.8 }); limb(g, c, [kx, ky, ex, ey], 4.4, 2.2, { lw: 1.6 }); const d = q >= 0 ? 1 : -1; line(g, '#1a100a', 3, ex, ey, ex + d * 5, ey + 1.6); if (!far) for (const k of [0.35, 0.65]) line(g, '#1c120c', 1.6, lerp(kx, ex, k), lerp(ky, ey, k), lerp(kx, ex, k) + d * 5, lerp(ky, ey, k) - 2);
}
const dome = (g, y) => { g.beginPath(); g.moveTo(-76, 84); g.bezierCurveTo(-90, 34 + y, -50, -2 + y, 0, -2 + y); g.bezierCurveTo(34, -2 + y, 52, 20, 54, 60); g.quadraticCurveTo(52, 82, 40, 88); g.quadraticCurveTo(-16, 98, -76, 84); g.closePath(); };
const sheen = g => { const s = g.createLinearGradient(-60, -4, 50, 90); s.addColorStop(0, 'rgba(255,214,110,0.5)'); s.addColorStop(0.36, 'rgba(120,220,160,0.12)'); s.addColorStop(0.68, 'rgba(196,96,60,0.42)'); s.addColorStop(1, 'rgba(60,20,70,0.45)'); g.fillStyle = s; g.fillRect(-100, -20, 170, 130); };
const moss = (g, L) => { for (const [x, y, r] of L) { blob(g, [x - r, y, x - r * 0.4, y - r * 0.8, x + r * 0.7, y - r * 0.6, x + r, y + r * 0.3, x, y + r * 0.7]); g.fillStyle = 'rgba(128,178,74,0.92)'; g.fill(); stroke(g, 'rgba(50,84,24,0.6)', 1.4); for (let j = 0; j < 7; j++) { g.fillStyle = 'rgba(214,240,140,0.85)'; oval(g, x + C(j * 2.4) * r * 0.58, y + S(j * 2.4) * r * 0.38, 1.5); g.fill(); } } };
function elytron(g, a, near) { g.save(); g.translate(44, 26); g.rotate(a); g.translate(-44, -26); form(g, () => dome(g, 0), near ? SH : '#24544a', [-80, 0, 54, 92], { hi: 0.5, lo: 0.6, lw: 2.8, rw: 4, tex: () => { sheen(g); for (let i = 0; i < 6; i++) { line(g, 'rgba(8,24,20,0.45)', 1.9, 34 - i * 7, 4, -4 - i * 13, 34 + i * 5, -26 - i * 13, 92); line(g, 'rgba(230,255,220,0.14)', 1, 36 - i * 7, 4, -1.6 - i * 13, 34 + i * 5, -23.6 - i * 13, 92); } if (near) moss(g, [[-50, 52, 13], [-8, 22, 12], [18, 62, 10], [-28, 76, 9]]); g.fillStyle = 'rgba(255,255,236,0.4)'; oval(g, -26, 18, 26, 8, -0.42); g.fill(); } }); if (near) for (let i = 0; i < 9; i++) { const x = -42 + i * 8, y = 8 - S(i / 8 * PI) * 9, h = 9 + (i * 7 % 4) * 3, s = S(i * 2.1) * 3; B(g, i % 2 ? '#9acb58' : '#6a9c38', [x - 2, y + 3, x + s * 0.4 - 1, y - h * 0.6, x + s, y - h, x + 2 + s * 0.4, y - h * 0.5, x + 2.4, y + 3], { lw: 1, rim: 0 }); } g.restore(); }
function curled(g, f, o) { // 丸まった姿: 甲羅の輪と、ふちに沿わせた角
  g.translate(0, 47); g.rotate(o.spin || 0); form(g, () => oval(g, 0, 0, 53), SH, [-53, -53, 53, 53], { hi: 0.55, lo: 0.6, lw: 3, rw: 4.4, tex: () => { sheen(g); for (let i = 0; i < 9; i++) { const a = i * 0.698; line(g, 'rgba(8,24,20,0.5)', 2.4, C(a) * 16, S(a) * 16, C(a + 0.36) * 36, S(a + 0.36) * 36, C(a + 0.5) * 56, S(a + 0.5) * 56); } moss(g, [[-28, -20, 11], [24, 26, 12], [30, -24, 8], [-20, 32, 8]]); } });
  O(g, '#5a3c24', 0, 0, 18, 17, 0, { lw: 2.2 }); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4; limb(g, LEG, [C(a) * 9, S(a) * 9, C(a + 0.5) * 17, S(a + 0.5) * 17, C(a + 1.1) * 13, S(a + 1.1) * 13], 3.4, 2, { lw: 1.3, rim: 0 }); }
  form(g, () => { g.beginPath(); g.arc(0, 0, 58, -0.5, 0.86); g.lineTo(C(0.98) * 66, S(0.98) * 66); g.arc(0, 0, 46, 0.8, -0.5, true); g.closePath(); }, '#7a5432', [20, -30, 62, 56], { hi: 0.6, lw: 2.4 }); add(g, () => glow(g, C(-0.62) * 40, S(-0.62) * 40, 15, '#ff7a20', 0.9)); O(g, '#ffc23a', C(-0.62) * 40, S(-0.62) * 40, 6, 6, 0, { hi: 0.8, lw: 1.6, rim: 0 });
}
export function beetleBody(g, f, p, o = {}) {
  g.lineJoin = 'round'; g.translate(p.x, p.y); if (p.cu > 0.7) return curled(g, f, o);
  g.translate(0, 100); g.scale(p.sx, p.sy); g.translate(0, -48); g.rotate(p.r); g.translate(0, -52); const ph = o.ph || 0, bz = S(f * 2.3) * p.bz;
  for (let i = 0; i < 3; i++) leg(g, f, p, i, 1, ph); if (p.wg > 0.02) elytron(g, p.wg * 1.12, 0);
  form(g, () => { g.beginPath(); g.moveTo(-70, 82); g.bezierCurveTo(-74, 46, -46, 24, 0, 22); g.quadraticCurveTo(48, 28, 48, 62); g.quadraticCurveTo(48, 88, 24, 92); g.quadraticCurveTo(-30, 98, -70, 82); g.closePath(); }, '#b8895a', [-72, 22, 48, 94], { hi: 0.4, lw: 2.2, tex: () => { for (let i = 0; i < 6; i++) line(g, 'rgba(70,36,18,0.55)', 2.4, -54 + i * 16, 22, -60 + i * 17, 60, -52 + i * 17, 98); } });
  if (p.wg > 0.1) { g.save(); g.globalAlpha *= clamp(p.wg * 1.6) * 0.8; for (const q of [0, 1]) { g.save(); g.translate(30 - q * 6, 32); g.rotate(p.wg * (0.5 - q * 0.3) + bz * 0.34); form(g, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -34, -96, -34, -122, -6); g.bezierCurveTo(-112, 20, -50, 26, 0, 0); g.closePath(); }, '#e8dcae', [-122, -30, 0, 22], { hi: 0.6, lo: 0.2, lw: 1.6, tex: () => { for (let i = 0; i < 5; i++) line(g, 'rgba(130,88,36,0.5)', 1.3, 0, 0, -50, -20 + i * 9, -114 + i * 6, -16 + i * 8); } }); g.restore(); } g.restore(); }
  elytron(g, p.wg * 0.98, 1);
  // 頭と大角（首のつけ根まわりに振る）
  g.save(); g.translate(42 + p.hx, 56); g.rotate(p.hd); g.translate(-42, -56); const j = p.jw * 5;
  for (const q of [0, 1]) line(g, '#1a100a', 6.4, 72, 74 + q * 4, 92, 72 + q * (6 + j) - j, 92, 86 + q * (3 + j) - j * 0.4); for (const q of [0, 1]) line(g, '#9a6a3c', 2.8, 72, 74 + q * 4, 92, 72 + q * (6 + j) - j, 92, 86 + q * (3 + j) - j * 0.4);
  B(g, '#4a2f1c', [36, 34, 60, 26, 84, 38, 90, 62, 80, 82, 58, 90, 36, 84], { hi: 0.5, lw: 2.6, rw: 3.4 });
  line(g, '#241408', 3, 76, 42, 92, 26 + S(f * 0.13) * 5, 108, 30 + S(f * 0.13) * 6); for (let i = 0; i < 3; i++) O(g, '#c8743c', 109 + i * 2, 27 + i * 5 + S(f * 0.13) * 6, 7, 2.2, 0.2 + i * 0.25, { lw: 1.1 });
  form(g, () => { g.beginPath(); g.moveTo(56, 34); g.bezierCurveTo(78, 24, 90, 4, 86, -24); g.quadraticCurveTo(94, -14, 100, -18); g.quadraticCurveTo(103, -30, 119, -36); g.bezierCurveTo(122, 4, 110, 40, 82, 54); g.closePath(); }, '#5c3c22', [56, -36, 120, 54], { hi: 0.65, lo: 0.5, lw: 2.8, rw: 3.6, tex: () => { const s = g.createLinearGradient(90, -36, 70, 50); s.addColorStop(0, 'rgba(255,214,130,0.75)'); s.addColorStop(0.45, 'rgba(200,120,50,0.22)'); s.addColorStop(1, 'rgba(20,10,10,0.3)'); g.fillStyle = s; g.fillRect(50, -40, 80, 100); line(g, 'rgba(255,240,206,0.6)', 2.6, 70, 34, 94, 16, 98, -14); } });
  const dz = p.ey < -0.4, an = p.ey > 0.4, ec = dz ? '#a8c0ff' : an ? '#ff8a2a' : '#ffc23a'; add(g, () => glow(g, 74, 60, an ? 32 : 22, dz ? '#88aaff' : an ? '#ff5a20' : '#ffb830', 0.85)); O(g, ec, 74, 60, 8.6, 8, 0, { hi: 0.8, lo: 0.3, lw: 2, rim: 0 }); if (dz) { g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 0.8 + f * 0.12, R = i * 0.46; g[i ? 'lineTo' : 'moveTo'](74 + C(a) * R, 60 + S(a) * R); } stroke(g, '#2a3a7a', 1.6); } else { g.fillStyle = '#2a0c04'; oval(g, 76.4, 60, 2.6, 5.6); g.fill(); g.fillStyle = '#fffbe8'; oval(g, 71.6, 56.6, 2); g.fill(); line(g, '#1a0e08', 4.4, 62, 47 - (an ? 2 : 0), 84, 53 + (an ? 3 : 0)); }
  g.restore();
  // 胸の盾
  B(g, '#3a3020', [26, 12, 46, 14, 60, 34, 62, 62, 52, 84, 34, 90, 22, 60], { hi: 0.55, lo: 0.6, lw: 2.6, rw: 3.6 }); g.fillStyle = 'rgba(255,240,200,0.34)'; oval(g, 40, 30, 5, 13, -0.4); g.fill(); B(g, '#c89a48', [48, 20, 62, 6, 58, 30], { hi: 0.6, lw: 1.8 });
  for (let i = 0; i < 3; i++) leg(g, f, p, i, 0, ph);
}
export const beetle = sideRig({ base: Q.stand, body: beetleBody, want, box: [340, 330, 160, 190], Z: 0.31, SC: 1.2, stun: (r, w, f) => ({ ...Q.onback, r: PI + S(f * 0.13) * 0.16 }), roar: Q.roar, flinch: Q.flinch, busy: r => r.st !== 'idle', rest: 'idle', turn: (r, w) => { const q = r.e.face || 1; if (w.p.cu > 0.7) w.face = q; return q; }, hold: { leap: [n => run(n, [[0, Q.splat], [5, Q.splat, quick], [15, Q.stand]]), 15], spit: [Q.stand, 4] }, enter: (r, w) => { w.n0 = r.t; }, pace: 1.2, beat: 0, stride: 0.3, ghost: (r, w) => w.p.cu > 0.9 && r.st !== 'rollPrep' && r.st !== 'Gprep' || r.st === 'Gdrop', before: (g, r, w, f) => { const n = f - (w.sf ?? f); w.sf = f; if (w.p.cu > 0.7) w.spin = (w.spin || 0) + n * (r.st === 'rollPrep' || r.st === 'Gprep' ? 0.6 : 0.27); else w.spin = 0; }, opt: (r, w) => ({ ph: w.ph, spin: w.spin || 0 }) });
export const POSES = Q; void ball; void quick;
