// eaterbody.js — 闇喰らい。十一本の触手・まぶた・歯の輪・ひとみを別々に動かす（土台は rig.js）
import { css, glow, puff, oval, stroke } from './core/art.js';
import { form, Yf as Y, Of as O, limb, line, add } from './portraits.js';
import { S, C, TAU, clamp, late, quick, lerp, poser, run, sideRig } from './rig.js';
// x y r sx sy: 全身 / ex: 触手の長さ cv: 渦の巻き wv: うねり px py: 触手がそろってなびく向き wr: 目を抱きこむ / ld: まぶた mo: 歯の輪がしまる pu: ひとみ（1 ふつう） / gl: 光 lx ly: 見る先への足し
const BASE = { x: 0, y: 0, r: 0, sx: 1, sy: 1, ex: 1, cv: 0, wv: 1, px: 0, py: 0, wr: 0, ld: 0.08, mo: 0, pu: 1, gl: 0.5, lx: 0, ly: 0 }, P = poser(BASE);
const Q = {
  hover: P({}),
  wrap: P({ sx: 0.86, sy: 0.86, r: -0.5, ex: 0.9, cv: 0.4, wv: 0.3, wr: 1, ld: 1, mo: 1, gl: 0.9 }),
  unfurl: P({ sx: 1.06, sy: 1.06, r: 0.2, ex: 1.22, cv: -0.5, wv: 0.6, ld: 0, gl: 0.9 }),
  wind: P({ sx: 0.94, sy: 0.94, r: -0.7, ex: 0.78, cv: 1.7, wv: 0.2, ld: 0.3, mo: 0.6, pu: 0.8, gl: 1 }),
  fling: P({ sx: 1.08, sy: 1.08, r: 0.9, ex: 1.36, cv: -1.1, wv: 0.3, ld: 0, mo: -0.5, pu: 1.4, gl: 1.2 }),
  reach: P({ y: -12, sy: 1.06, ex: 1.1, py: -46, wv: 0.5, ld: 0, ly: -8, mo: -0.4, gl: 0.8 }),
  plunge: P({ y: 10, sx: 1.05, sy: 0.94, ex: 1.12, py: 66, wv: 0.35, ld: 0.3, ly: 9, mo: 0.4, gl: 1 }),
  focus: P({ sx: 0.92, sy: 0.92, ex: 0.62, cv: 0.9, wv: 0.25, ld: 0.56, mo: 0.8, pu: 0.4, gl: 1.2 }),
  blast: P({ x: -7, sx: 1.12, sy: 1.12, ex: 1.3, cv: -0.2, wv: 0.2, ld: 0, mo: -1, pu: 1.7, gl: 1.6 }),
  spent: P({ y: 8, sy: 0.95, ex: 1.05, py: 26, wv: 0.7, ld: 0.6, pu: 0.8, gl: 0.3 }),
  limp: P({ r: 0.4, sx: 0.94, sy: 1.06, ex: 1.12, py: -56, wv: 0.8, ld: 0.7, gl: 0.2 }),
  down: P({ y: 6, r: 0.24, sx: 1.08, sy: 0.88, ex: 0.94, py: 34, wv: 0.35, ld: 0.62, mo: -0.3, pu: 0.7, gl: 0.12 }),
  flinch: P({ x: -8, r: -0.3, sx: 0.92, ex: 0.8, wv: 1.6, ld: 0.9, gl: 0.3 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, sh = q => ({ ...q, x: q.x + S(f * 1.9) * 1.6 });
  switch (r.st) {
    case 'fadeOut': return [Q.wrap, 0.2];
    case 'fadeIn': return [t > 14 ? Q.wrap : t > 3 ? Q.unfurl : Q.hover, 0.34];
    case 'orbs': return [t > 4 ? { ...sh(Q.wind), r: -0.7 - u * 0.02 } : Q.fling, t > 4 ? 0.24 : 0.6];
    case 'tendrils': return [u < 9 ? Q.reach : u < 42 ? { ...sh(Q.plunge), py: 66 + S(f * 0.7) * 5 } : Q.hover, u < 9 ? 0.4 : 0.42];
    case 'beamPrep': return [t < 4 ? Q.blast : { ...(t < 26 ? sh(Q.focus) : Q.focus), ld: 0.3 + Math.min(1, u / 40) * 0.3 }, t < 4 ? 0.6 : 0.16];
    case 'Gprep': return [t > 14 ? { ...sh(Q.wrap), r: -0.5 - u * 0.03 } : Q.unfurl, 0.22];
    case 'Gbeam': return [t > 17 ? (t < 34 ? sh(Q.focus) : Q.focus) : t > 0 ? Q.blast : Q.spent, t > 17 ? 0.2 : 0.6];
    case 'Gsink': return [{ ...Q.limp, r: S(f * 0.2) * 0.4 }, 0.3];
  }
  const bl = f % 170 < 8 ? 1 : 0.08; return [P({ y: S(f * 0.06) * 4, r: S(f * 0.03) * 0.1, sx: 1 + S(f * 0.06) * 0.02, sy: 1 - S(f * 0.06) * 0.02, px: -w.lead * 20 * w.v, ld: bl }), 0.26];
}
function arms(g, f, p, hot, part) {
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.2, s = S(f * 0.05 + i * 1.7) * p.wv, s2 = S(f * 0.07 + i * 1.1) * p.wv, q = []; for (let j = 0; j < 7; j++) { const v = j / 6, R = 40 + j * 11 * p.ex, t = a + (s * 0.1 + s2 * 0.05 * j) * j * 0.32 + p.cv * v * v * 1.5, x0 = C(t) * R + p.px * v * v, y0 = S(t) * R * 0.96 + p.py * v * v * (1 + 0.3 * C(a) * C(a)), t1 = a + 0.4 + j * 0.24, R1 = 58 - j * 6.6; q.push(lerp(x0, C(t1) * R1, p.wr), lerp(y0, S(t1) * R1, p.wr)); }
    if (part === 0 ? p.wr > 0.55 : p.wr <= 0.55) continue; limb(g, i % 2 ? '#4a2a9c' : '#6a40c8', q, 11.5, 2.6, { hi: 0.46, lw: 2.2, rw: 3 }); if (i % 2 === 0) { const ex = q[12], ey = q[13], wk = (f + i * 47) % 190 < 8 || p.ld > 0.85; O(g, '#6a40c8', ex, ey, 7.6, 7.6, 0, { hi: 0.4, lw: 1.8 }); if (!wk) { O(g, '#fff6ff', ex, ey, 5, 5, 0, { hi: 0.8, lo: 0.3, lw: 1.1, rim: 0 }); g.fillStyle = hot ? '#ff3a5a' : '#8a2ee0'; oval(g, ex * 0.985, ey * 0.985, 2.6); g.fill(); } } add(g, () => { for (let j = 1; j < 5; j++) glow(g, q[j * 2], q[j * 2 + 1], 5.6 - j * 0.6, '#b48aff', 0.5 + p.gl * 0.3); }); for (let j = 1; j < 5; j++) { g.fillStyle = '#e0ccff'; oval(g, q[j * 2], q[j * 2 + 1], 2.4 - j * 0.34); g.fill(); } }
}
export function eaterBody(g, f, p, o = {}) {
  const hot = !!o.hot; g.lineJoin = 'round'; g.translate(p.x, p.y + 2); g.scale(1.13 * p.sx, 1.13 * p.sy); add(g, () => glow(g, 0, 0, 120, hot ? '#c03aff' : '#6a3aff', 0.3 + p.gl * 0.3)); for (let i = 0; i < 8; i++) { const t = (f * 0.008 + i / 8) % 1, a = i * 0.8 + t; puff(g, C(a) * (54 + t * 44), S(a) * (54 + t * 40), 16 + t * 16, '#180c30', 0.5 * (1 - t), i % 3); }
  g.save(); g.rotate(p.r); g.save(); arms(g, f, p, hot, 0); g.restore();
  O(g, '#2c1660', 0, 0, 57, 55, 0, { hi: 0.4, lo: 0.7, lw: 2.8, rw: 4.4, tex: () => { for (let i = 0; i < 24; i++) { const a = i * 0.262; line(g, 'rgba(150,100,255,0.22)', 2, C(a) * 40, S(a) * 40, C(a + 0.1) * 50, S(a + 0.1) * 50, C(a) * 60, S(a) * 60); } } });
  for (let i = 0; i < 14; i++) { const q = i / 14 * TAU + 0.1, k = i % 2 * 5 + p.gl * 4; Y(g, i % 2 ? '#8a5ae0' : '#5a34b0', [C(q - 0.1) * 53, S(q - 0.1) * 51, C(q + 0.02) * (64 + k), S(q + 0.02) * (62 + k), C(q + 0.1) * 53, S(q + 0.1) * 51], { hi: 0.5, lw: 1.5 }); }
  O(g, '#120620', 0, 0, 45, 43, 0, { lw: 2.4, rim: 0 }); g.restore();
  // 目玉（見る先は体の回りに引きずられない）
  O(g, '#f4f0ff', 0, 0, 31, 30, 0, { hi: 0.8, lo: 0.42, lw: 2.2, rim: 0, tex: () => { for (let i = 0; i < 12; i++) { const a = i * 0.52 + 0.2; line(g, hot ? 'rgba(230,40,90,0.7)' : 'rgba(190,60,140,0.5)', hot ? 1.5 : 1, C(a) * 31, S(a) * 30, C(a + 0.2) * 24, S(a + 0.2) * 23, C(a) * 19, S(a) * 18); } } });
  const lx = clamp((o.lx || 0) + p.lx, -11, 11), ly = clamp((o.ly || 0) + p.ly, -10, 10), R = 13 + 4 * Math.min(1.4, p.pu), ir = g.createRadialGradient(lx, ly, 2, lx, ly, R); ir.addColorStop(0, '#fff2a0'); ir.addColorStop(0.35, hot ? '#ffb04a' : '#ff9ad0'); ir.addColorStop(0.75, hot ? '#ff2a5a' : '#8a34e8'); ir.addColorStop(1, '#2a0c60'); oval(g, lx, ly, R); g.fillStyle = ir; g.fill(); stroke(g, '#1a0838', 1.8); for (let i = 0; i < 20; i++) { const a = i * 0.314; line(g, 'rgba(255,230,255,0.35)', 0.8, lx + C(a) * 7, ly + S(a) * 7, lx + C(a) * (R - 2), ly + S(a) * (R - 2)); }
  if (o.dz) { g.beginPath(); for (let i = 0; i < 22; i++) { const a = i * 0.72 + f * 0.1, q = i * 0.52; g[i ? 'lineTo' : 'moveTo'](lx + C(a) * q, ly + S(a) * q); } stroke(g, '#1a0838', 2.2); } else { oval(g, lx, ly, 3.4 * p.pu + S(f * 0.05) * 0.5, 11.4 * Math.min(1.2, 0.5 + p.pu * 0.5)); g.fillStyle = '#0c0418'; g.fill(); } g.fillStyle = 'rgba(255,255,255,0.95)'; oval(g, lx - 6, ly - 8, 4, 3, -0.5); g.fill(); oval(g, lx + 6, ly + 7, 1.7); g.fill(); if (hot) add(g, () => glow(g, lx, ly, 20 + p.gl * 14, '#ff5a8a', 0.4 * p.gl));
  // まぶた（上と下から閉じる）
  const k = clamp(p.ld), top = lerp(-31, 5, k), bot = lerp(30, 5, k * k); g.save(); oval(g, 0, 0, 34, 33); g.clip(); form(g, () => { g.beginPath(); g.moveTo(-40, -44); g.lineTo(40, -44); g.lineTo(37, -10 + k * 12); g.quadraticCurveTo(0, top * 1.5 - 4 + k * 10, -37, -10 + k * 12); g.closePath(); }, '#4a2a9c', [-38, -40, 38, 4], { lw: 2.4 }); if (k > 0.2) form(g, () => { g.beginPath(); g.moveTo(-40, 44); g.lineTo(40, 44); g.lineTo(37, 14 - k * 9); g.quadraticCurveTo(0, bot * 1.5 - 4 + k * 3, -37, 14 - k * 9); g.closePath(); }, '#3c2284', [-38, 4, 38, 40], { lw: 2.4 }); g.restore();
  // 歯の輪: しまると目を守る
  g.save(); g.rotate(p.r + f * 0.004); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = 0.13, r1 = 46, r0 = 34 + (i % 2) * 4 - p.mo * 7 + S(f * 0.1 + i) * 1.6; Y(g, '#f2ead8', [C(a - w) * r1, S(a - w) * r1 * 0.96, C(a) * r0, S(a) * r0 * 0.96, C(a + w) * r1, S(a + w) * r1 * 0.96], { hi: 0.5, lo: 0.35, lw: 1.4, rim: 0 }); } g.restore();
  g.save(); g.rotate(p.r); arms(g, f, p, hot, 1); g.restore(); void css;
}
export const eater = sideRig({ base: Q.hover, body: eaterBody, want, box: [380, 380, 190, 190], Z: 0.315, SC: 1.15, foot: 13, turn: () => 1, stun: (r, w, f) => ({ ...Q.down, r: 0.24 + S(f * 0.06) * 0.08 }), roar: Q.blast, flinch: Q.flinch, busy: r => r.st !== 'hover', rest: 'hover', hold: { orbs: [n => run(n, [[0, Q.fling], [9, Q.fling, quick], [24, Q.hover]]), 24], beamPrep: [n => run(n, [[0, Q.blast], [14, Q.blast, late], [22, Q.spent], [44, Q.spent], [56, Q.hover]]), 56] }, pace: 1.5, opt: (r, w) => { const s = r.s, b = r.e, x = s && s.p ? clamp((s.p.x - r.x) / 120, -1, 1) * 9 : 0, y = s && s.p ? clamp((s.p.y - (r.y - 18)) / 120, -1, 1) * 8 : 0; w.ex = (w.ex || 0) + (x - (w.ex || 0)) * 0.2; w.ey = (w.ey || 0) + (y - (w.ey || 0)) * 0.2; return { lx: w.ex, ly: w.ey, dz: !!b.broken, hot: r.st === 'beamPrep' || r.st[0] === 'G' || w.pst === 'beamPrep' && w.hold > 30 }; } });
export const POSES = Q;
