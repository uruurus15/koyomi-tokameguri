// tsuki.js — 疾駆で土を突き抜けるあいだの絵。体の先に狐火のきり、うしろに土の筋。決まりには関わらない
import { glow, flame, clamp01, h2, css } from '../../core/art.js';
const S = Math.sin, C = Math.cos, AO = ['#1f6cf0', '#6cc4ff', '#eefaff'];
export const boring = p => !!(p.drill && p.drill.tsuki) || (p.dash > 0 && p.bore > 0 && p.bore < 3);
export function drawTsuki(g, x, y, d, f, soil, k = 1) { // x, y = 体の中心、d = 向き
  g.save(); g.translate(x, y); g.scale(d, 1); g.globalAlpha = k;
  for (let i = 0; i < 7; i++) { const v = (f * 0.09 + h2(i, 91)) % 1, Y = (h2(i, 92) - 0.5) * 17, X = -8 - v * 30; g.save(); g.globalAlpha = k * (1 - v) * 0.9; g.translate(X, Y + v * v * 7); g.rotate(v * 8 + i); g.fillStyle = css(soil); g.fillRect(-1.6, -1.3, 3.2, 2.6); g.restore(); }
  g.save(); g.translate(12.5, 1); g.rotate(1.5708); g.globalAlpha = k * 0.85; flame(g, 0, 2, 17, 27 + 2 * S(f * 0.7), f, AO); // まんなかの一本に、三すじの火がねじれて巻きつく
  for (let i = 0; i < 3; i++) { const a = f * 0.6 + i * 2.094, front = C(a) > 0; g.beginPath(); for (let n = 0; n <= 10; n++) { const v = n / 10, r = 9 * (1 - v) ** 0.8, w = a + v * 5; g[n ? 'lineTo' : 'moveTo'](S(w) * r, -v * 27 + 1); } g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = k * (front ? 0.95 : 0.45); g.strokeStyle = front ? '#eefaff' : '#6cc4ff'; g.lineWidth = front ? 1.1 : 0.8; g.stroke(); } g.restore();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; glow(g, 30, 1, 8, '#5ab8ff', 0.7);
  g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const v = clamp01(((f * 0.14 + i * 0.25) % 1)), Y = -9 + i * 6; g.beginPath(); g.moveTo(-6 - v * 18, Y); g.lineTo(-15 - v * 26, Y); g.strokeStyle = `rgba(150,215,255,${0.6 * (1 - v)})`; g.lineWidth = 1.2; g.stroke(); }
  g.restore();
}
