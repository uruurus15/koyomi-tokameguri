// sasoiview.js — 誘いの灯籠の見た目: 紫の火、寄ってくる羽虫、ともせるときのしるし
import { glow, oval, stroke, css, flame, shadow, clamp01 } from '../../core/art.js';
const S = Math.sin, C = Math.cos;
export const LIT = '#c070ff';
// 灯籠は庭の絵に焼いてある。ここは火と飾りだけ。ready: いまともせる / near: こよみが近い
export function drawSasoi(g, q, f, ready, near) {
  const x = q.x, y = q.y - 11.4, on = q.lit || q.hot, k = q.lit ? clamp01(q.t / 30) : 1; q.k = (q.k || 0) + ((on ? 1 : 0) - (q.k || 0)) * 0.08;
  if (q.k > 0.03) { oval(g, x, y, 2.4, 2.4); g.fillStyle = css(LIT, q.k); g.fill(); g.save(); g.globalAlpha = q.k; for (let i = 0; i < 3; i++) flame(g, x + (i - 1) * 2.8, y - 2.6, (i === 1 ? 3 : 2) * k + 0.1, (i === 1 ? 10 : 6) * k + 0.1, f + i * 13, ['#8a3ce0', '#d890ff', '#fff0ff']); g.restore();
    for (let i = 0; i < 6; i++) { const a = f * (0.05 + i * 0.006) * (i % 2 ? 1 : -1) + i * 1.05, r = 11 + (i % 3) * 5 + S(f * 0.06 + i) * 2, X = x + C(a) * r, Y = y - 3 + S(a) * r * 0.6, w = Math.abs(S(f * 0.5 + i)) * 2.2 + 0.5; g.save(); g.globalAlpha = q.k; g.fillStyle = '#efe0ff'; oval(g, X - w * 0.7, Y, w, 1.1); g.fill(); oval(g, X + w * 0.7, Y, w, 1.1); g.fill(); g.fillStyle = '#4a2a60'; oval(g, X, Y, 0.6, 1.2); g.fill(); g.restore(); } }
  else if (ready) { const b = S(f * 0.09), p = (f * 0.016) % 1; g.save(); oval(g, q.x, q.y + 5, 8 + p * 10, (8 + p * 10) * 0.42); stroke(g, css(LIT, (1 - p) * 0.9), 1.3); g.restore(); const Y = y - 17 + b * 1.6; g.beginPath(); g.moveTo(x, Y + 6.4); g.lineTo(x - 3, Y + 3); g.lineTo(x + 3, Y + 3); g.closePath(); g.fillStyle = '#3a1458'; g.fill(); oval(g, x, Y - 1, 5.6, 5.2); g.fillStyle = '#3a1458'; g.fill(); stroke(g, '#e4b8ff', 0.9); flame(g, x, Y + 2.2, 2.2, 6.4, f, ['#8a3ce0', '#d890ff', '#fff0ff']); }
  if (ready && near) { g.save(); g.font = 'bold 6.6px "Yu Mincho","Hiragino Mincho ProN",serif'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(40,10,60,0.9)'; const Y = y - 15; g.strokeText('誘いの灯籠', x + 9, Y); g.fillStyle = '#f0d8ff'; g.fillText('誘いの灯籠', x + 9, Y); g.restore(); } void shadow;
}
export function glowSasoi(g, q, X, Y, f, ready) { if (ready && !q.lit) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 29, 17, '#c070ff', 0.7 + 0.2 * S(f * 0.09)); glow(g, X, Y - 6, 26, '#a050ff', 0.35); g.restore(); } if ((q.k || 0) < 0.03) return; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 11, 46 + S(f * 0.1) * 3, '#a050ff', 0.55 * q.k); glow(g, X, Y - 13, 15, '#f0c8ff', 0.7 * q.k); g.restore(); }
