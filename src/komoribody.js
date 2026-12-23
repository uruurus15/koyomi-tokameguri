// komoribody.js — やまびこ蝙蝠。羽は肩・ひじ・手首・三本の指、ほかに首・耳・足・のどの鐘を別々に動かす（土台は rig.js）
import { glow, oval, stroke } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, TAU, clamp, late, quick, lerp, poser, run, makeRig } from './rig.js';
import { span } from './games/horiba/komori.js';
// x y r: 全身（まわる軸は胴のまんなか） / wu wd: 羽の上げ（左右の差は wd） sp: 指のひらき fo: 羽で体をつつむ / hy hr hs: 首 ea: 耳のたおれ / lg: 足（1 で前へ突きだす・-1 で後ろへ流す） / bl: 鐘のゆれ ey: 目 m: 口 ch: 胸のふくらみ
const BASE = { x: 0, y: 0, r: 0, wu: 0, wd: 0, sp: 1, fo: 0, hx: 0, hy: 0, hr: 0, ea: 0, lg: 0, bl: 0, ey: 1, m: 0, ch: 0 }, P = poser(BASE);
const Q = {
  fly: P({}),
  hang: P({ r: PI, fo: 1, sp: 0.4, ey: 1, hy: -4 }),
  peek: P({ r: PI + 0.14, fo: 0.72, sp: 0.6, hy: -10, hr: -0.24, ea: -0.1 }),
  rattle: P({ r: PI, wu: 0.5, sp: 1.3, hy: -8, ea: -0.2, m: 0.8, bl: 0.6 }),
  drop: P({ r: 0.5, wu: 0.75, sp: 0.7, hx: 10, hy: 6, hr: -0.4, ea: 0.3, lg: -0.4, ey: 0.7 }),
  coil: P({ y: -10, r: 0.72, wu: 1.05, sp: 0.5, hx: 12, hy: 8, hr: -0.55, ea: 0.5, lg: 0.4, ey: 0.6, m: 0.3 }),
  dive: P({ r: 0.95, wu: 0.66, sp: 0.3, hx: 10, hy: 2, hr: -0.7, ea: 0.9, lg: -1, m: 0.4, bl: 0.7 }),
  claw: P({ y: 4, r: -0.24, wu: 0.5, sp: 1.5, hx: 8, hy: 4, hr: 0.2, ea: 0.3, lg: 1, m: 1, bl: -0.7 }),
  climb: P({ r: -0.62, wu: -0.1, sp: 1.2, hx: 6, hy: -4, hr: 0.4, ea: 0.6, lg: -0.8, bl: -0.5 }),
  inhale: P({ y: -6, r: -0.24, wu: 0.55, sp: 0.9, hx: -4, hy: -8, hr: -0.34, ea: 0.3, ch: 1, ey: 0.3, bl: -0.3 }),
  shout: P({ x: 8, r: 0.22, wu: -0.35, sp: 1.35, hx: 14, hy: 2, hr: 0.06, ea: -0.3, ch: -0.3, m: 1, ey: 0.3, bl: 0.9 }),
  fall: P({ r: -1, wu: 1.1, sp: 0.7, hy: 2, hr: -0.4, ea: 0.7, lg: 0.5, ey: 0, m: 0.7, bl: -0.8 }),
  dizzy: P({ y: 13, r: 0, wu: -0.55, sp: 1.3, hy: 8, hr: 0, ea: 0.8, lg: 1, ey: 0, m: 0.2 }),
  bump: P({ x: -10, r: -0.7, wu: 0.8, sp: 1.2, hr: 0.4, ea: 0.6, lg: 1, ey: 0, m: 0.8, bl: 1 }),
};
function want(r, w, f) {
  const u = f - w.t0, t = r.t, b = r.e, fl = (k, a = 0.5) => S(f * k) * a, sh = (q, k = 1.4) => ({ ...q, x: q.x + S(f * 1.9) * k });
  switch (r.st) {
    case 'come': return [{ ...Q.fly, wu: fl(0.5, 0.6), lg: -0.4 }, 0.4];
    case 'hang': return [u % 150 > 96 && u % 150 < 134 ? Q.peek : { ...Q.hang, r: PI + S(f * 0.05) * 0.05, hr: S(f * 0.04) * 0.06 }, 0.2];
    case 'dropPrep': return [t > 14 ? { ...Q.drop, wu: 0.75 + fl(0.34, 0.22) } : sh(Q.coil), 0.26];
    case 'echoPrep': return [{ ...Q.inhale, wu: 0.4 + fl(0.24, 0.3), ch: Math.min(1, u / 24) }, 0.24];
    case 'sing': { const c = (t % 20 + 20 - 6) % 20, a = 20 - c; return a < 9 && t > 0 ? [Q.shout, 0.6] : [{ ...Q.inhale, ch: 0.8 }, 0.3]; }
    case 'shake': return [{ ...Q.rattle, r: PI + S(f * 0.9) * 0.16, wu: 0.5 + S(f * 0.45) * 0.4, hr: S(f * 0.9 + 1) * 0.2, bl: S(f * 0.9 + 2) }, 0.5];
    case 'rush': { const k = b.k || 0; return k < 0.34 ? [{ ...Q.dive, r: 1.05 - k * 1.6 }, 0.5] : k < 0.62 ? [Q.claw, 0.36] : [{ ...Q.climb, wu: fl(0.62, 0.75), sp: 1.1 + C(f * 0.62) * 0.3 }, 0.42]; }
    case 'fall': return [{ ...Q.fall, r: Q.fall.r + S(f * 0.5) * 0.2, wu: 1.1 + S(f * 0.8) * 0.12 }, 0.4];
    case 'dizzy': return [u < 5 ? { ...Q.dizzy, y: 20, wu: -0.8 } : { ...Q.dizzy, r: S(f * 0.07) * 0.07, hr: S(f * 0.07 + 1) * 0.2, hx: C(f * 0.07) * 4, bl: S(f * 0.07) * 0.4 }, 0.34];
    case 'flee': return [u < 10 ? Q.bump : { ...Q.fly, wu: fl(0.6, 0.7), r: -0.2, lg: 0.4, ea: 0.3 }, 0.4];
  }
  return [{ ...Q.fly, wu: fl(0.34, 0.55), y: -S(f * 0.34 - 0.8) * 5, sp: 1 + C(f * 0.34) * 0.2, r: 0.16 * w.lead + S(f * 0.05) * 0.04, lg: -0.5 * w.v, hr: -0.1 * w.lead, bl: S(f * 0.34 + 1) * 0.3 }, 0.4];
}
const FUR = '#6a54a6', DK = '#42336e', MEM = '#8a4a8e';
function wing(g, q, p, f) {
  const u = p.wu + p.wd * q, fo = clamp(p.fo), sx = 24, sy = -4, ex = sx + S(0.56 + u * 0.5) * 38, ey = sy - C(0.56 + u * 0.5) * 38 + Math.max(0, -u) * 24, a2 = 1.02 - u * 0.9, wx = lerp(ex + S(a2) * 34, 40, fo), wy = lerp(ey - C(a2) * 34, -20, fo), kx = lerp(ex, 32, fo), ky = lerp(ey, -14, fo), T = [[1.07, 64], [1.42, 80], [1.72, 92]].map(([a, L], i) => { const an = lerp(1.44 + (a - 1.44) * p.sp - u * 0.72, 1.5 + i * 0.17, fo), l = lerp(L * (0.9 + p.sp * 0.1), 92 - i * 4, fo); return [wx + C(an) * l + S(f * 0.3 + i) * 1.2, wy + S(an) * l]; }), hip = [lerp(2, 6, fo), lerp(38, -8, fo)], mid = (a, b, k, d) => [lerp(a[0], b[0], 0.5) - (b[1] - a[1]) * d * k, lerp(a[1], b[1], 0.5) + (b[0] - a[0]) * d * k];
  g.save(); g.scale(q, 1); const path = () => { g.beginPath(); g.moveTo(lerp(20, 14, fo), lerp(-14, -16, fo)); g.lineTo(kx, ky); g.lineTo(wx, wy); g.quadraticCurveTo(...mid([wx, wy], T[0], 1, -0.12), ...T[0]); g.quadraticCurveTo(...mid(T[0], T[1], 1, 0.34), ...T[1]); g.quadraticCurveTo(...mid(T[1], T[2], 1, 0.34), ...T[2]); g.quadraticCurveTo(...mid(T[2], hip, 1, 0.26), ...hip); g.closePath(); }, xs = [wx, kx, 0, ...T.map(o => o[0])], ys = [wy, ky, ...T.map(o => o[1]), hip[1]];
  form(g, path, q > 0 ? MEM : '#7c4082', [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], { hi: 0.42, lo: 0.46, lw: 2.6, rw: 3.4, tex: () => { for (const o of T) line(g, 'rgba(255,190,230,0.32)', 6, wx, wy + 4, (wx + o[0]) / 2 + 3, (wy + o[1]) / 2, ...o); } });
  for (const o of T) limb(g, DK, [wx, wy, (wx + o[0]) / 2 + 5 * (1 - fo), (wy + o[1]) / 2, ...o], 2.8, 1.2, { lw: 1.4 }); limb(g, FUR, [sx, sy, kx, ky, wx, wy], 6.4, 3.4, { lw: 2.2 }); Y(g, '#f4e6c4', [wx - 3, wy - 1, wx, wy - 15, wx + 5, wy - 2], { lw: 1.4, rim: 0 }); g.restore();
}
export function komoriBody(g, f, p) {
  g.lineJoin = 'round'; g.translate(p.x, 14 + p.y); g.rotate(p.r); g.translate(0, -14); const b = S(f * 0.07) * 1.6, ch = p.ch; add(g, () => glow(g, 0, -4, 110, p.m > 0.7 ? '#ff9ad8' : '#8a6aff', 0.3)); const front = p.fo > 0.5; if (!front) { wing(g, -1, p, f); wing(g, 1, p, f); }
  both(g, q => { const l = p.lg, kx = 17 + Math.max(0, l) * 10, ky = lerp(74, l > 0 ? 66 : 72, Math.abs(l)), fx = 15 + (l > 0 ? l * 13 : l * 2), fy = lerp(86, l > 0 ? 78 : 92, Math.abs(l)) + S(f * 0.1 + q) * 1; limb(g, DK, [13, 58, kx, ky, fx, fy], 5, 3.6, { lw: 2 }); for (let i = -1; i < 2; i++) limb(g, '#f0dcb0', [fx + i * 3, fy, fx + i * (7 + Math.max(0, l) * 4), fy + 6, fx - 1 + i * (9 + Math.max(0, l) * 3), fy + 11], 2.6, 1, { lw: 1.3 }); });
  const W = 36 + ch * 6, H = 43 + ch * 2; form(g, () => { g.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * TAU - 1.57, z = i % 2 ? 1.07 : 0.98, x = C(a) * W * z, y = 24 + b - ch * 3 + S(a) * H * z; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }, FUR, [-W, -20, W, 68], { hi: 0.5, lo: 0.44, lw: 2.6, rw: 3.8, tex: () => { g.fillStyle = 'rgba(214,190,255,0.7)'; oval(g, 0, 32 + b, 21 + ch * 5, 29); g.fill(); for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 13, y = 20 + b + Math.floor(i / 3) * 13; line(g, 'rgba(90,64,150,0.5)', 1.6, x, y, x + 3, y + 5, x + 6, y); } } });
  if (front) { wing(g, 1, p, f); wing(g, -1, p, f); }
  for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; O(g, i % 2 ? '#fff2d4' : '#f2dcae', t * (30 + ch * 4), -11 + b + (1 - t * t) * 9, 9.4, 8.4, 0, { lw: 1.8, hi: 0.6, lo: 0.25, rim: 0.3 }); }
  g.save(); g.translate(0, 6 + b); g.rotate(S(f * 0.1) * 0.12 + p.bl * 0.8); B(g, '#ffc83c', [-5, 0, -9, 13, -13, 20, 0, 23, 13, 20, 9, 13, 5, 0], { lw: 1.9, hi: 0.65 }); line(g, '#a86a10', 1.6, -9, 14, 0, 16, 9, 14); O(g, '#8a4a10', -p.bl * 5, 23, 4, 3.6, 0, { lw: 1.3, rim: 0 }); O(g, '#c84a5a', 0, -1, 6, 3.6, 0, { lw: 1.4, rim: 0 }); g.restore();
  // 頭
  g.save(); g.translate(p.hx, -16 + p.hy); g.rotate(p.hr); g.translate(0, 16); const hy = -40 + b; both(g, q => { const e = S(f * 0.09 + q) * 0.04; g.save(); g.translate(20, hy - 16); g.rotate(0.2 + p.ea * 0.8 + e); B(g, FUR, [-14, 8, -13, -18, 2, -46, 18, -20, 17, 8], { lw: 2.5, hi: 0.5 }); B(g, '#f0a0b8', [-7, 4, -7, -16, 2, -34, 11, -16, 10, 4], { lw: 1.4, hi: 0.5, lo: 0.3 }); g.restore(); });
  form(g, () => { g.beginPath(); g.ellipse(0, hy, 38, 30, 0, 0, TAU); g.closePath(); }, FUR, [-38, hy - 30, 38, hy + 30], { hi: 0.56, lo: 0.4, lw: 2.8, rw: 4 }); B(g, '#e6d6ff', [-27, hy + 4, -19, hy - 11, 0, hy - 5, 19, hy - 11, 27, hy + 4, 18, hy + 20, 0, hy + 24, -18, hy + 20], { lw: 1.6, hi: 0.4, lo: 0.2 }); for (const [x, a] of [[-5, -0.4], [1, 0], [7, 0.4]]) { g.save(); g.translate(x, hy - 28); g.rotate(a); B(g, DK, [-4, 5, -1, -11, 5, 5], { lw: 1.5 }); g.restore(); }
  B(g, '#c86a8e', [-6, hy + 2, 0, hy - 3, 6, hy + 2, 3, hy + 6, -3, hy + 6], { lw: 1.5, hi: 0.5 }); g.fillStyle = 'rgba(255,110,150,0.45)'; for (const s of [-1, 1]) { oval(g, s * 22, hy + 9, 6, 3.6); g.fill(); }
  if (p.ey < 0.16) both(g, () => { g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.5 + f * 0.12, r = i * 0.24; g[i ? 'lineTo' : 'moveTo'](14 + C(a) * r, hy - 2 + S(a) * r); } stroke(g, '#2a1a44', 1.8); });
  else if (p.ey < 0.45) both(g, () => { g.beginPath(); g.arc(14, hy + 1, 6, 3.5, 5.95); stroke(g, '#2a1a44', 2.6); line(g, DK, 2.4, 7, hy - 12, 14, hy - 15, 21, hy - 11); });
  else { const d = (1 - p.ey) * 6; both(g, () => { O(g, '#ffe080', 14, hy - 2, 6.2, 5.4, 0, { lw: 1.8, hi: 0.5, rim: 0 }); O(g, '#2a1430', 13.4, hy - 1.6, 2.6, 3.8, 0, { lw: 0.4, hi: 0.1, rim: 0 }); line(g, '#2a1a44', 3, 6, hy - 6 + d, 14, hy - 9.4 + d * 0.6, 22, hy - 5 - d * 0.5); }); for (const x of [-15, 12]) { g.fillStyle = '#fff'; oval(g, x, hy - 3.4, 1.4); g.fill(); } }
  if (p.m > 0.25) { const o = 2 + p.m * 7 + S(f * 0.5) * p.m; O(g, '#7a1c3a', 0, hy + 14 + p.m * 2, 6 + p.m * 4, o, 0, { lw: 1.9, rim: 0 }); O(g, '#ff8aa0', 0, hy + 15 + o * 0.45, 5.4, o * 0.4, 0, { lw: 0, rim: 0 }); both(g, () => Y(g, '#ffffff', [3, hy + 16 - o * 0.9, 7, hy + 16 - o * 0.7, 5, hy + 15], { lw: 0.9, rim: 0 })); } else { g.beginPath(); g.moveTo(-9, hy + 12); g.quadraticCurveTo(0, hy + 18, 9, hy + 12); stroke(g, '#5a2a50', 2); both(g, () => Y(g, '#ffffff', [4, hy + 13.6, 8, hy + 12.6, 6.6, hy + 19], { lw: 1, rim: 0 })); } g.restore();
}
export const komori = makeRig({ base: Q.fly, body: komoriBody, want, box: [420, 420, 210, 200], Z: 0.2, SC: 0.9, foot: 17, pace: 1.5, rest: 'hang', turn: r => r.e.face || 1, stun: Q.dizzy, read: (b, s) => ({ x: b.x, y: b.y, st: b.st === 'wait' ? (b.goal === null && b.y < span(s).C + 20 ? 'hang' : 'fly') : b.st === 'tell' ? b.kind + 'Prep' : b.st, t: b.t, ph: 1, stun: false, flash: s.f < (b.whiteT || 0) ? 6 : 0 }), hold: { rush: [n => run(n, [[0, Q.climb], [6, { ...Q.fly, wu: 0.8 }, quick], [16, Q.hang]]), 16] } });
export const POSES = Q; void late;
