// onibi.js — 鬼火の絵。三つ又にゆれる火の頭、火の手、つり目とぎざぎざの口（回廊の鬼火・分かれ火、坑道の灯の霊で使う）
import { css, glow, oval, poly, stroke, body, dark } from './core/art.js';
const S = Math.sin;
function tongue(g, r, t, k) { // k 1=外 0.7=中
  const a = S(t * 0.19) * r * 0.16, b = S(t * 0.23 + 1.7) * r * 0.2, c = S(t * 0.17 + 3.1) * r * 0.16, h = 1 + S(t * 0.27) * 0.05;
  g.beginPath(); g.moveTo(0, r * 0.12); g.bezierCurveTo(-r * 0.75 * k, r * 0.16, -r * 1.16 * k, -r * 0.34, -r * 1.06 * k, -r * 0.95);
  g.bezierCurveTo(-r * 1.02 * k, -r * 1.3, -r * 1.2 * k + a, -r * 1.55 * h, (-r * 0.98 + a) * k, -r * 2.02 * h * k); g.bezierCurveTo((-r * 0.78 + a) * k, -r * 1.76 * k, -r * 0.6 * k, -r * 1.7 * k, -r * 0.46 * k, -r * 1.72 * k);
  g.bezierCurveTo(-r * 0.4 * k, -r * 2.2 * k, -r * 0.2 * k + b * 0.4, -r * 2.5 * h * k, (r * 0.2 + b) * k, -r * 3 * h * k); g.bezierCurveTo((r * 0.16 + b) * k, -r * 2.4 * k, r * 0.5 * k, -r * 2.2 * k, r * 0.48 * k, -r * 1.7 * k);
  g.bezierCurveTo(r * 0.62 * k, -r * 1.74 * k, r * 0.86 * k + c, -r * 1.76 * k, (r * 1.02 + c) * k, -r * 2.1 * h * k); g.bezierCurveTo(r * 1.2 * k + c, -r * 1.6, r * 1.04 * k, -r * 1.3, r * 1.06 * k, -r * 0.95);
  g.bezierCurveTo(r * 1.16 * k, -r * 0.34, r * 0.75 * k, r * 0.16, 0, r * 0.12); g.closePath();
}
// 足もと(0,0)、半径 r。c=[ふち, 外, 中, 芯], look 見る向き(-1〜1)、mood 'angry' | 'sly' | 'sad' | 'glad'（とじた目でほほえむ）、hands 火の手
export function onibi(g, r, t, c, { look = 0, mood = 'angry', white = false, hands = true, mouth = true } = {}) {
  const lw = r * 0.13, W = q => (white ? '#ffffff' : q); g.lineJoin = 'round';
  if (hands) for (const d of [-1, 1]) { const q = S(t * 0.12 + d) * r * 0.16; g.beginPath(); g.moveTo(d * r * 0.9, -r * 0.62); g.bezierCurveTo(d * r * 1.3, -r * 0.3 + q, d * r * 1.62, -r * 0.5 + q, d * r * 1.74, -r * 1.12 + q); g.bezierCurveTo(d * r * 1.5, -r * 0.9 + q, d * r * 1.3, -r * 0.98 + q, d * r * 0.96, -r * 1.06); g.closePath(); body(g, W(c[1]), -r * 1.2, 0, { hi: 0.4, lo: 0.1, line: white ? 0.1 : 0.6, lw }); }
  tongue(g, r, t, 1); const gr = g.createLinearGradient(0, -r * 3, 0, r * 0.1); gr.addColorStop(0, W(c[0])); gr.addColorStop(0.5, W(c[1])); gr.addColorStop(1, W(css(c[1]))); g.fillStyle = gr; g.fill(); stroke(g, white ? '#ffffff' : dark(c[0], 0.42), lw * 1.15);
  g.save(); g.translate(0, -r * 0.06); tongue(g, r, t + 9, 0.74); g.fillStyle = W(c[2]); g.fill(); g.restore(); oval(g, 0, -r * 0.72, r * 0.78, r * 0.7); const q = g.createRadialGradient(0, -r * 0.6, 0, 0, -r * 0.7, r * 0.8); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, W(c[3])); q.addColorStop(1, css(W(c[3]), 0)); g.fillStyle = q; g.fill();
  if (white) return; const ink = dark(c[0], 0.72), x = look * r * 0.2, y = -r * 0.86;
  for (const d of [-1, 1]) { const ex = x + d * r * 0.42; g.beginPath(); if (mood === 'glad') { g.arc(ex, y + r * 0.1, r * 0.22, 3.3, 6.12); stroke(g, ink, r * 0.12); oval(g, x + d * r * 0.68, y + r * 0.34, r * 0.17, r * 0.1); g.fillStyle = 'rgba(255,120,150,0.6)'; g.fill(); continue; } if (mood === 'sad') { g.ellipse(ex, y, r * 0.2, r * 0.27, 0, 0, 6.2832); } else { g.moveTo(ex - d * r * 0.3, y - r * 0.02); g.quadraticCurveTo(ex, y + r * 0.42, ex + d * r * 0.3, y - r * 0.3); g.closePath(); } g.fillStyle = ink; g.fill(); oval(g, ex + look * r * 0.05 - d * r * 0.01, y - (mood === 'sad' ? r * 0.08 : -r * 0.02), r * 0.075); g.fillStyle = '#fff'; g.fill(); oval(g, x + d * r * 0.68, y + r * 0.34, r * 0.15, r * 0.09); g.fillStyle = 'rgba(255,120,150,0.5)'; g.fill(); }
  if (!mouth) return; const my = y + r * 0.36; if (mood === 'sly' || mood === 'glad') { g.beginPath(); g.moveTo(x - r * 0.26, my); g.quadraticCurveTo(x, my + r * 0.24, x + r * 0.26, my); stroke(g, ink, r * 0.11); return; }
  if (mood === 'sad') { oval(g, x, my + r * 0.08, r * 0.1, r * 0.13); g.fillStyle = ink; g.fill(); return; }
  g.beginPath(); g.moveTo(x - r * 0.36, my - r * 0.02); g.quadraticCurveTo(x, my + r * 0.56, x + r * 0.36, my - r * 0.02); g.closePath(); g.fillStyle = ink; g.fill(); for (const d of [-1, 1]) { poly(g, [x + d * r * 0.27, my, x + d * r * 0.17, my + r * 0.17, x + d * r * 0.06, my]); g.fillStyle = '#fff'; g.fill(); }
}
export const halo = (g, x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r, c, a); g.restore(); };
