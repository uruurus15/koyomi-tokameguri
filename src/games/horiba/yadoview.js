// yadoview.js — 鐘負いヤドカリを盤面に描く。立ち姿は portraits2 の絵を縮めて貼り、転がるときは鐘だけになる
import { body, glow, oval, poly, shadow, stroke, puff } from '../../core/art.js';
import { bossSprite } from '../../bossart.js';
import { span, BUB, DIZ } from './yado.js';
const S = Math.sin, C = Math.cos, Z = 0.2;
export function drawYado(g, s, ox, oy, f, add) {
  const b = s.boss, B = span(s), x = b.x - ox, y = b.y - oy, F = B.F - oy, roll = (b.kind === 'low' && (b.st === 'tell' || b.st === 'rush')) || b.st === 'flee', diz = b.st === 'dizzy'; g.save(); g.beginPath(); g.rect(B.L - ox - 18, B.C - oy - 3, B.R - B.L + 36, B.F - B.C + 6); g.clip();
  shadow(g, x, F - 0.6, 15 - Math.min(8, (F - y) * 0.12), 2.6, 0.45); const sq = b.st === 'tell' && b.kind === 'drop' ? 1 - 0.24 * Math.min(1, (b.t0 - b.t) / 14) : b.st === 'rush' && b.kind === 'drop' ? 1.1 : 1;
  if (roll) { if (b.st === 'rush') for (let i = 1; i < 4; i++) { g.save(); g.globalAlpha = 0.24 - i * 0.05; oval(g, x - b.dir[0] * i * 8, y - 14, 14, 13); g.fillStyle = '#7ad0b0'; g.fill(); g.restore(); } bossSprite(g, 'yado', x + (b.st === 'tell' ? S(f * 1.7) * 0.9 : 0), y + 2.2, Z, 0, { rot: b.spin, k: { v: 'roll' } }); }
  else bossSprite(g, 'yado', x, y + 0.8 - (b.run ? Math.abs(S(f * 0.24)) * 1.2 : 0), Z, b.run ? f * 2 : f, { flip: b.face < 0, sx: 2 - sq, sy: sq, rot: diz ? S(f * 0.12) * 0.09 : 0, k: diz ? { v: 'diz' } : {} });
  if (diz) for (let i = 0; i < 4; i++) { const a = f * 0.09 + i * 1.571, X = x + C(a) * 15, Y = y - 37 + S(a) * 4, r = 2.3; g.beginPath(); for (let j = 0; j < 10; j++) { const q = j * 0.628 + f * 0.05, z = j % 2 ? r * 0.45 : r; j ? g.lineTo(X + C(q) * z, Y + S(q) * z) : g.moveTo(X + C(q) * z, Y + S(q) * z); } g.closePath(); body(g, '#ffe05a', Y - 3, Y + 3, { lw: 0.5 }); }
  if (diz) { g.save(); g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y - 14, 21, -1.571, -1.571 + 6.283 * b.t / DIZ); stroke(g, '#ffe28a', 1.4); g.restore(); }
  for (const q of b.bub) { const X = q.x - ox, Y = q.y - oy, r = q.r * Math.min(1, q.t / 12), wob = S(f * 0.12 + q.ph) * 0.5, end = q.t > BUB - 50 && (q.t >> 2) % 2; g.save(); g.globalAlpha = end ? 0.45 : 0.95; oval(g, X, Y, r + wob, r - wob); const h = g.createRadialGradient(X - r * 0.3, Y - r * 0.3, r * 0.2, X, Y, r); h.addColorStop(0, 'rgba(220,250,255,0.12)'); h.addColorStop(0.72, 'rgba(120,210,240,0.3)'); h.addColorStop(1, 'rgba(240,190,255,0.75)'); g.fillStyle = h; g.fill(); stroke(g, 'rgba(235,252,255,0.95)', 0.9); oval(g, X - r * 0.36, Y - r * 0.42, r * 0.26, r * 0.17, -0.6); g.fillStyle = '#ffffff'; g.fill(); g.restore(); }
  if (b.st === 'rush' && b.kind === 'low' && b.y >= B.F - 1) for (let i = 0; i < 3; i++) puff(g, x - b.dir[0] * (10 + i * 7), F - 3 - i, 5 - i, '#c8a888', 0.5 - i * 0.13, i); g.restore(); void poly; void add;
}
// 予告: 転がる向きの帯 / 落ちる所の輪
export function yadoTell(g, s, ox, oy, f, add, label) {
  const b = s.boss, B = span(s), a = 0.45 + 0.35 * S(f * 0.45); if (b.st === 'spit') { label('!', b.x - ox, b.y - oy - 42, 12, '#a0e8ff'); return; } if (!(b.st === 'tell' || (b.st === 'rush' && b.kind === 'drop'))) return; const y = B.F - oy;
  if (b.kind === 'low') { const x = b.x - ox, d = b.dir[0]; add(() => { const h = g.createLinearGradient(x, 0, x + d * 190, 0); h.addColorStop(0, `rgba(255,80,40,${a * 0.55})`); h.addColorStop(1, 'rgba(255,80,40,0)'); g.fillStyle = h; g.fillRect(Math.min(x, x + d * 190), y - 27, 190, 27); }); for (let i = 0; i < 3; i++) { const X = x + d * (26 + i * 15 + (f * 0.6) % 15); poly(g, [X, y - 20, X + d * 7, y - 13.5, X, y - 7, X + d * 2.6, y - 13.5]); g.fillStyle = `rgba(255,214,110,${a * (1 - i * 0.25)})`; g.fill(); } label('!', x, y - 46, 12, '#ffd060'); }
  else { const x = b.tx - ox; add(() => glow(g, x, y - 2, 30, '#ff5a30', a)); for (const r of [27, 17]) { oval(g, x, y - 2, r, r * 0.17); stroke(g, `rgba(255,190,90,${a + 0.2})`, 1.3); } label('!', x, y - 14, 12, '#ffd060'); }
}
