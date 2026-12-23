// yadobody.js — 鐘負いヤドカリ。背の鐘・横歩きの六本の脚・大小のはさみ・目の柄を別々に動かし、殻に入ると鐘だけになる（土台は rig.js）
import { oval, stroke } from './core/art.js';
import { form, Bf as B, Of as O, limb, line, both } from './portraits.js';
import { S, C, PI, TAU, clamp, late, quick, lerp, poser, run, makeRig } from './rig.js';
// x y r: 全身 / by bt: 鐘の上下と傾き / hd: 殻への引っこみ（1 で鐘だけ） / ux uy ua uo: 大ばさみの位置・角・ひらき vx vy va: 小ばさみ / lg: 脚（1 でひらく・-1 でたらす） cr: しゃがみ / es: 目の柄の傾き el: 柄の長さ ey: 目 m: 口
const BASE = { x: 0, y: 0, r: 0, by: 0, bt: -0.07, hd: 0, ux: 68, uy: 58, ua: 0.25, uo: 0.25, vx: -58, vy: 66, va: 0.3, lg: 0, cr: 0, es: 0, el: 1, ey: 1, m: 0 }, P = poser(BASE);
const Q = {
  stand: P({}),
  tuck: P({ hd: 0.6, by: 6, bt: 0, ux: 44, uy: 74, ua: -0.5, uo: 0, vx: -40, vy: 76, va: -0.5, lg: -0.4, el: 0.4, ey: 0.6 }),
  shell: P({ hd: 1, by: 14, bt: 0, ux: 30, uy: 70, ua: -0.8, uo: 0, vx: -28, vy: 70, va: -0.8, lg: -1, el: 0.1 }),
  crouch: P({ y: 10, by: 12, bt: 0, cr: 1, ux: 74, uy: 84, ua: 1, uo: 0.05, vx: -70, vy: 86, va: 1, lg: 1, es: 0.2, el: 0.7, ey: 0.7 }),
  jump: P({ y: -4, by: -10, bt: 0.1, r: 0.12, ux: 84, uy: 2, ua: 0.1, uo: 0.8, vx: -80, vy: 12, va: 0.1, lg: -1, es: -0.2, el: 1.3, m: 1 }),
  stomp: P({ by: 8, bt: 0, r: 0, ux: 78, uy: 20, ua: 0.7, uo: 0.6, vx: -74, vy: 26, va: 0.7, lg: 0.9, el: 0.8, m: 0.8, ey: 0.7 }),
  land: P({ y: 12, by: 18, bt: 0, cr: 1.2, ux: 92, uy: 86, ua: 1.2, uo: 0.5, vx: -86, vy: 88, va: 1.2, lg: 1.3, el: 0.5, ey: 0.4 }),
  sip: P({ r: -0.14, by: 2, bt: -0.16, ux: 62, uy: 36, ua: -0.2, uo: 0.1, vx: -56, vy: 44, va: -0.2, es: -0.24, el: 1.1, ey: 0.5 }),
  blow: P({ x: 8, r: 0.12, by: 0, bt: 0.03, ux: 92, uy: 48, ua: 0.8, uo: 0.7, vx: -72, vy: 54, va: 0.7, es: 0.24, m: 1, ey: 0.8 }),
  dizzy: P({ y: 8, r: 0, by: 16, bt: 0.22, ux: 84, uy: 86, ua: 1.4, uo: 0, vx: -78, vy: 88, va: 1.4, lg: 1.3, cr: 0.9, es: 0.5, el: 0.8, ey: 0, m: 0.6 }),
  pop: P({ y: -6, by: -12, bt: -0.12, ux: 86, uy: 6, ua: 0, uo: 0.8, vx: -78, vy: 14, va: 0, el: 1.5, m: 0.8 }),
  threat: P({ y: -2, by: -4, bt: -0.12, ux: 84, uy: -4, ua: 0.05, uo: 0.9, vx: -76, vy: 8, va: 0.05, el: 1.2, m: 0.5 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, b = r.e, sh = (q, k = 1.4) => ({ ...q, x: q.x + S(f * 1.9) * k });
  switch (r.st) {
    case 'fall': return [{ ...Q.stomp, r: S(f * 0.3) * 0.08 }, 0.5];
    case 'lowPrep': return [u < 7 ? Q.tuck : sh(Q.shell), 0.42];
    case 'roll': case 'flee': return [Q.shell, 0.7];
    case 'dropPrep': return [t > 7 ? sh(Q.crouch, 0.8) : { ...sh(Q.crouch, 1.6), y: 14, by: 18 }, 0.26];
    case 'jump': return [(b.k || 0) < 0.55 ? { ...Q.jump, ux: 84 + S(f * 0.8) * 4 } : Q.stomp, (b.k || 0) < 0.2 ? 0.6 : 0.36];
    case 'spit': { const c = ((t % 11) + 11 - 5) % 11, a = 11 - c; return a < 5 ? [Q.blow, 0.62] : [Q.sip, 0.36]; }
    case 'dizzy': return [u < 6 ? Q.pop : { ...Q.dizzy, r: S(f * 0.1) * 0.05, bt: 0.12 + S(f * 0.1 + 1) * 0.14, es: S(f * 0.1) * 0.5, uy: 86 + Math.max(0, S(f * 0.13)) * -6 }, u < 6 ? 0.5 : 0.2];
  }
  const k = b.run ? 1 : 0, q = S(f * 0.24); if (!k && u % 170 > 120 && u % 170 < 150) return [{ ...Q.threat, uo: 0.5 + S(f * 0.7) * 0.4 }, 0.24];
  return [P({ y: -Math.abs(q) * 5 * k, by: Math.abs(q) * 5 * k + S(f * 0.06) * 1.6, bt: -0.07 + q * 0.05 * k, r: q * 0.03 * k, ux: 68 + q * 6 * k, uy: 58 + S(f * 0.06) * 4 - Math.max(0, q) * 12 * k, uo: 0.2 + Math.max(0, S(f * 0.09)) * 0.24, vx: -58 + q * 6 * k, vy: 66 - S(f * 0.06) * 4 - Math.max(0, -q) * 12 * k, es: S(f * 0.04) * 0.08 }), 0.3];
}
const EDGE = [[72, 50], [-72, 50], [60, 64], [-60, 64], [0, 72], [52, -36], [-52, -36], [32, -88], [-32, -88], [12, -110], [-12, -110]], SH = '#e8643a', SD = '#c0482a';
export function yadoBody(g, f, p, o = {}) {
  const roll = p.hd > 0.8, h = clamp(p.hd), T = (x, y) => [p.x + C(p.r) * x - S(p.r) * (y - 98), 98 + p.y + S(p.r) * x + C(p.r) * (y - 98)]; g.lineJoin = 'round';
  if (roll) { const q = o.spin || 0, low = Math.max(...EDGE.map(([x, y]) => S(q) * x + C(q) * (y + 20))); g.translate(p.x, 99 - low); g.rotate(q); g.translate(0, 20 - p.by); } // ふちが床につく高さで、ごろんごろんと転がる
  else both(g, q => { for (let i = 0; i < 3; i++) { const a = f * 0.36 + i * 2.1 + (q > 0 ? 0 : PI), v = o.run || 0, lg = p.lg, hx = 28 - i * 4, hy = 62 + p.y - p.cr * 4, base = [97, 78, 57][i], fx = lerp(base + (lg > 0 ? lg * 14 : 0), 34 - i * 9, clamp(-lg)) * (1 - h * 0.6) + C(a) * 9 * v, fy = lerp(99, 96 + p.y + i * 5, clamp(-lg)) - Math.max(0, S(a)) * 9 * v, kx = lerp([74, 62, 46][i], [58, 48, 34][i], clamp(-lg)) + Math.max(0, lg) * 8, ky = lerp([52, 66, 74][i] + p.cr * 14 - Math.max(0, S(a)) * 6 * v, [72, 80, 84][i] + p.y, clamp(-lg)); limb(g, i % 2 ? SD : SH, [hx + p.x * q, hy, kx, ky, fx, fy], 9, 3.4, { hi: 0.5, lw: 2, rw: 2.4 }); } });
  if (!roll) { g.translate(p.x, 98 + p.y); g.rotate(p.r); g.translate(0, -98); }
  // 背負った古い鐘
  g.save(); g.translate(0, 40 + p.by); g.rotate(roll ? 0 : p.bt); g.translate(0, -40); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7, -101, 9, 10, 0, 0, TAU); stroke(g, '#20483e', 9); g.beginPath(); g.ellipse(s * 7, -101, 9, 10, 0, 0, TAU); stroke(g, '#c89a4c', 5); }
  form(g, () => { g.beginPath(); g.moveTo(0, -95); g.bezierCurveTo(34, -95, 48, -74, 52, -36); g.bezierCurveTo(55, 0, 60, 26, 72, 50); g.quadraticCurveTo(0, 68, -72, 50); g.bezierCurveTo(-60, 26, -55, 0, -52, -36); g.bezierCurveTo(-48, -74, -34, -95, 0, -95); g.closePath(); }, '#4a9a84', [-72, -95, 72, 66], { hi: 0.55, lo: 0.6, lw: 3, rw: 5, tex: () => {
    for (const [y, H, c] of [[-70, 5, '#c89a4c'], [-8, 6, '#c89a4c'], [34, 9, '#b88640']]) { g.beginPath(); g.moveTo(-90, y - 3); g.quadraticCurveTo(0, y + 14, 90, y - 3); stroke(g, '#1e4a40', H + 2.4); g.beginPath(); g.moveTo(-90, y - 3); g.quadraticCurveTo(0, y + 14, 90, y - 3); stroke(g, c, H); g.beginPath(); g.moveTo(-90, y - 4.4); g.quadraticCurveTo(0, y + 12.6, 90, y - 4.4); stroke(g, 'rgba(255,236,170,0.6)', 1.2); }
    for (const x of [-30, 30]) line(g, 'rgba(20,60,52,0.7)', 3, x * 0.9, -66, x * 1.1, -4); for (const [x, y, r] of [[-40, 14, 15], [42, -30, 12], [30, 24, 9], [-24, -52, 8]]) { g.fillStyle = 'rgba(150,226,196,0.42)'; oval(g, x, y, r, r * 0.7, 0.3); g.fill(); } line(g, 'rgba(12,40,36,0.85)', 2, 46, -58, 34, -44, 41, -30, 28, -18); } });
  for (let r = 0; r < 2; r++) for (const x of [-42, -31, -20, 20, 31, 42]) O(g, '#d8aa58', x * (0.92 + r * 0.1), -52 + r * 17 - Math.abs(x) * 0.12, 4, 3.8, 0, { hi: 0.7, lw: 1.3, rim: 0 });
  O(g, '#d8aa58', 0, -34, 14, 14, 0, { hi: 0.6, lo: 0.5, lw: 2 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; O(g, '#a87830', C(a) * 8.4, -34 + S(a) * 8.4, 3, 2, a, { lw: 0.8, rim: 0 }); } O(g, '#f0cc7c', 0, -34, 4.4, 4.4, 0, { lw: 1, rim: 0 });
  B(g, '#7ec850', [-58, 26, -50, 16, -36, 22, -30, 32, -44, 38, -58, 36], { lw: 1.6, hi: 0.4 }); for (const x of [-52, -42]) { line(g, '#4c8a34', 1.6, x, 20, x - 2 - p.bt * 8, 8); O(g, '#ffd8e8', x - 2 - p.bt * 8, 7, 3.4, 3, 0, { lw: 0.9, rim: 0 }); }
  form(g, () => { g.beginPath(); g.ellipse(0, 52, 73, 17, 0, 0, TAU); g.closePath(); }, '#c89a4c', [-73, 35, 73, 69], { hi: 0.5, lo: 0.5, lw: 2.6, rw: 3 }); O(g, '#0c1614', 0, 53, 62, 12, 0, { hi: 0.05, lw: 1.4, rim: 0 }); g.restore();
  if (roll) { g.translate(0, p.by); for (const [x, a] of [[-30, 0.3], [0, 0], [30, -0.3]]) B(g, x ? SH : SD, [x - 12, 62, x - 8, 52, x + 8, 52, x + 12, 62, x + 6 + a * 8, 74, x - 6 + a * 8, 74], { lw: 1.8 }); for (const x of [-12, 12]) O(g, '#fff6e0', x, 63, 5, 4.4, 0, { lw: 1.4, rim: 0 }); return; }
  // 顔と胴
  g.save(); g.translate(0, p.by * 0.5 + 40); g.scale(1 - h * 0.3, 1 - h * 0.5); g.translate(0, -40); form(g, () => { g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(28, 28, 38, 48, 34, 66); g.bezierCurveTo(28, 86, 14, 92, 0, 92); g.bezierCurveTo(-14, 92, -28, 86, -34, 66); g.bezierCurveTo(-38, 48, -28, 28, 0, 28); g.closePath(); }, SH, [-36, 28, 36, 92], { hi: 0.55, lo: 0.45, lw: 2.6, rw: 3.6 }); O(g, '#ffc89a', 0, 77, 20, 11, 0, { hi: 0.4, lo: 0.2, lw: 1.4, rim: 0 }); g.fillStyle = 'rgba(255,214,180,0.55)'; oval(g, -16, 42, 9, 3.6, -0.5); g.fill();
  both(g, q => { const w = S(f * 0.07 + q) * 7 - p.y * 1.5 + p.r * 20 * q; for (const [z, c] of [[4.4, '#7a2410'], [2.2, '#ff9c60']]) { g.beginPath(); g.moveTo(8, 34); g.bezierCurveTo(26, 6, 56, 2, 92, 14 + w); g.lineCap = 'round'; stroke(g, c, z); } });
  for (const q of [-1, 1]) { const L = 22 * p.el, a = p.es + q * 0.08, ex = q * 15 + S(a) * L, ey = 42 - C(a) * L + S(f * 0.05 + q) * 1.4; limb(g, SD, [q * 11, 46, q * 14 + S(a) * L * 0.4, 42 - C(a) * L * 0.4, ex, ey + 6], 5, 4, { lw: 1.8 }); O(g, '#fff8ea', ex, ey, 12, 12.6, 0, { hi: 0.3, lo: 0.16, lw: 2.2, rim: 0 }); if (p.ey < 0.2) { g.beginPath(); for (let i = 0; i < 26; i++) { const c = i * 0.5 + f * 0.12, r = i * 0.33; i ? g.lineTo(ex + C(c) * r, ey + S(c) * r) : g.moveTo(ex, ey); } stroke(g, '#3a1c14', 1.8); } else if (f % 200 < 7) O(g, SD, ex, ey, 12, 12.6, 0, { lw: 2, rim: 0 }); else { const d = (1 - p.ey) * 10; O(g, '#2a6a5c', ex + 1.4, ey + 1.4, 6.6, 7.4, 0, { hi: 0.5, lw: 1.2, rim: 0 }); g.fillStyle = '#0c1a16'; oval(g, ex + 1.6, ey + 1.8, 3.4, 5); g.fill(); g.fillStyle = '#fff'; oval(g, ex + 3.6, ey - 2.4, 2.4, 2.8); g.fill(); line(g, '#8a2c14', 4.4, ex - q * 11, ey - 8 + d, ex + q * 11, ey - 12.4 + d); } }
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,120,90,0.6)'; oval(g, s * 22, 62, 6, 3.6); g.fill(); } if (p.m > 0.25) O(g, '#7a1c14', 0, 68, 4 + p.m * 4, 3 + p.m * 4.4, 0, { lw: 1.6, rim: 0 }); else { g.beginPath(); g.moveTo(-11, 64); g.quadraticCurveTo(-5, 70, 0, 65); g.quadraticCurveTo(5, 70, 11, 64); stroke(g, '#6a1c10', 2.6); } g.restore();
  // はさみ
  const claw = (x, y, z, a, op) => { g.save(); g.translate(x, y); g.scale(z, Math.abs(z)); g.rotate(a); form(g, () => { g.beginPath(); g.moveTo(-6, 6); g.bezierCurveTo(-26, -4, -26, -36, -6, -50); g.bezierCurveTo(-10, -34, -4, -24, 6, -20); g.lineTo(14, -2); g.quadraticCurveTo(8, 10, -6, 6); g.closePath(); }, SH, [-26, -50, 14, 10], { hi: 0.55, lo: 0.45, lw: 2.4, rw: 3.2 }); g.save(); g.translate(8, -12); g.rotate(op); form(g, () => { g.beginPath(); g.moveTo(-6, 4); g.bezierCurveTo(-4, -14, 4, -30, -4, -38); g.bezierCurveTo(16, -34, 20, -10, 8, 6); g.closePath(); }, '#f07a48', [-8, -38, 20, 6], { hi: 0.55, lo: 0.4, lw: 2.2, rw: 2.6 }); g.restore(); g.fillStyle = 'rgba(255,226,196,0.6)'; oval(g, -15, -20, 3, 9, 0.2); g.fill(); g.restore(); };
  const el = (x0, x, y) => [x0, 67, lerp(x0, x, 0.6) + Math.sign(x) * 4, Math.max(70, (y + 72) / 2 + 12), x, y + 4]; limb(g, SD, el(26, p.ux, p.uy), 9, 8, { lw: 2.1 }); claw(p.ux + 2, p.uy, 1.28, p.ua, p.uo); limb(g, SD, el(-26, p.vx, p.vy), 8, 7, { lw: 2.1 }); claw(p.vx - 2, p.vy, -0.86, p.va, 0.2 + p.uo * 0.6); void T;
}
export const yado = makeRig({ base: Q.stand, body: yadoBody, want, opt: (r, w) => ({ spin: (r.e.spin || 0) * w.dir, run: r.e.run ? 1 : 0 }), box: [420, 400, 210, 220], Z: 0.2, SC: 0.9, foot: 1, pace: 0.8, rest: 'wait', turn: r => r.e.face || 1, stun: Q.dizzy, read: (b, s) => ({ x: b.x, y: b.y, st: b.st === 'tell' ? b.kind + 'Prep' : b.st === 'rush' ? (b.kind === 'low' ? 'roll' : 'jump') : b.st, t: b.t, ph: 1, stun: false, flash: s.f < (b.whiteT || 0) ? 6 : 0 }), hold: { fall: [n => run(n, [[0, Q.land], [6, Q.land], [16, Q.threat], [30, Q.threat], [44, Q.stand]]), 44], jump: [n => run(n, [[0, Q.land], [8, Q.land], [24, Q.stand]]), 24], flee: [n => run(n, [[0, Q.shell], [6, Q.pop, quick], [12, Q.pop], [24, Q.stand]]), 24] } });
export const POSES = Q; void late;
