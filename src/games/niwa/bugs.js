// bugs.js — 虫たち（真上から見た絵。前が +x）。中心と向きは sim のまま
import { HOP_P, HOP_L } from './sim.js';
import { slug } from '../../slugbody.js';
import { queen } from '../../queenbody.js';
import { kama } from '../../kamabody.js';
import { mino } from '../../minobody.js';
import { bug2 } from './bugs2.js';
import { css, lite, dark, mix, glow, shadow, blob, poly, rr, oval, body, ball, eye, stroke } from '../../core/art.js';

const RS = 4, snap = v => Math.round(v * RS) / RS;
const TAU = 6.2832, INK = '#2a1a14';
const line = (g, c, w, ...p) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
function legs(g, xs, r, len, f, c, w = 0.9, sp = 4) { xs.forEach((x, i) => { for (const s of [-1, 1]) { const q = Math.sin(f * sp * 0.174533 + i * 2.1 + (s > 0 ? 3.14 : 0)) * 1.3, bx = (i - (xs.length - 1) / 2) * 1.1; line(g, c, w, x, s * r * 0.6, x + bx * 0.5 + q * 0.6, s * (r + len * 0.5), x + bx + q, s * (r + len)); } }); }
const feel = (g, x, y, L, f, c, w = 0.7) => { for (const s of [-1, 1]) { const q = Math.sin(f * 0.174533 + s) * 0.8; g.beginPath(); g.moveTo(x, s * y); g.quadraticCurveTo(x + L * 0.5, s * (y + L * 0.25), x + L, s * (y + L * 0.6) + q); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); oval(g, x + L, s * (y + L * 0.6) + q, w * 0.85); g.fillStyle = c; g.fill(); } };
const eyes = (g, x, y, r, c = '#1a1010') => { for (const s of [-1, 1]) { oval(g, x, s * y, r * 1.35, r * 1.5); g.fillStyle = '#fffdf2'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.35; g.stroke(); eye(g, x + r * 0.35, s * y, r * 0.85, c); } };
function wing(g, x, y, L, W, a, c, vein, al = 1) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= al; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.2, -W * 1.2, L, -W * 1.1, L, -W * 0.1); g.bezierCurveTo(L, W * 0.8, L * 0.3, W * 0.7, 0, 0); g.closePath(); body(g, c, -W, W, { lw: 0.5 }); if (vein) { g.save(); g.clip(); for (const q of [-0.5, -0.1, 0.3]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, W * q, L, W * q * 1.6); stroke(g, vein, 0.4); } g.restore(); } g.restore(); }
function crown(g, x, y) { g.save(); g.translate(x, y); poly(g, [-5, 0, -5.8, -6, -2.4, -3.4, 0, -7.4, 2.4, -3.4, 5.8, -6, 5, 0]); body(g, '#ffce3c', -7, 0, { hi: 0.7, lw: 0.7 }); for (const [a, b, c] of [[-2.6, -1.6, '#ff5a4a'], [0, -2.4, '#6ad0ff'], [2.6, -1.6, '#ff5a4a']]) { oval(g, a, b, 0.75); g.fillStyle = c; g.fill(); } g.restore(); }
export { crown };

