// kagebody.js — 影法師。三度笠・影の衣・えりまき・刀の手・灯の手を別々に動かす（土台は rig.js）。影分身も同じ体
import { glow, puff, oval, poly, stroke } from './core/art.js';
import { form, Bf as B, Yf as Y, Of as O, limb, line, add, both } from './portraits.js';
import { S, C, PI, clamp, sm, late, quick, lerp, poser, run, ik, makeRig } from './rig.js';
// kx ky kr: 笠と頭 / 刀の手 sx sy・刀の向き sa（0 が上、+ で前へ）・sh: 抜き身 0〜1（0 は鞘） / 灯の手 ox oy / w: 衣のひろがり h: すその流れ（+ で後ろへ） mt: 地へ溶けぐあい 0〜1 / sf: えりまきの勢い / e: 目
const BASE = { x: 0, y: 0, sx: 1, sy: 1, r: 0, kx: 0, ky: 0, kr: 0, hx: 58, hy: 40, sa: 0.5, sh: 1, ox: -64, oy: 26, w: 1, h: 0, mt: 0, sf: 0.3, e: 1 }, P = poser(BASE);
const Q = {
  drift: P({ y: -8 }),
  // 影わたり: 笠をおさえて地の影へ沈む → 端で鯉口を切る → 抜きうち → 血振り → 納刀
  sink: P({ y: 4, kx: 2, ky: 8, kr: 0.12, hx: 20, hy: -38, sa: 2.6, sh: 0, ox: -30, oy: 30, w: 1.5, mt: 0.9, e: 0.3, sf: 0.1 }),
  iai: P({ x: -6, y: 8, r: 0.2, kx: 12, ky: 14, kr: 0.24, hx: 0, hy: 46, sa: -2.0, sh: 0.18, ox: -38, oy: 52, w: 1.16, h: 0.4, sf: -0.2, e: 1.3 }),
  slash: P({ x: 8, y: -2, r: 0.34, kx: 18, ky: 8, kr: -0.12, hx: 104, hy: 4, sa: 1.62, ox: -92, oy: -4, w: 0.8, h: 2.2, sf: 1.6, e: 1.5, sx: 1.06 }),
  flick: P({ r: -0.05, kx: -3, kr: 0.1, hx: 80, hy: 62, sa: 2.3, ox: -52, oy: 40, w: 1.05, h: -0.5, sf: 0.2 }),
  sheath: P({ y: 0, r: 0.02, kx: 4, ky: 8, kr: 0.2, hx: 10, hy: 44, sa: -2.1, sh: 0.1, ox: -36, oy: 50, w: 1.02, sf: 0.1, e: 0.5 }),
  // 弾の輪: 衣の闇をかかえこむ → まわりへはらい捨てる
  gather: P({ y: -14, r: -0.06, ky: 8, kr: 0.16, hx: 16, hy: 4, sa: -0.9, ox: -14, oy: 0, w: 0.62, h: 0, sf: -0.3, e: 0.5, sy: 0.97 }),
  cast: P({ y: -22, ky: -6, kr: -0.14, hx: 92, hy: -26, sa: 0.75, ox: -92, oy: -26, w: 1.42, h: 0, sf: 1, e: 1.5, sy: 1.05 }),
  // 影分身: 印をむすぶ
  sign: P({ y: -4, ky: -2, kr: 0.08, hx: 9, hy: 16, sa: 2.7, sh: 0, ox: -9, oy: 20, w: 0.92, sf: 0.6, e: 1.6 }),
  // 追い影: 刀を影につきたて、闇を送りこむ
  lift: P({ y: -26, ky: -6, kr: -0.12, hx: 50, hy: -56, sa: 3.0, ox: -40, oy: -50, w: 0.86, sf: 0.7, e: 1.5 }),
  stab: P({ y: 10, r: 0.08, kx: 6, ky: 16, kr: 0.24, hx: 20, hy: 14, sa: 3.14, ox: -4, oy: 18, w: 1.6, mt: 0.22, sf: 1.2, e: 1.6, sy: 0.93 }),
  roar: P({ y: -18, ky: -10, kr: -0.24, hx: 96, hy: -40, sa: 0.5, ox: -94, oy: -34, w: 1.5, sf: 1.4, e: 1.7, sy: 1.06 }),
  flinch: P({ r: -0.24, kx: -14, kr: -0.3, hx: 72, hy: 66, sa: 1.8, ox: -70, oy: -20, w: 1.2, h: -1, sf: 0.6, e: 0.3 }),
  down: P({ y: 16, r: 0.14, kx: 16, ky: 24, kr: 0.44, hx: 62, hy: 78, sa: 1.95, ox: -52, oy: 80, w: 1.42, mt: 0.12, sf: 0, e: 0.2, sy: 0.9 }),
};
function want(r, w, f) {
  const t = r.t; switch (r.st) {
    case 'fade': if (t <= 20) return [run(t, [[0, Q.drift], [16, Q.sink], [20, Q.sink]]), 0.5]; { const q = run(t - 20, [[0, Q.sink, quick], [9, Q.iai], [38, Q.iai, late], [41, Q.slash], [52, Q.slash]]); return [t > 34 && t < 58 ? { ...q, x: q.x + S(f * 2.2) * 1.2, sh: 0.18 + 0.1 * sm((t - 34) / 24) } : q, t < 26 ? 0.9 : 0.75]; }
    case 'ring': { if (t < 20) return [run(t, [[0, Q.drift], [12, Q.gather], [20, Q.gather]]), 0.5]; return [run((t - 20) % 28, [[0, Q.gather, quick], [4, Q.cast], [13, Q.cast], [23, Q.gather], [28, Q.gather]]), 0.72]; }
    case 'clone': return [run(t, [[0, Q.sign], [30, Q.sign], [40, Q.drift]]), 0.7];
    case 'chase': { if (t > 98) return [Q.stab, 0.5]; return [run(t % 16, [[0, Q.stab], [5, Q.stab], [11, Q.lift, late], [15, Q.stab], [16, Q.stab]]), 0.7]; }
    case 'rest': return [w.pst === 'fade' ? run(t, [[0, Q.slash], [7, Q.flick], [12, Q.flick], [22, Q.sheath], [26, Q.sheath]]) : run(t, [[0, w.pst === 'chase' ? Q.stab : Q.cast], [16, Q.sheath], [26, Q.sheath]]), 0.55];
  }
  // すべるように寄る: すそを後ろへ流し、笠をかたむけ、灯をゆらす
  const v = w.v, a = S(f * 0.07 + w.seed), L = w.lead * v; return [P({ y: -9 + a * 4, r: 0.13 * L, kx: 5 * L, kr: 0.06 * a + 0.1 * L, h: 0.15 * a + 1.1 * L, hx: 58 - 10 * L, hy: 42 + S(f * 0.07 + w.seed - 1) * 4, sa: 0.5 + 0.9 * Math.max(0, L) + a * 0.06, ox: -62 - 4 * L, oy: 26 + S(f * 0.07 + w.seed - 1.6) * 5, w: 1 + a * 0.04, sf: 0.3 + 0.7 * v }), 0.26];
}
function blade(g, x, y, a, k) { // 刀。k が小さいほど鞘のなか
  g.save(); g.translate(x, y); g.rotate(a); if (k < 0.9) { form(g, () => { g.beginPath(); g.moveTo(-4.4, -10 - 90 * k); g.quadraticCurveTo(-8, -58 - 60 * k, 2, -104 - 30 * k); g.lineTo(9, -100 - 30 * k); g.quadraticCurveTo(2, -56 - 60 * k, 4.4, -10 - 90 * k); g.closePath(); }, '#2a1830', [-8, -110, 9, -8], { hi: 0.4, lw: 1.7 }); line(g, '#c8a048', 2, -5, -18 - 90 * k, 5, -18 - 90 * k); }
  if (k > 0.05) { const n = Math.min(1, k * 1.1), T = k < 0.9 ? 10 + 90 * k : 100; form(g, () => { g.beginPath(); g.moveTo(-2.8, -8); g.quadraticCurveTo(-5.4, -8 - (T - 8) * 0.5, k < 0.9 ? -1 : 6, -T); g.quadraticCurveTo(4, -8 - (T - 8) * 0.5, 3, -8); g.closePath(); }, '#9a8ad8', [-6, -T, 7, -8], { hi: 0.8, lw: 1.8, rim: 0 }); add(g, () => { for (let i = 0; i < 5; i++) glow(g, 1, -14 - i * (T - 14) / 5, 10, '#a080ff', 0.5 * n); }); }
  O(g, '#c8a048', 0, -7, 7.4, 2.8, 0, { lw: 1.4 }); limb(g, '#2c1c3c', [0, -4, 0, 6, 0, 16], 3.2, 3.2, { lw: 1.4 }); g.restore();
}
function arm(g, side, x, y, f, grip) { // 影の袖が細って、長い指になる
  const x0 = side * 24, [jx, jy, ex, ey] = ik(x0, -10, x, y, 44, 46, side * (y < -20 ? -1 : 1)); limb(g, '#1c1636', [x0, -8, (x0 + jx) / 2, (-8 + jy) / 2, jx, jy, (jx + ex) / 2, (jy + ey) / 2, ex, ey], 15, 5.4, { hi: 0.18, lw: 1.9, rw: 2 }); const a = Math.atan2(ey - jy, ex - jx);
  for (let i = 0; i < 5; i++) { if (grip) { O(g, '#241c44', ex + C(a + 1.57) * (i - 2) * 3, ey + S(a + 1.57) * (i - 2) * 3, 4, 3.4, a, { lw: 1.3, rim: 0 }); continue; } const q = a + (i - 2) * 0.34 * (1 + 0.12 * S(f * 0.08 + i)), l = 22 - Math.abs(i - 2) * 3; limb(g, '#241c44', [ex, ey, ex + C(q) * l * 0.5, ey + S(q) * l * 0.5, ex + C(q + 0.24 * side) * l, ey + S(q + 0.24 * side) * l], 3.6, 0.6, { hi: 0.2, lw: 1.4, rim: 0 }); } return [ex, ey];
}
export function kageBody(g, f, p, o) {
  const red = o.red, bun = o.bun, m = p.mt, gl = red ? '#d03a5a' : '#5a3ad0'; g.lineJoin = 'round'; g.translate(p.x, p.y); add(g, () => glow(g, 0, 10, 120, gl, 0.3 * (1 - m * 0.6)));
  for (let i = 0; i < 9; i++) { const t = (f * 0.006 + i / 9) % 1; puff(g, S(i * 2.6 + f * 0.01) * 66 - p.h * t * 26, 100 - t * 120 * (1 - m), 15 + t * 18, red ? (i % 2 ? '#4a1228' : '#6a1c34') : i % 2 ? '#1a1232' : '#2c2050', 0.55 * (1 - t), i % 3); } if (m > 0.05) { g.save(); g.globalAlpha *= Math.min(1, m * 1.6); g.fillStyle = '#0a0614'; oval(g, 0, 98, 92 * m + 20, 15 * m + 4); g.fill(); stroke(g, red ? 'rgba(255,90,120,0.7)' : 'rgba(150,110,255,0.7)', 2); g.restore(); }
  g.save(); if (m > 0.3) { g.beginPath(); g.rect(-250, -260, 500, 360); g.clip(); } g.translate(0, 100); g.rotate(p.r); g.scale(p.sx * (1 + m * 0.25), p.sy); g.translate(0, -100 + m * 150);
  const w = i => S(f * 0.08 + i * 1.4) * 4, W = p.w, H = -p.h * 26, front = p.hy < 0 && p.hx < 40 || p.hx < 30;
  // えりまきの尾（後ろへ）
  const sf = p.sf, sc = (dy, k) => { const A = [-8 + p.kx * 0.5, -32], B1 = [-34 - sf * 16, -38 + dy + w(1)], D = [-50 - sf * 26, lerp(6, -30, clamp(sf)) + dy + w(2 + k)], E = [-60 - sf * 44 - k * 8, lerp(42, -34, clamp(sf)) + dy + w(3 + k) * 1.8], q = []; for (let i = 0; i <= 8; i++) { const u = i / 8, v = 1 - u; for (const j of [0, 1]) q.push(v * v * v * A[j] + 3 * v * v * u * B1[j] + 3 * v * u * u * D[j] + u * u * u * E[j]); } limb(g, red ? '#e0483a' : k ? '#8a2038' : '#b02c48', q, 6.4, 3, { hi: 0.4, lw: 1.8, rw: 2 }); const n = q.length; for (const s of [-1, 0, 1]) line(g, '#e0607a', 1.3, q[n - 2] + 2, q[n - 1] + s * 2, q[n - 2] - 7, q[n - 1] + s * 4 + w(k) * 0.4); }; sc(10, 1); sc(-4, 0);
  const lampHand = () => { const [ex, ey] = arm(g, -1, p.ox, p.oy, f, !bun); if (!bun) { const sw = S(f * 0.08) * 0.12 + p.h * 0.18; g.save(); g.translate(ex, ey + 2); g.rotate(sw); line(g, '#4a3424', 3.2, 0, 0, 0, 14); add(g, () => glow(g, 0, 32, 46, red ? '#ff5a3a' : '#ffa850', 0.75)); O(g, red ? '#ff7a50' : '#ffb860', 0, 32, 15, 18, 0, { hi: 0.75, lo: 0.3, lw: 2 }); for (let i = -2; i <= 2; i++) line(g, 'rgba(120,50,10,0.45)', 1.1, -14 + Math.abs(i), 32 + i * 6, 14 - Math.abs(i), 32 + i * 6); for (const y of [14, 50]) O(g, '#2a1a14', 0, y, 8, 3, 0, { lw: 1.3, rim: 0 }); g.restore(); } };
  lampHand(); const sword = () => { const x0 = p.hx, y0 = p.hy, [jx, jy, ex, ey] = ik(24, -10, x0, y0, 44, 46, y0 < -20 ? -1 : 1); void jx; void jy; blade(g, ex, ey, p.sa, bun ? Math.max(p.sh, 0.95) * (p.sh < 0.05 ? 0 : 1) : p.sh); arm(g, 1, p.hx, p.hy, f, true); }; if (!front) sword();
  // 影の衣: すそはちぎれて流れる
  form(g, () => { g.beginPath(); g.moveTo(p.kx * 0.6, -56 + p.ky * 0.6); g.bezierCurveTo(-38, -44, -46 * W, 6, -66 * W + H, 92 + w(0)); for (let i = 0; i < 9; i++) g.lineTo((-58 + i * 14.6) * W + H * (1 + (i % 2 ? 0 : 0.35)), (i % 2 ? 74 : 104) + w(i)); g.bezierCurveTo(46 * W, 6, 38, -44, p.kx * 0.6, -56 + p.ky * 0.6); g.closePath(); }, red ? '#3a1630' : '#231c44', [-66 * W, -56, 66 * W, 104], { hi: 0.2, lo: 0.75, lw: 2.4, rw: 3.4, tex: () => { for (let i = 0; i < 8; i++) line(g, 'rgba(130,110,220,0.16)', 2.4, -10 + i * 3, -40, -30 + i * 9, 20, (-56 + i * 16) * W + H, 100); const q = g.createLinearGradient(0, -20, 0, 104); q.addColorStop(0, 'rgba(60,40,140,0)'); q.addColorStop(0.55, red ? 'rgba(160,40,80,0.42)' : 'rgba(84,60,190,0.42)'); q.addColorStop(1, red ? 'rgba(255,110,90,0.62)' : 'rgba(214,96,190,0.62)'); g.fillStyle = q; g.fillRect(-160, -20, 320, 130); for (let i = 0; i < 34; i++) { const x = S(i * 7.3) * 58 * W + H * 0.5, y = -6 + ((i * 37) % 100), a = 0.45 + 0.55 * S(f * 0.06 + i * 1.7); g.fillStyle = `rgba(236,228,255,${Math.max(0.12, a)})`; oval(g, x, y, i % 7 ? 0.9 : 1.8); g.fill(); } if (!bun) form(g, () => { g.beginPath(); g.arc(-20 + H * 0.4, 48, 13, 0.6, 5.2); g.arc(-14 + H * 0.4, 45, 10.5, 4.9, 0.9, true); g.closePath(); }, '#f0dca0', [-34, 34, -8, 62], { hi: 0.6, lw: 0, rim: 0 }); } });
  both(g, () => { line(g, '#8a2438', 5, 22, -40, 10, -20, 0, -8); line(g, '#c8445c', 2, 22, -41, 10, -21, 0, -9); }); B(g, '#8a2438', [-7, -10, 0, -14, 7, -10, 5, -2, -5, -2], { lw: 1.6 }); limb(g, '#8a2438', [2, -4, 8 + H * 0.2, 14, 4 + w(2) + H * 0.5, 34], 5, 2, { lw: 1.5 });
  if (front) sword();
  // 頭と三度笠
  g.save(); g.translate(p.kx, p.ky - 40); g.rotate(p.kr); g.translate(0, 40); O(g, '#050309', 0, -52, 27, 23, 0, { hi: 0.05, lw: 2, rim: 0.18 }); const op = clamp(p.e, 0.12, 1.3); for (const q of [-1, 1]) { const ex = q * 10.5 + 4; add(g, () => glow(g, ex, -50, 20 * op, red ? '#ff8a9a' : '#c8b0ff', clamp(0.9 * p.e))); g.save(); g.translate(ex, -50); g.scale(q, op); B(g, '#ffffff', [-7.5, 2, -0.5, -5, 8.5, -3, 3.5, 5], { hi: 1, lo: 0.1, lw: 0, rim: 0 }); if (!bun) { g.fillStyle = red ? '#ff2a3a' : '#7a4aff'; oval(g, 1.6, 0, 2.6, 3); g.fill(); } g.restore(); } if (!bun) line(g, '#d8c8ff', 1.6, -5, -38, 3, -35 + S(f * 0.05), 11, -38);
  form(g, () => { g.beginPath(); g.moveTo(-74, -56); g.quadraticCurveTo(-34, -84, 0, -112); g.quadraticCurveTo(34, -84, 74, -56); g.quadraticCurveTo(0, -78, -74, -56); g.closePath(); }, bun ? '#5a4a6a' : '#a8885c', [-74, -112, 74, -56], { hi: 0.44, lo: 0.55, lw: 2.4, rw: 3.2, tex: () => { for (let i = -9; i <= 9; i++) line(g, 'rgba(60,36,16,0.42)', 1.2, 0, -112, i * 4, -86, i * 9, -56); for (let i = 1; i < 5; i++) line(g, 'rgba(60,36,16,0.34)', 1.2, -i * 16, -112 + i * 13.6, 0, -112 + i * 8.6, i * 16, -112 + i * 13.6); } }); if (!bun) Y(g, '#6a4a2c', [-20, -98, 6, -104, 4, -90, -14, -86], { lw: 1.2 }); g.restore(); g.restore();
}
function after(g, r, w, f) { // 抜きうちの光の筋と、影につきたてた刀のひびき
  const D = w.face < 0 ? -1 : 1; if (r.st === 'fade' && r.t > 58 && r.t < 72 || r.st === 'rest' && w.pst === 'fade' && r.t < 4) { const k = clamp(r.st === 'fade' ? (r.t - 58) / 14 : 1); add(g, () => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(r.x + D * 40, r.y - 12 + i * 3); g.quadraticCurveTo(r.x, r.y - 22 + i * 5, r.x - D * (30 + 60 * (1 - k)), r.y - 6 + i * 3); g.lineCap = 'round'; stroke(g, i === 1 ? `rgba(255,255,255,${0.9 * (1 - k)})` : `rgba(170,140,255,${0.7 * (1 - k)})`, 2.6 - i * 0.6); } }); }
  if (r.st === 'chase') { const u = r.t % 16; if (r.t > 12 && u < 9) add(g, () => { oval(g, r.x + D * 6, r.y + 12, 8 + u * 4, 3 + u * 1.5); stroke(g, `rgba(255,90,130,${0.8 * (1 - u / 9)})`, 1.8); }); }
  if (r.st === 'clone' && r.t < 26) add(g, () => { const k = r.t / 26; glow(g, r.x, r.y - 14, 20 + k * 14, '#b79cff', 0.8 * (1 - k)); });
}
const T = r => (r.st === 'fade' && r.t > 20 ? (r.e.tx != null && Math.abs(r.e.tx - r.x) > 20 ? (r.e.tx < r.x ? -1 : 1) : 0) : r.st === 'rest' ? 0 : null);
export const kage = makeRig({ base: Q.drift, body: kageBody, want, box: [440, 430, 220, 236], Z: 0.28, foot: 12, stun: (r, w, f) => ({ ...Q.down, kr: 0.44 + S(f * 0.07) * 0.05 }), roar: Q.roar, flinch: Q.flinch, busy: r => r.st === 'fade', turn: T, opt: r => ({ red: r.ph === 3 && r.e.id === 'kage', bun: r.e.id === 'kagebun' }), after });
export const POSES = Q; void PI; void poly;
