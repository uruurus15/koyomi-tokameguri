// gujibody.js — 宵闇の宮司。大幣の手・札の手・大きな袖・面・烏帽子・衣のすそ・まわる札を別々に動かす（土台は rig.js）
import { glow, puff, rr, oval, poly, stroke } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, line, add, both } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, makeRig } from './rig.js';
// 大幣の手 ax ay・大幣の向き aa（0 が上） / 札の手 bx by（奥の側、左へ −） bo: 手の形 0 ふつう 1 印（二本指） / k*: 面と烏帽子 / w: すそのひろがり h: すその流れ / cv: 袖で顔をおおう / or: 札の輪の半径 ow: 輪の傾き / e: 目
const BASE = { x: 0, y: 0, sx: 1, sy: 1, r: 0, kx: 0, ky: 0, kr: 0, ax: 72, ay: 22, aa: 0.12, bx: -74, by: 22, bo: 0, w: 1, h: 0, or: 104, ow: 0.33, e: 1 }, P = poser(BASE);
const Q = {
  stand: P({ y: -3 }),
  // 渦: 大幣を頭の上でぐるぐるとまわす
  whirl: P({ y: -14, ky: -2, kr: -0.1, ax: 26, ay: -96, aa: 0, bx: -84, by: -14, bo: 1, w: 1.22, or: 92, ow: 0.5, e: 1.4 }),
  load: P({ y: 2, r: 0.05, ky: 5, kr: 0.08, ax: 34, ay: 30, aa: 0.7, bx: -30, by: 26, w: 0.94, or: 70, e: 0.8 }),
  // 消える: 袖で面をおおい、身をよじって闇へ → 袖をはねあげて現れる
  veil: P({ y: 0, r: -0.07, kx: -3, ky: 6, kr: 0.12, ax: 22, ay: -40, aa: 1.15, bx: -20, by: -44, w: 0.72, sx: 0.8, sy: 1.04, or: 46, e: 0.3 }),
  burst: P({ y: -20, ky: -8, kr: -0.18, ax: 96, ay: -36, aa: 0.95, bx: -98, by: -36, w: 1.36, sx: 1.04, sy: 1.04, or: 134, ow: 0.45, e: 1.7 }),
  // 封じ: 大幣をかかげ → 地をひと突き、印をきる
  hoist: P({ y: -12, ky: -4, kr: -0.12, r: -0.06, ax: 44, ay: -74, aa: -0.2, bx: -26, by: -14, bo: 1, w: 1.05, e: 1.3 }),
  strike: P({ y: 6, r: 0.09, kx: 4, ky: 8, kr: 0.08, ax: 60, ay: 50, aa: 0.02, bx: -24, by: 0, bo: 1, w: 1.24, sy: 0.95, or: 122, e: 1.7 }),
  // 呼ぶ: 札を空へまく
  tuck: P({ y: 2, r: -0.12, kr: 0.1, ax: 64, ay: 40, aa: 0.5, bx: -22, by: 22, w: 0.94, h: -0.5 }),
  scatter: P({ y: -8, r: 0.12, kx: 4, kr: -0.14, ax: 48, ay: 46, aa: 0.75, bx: -96, by: -58, w: 1.2, h: 0.6, or: 128, ow: 0.6, e: 1.4 }),
  // 闇の四つ帯: 宙に浮き、両の袖をひろげて天をあおぐ
  rise: P({ y: -44, ky: -8, kr: -0.3, ax: 104, ay: -6, aa: 1.2, bx: -104, by: -6, w: 1.3, sy: 1.08, or: 118, ow: 0.95, e: 1.9 }),
  roar: P({ y: -14, ky: -8, kr: -0.22, ax: 98, ay: -18, aa: 0.8, bx: -98, by: -18, w: 1.4, or: 136, e: 1.8 }),
  flinch: P({ r: -0.2, kx: -8, kr: -0.24, ax: 88, ay: 46, aa: 0.9, bx: -30, by: -38, w: 1.1, h: -1, e: 0.4 }),
  down: P({ y: 10, r: 0.13, kx: 10, ky: 20, kr: 0.34, ax: 78, ay: 62, aa: 1.42, bx: -58, by: 74, w: 1.34, sy: 0.86, or: 60, ow: 0.2, e: 0.2 }),
};
function want(r, w, f) {
  const t = r.t; switch (r.st) {
    case 'spiral': { if (t < 20) return [run(t, [[0, Q.stand], [12, Q.load], [20, Q.whirl]]), 0.55]; const a = f * 0.34; return [{ ...Q.whirl, ax: 26 + C(a) * 15, ay: -92 + S(a) * 8, aa: S(a) * 0.95, r: S(a) * 0.05, h: S(a * 0.5) * 0.8, y: -14 + S(f * 0.1) * 3 }, 0.7]; }
    case 'fade': return [run(t, [[0, Q.stand], [13, Q.veil], [38, Q.veil, late], [45, Q.burst], [56, Q.burst], [65, Q.stand]]), 0.66];
    case 'seal': { const two = r.ph >= 2; return [run(t, two ? [[0, Q.stand], [14, Q.hoist], [22, Q.hoist, late], [28, Q.strike], [38, Q.strike], [48, Q.hoist, late], [54, Q.strike], [70, Q.strike]] : [[0, Q.stand], [18, Q.hoist], [46, Q.hoist, late], [53, Q.strike], [70, Q.strike]]), 0.64]; }
    case 'clones': return [run(t, [[0, Q.stand], [9, Q.tuck], [13, Q.tuck, quick], [19, Q.scatter], [32, Q.scatter], [40, Q.stand]]), 0.66];
    case 'eclipse': { if (t < 28) return [run(t, [[0, Q.stand], [12, Q.load], [28, Q.rise]]), 0.5]; const a = f * 0.05; return [{ ...Q.rise, y: -44 + S(a * 1.6) * 5, r: S(a) * 0.06, ay: -6 + S(a) * 10, by: -6 - S(a) * 10, h: S(a) * 0.7 }, 0.4]; }
  }
  // すべるような摺り足: 袖とすそが遅れて流れ、ときどき大幣を左右へ払う
  const v = w.v, L = w.lead * v, a = S(f * 0.05), q = f % 170, hr = q < 34 ? S(q / 34 * PI * 2) : 0; return [P({ y: -4 + S(f * 0.06) * 3, r: 0.07 * L, kr: 0.05 * L + a * 0.02, h: -a * 0.12 + 0.9 * L, ax: 72 - 8 * L + hr * 9, ay: 22 + a * 3 - Math.abs(hr) * 26, aa: 0.12 + a * 0.05 + hr * 0.7, bx: -74 - 5 * L, by: 22 + S(f * 0.05 - 1) * 3, w: 1 + 0.04 * a }), 0.26];
}
function sleeve(g, q, hx, hy, h) { // 肩から袖口へひろがる大袖。手の向きに合わせて垂れる
  const x0 = q * 18, y0 = -26, [jx, jy, ex, ey] = ik(x0, y0, hx, hy, 44, 46, q * (hy < -20 ? -1 : 1)), a = Math.atan2(ey - jy, ex - jx), up = Math.max(0, -S(a)), dn = 46 - up * 12, sw = -h * 9; form(g, () => { g.beginPath(); g.moveTo(x0 - q * 4, y0 - 12); g.quadraticCurveTo(jx, jy - 14, ex + C(a) * 2, ey - 11 * Math.max(0.3, Math.abs(C(a)))); g.lineTo(ex + C(a) * 5 + sw * 0.5, ey + 12); g.quadraticCurveTo(ex + sw + C(a) * 2, ey + dn * 0.7, ex - C(a) * 8 + sw, ey + dn); g.quadraticCurveTo(jx + sw * 0.6, jy + 46 - up * 8, jx - q * 4, jy + 30); g.quadraticCurveTo((x0 + jx) / 2, (y0 + jy) / 2 + 28, x0 - q * 6, y0 + 28); g.closePath(); }, '#48347a', [Math.min(x0, ex) - 8, Math.min(y0, ey) - 14, Math.max(x0, ex) + 8, Math.max(jy, ey) + 48], { hi: 0.36, lo: 0.55, lw: 2.3, rw: 3.4, tex: () => { line(g, 'rgba(10,4,26,0.4)', 2.2, (x0 + jx) / 2, (y0 + jy) / 2, jx, jy + 10, jx + sw * 0.4, jy + 40); line(g, 'rgba(10,4,26,0.3)', 2, jx, jy - 6, (jx + ex) / 2, (jy + ey) / 2 + 8, (jx + ex) / 2 + sw * 0.6, (jy + ey) / 2 + 40); } });
  line(g, '#c89a48', 3, ex + C(a) * 2, ey - 8, ex + C(a) * 3 + sw * 0.8, ey + dn * 0.5, ex - C(a) * 8 + sw, ey + dn - 1); return [ex, ey, a];
}
function palm(g, x, y, a, sign) { O(g, '#efe2d4', x, y, 8.6, 7.6, a, { lw: 1.8 }); if (sign > 0.5) { for (const o of [-2.4, 2.4]) { g.save(); g.translate(x + o, y - 4); form(g, () => rr(g, -2.2, -17, 4.4, 18, 2.2), '#efe2d4', [-3, -17, 3, 2], { lw: 1.4, rim: 0 }); g.restore(); } add(g, () => glow(g, x, y - 20, 14, '#d8a0ff', 0.9)); } }
function gohei(g, x, y, a, f, h) { // 大幣: 紙垂は、ふった向きの反対へなびく
  g.save(); g.translate(x, y); g.rotate(a); line(g, '#2a180c', 6.4, 0, 50, 0, -80); line(g, '#c88e4a', 4, 0, 50, 0, -80); line(g, 'rgba(255,230,180,0.6)', 1, -1, 48, -1, -78); g.translate(0, -80); g.rotate(clamp(-a * 0.72 + h * 0.3, -2, 2)); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const s = S(f * 0.09 + i + q) * 2.4; Y(g, '#ffffff', [0, i * 5, q * (13 + i * 3), 4 + i * 6, q * (12 + i * 3) + s, 24 + i * 7, q * (21 + i * 3) + s, 27 + i * 7, q * (19 + i * 3) + s * 2, 52 + i * 8, q * (9 + i * 3) + s * 2, 49 + i * 8, q * (10 + i * 2) + s, 31 + i * 7, 0, 26 + i * 6], { lo: 0.22, lw: 1.3, rw: 1.6 }); } g.restore();
}
const fuda = (g, i, z = 1) => { g.save(); g.scale(z, z); rr(g, -8, -15, 16, 30, 1); g.fillStyle = '#fff8e8'; g.fill(); stroke(g, '#5a3a7a', 1.2); g.font = 'bold 11px "Yu Mincho",serif'; g.textAlign = 'center'; g.fillStyle = '#c01c38'; g.fillText(i % 2 ? '封' : '闇', 0, 3); g.restore(); };
export function gujiBody(g, f, p, o) {
  const red = o.red; g.lineJoin = 'round'; g.translate(p.x, p.y); add(g, () => glow(g, 0, -20, 130, red ? '#d02a80' : '#8a30e0', 0.36)); const orb = back => { for (let i = 0; i < 6; i++) { const a = f * (o.fast ? 0.05 : 0.014) + i * PI / 3, z = S(a); if ((z < 0) !== back) continue; g.save(); g.translate(C(a) * p.or, -10 + z * p.or * p.ow); fuda(g, i, 0.82 + z * 0.22); g.restore(); add(g, () => glow(g, C(a) * p.or, -10 + z * p.or * p.ow, 20, '#a040ff', 0.4)); } };
  for (let i = 0; i < 2; i++) { g.save(); g.translate(0, -26); g.rotate(f * (o.fast ? 0.02 : 0.004) * (i ? -1 : 1)); g.globalAlpha *= 0.5; for (const r of [84 + i * 14, 88 + i * 14]) { oval(g, 0, 0, r); stroke(g, red ? '#ff7ab0' : '#c07aff', i ? 0.8 : 1.4); } for (let j = 0; j < 12; j++) { g.save(); g.rotate(j / 6 * PI); g.translate(0, -86 - i * 14); poly(g, [-3, 0, 0, -5, 3, 0, 0, 5]); g.fillStyle = '#d8a0ff'; g.fill(); g.restore(); } g.restore(); } orb(true);
  for (let i = 0; i < 6; i++) puff(g, -50 + i * 20 + S(f * 0.03 + i) * 6 - p.h * 10, 98 - p.y * 0.5, 15, '#3a2468', 0.36, i % 3);
  g.save(); g.translate(0, 100); g.rotate(p.r); g.scale(p.sx, p.sy); g.translate(0, -100); const W = p.w, H = -p.h * 20, wv = i => S(f * 0.08 + i * 1.2) * 2.6;
  form(g, () => { g.beginPath(); g.moveTo(-20, -40); g.bezierCurveTo(-46, 0, -62 * W, 50, -70 * W + H, 96); for (let i = 0; i < 7; i++) g.quadraticCurveTo((-60 + i * 20) * W + H, 88 + (i % 2) * 5 + wv(i), (-50 + i * 20) * W + H, 99 + wv(i + 1)); g.lineTo(70 * W + H, 96); g.bezierCurveTo(62 * W, 50, 46, 0, 20, -40); g.closePath(); }, red ? '#4a2050' : '#36265c', [-70 * W, -40, 70 * W, 99], { hi: 0.3, lo: 0.62, lw: 2.5, rw: 3.8, tex: () => { for (let i = 0; i < 9; i++) line(g, 'rgba(10,4,26,0.4)', 2.2, -8 + i * 2, -20, -30 + i * 8, 40, (-58 + i * 14) * W + H, 100); for (const [x, y, r] of [[-38, 60, 10], [38, 60, 10], [-20, 84, 8], [20, 84, 8], [-48, 86, 7], [48, 86, 7]]) { const u = x * W + H * (y / 100); oval(g, u, y, r); stroke(g, '#c89a48', 1.5); for (let j = 0; j < 5; j++) { const a = j * 1.257 - 1.57; oval(g, u + C(a) * r * 0.5, y + S(a) * r * 0.5, r * 0.26); g.fillStyle = '#e0b458'; g.fill(); } } } });
  form(g, () => { g.beginPath(); g.moveTo(-7, -4); g.lineTo(7, -4); g.quadraticCurveTo(7 + H * 0.2, 50, 8 + H, 96); g.lineTo(-7 + H, 96); g.quadraticCurveTo(-7 + H * 0.2, 50, -7, -4); g.closePath(); }, '#54307e', [-7, -4, 7, 96], { lw: 1.8 }); for (let i = 0; i < 5; i++) { const y = 12 + i * 18, x = H * (y / 100) ** 2; poly(g, [x - 4, y, x, y - 6, x + 4, y, x, y + 6]); g.fillStyle = '#e0b458'; g.fill(); }
  const cover = p.ay < -30 && Math.abs(p.ax) < 30 && p.by < -30; // 袖で顔をおおうときは、頭より手前
  const right = () => { const [, , ex, ey] = ik(18, -26, p.ax, p.ay, 44, 46, p.ay < -20 ? -1 : 1); if (p.ay > -60) gohei(g, ex, ey, p.aa, f, p.h); const [x, y, a] = sleeve(g, 1, p.ax, p.ay, p.h); if (p.ay <= -60) gohei(g, x, y, p.aa, f, p.h); palm(g, x, y, a, 0); }, left = () => { const [x, y, a] = sleeve(g, -1, p.bx, p.by, p.h); if (p.bo < 0.5) { for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(-0.5 + i * 0.42 + (p.by < -30 ? 0 : -0.4)); g.translate(0, -17); fuda(g, i, 0.76); g.restore(); } } palm(g, x, y, a, p.bo); };
  const collar = () => both(g, () => { Y(g, '#f0e4ff', [3, -14, 16, -41, 24, -36, 6, 0], { lw: 1.6 }); Y(g, '#8a2a4c', [0, -10, 13, -42, 17, -40, 3, -4], { lw: 1.3, rim: 0 }); });
  if (!cover) { if (p.bx < 0) left(); right(); } collar(); g.save(); g.translate(p.kx, p.ky - 34); g.rotate(p.kr); g.translate(0, 34); face(g, f, p, red); g.restore(); if (cover) { left(); right(); } else if (p.bx >= 0) left(); g.restore(); orb(false);
}
function face(g, f, p, red) {
  B(g, '#141020', [-27, -48, -30, -78, 0, -90, 30, -78, 27, -48, 20, -34, -20, -34], { hi: 0.25, lw: 2 }); form(g, () => { g.beginPath(); g.moveTo(-23, -72); g.quadraticCurveTo(0, -84, 23, -72); g.quadraticCurveTo(26, -48, 0, -28); g.quadraticCurveTo(-26, -48, -23, -72); g.closePath(); }, '#fbf2e2', [-24, -80, 24, -28], { hi: 0.7, lo: 0.36, lw: 2.2, rw: 3 }); const op = clamp(p.e, 0.2, 1.25);
  both(g, () => { add(g, () => glow(g, 11, -57, 15 * op, '#ff2a48', clamp(0.8 * p.e))); g.save(); g.translate(11, -58); g.scale(1, op); form(g, () => { g.beginPath(); g.moveTo(-7.4, 4); g.quadraticCurveTo(0, -7, 9, -3); g.quadraticCurveTo(2, 5, -7.4, 4); g.closePath(); }, '#d41c34', [-8, -7, 9, 5], { lw: 1.4, rim: 0 }); g.fillStyle = red ? '#ffffff' : '#ffe07a'; oval(g, 0.6, 0, 1.8, 2.4); g.fill(); g.restore(); O(g, '#2a1020', 11, -73, 4.4, 2.8, -0.1, { lw: 0, rim: 0 }); g.fillStyle = 'rgba(214,40,60,0.75)'; oval(g, 16, -49, 3, 2); g.fill(); line(g, 'rgba(150,110,90,0.45)', 1.1, 6, -47, 10, -42, 8, -36); });
  line(g, 'rgba(160,120,90,0.6)', 1.3, 1, -60, 3, -50, -1, -49); form(g, () => { g.beginPath(); g.moveTo(-9, -44); g.quadraticCurveTo(0, -37, 9, -44); g.quadraticCurveTo(0, -31, -9, -44); g.closePath(); }, '#b81830', [-9, -44, 9, -34], { lw: 1.2, rim: 0 }); line(g, '#5a4438', 1.4, -20, -70, -13, -62, -17, -54, -12, -48);
  form(g, () => { g.beginPath(); g.moveTo(-25, -73); g.quadraticCurveTo(-24, -96, -15, -104); g.quadraticCurveTo(4 - p.kr * 20, -124, 22 - p.kr * 34 - p.h * 8, -128); g.quadraticCurveTo(24, -104, 25, -73); g.quadraticCurveTo(0, -84, -25, -73); g.closePath(); }, '#1c1630', [-25, -128, 25, -72], { hi: 0.42, lw: 2.2, rw: 3.2, tex: () => { for (let i = 0; i < 7; i++) line(g, 'rgba(120,100,170,0.24)', 1.2, -22 + i * 7, -70, -16 + i * 6, -100, -6 + i * 5, -130); } }); both(g, () => line(g, '#c83048', 2.4, 24, -72, 30, -56, 14, -30)); O(g, '#e0b458', 0, -80, 4.6, 4.6, 0, { lw: 1.4 });
}
function after(g, r, w, f) { // 突いた大幣のひびき・まいた札・渦の光
  const D = w.face < 0 ? -1 : 1; if (r.st === 'seal') for (const t0 of r.ph >= 2 ? [27, 53] : [52]) { const u = r.t - t0; if (u > 0 && u < 16) add(g, () => { for (let i = 0; i < 2; i++) { oval(g, r.x + D * 17, r.y + 13, 6 + u * (3 + i), 2.4 + u * (1.1 + i * 0.4)); stroke(g, `rgba(216,160,255,${0.8 * (1 - u / 16)})`, 2 - i * 0.7); } }); }
  if (r.st === 'clones' && r.t > 15 && r.t < 38) { const k = (r.t - 15) / 23; for (let i = 0; i < 7; i++) { g.save(); g.globalAlpha *= 1 - k * k; g.translate(r.x - D * (24 + quick(k) * (20 + i * 9)), r.y - 24 - quick(k) * (14 + (i % 3) * 16) + k * k * 24); g.rotate(i + k * 6); g.scale(0.3 * C(k * 14 + i), 0.3); fuda(g, i); g.restore(); } }
}
export const guji = makeRig({ base: Q.stand, body: gujiBody, want, box: [440, 440, 220, 256], Z: 0.28, foot: 12, stun: (r, w, f) => ({ ...Q.down, kr: 0.34 + S(f * 0.07) * 0.04 }), roar: Q.roar, flinch: Q.flinch, hold: { spiral: [Q.strike, 10], eclipse: [Q.load, 12] }, busy: r => r.st === 'fade', opt: r => ({ red: r.ph === 3, fast: r.st === 'eclipse' || r.st === 'spiral' && r.t > 20 }), after });
export const POSES = Q; void lerp;
