// yokoview.js — 茸の横穴の絵: 眠った茸はつぼんで青白く、灯ると傘をひらいて跳ねる。ぜんぶ灯った穴は、胞子の光がただよう
import { glow, oval, body, stroke, shadow, h2, clamp01 } from '../../core/art.js';
const COL = [['#ffcf6a', '#fff2c0', '#c8762a'], ['#6af0c8', '#e0fff2', '#1f8a7c'], ['#ff9ad8', '#ffe6f6', '#a83c86']], ease = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
function cap(g, x, y, w, h, lean, open, C, lit) { // 根もと x,y から h の高さに、幅 w の傘
  const tx = x + lean, ty = y - h; g.beginPath(); g.moveTo(x - 1.7, y + 0.6); g.quadraticCurveTo(x - 0.8 + lean * 0.2, y - h * 0.5, tx - 1.1, ty + 1); g.lineTo(tx + 1.1, ty + 1); g.quadraticCurveTo(x + 1 + lean * 0.2, y - h * 0.5, x + 1.9, y + 0.6); g.closePath(); body(g, lit ? '#fff0d0' : '#8c94ae', ty, y, { lo: 0.4, lw: 0.6 });
  const d = 2.2 + open * 1.4, q = w * (0.5 + open * 0.5); if (open > 0.3) { oval(g, tx, ty + 1, q * 0.84, d * 0.4); g.fillStyle = lit ? C[1] : '#565e78'; g.fill(); stroke(g, lit ? C[2] : '#343a52', 0.4); }
  g.beginPath(); g.moveTo(tx - q, ty + 1.2); g.bezierCurveTo(tx - q * 1.02, ty - d * 1.5, tx - q * 0.4, ty - d * 2.3, tx, ty - d * 2.3); g.bezierCurveTo(tx + q * 0.4, ty - d * 2.3, tx + q * 1.02, ty - d * 1.5, tx + q, ty + 1.2); g.quadraticCurveTo(tx, ty + 0.2 - open, tx - q, ty + 1.2); g.closePath(); body(g, lit ? C[0] : '#6c7698', ty - d * 2.3, ty + 1.4, { hi: 0.5, lo: 0.35, lw: 0.75 });
  g.fillStyle = lit ? 'rgba(255,255,255,0.85)' : 'rgba(200,210,236,0.45)'; for (const [a, b, r] of [[-0.45, 0.8, 0.8], [0.12, 1.45, 1], [0.55, 0.7, 0.65]]) { oval(g, tx + q * a, ty - d * b, r * (0.6 + open * 0.5), r * 0.62); g.fill(); }
}
export function drawYoko(g, q, n, ox, oy, f, vis) {
  const C = COL[n % 3]; q.caps.forEach((a, i) => { const x = a.x - ox, y = a.y - oy; if (!vis(x, y, 24)) return; const lit = a.lit > 0, k = lit ? clamp01(a.lit / 26) : 0, o = lit ? Math.max(0, ease(k)) : 0, s = h2(i, n), sw = Math.sin(f * 0.03 + i * 1.7) * 0.7, sq = lit && a.lit < 26 ? 1 + Math.sin(k * 9) * 0.22 * (1 - k) : 1;
    shadow(g, x, y + 0.4, 9, 2, 0.4); g.save(); g.translate(x, y); g.scale(2 - sq, sq); cap(g, 5.6, 0, 3.4, 5 + s * 2, 1.4 + sw * 0.6, o * 0.9, C, lit); cap(g, -5.4, 0, 3, 4 + (1 - s) * 2.4, -1.5 + sw * 0.5, o * 0.9, C, lit); cap(g, 0, 0, 6.6, 9.5 + s * 2.5, sw, o, C, lit); g.restore(); });
}
// 闇をあける所と、灯りの色。眠った茸もほのかに見えるので、土の中の穴の形がわかる
export function yokoLights(q, n, ox, oy, f, hole, warm) { const C = COL[n % 3]; q.caps.forEach((a, i) => { const x = a.x - ox, y = a.y - oy - 9; if (x < -80 || x > 560 || y < -80 || y > 350) return; const k = a.lit ? clamp01(a.lit / 20) : 0; hole(x, y, 20 + k * 30 + Math.sin(f * 0.05 + i) * 1.5, 0.5 + k * 0.42); warm.push([x, y, 16 + k * 26, a.lit ? C[0] : '#8ab0ff', a.lit ? 0.34 : 0.14]); }); }
export function sporesOf(g, q, n, ox, oy, f) { // ぜんぶ灯った穴の胞子（加算で描く）
  if (!q.done) return; const C = COL[n % 3], L = q.len; for (let i = 0; i < 26; i++) { const t = (f * 0.0022 * (0.6 + h2(i, 3)) + h2(i, 5)) % 1, c = h2(i, 8) * (L - 1), r = q.R[Math.round(c)], x = (q.c0 + c + 0.5) * 16 - ox + Math.sin(f * 0.02 + i) * 5, y = (r + 1) * 16 - 3 - t * 26 - oy; if (x < 0 || x > 480 || y < 0 || y > 270) continue; g.globalAlpha = Math.sin(t * Math.PI) * 0.9; glow(g, x, y, 4.5, C[0], 0.5); g.fillStyle = C[1]; oval(g, x, y, 0.6); g.fill(); } g.globalAlpha = 1;
}
