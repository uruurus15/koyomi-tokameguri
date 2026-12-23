// kekkaiview.js — 結界柱の絵: 床の輪、柱、妖をつつむ膜、割れるところ
import { glow, poly, rr, oval, body, stroke, shadow, dark } from '../../core/art.js';
import { inRing, KR, KH, KK } from './kekkai.js';
const S = Math.sin, C = Math.cos, add = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
const breaks = []; void KK;
export function kekkaiFloor(g, s, f) { // 床の輪: 二重の線と、まわる印
  for (const o of s.props || []) if (o.kekkai && !o.dead) { const k = Math.min(1, (s.room.t || 0) / 30), R = KR * k, x = o.x, y = o.y + 4; g.save(); g.translate(x, y); g.scale(1, 0.8); oval(g, 0, 0, R, R); g.fillStyle = 'rgba(150,60,220,0.13)'; g.fill(); stroke(g, 'rgba(40,10,70,0.55)', 3.2); stroke(g, `rgba(214,150,255,${0.75 + 0.2 * S(f * 0.08)})`, 1.3); oval(g, 0, 0, R - 7, R - 7); stroke(g, 'rgba(214,150,255,0.35)', 0.8);
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * 6.283 + f * 0.004); g.translate(R - 3.5, 0); g.rotate(0.785); g.fillStyle = i % 3 ? 'rgba(200,130,255,0.7)' : '#fff0ff'; const q = i % 3 ? 1.4 : 2.4; g.fillRect(-q, -q, q * 2, q * 2); g.restore(); } g.restore(); }
}
export function drawKekkai(g, o, f, now) { // 柱: 角ばった石に、しめ縄と札。打つたびにひびが増える
  const hit = now - o.hitF < 8, x = o.x + (hit ? S(now * 2.6) * 1.6 : 0), y = o.y, c = '#6a5a8c', lost = KH - o.hp, p = 0.6 + 0.4 * S(f * 0.1); shadow(g, x, y + 7, 12, 4, 0.55); add(g, () => glow(g, x, y - 14, 34, '#b060ff', 0.4 + 0.2 * p));
  poly(g, [x - 9, y + 7, x - 7.4, y + 1, x + 7.4, y + 1, x + 9, y + 7]); body(g, dark(c, 0.2), y, y + 7, { lw: 0.8 }); poly(g, [x - 6, y + 2, x - 5, y - 26, x, y - 33, x + 5, y - 26, x + 6, y + 2]); body(g, c, y - 33, y + 2, { hi: 0.42, lo: 0.4, lw: 0.9 });
  poly(g, [x, y - 33, x + 5, y - 26, x + 6, y + 2, x + 1.6, y + 2, x + 0.6, y - 26]); g.fillStyle = 'rgba(20,8,40,0.28)'; g.fill();
  rr(g, x - 7, y - 21, 14, 3.6, 1.6); body(g, '#ecdcae', y - 21, y - 17, { lw: 0.6 }); for (const q of [-4, 0, 4]) { poly(g, [x + q - 1.2, y - 17.6, x + q + 1.4, y - 17.6, x + q + 0.4, y - 15, x + q + 1.8, y - 15, x + q - 0.6, y - 10.6, x + q - 0.2, y - 13.4, x + q - 1.6, y - 13.4]); g.fillStyle = '#fffaf0'; g.fill(); }
  add(g, () => { g.fillStyle = `rgba(236,190,255,${0.6 + 0.4 * p})`; poly(g, [x, y - 9.4, x + 2.6, y - 5.6, x, y - 1.8, x - 2.6, y - 5.6]); g.fill(); glow(g, x, y - 5.6, 9, '#e0a0ff', 0.8 * p); });
  const L = [[-4, -26, -1, -22, -3, -14, 0, -9], [4, -24, 1, -15, 4, -9, 2, -1], [-5, -8, -1, -5, -3, 1]]; for (let i = 0; i < lost && i < 3; i++) { const q = L[i]; for (const [c2, w] of [['#1c0c30', 1.8], ['#f0c8ff', 0.7]]) { g.beginPath(); g.moveTo(x + q[0], y + q[1]); for (let j = 2; j < q.length; j += 2) g.lineTo(x + q[j], y + q[j + 1]); stroke(g, c2, w); } }
  if (hit) add(g, () => glow(g, x, y - 12, 22, '#ffffff', 0.7));
}
export function kekkaiWrap(g, s, f) { // 輪の中の妖をつつむ膜と、柱からの糸
  const P = (s.props || []).filter(o => o.kekkai && !o.dead); if (P.length) for (const e of s.enemies) { if (e.dead || e.spawnT > 0 || !inRing(s, e)) continue; const y = e.y - (e.z || 0) - 4, r = e.r + 6 + S(f * 0.12 + e.uid) * 0.6, o = P.reduce((a, b) => (Math.hypot(a.x - e.x, a.y - e.y) < Math.hypot(b.x - e.x, b.y - e.y) ? a : b));
    add(g, () => { g.globalAlpha = 0.5; g.beginPath(); g.moveTo(o.x, o.y - 6); g.quadraticCurveTo((o.x + e.x) / 2, (o.y + y) / 2 - 14, e.x, y); g.setLineDash([5, 5]); g.lineDashOffset = -f * 0.7; stroke(g, '#c880ff', 1); g.setLineDash([]); g.globalAlpha = 1; });
    oval(g, e.x, y, r, r * 1.06); g.fillStyle = 'rgba(180,100,255,0.16)'; g.fill(); stroke(g, 'rgba(60,20,100,0.6)', 1.9); stroke(g, 'rgba(228,180,255,0.9)', 0.9); g.beginPath(); g.arc(e.x, y, r - 2, 3.6, 4.5); stroke(g, 'rgba(255,255,255,0.85)', 1.3); }
  for (const b of breaks) { b.t++; const k = b.t / 34, a = 1 - k; add(g, () => { g.globalAlpha = a; g.save(); g.translate(b.x, b.y + 4); g.scale(1, 0.8); oval(g, 0, 0, KR * (1 - 0.1 * k), KR * (1 - 0.1 * k)); stroke(g, '#e0a0ff', 5 * a); g.restore(); glow(g, b.x, b.y - 10, 70 * (0.4 + k), '#d090ff', 0.9 * a); for (const [x, y] of b.to) { g.beginPath(); const n = 6; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? S(i * 9.1 + b.t) * 7 : 0; g[i ? 'lineTo' : 'moveTo'](b.x + (x - b.x) * u + j, b.y - 8 + (y - b.y + 8) * u + j * 0.6); } stroke(g, '#ffffff', 2.4 * a); } }); for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283, v = 20 + i % 5 * 13, x = b.x + C(q) * v * k * 1.7, y = b.y - 12 + S(q) * v * k + 60 * k * k, r = 2.6 - k; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(q + k * 6); poly(g, [-r, -r * 0.6, r, -r, r * 0.8, r, -r * 0.7, r * 0.7]); g.fillStyle = i % 2 ? '#8a78b0' : '#5a4a7c'; g.fill(); g.restore(); } }
  while (breaks.length && breaks[0].t > 33) breaks.shift();
}
export const kekkaiEvent = e => { if (e.t === 'kekkaiBreak') breaks.push({ x: e.x, y: e.y, to: e.to, t: 0 }); };
