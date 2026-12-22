// workview.js — 回廊の主の間の道具の絵: 影しばりの灯籠と大太鼓、縛りの光
import { css, glow, shadow, poly, rr, oval, body, ball, stroke, flame } from '../../core/art.js';
import { SHADE_R, DRUM_CD, SHADE_LIT } from './bosswork.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832;
const ln = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
export function drawShade(g, o, f) { // 背の高い金灯籠。ともると光の輪が床に広がる
  const { x, y } = o, k = o.lit ? Math.min(1, o.t / 10) * Math.min(1, (SHADE_LIT - o.t) / 60) : 0; shadow(g, x, y + 7, 12, 4, 0.5);
  if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.save(); g.translate(x, y + 4); g.scale(1, 0.66); glow(g, 0, 0, SHADE_R, '#ffc868', 0.42 * k * (o.t < 90 ? 1.4 : 0.7)); g.restore(); oval(g, x, y + 4, SHADE_R * (0.98 + 0.02 * S(f * 0.1)), SHADE_R * 0.66); stroke(g, `rgba(255,220,140,${0.22 * k})`, 1); glow(g, x, y - 16, 28, '#ffd890', 0.8 * k); g.restore(); }
  poly(g, [x - 8, y + 7, x - 6, y + 2.6, x + 6, y + 2.6, x + 8, y + 7]); body(g, '#6c6480', y + 2, y + 7, { lw: 0.7 }); rr(g, x - 1.8, y - 8, 3.6, 11, 0.6); body(g, '#c89a4a', y - 8, y + 3, { hi: 0.5, lw: 0.6 }); oval(g, x, y - 8, 6.4, 2); body(g, '#c89a4a', y - 10, y - 6, { hi: 0.5, lw: 0.6 });
  poly(g, [x - 5, y - 9, x + 5, y - 9, x + 6.6, y - 20, x - 6.6, y - 20]); body(g, k > 0 ? '#ffe6a4' : '#4a4660', y - 20, y - 9, { hi: k > 0 ? 0.7 : 0.25, lw: 0.75 }); for (const a of [-0.36, 0, 0.36]) ln(g, '#8a6428', 0.8, x + a * 10, y - 9, x + a * 13.4, y - 20); if (k > 0) flame(g, x, y - 11, 5, 7.4 + S(f * 0.3), f + x);
  g.beginPath(); g.moveTo(x - 10, y - 19.6); g.quadraticCurveTo(x - 4, y - 21.4, x, y - 27); g.quadraticCurveTo(x + 4, y - 21.4, x + 10, y - 19.6); g.quadraticCurveTo(x, y - 17.6, x - 10, y - 19.6); body(g, '#c89a4a', y - 27, y - 18, { hi: 0.55, lw: 0.75 }); ball(g, x, y - 27.6, 1.7, '#f0c870', { lw: 0.4 });
  if (!o.lit) { const b = Math.abs(S(f * 0.08)) * 2; g.save(); g.globalCompositeOperation = 'lighter'; oval(g, x, y + 6, 13 + b, 4.6); stroke(g, 'rgba(255,210,130,0.6)', 0.9); g.restore(); }
}
export function drawDrum(g, o, f) { // 台にのせた大太鼓。打つとふるえ、休むあいだは暗い
  const x = o.x + (o.lit && o.t < 24 ? S(o.t * 1.9) * (24 - o.t) * 0.12 : 0), y = o.y, on = !o.lit, k = o.lit ? o.t / DRUM_CD : 1; shadow(g, x, y + 13, 19, 5.4, 0.55);
  for (const s of [-1, 1]) { ln(g, '#3a1410', 4.6, x + s * 15, y + 13, x + s * 7, y - 2); ln(g, '#b83426', 3, x + s * 15, y + 13, x + s * 7, y - 2); } rr(g, x - 17, y + 9.6, 34, 4, 1); body(g, '#a02c22', y + 9, y + 14, { lw: 0.8 });
  oval(g, x, y - 5, 16.6, 16.6); body(g, '#8a2c20', y - 22, y + 12, { hi: 0.35, lo: 0.5, lw: 1.1 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ball(g, x + C(a) * 14.8, y - 5 + S(a) * 14.8, 1.05, '#f0c860', { lw: 0.3 }); } oval(g, x, y - 5, 12.8, 12.8); body(g, on ? '#fff0d0' : '#a89a90', y - 18, y + 8, { hi: 0.3, lo: 0.25, lw: 0.7 });
  g.save(); g.translate(x, y - 5); g.fillStyle = on ? '#b82a20' : '#6a4a48'; for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3 + (on ? f * 0.004 : 0)); g.beginPath(); g.arc(0, -4.4, 3.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(2.9, -5.2); g.quadraticCurveTo(6.6, -1.6, 4, 3.6); g.quadraticCurveTo(4.4, -1.4, 0.6, -2.2); g.closePath(); g.fill(); g.restore(); } g.restore();
  if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 5, 26 + S(f * 0.1) * 2, '#ffb060', 0.32); g.restore(); } else { g.beginPath(); g.arc(x, y - 5, 18.6, -TAU / 4, -TAU / 4 + TAU * k); stroke(g, 'rgba(255,220,140,0.85)', 1.6); }
}
// 影しばり: 金の光の縄
export function drawBind(g, e, f) { const k = Math.min(1, e.bindT / 14), x = e.x, y = e.y; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, e.r * 2.6, '#ffd070', 0.4 * k); for (let i = 0; i < 3; i++) { const yy = y - e.r * 0.9 + i * e.r * 0.75; g.beginPath(); g.ellipse(x, yy, e.r * 1.25, e.r * 0.36, S(i * 2) * 0.24, 0, TAU); g.setLineDash([5, 2.4]); g.lineDashOffset = f * 0.6 * (i % 2 ? 1 : -1); stroke(g, `rgba(255,226,140,${0.95 * k})`, 1.7); } g.setLineDash([]); g.restore(); }
void css;
