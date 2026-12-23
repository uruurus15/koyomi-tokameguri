// gashabody.js — がしゃ髑髏。頭蓋・あご・あばら・両腕・指を別々に動かす（土台は rig.js）
import { css, glow, puff, rr, oval, poly, stroke, flame, ball } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, clamp, sm, late, quick, lerp, poser, run, ik, makeRig } from './rig.js';
// x y sy r: 全身（地面から生えた腰は動かさない） / kx ky kr: 頭蓋 / m: あごのひらき / 手 [ax ay ah af] 打つ側、[bx by bh bf] 反対側: 位置・向き（0 が上）・指のにぎり 0〜1 / rb: あばらのひらき / e: 目の火
const BASE = { x: 0, y: 0, sy: 1, r: 0, kx: 0, ky: 0, kr: 0, m: 0.1, ax: 112, ay: 30, ah: 0.5, af: 0.35, bx: 112, by: 30, bh: 0.5, bf: 0.35, rb: 0, e: 1 }, P = poser(BASE);
const Q = {
  loom: P({}),
  // 踏み: 片手を高くふりあげ、身をあずけて地へ叩きつける
  raise: P({ r: -0.16, kx: -8, kr: 0.12, ky: -4, ax: 74, ay: -142, ah: 0.15, af: 0, bx: 118, by: 88, bh: 2.2, bf: 0.2, m: 0.35, sy: 1.05, e: 1.3 }),
  slam: P({ r: 0.26, kx: 14, ky: 12, kr: -0.14, ax: 126, ay: 96, ah: 2.3, af: 0, bx: 92, by: -34, bh: -0.5, bf: 0.5, m: 0.9, sy: 0.92 }),
  // 片なぎ: 腕を胸の前へ巻きこみ → 外へ大きく払う
  wind: P({ r: -0.24, kx: -12, kr: 0.22, ax: -74, ay: 14, ah: -1.7, af: 0.1, bx: 100, by: 74, bh: 1.8, bf: 0.5, m: 0.2, rb: -0.4, e: 1.3 }),
  swipe: P({ r: 0.22, kx: 12, kr: -0.06, ax: 178, ay: 6, ah: 1.5, af: 0, bx: 86, by: 40, bh: 0.3, bf: 0.7, m: 1, rb: 0.5 }),
  // 骨の雨: 両手で地をかきあつめ → 天へほうりあげる
  dig: P({ r: 0.05, kx: 4, ky: 18, kr: 0.1, ax: 62, ay: 98, ah: 2.9, af: 0.8, bx: 62, by: 98, bh: 2.9, bf: 0.8, sy: 0.9, m: 0.1, rb: -0.5 }),
  fling: P({ kx: 0, ky: -10, kr: -0.24, ax: 104, ay: -132, ah: 0.35, af: 0, bx: 104, by: -132, bh: 0.35, bf: 0, sy: 1.08, m: 1, rb: 0.7, e: 1.4 }),
  // 呼ぶ: 胸の前で骨の手を合わせ、あごを鳴らす
  pray: P({ kx: 0, ky: 6, kr: 0.02, ax: 13, ay: 44, ah: -0.12, af: 0, bx: 13, by: 44, bh: -0.12, bf: 0, m: 0.1, rb: -0.3, e: 0.4 }),
  chatter: P({ kx: 0, ky: -2, ax: 14, ay: 38, ah: -0.12, af: 0, bx: 14, by: 38, bh: -0.12, bf: 0, m: 0.8, rb: 0.2, e: 1.5 }),
  // 怒りの大なぎ: 両腕をひろげて立ちあがる
  tower: P({ r: 0, ky: -14, kr: -0.1, ax: 150, ay: -96, ah: 0.7, af: 0.1, bx: 150, by: -96, bh: 0.7, bf: 0.1, sy: 1.14, m: 1, rb: 0.8, e: 1.5 }),
  cross: P({ r: -0.2, ky: 4, kr: 0.12, ax: -60, ay: -20, ah: -1.4, af: 0.1, bx: 166, by: -20, bh: 1.3, bf: 0, m: 0.9, rb: 0.2, e: 1.5 }),
  roar: P({ ky: -10, kr: -0.18, ax: 140, ay: -40, ah: 0.8, af: 0.55, bx: 140, by: -40, bh: 0.8, bf: 0.55, m: 1.1, sy: 1.06, rb: 0.8, e: 1.5 }),
  flinch: P({ r: -0.14, kx: -10, kr: -0.3, ax: 96, ay: 64, ah: 1, af: 0.8, bx: 120, by: 80, bh: 1.6, bf: 0.5, m: 0.6, e: 0.3 }),
  down: P({ r: 0.06, kx: 24, ky: 30, kr: 0.46, ax: 120, ay: 99, ah: 1.7, af: 0.3, bx: 116, by: 99, bh: 1.7, bf: 0.3, sy: 0.86, m: 0.95, rb: 0.3, e: 0.12 }),
};
function want(r, w, f) {
  const t = r.t, z = r.e.waza; if (r.st === 'act') {
    if (z === '踏み') return [run(t, [[0, Q.loom], [18, Q.raise], [44, Q.raise, late], [51, Q.slam], [62, Q.slam]]), 0.66];
    if (z === '片なぎ') { const q = run(t, [[0, Q.loom], [20, Q.wind], [51, Q.wind, late], [59, Q.swipe], [62, Q.swipe]]); return [t > 24 && t < 52 ? { ...q, x: S(f * 1.9) * 1.5 } : q, 0.66]; }
    if (z === '大なぎ') return [run(t, [[0, Q.loom], [14, Q.tower], [30, Q.cross], [42, Q.cross, late], [50, Q.swipe], [62, Q.tower]]), 0.62];
    if (z === '骨の雨') return [run(t, [[0, Q.loom], [14, Q.dig], [26, Q.dig, late], [33, Q.fling], [50, Q.fling], [62, Q.loom]]), 0.64];
    if (z === '呼ぶ') { const q = run(t, [[0, Q.loom], [14, Q.pray], [20, Q.pray], [24, Q.chatter], [52, Q.chatter], [62, Q.loom]]); return [t > 22 && t < 54 ? { ...q, m: 0.35 + 0.55 * Math.abs(S(t * 0.62)), y: S(t * 1.24) } : q, 0.7]; }
  }
  // 這いよる: 両手を交ごに前へつき、腰の骨をひきずる。止まっているときは肩で息をする
  const v = clamp(w.v * 1.4), a = S(w.ph), b = C(w.ph), up = q => Math.max(0, q) * 46 * v, br = S(f * 0.045); return [P({ r: a * 0.09 * v, ky: br * 2 + Math.abs(b) * 5 * v, kr: -a * 0.07 * v + br * 0.02, kx: 4 * w.lead * v, ax: 112 + b * 20 * v, ay: lerp(26 + br * 5, 96, v) - up(a), ah: lerp(0.45, 1.75, v) - up(a) * 0.012, af: lerp(0.4 + br * 0.12, 0.25, v), bx: 112 - b * 20 * v, by: lerp(30 - br * 5, 96, v) - up(-a), bh: lerp(0.45, 1.75, v) - up(-a) * 0.012, bf: lerp(0.4 - br * 0.12, 0.25, v), rb: br * 0.25, m: 0.08 + 0.06 * br }), 0.3];
}
const bone = '#e6dcc2', shade = '#d2c7a8';
function hand(g, x, y, a, fist, z = 1.18) { // 手のひらと五本の指。にぎると二つめの節から内へまがる
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); O(g, shade, 0, 10, 6.4, 6, 0, { lw: 1.8 }); O(g, bone, 0, -1, 12, 11, 0, { lw: 2 }); for (const q of [-5, 0, 5]) line(g, 'rgba(90,76,54,0.5)', 1.2, q * 0.5, 5, q, -8);
  for (let i = 0; i < 5; i++) { const a0 = i === 4 ? 0.36 : -2.42 + i * 0.44, cu = fist * (i === 4 ? -1.5 : a0 < -PI / 2 ? 1.9 : -1.9), l = i === 4 ? 10 : 14, x0 = C(a0) * 10.5, y0 = -1 + S(a0) * 10, x1 = x0 + C(a0 + cu * 0.3) * l, y1 = y0 + S(a0 + cu * 0.3) * l, a2 = a0 + cu * 0.85, x2 = x1 + C(a2) * l * 0.92, y2 = y1 + S(a2) * l * 0.92; limb(g, bone, [x0, y0, x1, y1], 3.8, 3.2, { lw: 1.7 }); limb(g, bone, [x1, y1, x2, y2], 3.2, 1.1, { lw: 1.7 }); O(g, bone, x1, y1, 4, 3.8, 0, { lw: 1.4 }); } g.restore();
}
function arm(g, x, y, a, fist) { // 肩 (44,18) から。二本の長い骨と肘の玉
  const [jx, jy, ex, ey] = ik(46, 18, x, y, 64, 68, y > 60 || x < 30 ? -1 : 1); limb(g, shade, [46, 18, (46 + jx) / 2, (18 + jy) / 2, jx, jy], 8, 6.4, { lw: 2.2 }); for (const o of [-2.6, 2.6]) { const n = Math.atan2(ey - jy, ex - jx); limb(g, bone, [jx - S(n) * o, jy + C(n) * o, ex - S(n) * o, ey + C(n) * o], 3.6, 3.6, { lw: 1.7, rw: 1.4 }); } O(g, bone, jx, jy, 8.8, 8.4, 0, { lw: 2 }); hand(g, ex, ey, a, fist);
}
const sode = g => { O(g, bone, 45, 17, 10, 9, 0, { lw: 2 }); for (let j = 3; j >= 0; j--) form(g, () => { g.beginPath(); g.moveTo(34 + j * 2.4, 2 + j * 7); g.quadraticCurveTo(52 + j * 3, -4 + j * 7, 66 + j * 2, 8 + j * 7); g.lineTo(64 + j * 2, 18 + j * 7); g.quadraticCurveTo(50 + j * 2, 6 + j * 7, 33 + j * 2.4, 12 + j * 7); g.closePath(); }, j % 2 ? '#8a2a30' : '#3a3048', [32, 0, 72, 40], { hi: 0.44, lw: 1.8 }); }; // 大袖
function skull(g, f, p, E, red) {
  const m = clamp(p.m, 0, 1.2) * 20; g.save(); g.translate(p.kx, p.ky + 2); g.rotate(p.kr); g.translate(0, -2);
  g.fillStyle = '#0e0812'; rr(g, -28, -14, 56, 14 + m, 6); g.fill(); form(g, () => { g.beginPath(); g.moveTo(-36, -18); g.lineTo(-28, -16); g.quadraticCurveTo(-27, 2 + m, -20, 3 + m); g.lineTo(20, 3 + m); g.quadraticCurveTo(27, 2 + m, 28, -16); g.lineTo(36, -18); g.quadraticCurveTo(36, 15 + m, 21, 19 + m); g.quadraticCurveTo(0, 24 + m, -21, 19 + m); g.quadraticCurveTo(-36, 15 + m, -36, -18); g.closePath(); }, '#cfc4a4', [-36, -16, 36, 22 + m], { lw: 2.4 }); for (let i = -3; i <= 3; i++) form(g, () => rr(g, i * 5.9 - 2.8, -4 + m, 5.6, 9, 1.8), '#f6efdc', [i * 5.9 - 3, -4 + m, i * 5.9 + 3, 5 + m], { lw: 1.2, rim: 0 });
  form(g, () => { g.beginPath(); g.moveTo(-37, -12); g.quadraticCurveTo(-60, -28, -55, -60); g.bezierCurveTo(-48, -98, 48, -98, 55, -60); g.quadraticCurveTo(60, -28, 37, -12); g.quadraticCurveTo(31, -4, 22, -7); g.lineTo(-22, -7); g.quadraticCurveTo(-31, -4, -37, -12); g.closePath(); }, bone, [-58, -94, 58, -4], { hi: 0.6, lo: 0.5, lw: 2.8, rw: 4.4, tex: () => { for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(120,98,64,0.2)'; oval(g, S(i * 2.7) * 50, -46 + C(i * 4.1) * 40, 5 + i % 4 * 2, 3 + i % 3 * 2, i); g.fill(); } } });
  for (let i = -4; i <= 4; i++) form(g, () => rr(g, i * 5.9 - 2.8, -10, 5.6, 10, 1.8), '#fbf6e6', [i * 5.9 - 3, -10, i * 5.9 + 3, 0], { lw: 1.2, rim: 0 }); line(g, '#5a4c36', 2.6, 18, -88, 25, -70, 16, -60, 30, -48, 28, -40); line(g, '#5a4c36', 1.6, -40, -76, -34, -66, -42, -60);
  both(g, q => { B(g, '#0c0610', [9, -28, 12, -50, 30, -56, 45, -42, 40, -24, 22, -19], { rim: 0, lw: 2.2 }); add(g, () => glow(g, 26, -37, 34 * Math.min(1.2, p.e), E, clamp(0.8 * p.e))); if (p.e > 0.25) flame(g, 26, -25, 17 * Math.min(1.15, 0.5 + p.e * 0.5), 29 * p.e, f + q * 40, red ? ['#c01c10', '#ff7a4a', '#fff0d0'] : ['#1c6ae0', '#66ccff', '#ffffff']); B(g, '#d6ccb0', [6, -52, 26, -64, 50, -50, 47, -42, 28, -54, 10, -44], { lw: 1.8 }); }); Y(g, '#0c0610', [0, -31, 6.4, -17, 0, -20, -6.4, -17], { rim: 0, lw: 1.6 });
  form(g, () => { g.beginPath(); g.moveTo(-58, -58); g.bezierCurveTo(-54, -106, 34, -112, 50, -72); g.lineTo(40, -76); g.lineTo(31, -66); g.lineTo(22, -78); g.quadraticCurveTo(-20, -84, -58, -58); g.closePath(); }, '#4a3440', [-58, -106, 50, -56], { hi: 0.42, lo: 0.6, lw: 2.4, rw: 3.6, tex: () => { for (let i = 0; i < 7; i++) line(g, 'rgba(10,4,10,0.4)', 1.8, -44 + i * 14, -110, -46 + i * 14, -86, -56 + i * 14, -60); } }); for (let i = 0; i < 7; i++) ball(g, -48 + i * 11.4, -69 - S(i / 6 * 3) * 9, 2, '#c89a4c', { lw: 0.8 });
  form(g, () => { g.beginPath(); g.moveTo(-14, -88); g.quadraticCurveTo(-46, -104, -42, -134); g.quadraticCurveTo(-24, -108, -4, -106); g.quadraticCurveTo(16, -108, 24, -126); g.lineTo(27, -118); g.lineTo(31, -122); g.quadraticCurveTo(26, -98, 6, -88); g.closePath(); }, '#d8a840', [-44, -134, 30, -86], { hi: 0.62, lw: 2.2, rw: 2.8 }); O(g, '#b02a24', -4, -94, 7.4, 7.4, 0, { hi: 0.6, lw: 1.6 }); g.restore();
}
export function gashaBody(g, f, p, o) {
  const red = o.red, E = red ? '#ff4a3a' : '#4cc4ff', cr = Math.min(p.ax, p.bx) < 30; g.lineJoin = 'round'; g.translate(p.x, p.y); add(g, () => glow(g, 0, 0, 130, red ? '#d0403a' : '#3a8aff', 0.34));
  // 腰は地に根を張り、背骨から上がしなる
  for (let i = 0; i < 9; i++) puff(g, -72 + i * 18 + S(f * 0.02 + i) * 7, 102 - (i % 3) * 4, 17, red ? (i % 2 ? '#a83a4a' : '#e08070') : i % 2 ? '#3a6ac8' : '#7ab0f0', 0.34, i % 4);
  both(g, () => { O(g, '#d8ceb0', 19, 90, 19, 9, 0.35, { lw: 2.2 }); g.fillStyle = '#1a1420'; oval(g, 19, 91, 8, 3.6, 0.35); g.fill(); });
  g.save(); g.translate(0, 96); g.scale(1, p.sy); g.translate(0, -96); const at = y => { const k = clamp((96 - y) / 86); return [S(p.r * k * k) * 86 * k, p.r * k]; };
  const far = () => { g.save(); const [x, a] = at(18); g.translate(x, 18); g.rotate(a); g.translate(0, -18); g.scale(-1, 1); arm(g, p.bx + x * 0.5, p.by, p.bh, p.bf); sode(g); g.restore(); }, near = () => { g.save(); const [x, a] = at(18); g.translate(x, 18); g.rotate(a); g.translate(0, -18); arm(g, p.ax, p.ay, p.ah, p.af); sode(g); g.restore(); };
  for (let i = 5; i >= 0; i--) { const y = 10 + i * 15, [x, a] = at(y); g.save(); g.translate(x, y); g.rotate(a); form(g, () => rr(g, -9 + i * 0.5, 0, 18 - i, 13, 4), '#cbbf9f', [-9, 0, 9, 13], { lw: 1.8 }); g.restore(); }
  for (let i = 4; i >= 0; i--) { const y = 20 + i * 14, [x, a] = at(y); g.save(); g.translate(x, y); g.rotate(a); both(g, () => { const q = 58 - i * 6 + p.rb * 7, u = p.rb * 4; for (const [c, l] of [['#2c2420', 11], [css(i % 2 ? '#d6ccb0' : '#e6dcc2'), 7.4], ['rgba(255,255,240,0.55)', 1.8]]) { g.beginPath(); g.moveTo(6, 0); g.bezierCurveTo(q, -14 - u, q + 8, 16 - u, q * 0.42, 19); stroke(g, c, l); } }); g.restore(); }
  for (let i = 0; i < 5; i++) { const x = -40 + i * 20, w = S(f * 0.05 + i) * 2.4 - p.r * 14; for (let j = 0; j < 3; j++) form(g, () => rr(g, x - 9 + w * j * 0.4, 78 + j * 8 + Math.abs(i - 2) * -2, 18, 9.4, 1.6), j === 1 ? '#8a2a30' : '#3a3048', [x - 9, 78 + j * 8, x + 9, 88 + j * 8], { hi: 0.4, lw: 1.5 }); }
  const [kx, ka] = at(6), head = () => { g.save(); g.translate(kx, 0); g.rotate(ka * 0.6); skull(g, f, p, E, red); g.restore(); }; if (cr) { head(); far(); near(); } else { if (p.ax > 30) { far(); near(); head(); } else { far(); head(); near(); } } g.restore();
  for (let i = 0; i < 5; i++) { const t = (f * 0.004 + i / 5) % 1, x = S(i * 2.5) * 110, y = 60 - t * 150; add(g, () => glow(g, x, y, 13, E, S(t * 3.14) * 0.6)); }
}
// 打つ側をきめる: 技のはじめに、当たる側へ向く
const turn = (r, w, s) => { if (r.st !== 'act') return w.hold > 0 ? 0 : r.t > 20 && Math.abs(s.p.x - r.x) > 30 && w.v < 0.2 ? null : 0; if (w.pin !== w.t0) { w.pin = w.t0; w.pd = r.e.waza === '大なぎ' ? (s.p.x < 240 ? -1 : 1) : s.p.x < r.x ? -1 : 1; } return w.pd; };
const second = (n, w) => { if (w.waza !== '大なぎ') return w.waza === '踏み' ? Q.slam : w.waza === '片なぎ' ? Q.swipe : Q.loom; if (n < 3) w.dir = -w.pd; return run(n, [[0, Q.tower], [10, Q.cross], [20, Q.cross, late], [27, Q.swipe], [38, Q.swipe]]); };
function after(g, r, w, f) { // 腕のふりの軌跡と、ほうりあげた骨
  const e = r.e, D = w.face < 0 ? -1 : 1, t = r.st === 'act' ? r.t : 99, col = r.ph >= 2 ? '255,150,120' : '170,220,255';
  const arc = (a, b, k, R) => { if (k <= 0 || k >= 1) return; add(g, () => { for (let i = 0; i < 4; i++) { const u = a + (b - a) * clamp(k * 1.4 - 0.4), v = a + (b - a) * clamp(k * 1.4); g.beginPath(); g.arc(r.x, r.y - 16, R + i * 4.4, D > 0 ? Math.min(u, v) : PI - Math.max(u, v), D > 0 ? Math.max(u, v) : PI - Math.min(u, v)); g.lineCap = 'round'; stroke(g, `rgba(${i === 1 ? '255,255,255' : col},${0.7 * (1 - k)})`, 3.4 - i * 0.6); } }); };
  if (r.st === 'act') { if (e.waza === '踏み') arc(-1.5, 0.95, (t - 45) / 11, 54); if (e.waza === '片なぎ') arc(-2.7, 0.2, (t - 53) / 11, 62); if (e.waza === '大なぎ') arc(-2.7, 0.2, (t - 44) / 11, 62); if (e.waza === '骨の雨' && t > 28 && t < 50) for (let i = 0; i < 9; i++) { const k = (t - 28) / 22, x = r.x + (i - 4) * (8 + k * 26), y = r.y - 40 - quick(k) * (110 + (i % 3) * 26); g.save(); g.globalAlpha *= 1 - k * k; g.translate(x, y); g.rotate(t * 0.4 + i); limb(g, bone, [-5, 0, 5, 0], 1.3, 1.3, { lw: 0.8 }); for (const q of [-1, 1]) for (const u of [-1, 1]) ball(g, q * 5.4, u * 1.3, 1.7, bone, { lw: 0.6 }); g.restore(); } }
  else if (w.waza === '大なぎ' && w.hold > 0) arc(-2.7, 0.2, (w.hn - w.hold - 21) / 11, 62);
}
export const gasha = makeRig({ base: Q.loom, body: gashaBody, want, box: [500, 460, 250, 280], Z: 0.4, SC: 1.25, foot: 30, stun: (r, w, f) => ({ ...Q.down, kr: 0.46 + S(f * 0.06) * 0.05 }), roar: Q.roar, flinch: Q.flinch, busy: r => r.st === 'act', hold: { act: [second, 38] }, enter: (r, w) => { if (r.st === 'act') w.waza = r.e.waza; else if (w.hold > 0 && w.waza !== '大なぎ') { w.hold = w.hn = 10; } }, pace: 0.4, beat: 0.02, stride: 0.09, turn, opt: r => ({ red: r.ph >= 2 }), after });
export const POSES = Q; void sm; void poly;
