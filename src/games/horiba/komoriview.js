// komoriview.js — やまびこ蝙蝠を盤面に描く。立ち姿は portraits2 の絵を縮めて貼り、こだま・つららはここで描く
import { beat } from './tellview.js';
import { body, glow, oval, poly, shadow, stroke } from '../../core/art.js';
import { bossSprite } from '../../bossart.js';
import { withRim } from '../../core/rim.js';
import { span, DIZ, ICE_T } from './komori.js';
const S = Math.sin, C = Math.cos, Z = 0.2;
function icicle(g, x, y, h, w) { poly(g, [x - w, y - h, x + w, y - h, x + w * 0.5, y - h * 0.4, x, y, x - w * 0.5, y - h * 0.4]); body(g, '#a8d8f0', y - h, y, { hi: 0.6, lo: 0.3, lw: 0.9 }); poly(g, [x - w * 0.45, y - h * 0.92, x - w * 0.05, y - h * 0.92, x - w * 0.12, y - h * 0.35]); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); }
export function drawKomori(g, s, ox, oy, f, add) {
  const b = s.boss, B = span(s), x = b.x - ox, y = b.y - oy, F = B.F - oy, diz = b.st === 'dizzy' || b.st === 'fall', hang = (b.st === 'wait' && b.goal === null && b.y < B.C + 20) || b.st === 'shake', sing = b.st === 'sing' || (b.st === 'tell' && b.kind === 'echo'); g.save(); g.beginPath(); g.rect(B.L - ox - 22, B.C - oy - 3, B.R - B.L + 44, B.F - B.C + 6); g.clip();
  shadow(g, x, F - 0.6, 15 - Math.min(9, (F - y) * 0.08), 2.4, 0.4);
  for (const q of b.ice) { const X = q.x - ox, sh = q.t > 0 ? S(f * 1.6 + q.x) * (q.t < 30 ? 0.9 : 0.3) : 0; icicle(g, X + sh, q.y - oy + 12 * (q.t > 0 ? Math.min(1, (ICE_T + 45 - q.t) / 30) : 1), 17, 4.4); }
  if (b.st === 'rush') for (let i = 1; i < 4; i++) { const u = Math.max(0, b.k - i * 0.05), v = 2 * u - 1, X = b.x0 + (b.x1 - b.x0) * u, Y = b.y0 + (B.F - 15 - b.y0) * (1 - Math.abs(v) ** 1.35); g.save(); g.globalAlpha = 0.26 - i * 0.06; oval(g, X - ox, Y - oy, 14, 10); g.fillStyle = '#9a7ae0'; g.fill(); g.restore(); }
  if (sing) add(() => glow(g, x, y, 30, '#ffb0e0', 0.35 + 0.2 * S(f * 0.3)));
  const tilt = b.st === 'rush' ? b.face * (b.k < 0.5 ? 0.42 : -0.42) : 0, v = diz ? 'diz' : hang ? 'fold' : sing ? 'sing' : '';
  withRim(g, x, y, 46, g => bossSprite(g, 'komori', x + (b.st === 'shake' ? S(f * 1.9) * 1.1 : 0), y + 20, Z, diz ? f : f * 2, { flip: b.face < 0, rot: hang ? Math.PI : diz ? S(f * 0.12) * 0.12 : tilt, white: s.f < (b.whiteT || 0), k: { v } }), { color: '#f0e0ff', a: 0.75, d: 0.55 });
  if (b.st === 'dizzy') { for (let i = 0; i < 4; i++) { const a = f * 0.09 + i * 1.571, X = x + C(a) * 15, Y = y - 24 + S(a) * 4, r = 2.3; g.beginPath(); for (let j = 0; j < 10; j++) { const q = j * 0.628 + f * 0.05, z = j % 2 ? r * 0.45 : r; g[j ? 'lineTo' : 'moveTo'](X + C(q) * z, Y + S(q) * z); } g.closePath(); body(g, '#ffe05a', Y - 3, Y + 3, { lw: 0.5 }); } g.save(); g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y, 21, -1.571, -1.571 + 6.283 * b.t / DIZ); stroke(g, '#ffe28a', 1.4); g.restore(); }
  for (const q of b.wav) { const X = q.x - ox, Y = q.y - oy, c = q.back ? '#8affe0' : '#ff9ad8'; add(() => glow(g, X, Y, q.r * 2, c, 0.5)); g.save(); g.translate(X, Y); g.rotate(q.a); for (let i = 0; i < 3; i++) { const r = q.r * (1 - i * 0.27), d = -i * 4.6 + S(f * 0.4 + i) * 0.7; for (const [w, col] of [[2.6, q.back ? '#0e5a4a' : '#6a1a58'], [1.4, i ? c : '#ffffff']]) { g.beginPath(); g.arc(d - r * 0.5, 0, r, -0.95, 0.95); stroke(g, col, w); } } g.restore(); }
  g.restore();
}
// 予告: 舞いおりる弧 / 声の向き / つららの落ちる所
export function komoriTell(g, s, ox, oy, f, add, label) {
  const b = s.boss, B = span(s), a = beat(f), y = B.F - oy;
  for (const q of b.ice) { if (q.t <= 0 && q.y > B.F - 20) continue; const X = q.x - ox; oval(g, X, y - 2, 11, 2.4); g.fillStyle = `rgba(255,90,50,${a * 0.45})`; g.fill(); stroke(g, `rgba(255,190,90,${a + 0.2})`, 1.1); }
  if (b.st === 'shake') { label('!', b.x - ox, b.y - oy + 30, 12, '#a0e8ff'); return; } if (b.st === 'sing' || (b.st === 'tell' && b.kind === 'echo')) { label('♪', b.x - ox, b.y - oy - 26, 12, '#ffc0ea'); return; }
  if (!(b.st === 'tell' || (b.st === 'rush' && b.k < 0.5)) || b.kind !== 'drop') return; const X = b.tx - ox, y0 = B.C + 21 - oy, x0 = b.x0 - ox, x1 = b.x1 - ox;
  g.save(); g.setLineDash([5, 4]); g.lineDashOffset = -f * 0.7 * b.dx; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, Y = y0 + (y - 15 - y0) * (1 - Math.abs(2 * u - 1) ** 1.35); g[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * u, Y); } stroke(g, `rgba(255,170,100,${Math.min(1, a + 0.25)})`, 2.2); g.restore();
  add(() => glow(g, X, y - 4, 28, '#ff5a30', a)); oval(g, X, y - 2, 24, 3.6); stroke(g, `rgba(255,190,90,${a + 0.2})`, 1.3); label('!', X, y - 16, 12, '#ffd060');
}
