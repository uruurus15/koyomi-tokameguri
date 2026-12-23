// hibashira.js — 火柱の絵: うずを巻いて立ちのぼる炎。芯は白く、先へいくほど赤くちぎれて、火の粉と煙になる（形は時間の式だけで決まる）
import { glow, puff, oval, h2, clamp01, css, mix } from '../../core/art.js';
const RAMP = [[0, '#fffbe0'], [0.22, '#ffe47a'], [0.48, '#ffab30'], [0.75, '#f4601c'], [1, '#a82a16']];
const heat = u => { for (let i = 1; i < RAMP.length; i++) if (u <= RAMP[i][0]) { const [a, c] = RAMP[i - 1], [b, d] = RAMP[i]; return css(mix(c, d, (u - a) / (b - a))); } return RAMP[4][1]; };
// 舌ひとつ: 根もとが丸く、先が風下へ流れて尖る
function tongue(g, x, y, w, h, lean, c) { g.beginPath(); g.moveTo(x, y + w * 0.5); g.bezierCurveTo(x - w * 0.95, y + w * 0.35, x - w * 0.8 + lean * 0.25, y - h * 0.42, x + lean, y - h); g.bezierCurveTo(x + w * 0.3 + lean * 0.7, y - h * 0.5, x + w * 1.05, y + w * 0.1, x, y + w * 0.5); g.closePath(); g.fillStyle = c; g.fill(); }
const wide = u => 0.62 + 0.55 * Math.sin(Math.min(1, u * 1.25) * 2.5) - u * 0.42; // 根もとが締まり、中ほどがふくらむ
export function drawHibashira(g, x, y, w, h, t, a = 1) { // w 幅 h 高さ t 経ったコマ a 濃さ
  if (h < 2) return; const N = 24; g.save(); g.globalAlpha *= a;
  for (let i = 0; i < 5; i++) { const u = (t * 0.016 + i / 5) % 1; puff(g, x + Math.sin(i * 2.3 + t * 0.05) * w * 0.4, y - h * (0.8 + u * 0.5), w * (0.3 + u * 0.4), '#5a4038', 0.4 * Math.sin(u * 3.14), i % 4); }
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - h * 0.35, w * 1.9, '#ff7a20', 0.5, h * 0.75); glow(g, x, y, w * 1.7, '#ffc050', 0.6, w * 0.55); g.restore();
  const L = []; for (let i = 0; i < N; i++) { const u = (t * (0.034 + h2(i, 1) * 0.016) + i / N) % 1, an = i * 2.4 + t * 0.17 + u * 5, r = w * 0.5 * wide(u), z = Math.sin(an); L.push([z, u, x + Math.cos(an) * r * 0.86, y - u * h * 0.86, (0.3 + h2(i, 2) * 0.16) * w * (1 - u * 0.62), h * (0.2 + 0.14 * h2(i, 3)) * (1 - u * 0.3), -Math.sin(an) * w * 0.2]); }
  L.sort((p, q) => p[0] - q[0]); for (const [z, u, X, Y, W, H, ln] of L) { const f = clamp01(u * 9) * clamp01((1 - u) * 5); g.globalAlpha = a * f * (z < 0 ? 0.85 : 0.95); tongue(g, X, Y, W, H, ln, heat(clamp01(u * 0.8 + (z < 0 ? 0.3 : 0.12)))); if (z > -0.3 && u < 0.8) tongue(g, X, Y + W * 0.12, W * 0.55, H * 0.62, ln * 0.6, heat(clamp01(u * 0.75 - 0.06))); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; for (let i = 0; i < 4; i++) { const u = i / 4; glow(g, x + Math.sin(t * 0.2 + i) * w * 0.08, y - h * u * 0.62 - w * 0.1, w * (0.44 - u * 0.24), '#fff0b0', 0.5 - u * 0.3, h * 0.17); }
  for (let s = 0; s < 2; s++) { let px = 0, py = 0; for (let k = 0; k <= 26; k++) { const u = k / 26, an = u * 8.4 - t * 0.24 + s * 3.14, X = x + Math.cos(an) * w * 0.6 * wide(u), Y = y - u * h * 0.9; const q = clamp01(Math.sin(an) * 1.6); if (k && q > 0.02) { g.lineCap = 'round'; g.strokeStyle = `rgba(255,232,150,${0.5 * (1 - u) * q})`; g.lineWidth = (1.9 * (1 - u) + 0.3) * q; g.beginPath(); g.moveTo(px, py); g.lineTo(X, Y); g.stroke(); } px = X; py = Y; } } // うずの筋
  for (let i = 0; i < 16; i++) { const u = (t * 0.026 + h2(i, 6)) % 1, X = x + (h2(i, 7) - 0.5) * w * (0.8 + u * 1.7) + Math.sin(t * 0.16 + i) * 2, Y = y - h * (0.2 + u * 1.05); g.fillStyle = `rgba(255,${200 - (u * 90 | 0)},90,${1 - u})`; oval(g, X, Y, 0.9 - u * 0.4); g.fill(); }
  g.restore();
}
