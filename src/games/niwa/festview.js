// festview.js — 蛍の宴の絵: 庭をひととき夜にして、光の列を浮かべる
import { glow } from '../../core/art.js';
import { WAIT, FEST_T } from './fest.js';
const TAU = 6.2832;
export function drawFest(g, s, X, Y, CW, CH, f, dark) {
  const F = s.fest, p = s.p, k = Math.max(0, Math.min(1, (F.f - 20) / 60, (FEST_T + WAIT + 10 - F.f) / 50)), hx = X(p.x), hy = Y(p.y - 6);
  const q = g.createRadialGradient(hx, hy, 16, hx, hy, 190); q.addColorStop(0, 'rgba(18,24,70,0)'); q.addColorStop(0.35, `rgba(18,24,70,${(dark ? 0.12 : 0.34) * k})`); q.addColorStop(1, `rgba(12,14,52,${(dark ? 0.3 : 0.66) * k})`); g.fillStyle = q; g.fillRect(0, 0, CW, CH);
  g.save(); g.globalCompositeOperation = 'lighter'; let last = null;
  for (const m of F.L) { if (m.t < 0) { last = null; continue; } const a = Math.min(1, m.t / 12, (330 - m.t) / 50), x = X(m.x) + Math.sin(f * 0.05 + m.ph) * 1.6, y = Y(m.y) - 5 + Math.sin(f * 0.08 + m.ph * 0.8) * 2, b = m.v > 1, u = 0.72 + 0.28 * Math.sin(f * 0.13 - m.ph * 0.7);
    if (last && m.ph === last.ph + 1 && Math.hypot(last.x - x, last.y - y) < 34) { g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(x, y); g.strokeStyle = `rgba(190,255,130,${0.2 * a})`; g.lineWidth = 1.1; g.stroke(); } last = { x, y, ph: m.ph };
    glow(g, x, y, b ? 19 : 11, b ? '#ffd860' : '#b8ff60', 0.85 * a * u); g.beginPath(); g.arc(x, y, (b ? 3.1 : 1.7) * (0.85 + 0.15 * u), 0, TAU); g.fillStyle = b ? `rgba(255,248,200,${a})` : `rgba(246,255,214,${a})`; g.fill();
    if (b) for (let i = 0; i < 4; i++) { const r = f * 0.03 + i * TAU / 4; g.beginPath(); g.moveTo(x + Math.cos(r) * 4, y + Math.sin(r) * 4); g.lineTo(x + Math.cos(r) * 8.5, y + Math.sin(r) * 8.5); g.strokeStyle = `rgba(255,236,150,${0.8 * a})`; g.lineWidth = 0.9; g.stroke(); } }
  // 遠くを舞う蛍
  for (let i = 0; i < 26; i++) { const x = ((i * 97.3 + Math.sin(f * 0.006 + i) * 40 + f * 0.05 * (i % 3 - 1)) % CW + CW) % CW, y = ((i * 53.9 + Math.cos(f * 0.008 + i * 2) * 26) % CH + CH) % CH, a = k * Math.max(0, Math.sin(f * 0.035 + i * 1.9)) * 0.5; if (a > 0.02) glow(g, x, y, 5, '#c8ff70', a); }
  g.restore();
}
