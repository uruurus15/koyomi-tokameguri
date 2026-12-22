// cartview.js — トロッコの絵。x は車体のまん中、y は車輪の下
import { css, glow, oval, rr, poly, body, ball, stroke, shadow, flame } from '../../core/art.js';
export function cartBack(g, x, y, a, d) { g.save(); g.translate(x, y); g.rotate(a); g.scale(d, 1); rr(g, -8.4, -10.4, 16.8, 5, 1); body(g, '#5a3420', -10, -5, { lw: 0.7 }); g.restore(); }
export function cartFront(g, x, y, a, d, f, v = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(d, 1);
  poly(g, [-9.4, -9.6, 9.6, -9.6, 8, -2.2, -7.6, -2.2]); body(g, '#a8643a', -10, -2, { hi: 0.35, lo: 0.3, lw: 0.85 }); g.save(); g.clip(); for (const q of [-5.4, -1.8, 1.8, 5.4]) { g.beginPath(); g.moveTo(q * 1.08, -10); g.lineTo(q * 0.92, -2); stroke(g, 'rgba(60,28,14,0.55)', 0.5); } g.restore();
  rr(g, -10, -10.8, 20.2, 2.4, 0.8); body(g, '#8a94a8', -11, -8, { hi: 0.55, lw: 0.65 }); for (const q of [-7.4, 7.4]) { rr(g, q - 0.9, -9, 1.8, 6.6, 0.4); body(g, '#7a8498', -9, -2, { lw: 0.45 }); }
  ball(g, 0, -5.7, 2.5, '#ffe6b0', { lw: 0.5 }); for (const q of [-1, 1]) { poly(g, [q * 0.5, -7.4, q * 2.5, -9, q * 2.3, -6.4]); body(g, '#ff9a4a', -9, -6, { lw: 0.35 }); g.beginPath(); g.arc(q * 1.05, -5.6, 0.6, 3.5, 5.9); stroke(g, '#3a1c10', 0.4); } oval(g, 0, -4.7, 0.42, 0.3); g.fillStyle = '#3a1c10'; g.fill();
  for (const q of [-5, 5]) { ball(g, q, -0.6, 2.7, '#5c6478', { hi: 0.4, lw: 0.7 }); g.save(); g.translate(q, -0.6); g.rotate(f * 0.12 * Math.max(0.0, v)); for (let i = 0; i < 3; i++) { g.rotate(1.047); g.beginPath(); g.moveTo(-1.9, 0); g.lineTo(1.9, 0); stroke(g, '#c8d0e0', 0.55); } g.restore(); oval(g, q, -0.6, 0.8); g.fillStyle = '#ffd45a'; g.fill(); }
  g.beginPath(); g.moveTo(9, -9); g.lineTo(11.4, -9.6); stroke(g, '#3c2418', 0.8); ball(g, 12, -7.6, 1.9, '#ffd46a', { hi: 0.7, lw: 0.5 }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 12, -7.6, 10, '#ffb848', 0.7); if (v > 2) { g.globalAlpha = 0.28; g.beginPath(); g.moveTo(12, -9); g.lineTo(60, -24); g.lineTo(60, 8); g.lineTo(12, -6); g.closePath(); const q = g.createLinearGradient(12, 0, 60, 0); q.addColorStop(0, '#ffe0a0'); q.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = q; g.fill(); } g.restore();
  g.restore();
}
// 線路。寝た線路（小部屋）は木の枕木、走ったあとの線路は狐火で光る
export function rails(g, x0, x1, y) { for (let x = x0 + 3; x < x1 - 1; x += 6.4) { rr(g, x - 1.2, y - 1.8, 2.6, 2.2, 0.4); body(g, '#7a4a2c', y - 2, y + 0.4, { lw: 0.4 }); } g.beginPath(); g.moveTo(x0, y - 2); g.lineTo(x1, y - 2); stroke(g, '#3a3444', 1.7); stroke(g, '#c0c8d8', 0.7); }
export function fireRails(g, pts, ox, oy, f) {
  if (pts.length < 2) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = 1 - b.t / b.life; if (k <= 0 || b.cut) continue; g.globalAlpha = k; g.beginPath(); g.moveTo(a.x - ox, a.y - oy); g.lineTo(b.x - ox, b.y - oy); stroke(g, '#ff8a30', 2.6); stroke(g, '#fff0b0', 0.8); if (i % 2) { g.beginPath(); g.moveTo(b.x - ox, b.y - oy - 1); g.lineTo(b.x - ox, b.y - oy + 2.4); stroke(g, '#ffb850', 1.4); } if (i % 5 === 0) flame(g, b.x - ox, b.y - oy - 1, 2.2 * k + 0.6, 5 * k + 1, f + i * 7); } g.restore();
}
export function parked(g, q, x, y, f) { shadow(g, x, y, 11, 2, 0.5); cartBack(g, x, y - 1.4, 0, q.dir); cartFront(g, x, y - 1.4, 0, q.dir, 0, 0); const k = (f % 110) / 110; if (k < 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x - 6 + k * 40, y - 11, 7, '#fff0c0', Math.sin(k / 0.3 * 3.14)); g.restore(); } }
void css;
