// hidokeiview.js — 日時計の見た目: 石の台・傾いた盤・日の針。夕映えの食材は、暗い土の中でも金色に光る
import { T } from './data.js';
import { glow, oval, rr, body, stroke, shadow, poly, css, clamp01 } from '../../core/art.js';
import { COST, TIME } from './hidokei.js';
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
export function drawDial(g, d, x, y, f, k, ready) { // k: 日の傾き 0..1
  shadow(g, x, y, 20, 4, 0.5); for (const [w, b, h, c] of [[34, 0, 5, '#7c7488'], [26, 5, 4, '#8e869a'], [14, 9, 13, '#7c7488'], [22, 22, 4, '#968ea2']]) { rr(g, x - w / 2, y - b - h, w, h, 1.2); body(g, c, y - b - h, y - b, { hi: 0.36, lo: 0.42, lw: 1 }); }
  g.fillStyle = 'rgba(92,148,84,0.75)'; for (const [a, b, w] of [[-13, -4.6, 5], [9, -8.6, 4], [-5, -26, 4]]) { oval(g, x + a, y + b, w, 1.3); g.fill(); }
  const Y = y - 33; g.save(); g.translate(x, Y); g.scale(1, 0.62); oval(g, 0, 3.4, 19, 19); body(g, '#6a5a50', -16, 22, { lw: 1.1 }); oval(g, 0, 0, 19, 19); body(g, '#d8b878', -19, 19, { hi: 0.5, lo: 0.3, lw: 1.2 }); oval(g, 0, 0, 14.6, 14.6); stroke(g, 'rgba(96,56,28,0.8)', 0.9);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(C(a) * 15.4, S(a) * 15.4); g.lineTo(C(a) * (i % 3 ? 17.2 : 18), S(a) * (i % 3 ? 17.2 : 18)); stroke(g, '#5a3418', i % 3 ? 0.9 : 1.6); }
  const w = d.spin > 0 ? (d.spin / 60) ** 2 * 5 : 0, a0 = -2.6 + k * 2.4 - w; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 13.4, a0 - 0.16, a0 + 0.16); g.closePath(); g.fillStyle = 'rgba(58,26,34,0.62)'; g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 13.4, a0, a0 + clamp01(1 - k) * 2.4); g.closePath(); g.fillStyle = 'rgba(255,150,60,0.35)'; g.fill(); g.restore();
  poly(g, [x - 1.6, Y + 1, x + 7, Y + 1, x - 1.6, Y - 13]); body(g, '#e8a23c', Y - 13, Y + 1, { hi: 0.6, lw: 1 });
  for (let i = 0; i < COST.length; i++) { const on = i >= d.n, X = x - 7 + i * 7; oval(g, X, y - 15.5, 2.2, 2.2); g.fillStyle = on ? '#ffb040' : '#3c3444'; g.fill(); stroke(g, '#2a1a24', 0.7); }
  if (ready) { g.save(); g.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * S(f * 0.08); glow(g, x, Y, 30 + p * 5, '#ff9a40', 0.4 + 0.2 * p); g.restore(); const u = (f * 0.014) % 1; g.save(); g.translate(x, Y); g.scale(1, 0.62); oval(g, 0, 0, 20 + u * 14, 20 + u * 14); stroke(g, `rgba(255,190,100,${(1 - u) * 0.8})`, 1.4); g.restore(); }
}
// 明かりのあとで描く: 夕映えのしるし
export function shineDial(g, d, ox, oy, f, ready) {
  g.save(); g.globalCompositeOperation = 'lighter'; if (ready) glow(g, d.x - ox, d.y - 30 - oy, d.arm ? 62 : 44, '#ff9a40', d.arm ? 0.5 + 0.2 * S(f * 0.3) : 0.28); if (d.t > 0) for (const q of d.L) if (!q.got) { const x = q.c * T + 8 - ox, y = q.r * T + 8 - oy, b = d.t < 240 ? 0.45 + 0.55 * Math.abs(S(f * 0.16)) : 1; glow(g, x, y, 26, '#ff9430', 0.6 * b); glow(g, x, y, 12, '#ffe6a0', 0.7 * b); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + f * 0.02, r = 12 + 2 * S(f * 0.1 + i); g.beginPath(); g.moveTo(x + C(a) * 7, y + S(a) * 7); g.lineTo(x + C(a) * r, y + S(a) * r); stroke(g, css('#ffe0a0', 0.8 * b), 1.3); } } g.restore();
  if (d.t > 0) for (const q of d.L) if (!q.got) { const x = q.c * T + 8 - ox, y = q.r * T + 8 - oy; g.beginPath(); g.arc(x, y, 10.4, -Math.PI / 2, -Math.PI / 2 + TAU * d.t / TIME); stroke(g, d.t < 240 ? '#ff7a50' : '#ffd070', 1.5); }
}