// 小さな虫は、動きをひと回り36フレームにそろえた絵を使い回す（数が多くても軽い）
const LOOP = 36, W1 = TAU / LOOP, cache = new Map(), R0 = 24;
// 道の色に沈まないよう、虫のまわりに明るいふちを焼きこむ
function rim(m) { const mk = () => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; return c; }, s = mk(), a = s.getContext('2d'); a.drawImage(m, 0, 0); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#ffeccc'; a.fillRect(0, 0, s.width, s.height); const o = mk(), b = o.getContext('2d'), d = RS * 0.7; for (let i = 0; i < 12; i++) b.drawImage(s, Math.cos(i * TAU / 12) * d, Math.sin(i * TAU / 12) * d); b.drawImage(m, 0, 0); return o; }
let bakeF = -1, bakes = 0;
export function drawBug(g, e, frame, P) {
  const f0 = frame;
  if (e.id === 'slug' || e.id === 'queen' || e.id === 'kama' || e.id === 'mino') return oyabun(g, e, frame);
  if (e.boss || e.fly && e.id === 'batta') return paint(g, e, frame, P);
  if (e.down > 0) frame = (e.down * 0.5) | 0; // 落ちた虫は、羽をたたんで、よろよろ歩く
  const ph = Math.floor((((frame + (e.wob || 0)) % LOOP + LOOP) % LOOP) / 2), w = e.flash > 0, st = (w ? 'w' : '') + (e.under ? 'u' : e.curl > 0 ? 'c' : e.down > 0 ? 'd' : ''), key = e.id + ph + st;
  if (f0 !== bakeF) { bakeF = f0; bakes = 0; }
  let m = cache.get(key); if (!m && bakes >= 2) for (let i = 1; i < 18 && !m; i++) m = cache.get(e.id + (ph + i) % 18 + st) || (w && cache.get(e.id + (ph + i) % 18 + st.slice(1))); // 一コマに焼くのは二枚まで。足りなければ近いこまで間に合わせる
  if (!m) { bakes++; m = document.createElement('canvas'); m.width = m.height = R0 * 2 * RS; const c = m.getContext('2d'); c.scale(RS, RS); c.translate(R0, R0); paint(c, { id: e.id, x: 0, y: 0, r: e.r, fly: true, under: e.under, curl: e.curl, down: e.down > 0, flash: e.flash, ang: 0, wob: 0 }, ph * 2, null); if (w && !e.under) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,0.86)'; c.fillRect(0, 0, m.width, m.height); } if (!e.under) m = rim(m); cache.set(key, m); }
  const X = snap(e.x), Y = snap(e.y); if (!e.fly) shadow(g, X + 0.6, Y + e.r * 0.62, e.r * 1.5, e.r * 0.72, 0.42);
  if (e.id === 'gold') { glow(g, X, Y, 19, '#ffd84a', 0.75); if (frame % 4 === 0) P({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.3, life: 26, color: '#ffe070', size: 1.4, add: true }); }
  if (e.id === 'tento' && ((e.hT || 0) % 240) > 210) glow(g, X, Y, 19, '#7cff9a', 0.9);
  g.save(); g.translate(X, Y); if (e.down > 0) { g.rotate(e.ang + Math.sin((e.down + (e.wob || 0)) * 0.16) * 0.24); g.scale(0.92, 0.92); } else if (!e.under) g.rotate(e.ang); g.drawImage(m, -R0, -R0, R0 * 2, R0 * 2); g.restore(); if (e.down > 0) for (let i = 0; i < 2; i++) { const a = e.down * 0.13 + i * 3.14; star(g, X + Math.cos(a) * 6.4, Y - e.r - 3.4 + Math.sin(a) * 1.9, 2); }
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.628, q = i % 2 ? r * 0.48 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = '#ffe070'; g.fill(); }
// 親玉: 関節のある体（src/*body.js）が、技ごとに構えを変えて動く
const LORD = { slug, queen, kama, mino }, NOBODY = {};
function oyabun(g, e, f) {
  const x = snap(e.x), y = snap(e.y), z = e.oz || 0, bare = e.act === 'bare', W = { slug: 24, queen: 14, kama: 17, mino: bare ? 13 : 18 }[e.id] * (e.act === 'slide' ? 1.2 : 1); shadow(g, x, y + 8, W - z * 0.2, W * 0.35 - z * 0.07, 0.45);
  LORD[e.id].fight(g, e, NOBODY, f); if (e.id !== 'mino') return;
  if (e.coat > 0) for (let i = 0; i < 6; i++) { oval(g, x - 10 + i * 4, y + 15, 1.5); g.fillStyle = i < e.coat ? '#f0c860' : 'rgba(30,20,10,0.55)'; g.fill(); stroke(g, 'rgba(50,30,10,0.8)', 0.5); } if (bare && e.at > 240) for (let i = 0; i < 3; i++) { const a = f * 0.12 + i * 2.09; star(g, x + Math.cos(a) * 11, y - 26 + Math.sin(a) * 3, 2.2); }
}
function paint(g, e, frame, P) {
  const f = frame + (e.wob || 0), a = e.ang, w = e.flash > 0, C = c => (w ? '#ffffff' : c), L = w ? { line: 0.15 } : {};
  if (e.segs) for (let i = e.segs.length - 1; i >= 0; i--) { // 大ムカデの体
    const q = e.segs[i], r = 7.6 - i * 0.36, k = f * (e.rage ? 0.5 : 0.3) + i * 1.1; g.save(); g.translate(snap(q.x), snap(q.y)); shadow(g, 0, 4, r + 2, r * 0.6, 0.4); g.rotate(q.ang); for (const s of [-1, 1]) { const m = Math.sin(k + (s > 0 ? 3.1 : 0)) * 2.2; line(g, C('#7a3410'), 2, 0, s * (r - 1.6), m * 0.5, s * (r + 2), m - 1, s * (r + 5)); line(g, C('#ffb040'), 1.2, 0, s * (r - 1.6), m * 0.5, s * (r + 2), m - 1, s * (r + 5)); } oval(g, 0, 0, 5.6, r); body(g, C(e.rage ? (i % 2 ? '#c02a18' : '#e0402a') : (i % 2 ? '#5c2c1c' : '#7a3c24')), -r, r, { hi: 0.32, lo: 0.45, lw: 0.8, ...L }); g.fillStyle = 'rgba(255,230,190,0.35)'; oval(g, -0.6, -r * 0.42, 2.4, r * 0.24); g.fill(); g.restore();
  }
  g.save(); g.translate(snap(e.x), snap(e.y)); const big = e.boss ? 1.12 : 1.3;
  if (!e.fly) shadow(g, 0.6, e.r * 0.62, e.r * 1.5, e.r * 0.72, 0.42);
  if (e.under) { const k = Math.sin(f * W1 * 2) * 0.6; blob(g, [-9, 3, -6, -2 + k, -1, -4.4, 5, -3 - k, 9, 2.4, 3, 4.4, -5, 4.4]); body(g, '#a8794c', -4, 4, { hi: 0.35, lo: 0.4, lw: 0.7 }); for (let i = 0; i < 6; i++) { oval(g, -6 + i * 2.5, -1.4 - Math.sin(i * 1.7 + f * W1 * 2) * 1.6, 1 + (i % 2) * 0.5, 0.8); body(g, i % 2 ? '#7a5434' : '#c89a68', -2, 1, { lw: 0.35 }); } g.restore(); return; }
  g.rotate(a); g.scale(big, big); const air = e.id === 'batta' && e.fly && e.jT !== undefined;
  if (air) { const k = ((e.jT % HOP_P) - (HOP_P - HOP_L)) / HOP_L, h = Math.sin(k * Math.PI) * 9; g.scale(1 / big, 1 / big); g.rotate(-a); shadow(g, 0, 4, 8 - h * 0.3, 3, 0.4); g.translate(0, -h); g.rotate(a); g.scale(big * (1 + h * 0.014), big * (1 + h * 0.014)); if (w) glow(g, 0, 0, 12, '#ffffff', 0.9); }
  if (bug2(g, e.id, f, { curl: e.curl || 0, down: !!e.down, air })) { g.restore(); return; }
  switch (e.id) {
    case 'mukade': { const j = Math.sin(f * (e.rage ? 0.4 : 0.15)) * 0.35, c = e.rage ? '#f0402a' : '#d4562c'; if (e.rage) glow(g, 0, 0, 20, '#ff4020', 0.7); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(5, s * 3); g.bezierCurveTo(10, s * 9, 15, s * 11, 19, s * (6.4 + Math.sin(f * 0.2 + s) * 1.6)); stroke(g, C('#7a3410'), 1.7); g.beginPath(); g.moveTo(5, s * 3); g.bezierCurveTo(10, s * 9, 15, s * 11, 19, s * (6.4 + Math.sin(f * 0.2 + s) * 1.6)); stroke(g, C('#ffb040'), 0.9); g.save(); g.translate(7, s * 3.2); g.rotate(s * j); g.beginPath(); g.moveTo(-1, s * 1.4); g.quadraticCurveTo(6, s * 3, 7.6, -s * 1.6); g.quadraticCurveTo(4, s * 0.4, -1, -s * 1.2); g.closePath(); body(g, C('#ffc84a'), -3, 3, { lw: 0.65, ...L }); g.restore(); } blob(g, [-7, 0, -5, -6.6, 2, -7.6, 8, -4, 9.4, 0, 8, 4, 2, 7.6, -5, 6.6]); body(g, C(c), -7.6, 7.6, { hi: 0.42, lo: 0.45, lw: 1, ...L }); if (!w) { g.fillStyle = 'rgba(255,236,200,0.4)'; oval(g, -1, -4, 4, 1.5); g.fill(); g.beginPath(); g.moveTo(-4, -5); g.quadraticCurveTo(-2.4, 0, -4, 5); stroke(g, 'rgba(90,20,8,0.6)', 0.8); } eyes(g, 5, 3.4, 1.5, e.rage ? '#ff2010' : '#1a0808'); break; }
    case 'slug': { const st = Math.sin(f * 0.08) * 1.5; blob(g, [-16 + st, 0, -10 + st, -5.4, 0, -7.6, 9, -6, 14 + st, 0, 9, 6, 0, 7.6, -10 + st, 5.4]); body(g, C('#c49a6a'), -7.6, 7.6, { hi: 0.42, lo: 0.42, lw: 1, ...L }); if (!w) { blob(g, [-9, 0, -4, -4.6, 3, -5, 6.4, 0, 3, 5, -4, 4.6]); g.fillStyle = 'rgba(122,80,46,0.6)'; g.fill(); for (let i = 0; i < 12; i++) { oval(g, -10 + (i * 5.3) % 17, ((i * 3.7) % 8) - 4, 0.9, 0.7); g.fillStyle = 'rgba(90,54,28,0.6)'; g.fill(); } g.fillStyle = 'rgba(255,255,255,0.45)'; oval(g, -1, -4.6, 6.4, 1.3); g.fill(); } for (const s of [-1, 1]) { line(g, C('#8a6236'), 1.8, 11 + st, s * 2.6, 16.4 + st, s * 4.6 + Math.sin(f * 0.1 + s)); line(g, C('#c49a6a'), 1, 11 + st, s * 2.6, 16.4 + st, s * 4.6 + Math.sin(f * 0.1 + s)); ball(g, 16.8 + st, s * 4.7 + Math.sin(f * 0.1 + s), 1.9, '#fffdf0', { lw: 0.5 }); eye(g, 17.4 + st, s * 4.7 + Math.sin(f * 0.1 + s), 1.1); } break; }
    case 'crow': { const k = Math.sin(f * 0.2); for (const s of [-1, 1]) { g.save(); g.scale(1, s * (0.55 + 0.45 * Math.abs(k))); for (let i = 5; i >= 0; i--) { g.save(); g.translate(1.6, 2.4); g.rotate(1.2 + i * 0.24); g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(12, -3, 21 - i * 2.1, 0); g.quadraticCurveTo(12, 3, 0, 2); g.closePath(); body(g, C(i % 2 ? '#22263c' : '#30365a'), -3, 3, { hi: 0.4, lw: 0.55, ...L }); g.restore(); } g.restore(); } for (const s of [-0.24, 0, 0.24]) { g.save(); g.translate(-7, 0); g.rotate(Math.PI + s); g.beginPath(); g.moveTo(0, -1.6); g.quadraticCurveTo(6, -3, 9.6, 0); g.quadraticCurveTo(6, 3, 0, 1.6); g.closePath(); body(g, C('#262a44'), -3, 3, { lw: 0.55, ...L }); g.restore(); } blob(g, [-9.6, 0, -5, -4.4, 3, -5, 8, -3, 8, 3, 3, 5, -5, 4.4]); body(g, C('#343a5e'), -5, 5, { hi: 0.42, lo: 0.5, lw: 0.9, ...L }); ball(g, 9, 0, 4.4, C('#3c4268'), { hi: 0.42, lw: 0.8, ...L }); g.beginPath(); g.moveTo(12.4, -2); g.quadraticCurveTo(17.4, -1.4, 19, 0.4); g.quadraticCurveTo(16, 1.8, 12.4, 2); g.closePath(); body(g, C('#f0b83c'), -2, 2, { lw: 0.6, ...L }); eyes(g, 10.6, 2.4, 1.1, '#d81c1c'); break; }
  }
  g.restore();
  if (e.boss) { g.save(); g.translate(snap(e.x), snap(e.y) - e.r - (e.fly ? 10 : 7) + Math.sin(f * 0.08) * 0.8); crown(g, 0, 0); g.restore(); }
}
void glow; void css; void lite; void dark; void mix; void rr;
