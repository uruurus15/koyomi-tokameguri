// golembody.js — 炉の番人。両の拳・肩・腰・足・兜のあご・炉の口を別々に動かす（土台は rig.js）
import { glow, puff, oval, rr, stroke, flame, ball, poly } from './core/art.js';
import { form, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, clamp, late, quick, lerp, poser, run, ik, sideRig } from './rig.js';
// x y: 全身 / cr: 腰を落とす r: 胴の傾き / hx hy hr: 兜 jw: あごを開く ey: 目の灯 / ax ay aw: 前の拳（世界の位置と向き）bx by bw: 奥の拳 / la lb: 足を上げる lx: 足のひらき / ht: 炉の熱
const BASE = { x: 0, y: 0, cr: 0, r: 0, hx: 3, hy: 0, hr: 0, jw: 0, ey: 1, ax: 92, ay: 42, aw: 0, bx: -88, by: 42, bw: 0, la: 0, lb: 0, lx: 0, ht: 0.8 }, P = poser(BASE);
const Q = {
  stand: P({}),
  hoist: P({ r: -0.2, hy: 2, hr: -0.12, ax: 42, ay: -122, aw: PI, bx: -18, by: -126, bw: PI, lx: 6, ht: 1.1, jw: 0.5 }),
  smash: P({ y: -4, cr: 10, r: 0.46, hx: 12, hr: 0.16, ax: 122, ay: 80, aw: 0.1, bx: 98, by: 84, bw: 0.1, lx: 16, ht: 1.3, jw: 1 }),
  slump: P({ cr: 9, r: 0.26, hx: 10, hy: 8, hr: 0.34, ax: 96, ay: 82, bx: -70, by: 82, lx: 10, ht: 0.35, ey: 0.45, jw: 0.4 }),
  inhale: P({ r: -0.24, hx: -8, hr: -0.24, ax: 58, ay: 18, aw: -0.7, bx: -96, by: 14, bw: 0.7, lx: 8, ht: 1.5, jw: 0.35 }),
  exhale: P({ cr: 6, r: 0.2, hx: 22, hy: 4, hr: 0.12, ax: 52, ay: 58, aw: 0.6, bx: -98, by: -6, bw: 1.1, lx: 18, ht: 1.6, jw: 1 }),
  palms: P({ cr: 18, r: 0.06, hx: 4, hy: 10, hr: 0.2, ax: 88, ay: 86, bx: -88, by: 86, lx: 20, ht: 1.6, ey: 0.8 }),
  lift: P({ cr: 4, r: -0.08, hy: -4, hr: -0.14, ax: 112, ay: -62, aw: 2.4, bx: -112, by: -62, bw: -2.4, lx: 14, ht: 1.6, jw: 0.8 }),
  crouch: P({ y: -2, cr: 17, r: 0.14, hx: 8, hy: 6, ax: 82, ay: 66, aw: 0.7, bx: -104, by: 58, bw: 0.9, lx: 16, ht: 1.2 }),
  jump: P({ y: -4, r: 0.12, hy: -4, hr: -0.2, ax: 78, ay: -104, aw: PI, bx: -66, by: -104, bw: PI, la: -8, lb: 10, lx: -4, ht: 1.3, jw: 0.6 }),
  drop: P({ y: -4, r: 0.1, hx: 8, hr: 0.2, ax: 40, ay: -112, aw: PI, bx: 6, by: -114, bw: PI, la: 28, lb: 24, lx: 10, ht: 1.4, jw: 1 }),
  fold: P({ r: 0, hy: 8, hr: 0.1, ax: 16, ay: 26, aw: -1.5, bx: -16, by: 12, bw: 1.5, lx: 12, ht: 1.7 }),
  pound: P({ r: -0.06, hr: -0.16, ax: 108, ay: 0, aw: 2, bx: -14, by: 14, bw: 1.4, lx: 12, ht: 1.7, jw: 0.8 }),
  sit: P({ y: -1, cr: 20, r: -0.06, hx: 8, hy: 16, hr: 0.5, ax: 98, ay: 88, aw: 0.2, bx: -96, by: 88, bw: -0.2, lx: 26, ht: 0.12, ey: 0.08, jw: 0.5 }),
  flinch: P({ x: -6, r: -0.22, hx: -6, hr: -0.3, ax: 78, ay: -10, aw: 1.4, bx: -100, by: 30, ht: 0.4, ey: 0.3 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, G = r.e.great, quake = q => ({ ...q, x: q.x + S(f * 1.9) * 1.6 });
  switch (r.st) {
    case 'slamPrep': return [u < 22 ? run(u, [[0, Q.stand], [18, Q.hoist]]) : quake(Q.hoist), 0.5];
    case 'slam': return [Q.smash, 0.8];
    case 'breathPrep': return [u > 16 ? quake(Q.inhale) : Q.inhale, 0.26];
    case 'breath': return [{ ...Q.exhale, x: S(f * 1.3) * 1.8, hy: Q.exhale.hy + S(f * 0.4) * 2 }, 0.55];
    case 'jets': return [t > 16 ? run(u, [[0, Q.lift], [7, Q.lift, late], [13, Q.palms], [44, Q.palms]]) : Q.lift, 0.6];
    case 'jumpPrep': return [Q.crouch, 0.34];
    case 'jump': return [r.e.vy < 0.6 ? Q.jump : Q.drop, 0.4];
    case 'rest': return [u < 6 && w.pst !== 'breath' ? Q.smash : { ...Q.slump, y: 0, hy: Q.slump.hy + S(f * 0.16) * 3, cr: Q.slump.cr + S(f * 0.16) * 2 }, 0.24];
    case 'Gprep': return [run(u, [[0, Q.stand], [12, Q.fold], [22, Q.fold, late], [30, Q.lift], [46, Q.lift]]), 0.5];
    case 'Gfire': { if (!G || G.t <= 0) return [Q.fold, 0.4]; const k = 106 - G.t; return [k < 50 ? (f % 24 < 12 ? Q.pound : { ...Q.pound, ax: 14, ay: 14, aw: -1.4, bx: -108, by: 0, bw: -2 }) : k < 68 ? quake(Q.lift) : k < 92 ? Q.palms : Q.stand, k > 66 && k < 74 ? 0.8 : 0.42]; }
  }
  const v = w.v, a = S(w.ph), b = C(w.ph); return [P({ y: -Math.abs(a) * 3 * v, r: a * 0.06 * v, cr: 3 + S(f * 0.07) * 1.4, la: Math.max(0, a) * 18 * v, lb: Math.max(0, -a) * 18 * v, ax: 90 - b * 12 * v, ay: 42 + S(f * 0.07) * 2 - Math.abs(b) * 5 * v, bx: -86 - b * 12 * v, by: 42 + S(f * 0.07 + 1) * 2, hr: S(f * 0.04) * 0.05, hy: S(f * 0.07) * 1.5, ht: 0.75 + 0.25 * S(f * 0.1) }), 0.34];
}
const iron = '#565c68';
function arm(g, sx, sy, x, y, a, near, ht) {
  const [kx, ky, hx, hy] = ik(sx, sy, x, y, 48, 46, x < sx - 4 || near && y > 60 ? 1 : -1), c = near ? '#565c68' : '#3c414c'; limb(g, c, [sx, sy, (sx + kx) / 2, (sy + ky) / 2, kx, ky], 13, 11, { lw: 2.3 }); ball(g, kx, ky, 11, near ? '#7a8290' : '#565c68', { lw: 1.4 }); limb(g, c, [kx, ky, hx, hy], 12, 13, { lw: 2.3 }); line(g, '#ff8a2a', 1.6 + ht * 0.6, lerp(kx, hx, 0.3), lerp(ky, hy, 0.3), lerp(kx, hx, 0.75), lerp(ky, hy, 0.75));
  O(g, near ? '#6c7482' : '#4c525e', sx, sy, 21, 19, 0.2, { hi: 0.5, lw: 2.5, rw: 3.4 }); for (let i = 0; i < 5; i++) ball(g, sx + C(i * 1.2 - 2.4) * 15, sy + S(i * 1.2 - 2.4) * 13, 2.2, '#b0b8c6', { lw: 0.7 });
  g.save(); g.translate(hx, hy); g.rotate(a); form(g, () => rr(g, -20, -17, 40, 34, 9), near ? '#666e7c' : '#484e5a', [-20, -17, 20, 17], { hi: 0.48, lw: 2.5, rw: 3.4 }); for (let i = 0; i < 4; i++) form(g, () => rr(g, -20 + i * 10, 8, 9, 15, 3.4), near ? '#545a66' : '#3a404a', [-20 + i * 10, 8, -11 + i * 10, 23], { lw: 1.7 }); add(g, () => glow(g, 0, -2, 14, '#ff6a1c', 0.4 * ht)); g.restore();
}
function foot(g, sgn, lx, up, hipX, hipY) { const x = sgn * (28 + lx), y = 100 - up; limb(g, '#42464f', [hipX, hipY, (hipX + x) / 2 + sgn * (6 + (100 - hipY - up < 26 ? 10 : 0)), (hipY + y - 8) / 2, x, y - 10], 15, 14, { lw: 2.4 }); form(g, () => rr(g, x - 23, y - 13, 48, 13, 4.4), '#343840', [x - 23, y - 13, x + 25, y], { lw: 2.2 }); for (let i = 0; i < 4; i++) { g.fillStyle = '#8a919e'; oval(g, x - 16 + i * 11, y - 6.4, 1.9); g.fill(); } }
export function golemBody(g, f, p) {
  const ht = p.ht + 0.14 * S(f * 0.23), rot = (x, y) => [C(p.r) * x - S(p.r) * (y - 72), 72 + p.cr + S(p.r) * x + C(p.r) * (y - 72)]; g.lineJoin = 'round'; g.translate(p.x, p.y); add(g, () => glow(g, 0, 20 + p.cr, 120, '#ff6a1c', 0.42 * ht));
  const [s1x, s1y] = rot(56, -24), [s2x, s2y] = rot(-56, -24), [h1x, h1y] = rot(22, 70), [h2x, h2y] = rot(-22, 70); arm(g, s2x, s2y, p.bx, p.by, p.bw, 0, ht); foot(g, -1, p.lx, p.lb, h2x, h2y); foot(g, 1, p.lx, p.la, h1x, h1y);
  g.save(); g.translate(0, 72 + p.cr); g.rotate(p.r); g.translate(0, -72);
  both(g, () => { for (let i = 0; i < 4; i++) { const t = (f * 0.011 + i / 4) % 1; puff(g, 52 + S(i * 2 + t * 4) * 8, -76 - t * 40, 6 + t * 13, ht > 1.2 ? '#6a4038' : '#3a2c30', 0.55 * (1 - t), i % 3); } form(g, () => rr(g, 40, -72, 20, 40, 3), '#3e424c', [40, -72, 60, -32], { lw: 2 }); form(g, () => rr(g, 36.5, -78, 27, 9, 3), '#6a5048', [36, -78, 64, -69], { lw: 1.8 }); add(g, () => glow(g, 50, -78, 15, '#ff8a2c', ht * 0.7)); });
  form(g, () => { g.beginPath(); g.moveTo(-52, -38); g.quadraticCurveTo(0, -56, 52, -38); g.lineTo(60, 26); g.quadraticCurveTo(54, 74, 32, 80); g.lineTo(-32, 80); g.quadraticCurveTo(-54, 74, -60, 26); g.closePath(); }, iron, [-60, -50, 60, 80], { hi: 0.42, lo: 0.6, lw: 2.8, rw: 4, tex: () => { for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? 'rgba(20,14,18,0.16)' : 'rgba(180,96,52,0.28)'; oval(g, S(i * 5.1) * 54, C(i * 3.7) * 50 + 14, 6 + i % 4 * 3, 3 + i % 3 * 2, i); g.fill(); } } });
  for (const a of [-26, 62]) { line(g, '#2c3038', 6, -57, a, 0, a - 11, 57, a); line(g, '#7c8492', 3, -56, a - 0.6, 0, a - 11.8, 56, a - 0.6); for (let i = -4; i <= 4; i++) ball(g, i * 12.6, a - 5.4 + i * i * 0.31, 2.3, '#a4acba', { lw: 0.8 }); }
  // 炉の口。熱がのぼると格子のすきまから火があふれる
  g.translate(5, 0); form(g, () => rr(g, -30, -9, 60, 52, 13), '#2a2024', [-30, -9, 30, 43], { lw: 2.6 }); g.save(); rr(g, -25, -4, 50, 42, 9); g.clip(); const q = clamp(ht), fg = g.createRadialGradient(0, 30, 3, 0, 20, 36); fg.addColorStop(0, q < 0.3 ? '#c8502c' : '#fff6c0'); fg.addColorStop(0.35, q < 0.3 ? '#7a2414' : '#ffb838'); fg.addColorStop(0.75, q < 0.3 ? '#3a100c' : '#f0501c'); fg.addColorStop(1, '#4a100a'); g.fillStyle = fg; g.fillRect(-26, -6, 52, 50); for (let i = -2; i <= 2; i++) flame(g, i * 11, 44, 20, 12 + 24 * Math.min(1.4, ht) + S(f * 0.2 + i) * 8, f + i * 23, ['#ff5a14', '#ffb02a', '#fff6c0']); g.restore();
  for (let i = -2; i <= 2; i++) { line(g, '#1c1418', 5, i * 10.6, -4, i * 10.6, 39); line(g, '#6a5a5c', 1.8, i * 10.6 - 0.8, -3, i * 10.6 - 0.8, 38); } add(g, () => glow(g, 0, 20, 48, '#ff9a30', 0.5 * ht)); if (ht > 1.25) for (let i = -1; i <= 1; i++) flame(g, i * 15, 2, 14, 22 + S(f * 0.3 + i * 2) * 7, f * 1.4 + i * 31, ['rgba(255,90,20,0.8)', '#ffb02a', '#fff6c0']); g.translate(-5, 0);
  for (const e of [[-46, 6, -40, 18, -50, 30], [46, -14, 52, 0, 42, 6], [38, 50, 48, 56, 44, 68], [-36, 52, -46, 62, -34, 72]]) { add(g, () => glow(g, e[2], e[3], 14, '#ff6a1c', 0.7 * ht)); line(g, '#ff8a2a', 1 + 1.8 * Math.min(1.2, ht), ...e); line(g, '#fff0a0', 1, ...e); }
  // 兜。あごが落ちると中の火が見える
  g.save(); g.translate(p.hx, -40 + p.hy); g.rotate(p.hr); g.translate(0, 40); const j = p.jw * 15; if (j > 1) { form(g, () => rr(g, -17, -48, 44, 18 + j, 6), '#2a1214', [-17, -48, 27, -28 + j], { lw: 2, rim: 0 }); add(g, () => glow(g, 8, -36 + j * 0.5, 13 + j, '#ffb040', 1.1 * Math.min(1.2, ht))); g.fillStyle = '#ffe08a'; oval(g, 8, -37 + j * 0.6, 13, j * 0.42); g.fill(); }
  form(g, () => { g.beginPath(); g.moveTo(-26, -42 + j * 0.8); g.quadraticCurveTo(4, -30 + j, 31, -42 + j); g.lineTo(28, -34 + j); g.quadraticCurveTo(6, -22 + j, -24, -33 + j * 0.8); g.closePath(); }, '#565e6c', [-26, -42, 31, -20 + j], { hi: 0.5, lw: 2.2 });
  form(g, () => { g.beginPath(); g.moveTo(-28, -42); g.lineTo(-30, -66); g.quadraticCurveTo(0, -94, 31, -66); g.lineTo(31, -44); g.quadraticCurveTo(4, -36, -28, -42); g.closePath(); }, '#6a7280', [-30, -88, 31, -38], { hi: 0.52, lw: 2.5, rw: 3.4 }); both(g, () => form(g, () => { g.beginPath(); g.moveTo(24, -68); g.quadraticCurveTo(45, -76, 42, -100); g.quadraticCurveTo(57, -78, 28, -54); g.closePath(); }, '#d0a24c', [22, -100, 52, -54], { hi: 0.6, lw: 2 }));
  form(g, () => rr(g, -18, -62, 47, 16, 6), '#1c1218', [-18, -62, 29, -46], { lw: 2, rim: 0 }); for (const [x, d] of [[-9, -1], [17, 1]]) if (p.ey > 0.2) { add(g, () => glow(g, x, -54, 19, '#ffb030', p.ey)); g.globalAlpha = clamp(p.ey); poly(g, [x - d * 7, -53, x + d * 8, -59, x + d * 8, -50, x - d * 5, -49.6]); g.fillStyle = '#ffe070'; g.fill(); g.globalAlpha = 1; } else line(g, '#8a5a3a', 2.6, x - 7, -54, x, -51, x + 7, -54); Y(g, '#d0a24c', [0, -94, 5, -106, 10, -94, 9, -62, 1, -62], { hi: 0.6, lw: 1.8 }); g.restore(); g.restore();
  arm(g, s1x, s1y, p.ax, p.ay, p.aw, 1, ht);
}
export const golem = sideRig({ base: Q.stand, body: golemBody, want, box: [400, 360, 200, 210], Z: 0.285, SC: 1.2, foot: 1, stun: (r, w, f) => ({ ...Q.sit, hr: 0.5 + S(f * 0.06) * 0.06, hy: 16 + S(f * 0.12) * 1.6 }), roar: Q.lift, flinch: Q.flinch, busy: r => r.st !== 'walk', rest: 'walk', hold: { jets: [n => run(n, [[0, Q.lift], [6, Q.lift], [16, Q.stand]]), 16] }, pace: 0.8, beat: 0, stride: 0.13, ghost: r => r.st === 'jump' });
export const POSES = Q; void quick; void stroke;
