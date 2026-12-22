// festview.js — 鐘の余韻の絵: 鐘の間を埋める光る石。ます目ごとに一度だけ焼いて並べる
import { T, W, ORE, ORES } from './data.js';
import { gem } from './soil.js';
import { mk, rr, body, glow, h2, css, lite, dark, stroke } from '../../core/art.js';
const memo = {};
function tile(k, v) {
  const id = k * 4 + v; if (memo[id]) return memo[id]; const m = mk(T + 4, T + 4, 4), g = m.g, c = ORES[k].color; g.translate(2, 2);
  rr(g, 0.3, 0.3, T - 0.6, T - 0.6, 3); body(g, dark(c, 0.55), 0, T, { hi: 0.35, lo: 0.4, lw: 0.9 }); rr(g, 1.7, 1.5, T - 3.4, T - 4, 2.2); g.fillStyle = css(c, 0.4); g.fill();
  for (const [x, y, r, a] of [[[5, 9.4, 3.6, -0.35], [10.6, 8, 3, 0.4], [8.4, 11.6, 2, 0]], [[7.6, 8, 4.3, 0.1], [12, 11.4, 1.9, 0.6], [3.4, 11.6, 1.8, -0.5]], [[4.6, 6.6, 2.6, -0.2], [10.6, 9.6, 3.8, 0.3], [5, 12, 1.8, 0]], [[8.4, 9.2, 3.8, -0.5], [4, 5.6, 2.1, 0.3], [12.2, 5.2, 1.8, 0.2]]][v]) gem(g, x, y, r, a, c);
  rr(g, 1.2, 1, T - 2.4, 2.2, 1.1); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill(); void stroke; void lite; return (memo[id] = m);
}
export function drawFest(g, s, ox, oy, f) {
  const q = s.hall, L = []; for (let r = q.r0; r <= q.r1; r++) for (let c = q.c0; c <= q.c1; c++) { const i = r * W + c; if (s.g[i] !== ORE) continue; const x = c * T - ox, y = r * T - oy, k = s.sub[i]; g.drawImage(tile(k, (c * 7 + r * 3) & 3).c, x - 2, y - 2, T + 4, T + 4); if (h2(c, r, (f / 34 | 0) + 3) > 0.88) L.push([x, y, k, c, r]); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, y, k, c, r] of L) { const u = Math.sin((f % 34) / 34 * Math.PI), a = x + 4 + h2(c, r, 1) * 8, b = y + 4 + h2(c, r, 2) * 8; glow(g, a, b, 9, ORES[k].color, 0.7 * u); g.fillStyle = `rgba(255,255,255,${u})`; g.fillRect(a - 3.4 * u, b - 0.35, 6.8 * u, 0.7); g.fillRect(a - 0.35, b - 3.4 * u, 0.7, 6.8 * u); } g.restore();
}
