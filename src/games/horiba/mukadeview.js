// mukadeview.js — 鈴鳴り百足を盤面に描く。体は節ごとに向きをそろえ、足は波のように動く
import { beat, arrows } from './tellview.js';
import { ball, body, glow, oval, poly, stroke } from '../../core/art.js';
import { box, FLY } from './mukade.js';
const S = Math.sin, ln = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.lineCap = 'round'; stroke(g, c, w); };
function bell(g, x, y, r) { oval(g, x, y, r + 0.7, r + 0.7); g.fillStyle = '#6a3e0c'; g.fill(); oval(g, x, y, r, r); g.fillStyle = '#ffc93c'; g.fill(); oval(g, x - r * 0.3, y - r * 0.35, r * 0.34, r * 0.26); g.fillStyle = '#fff6c8'; g.fill(); ln(g, '#7a4a10', 0.6, x - r * 0.7, y + r * 0.2, x + r * 0.7, y + r * 0.2); }
export function drawMukade(g, s, ox, oy, f, add) {
  const b = s.boss, q = box(s), n = b.segs.length, jx = b.jolt > 0 ? S(f * 2.4) * 1.6 : 0; g.save(); g.beginPath(); g.rect(q.L - ox - 12, q.C - oy - 12, q.w + 24, q.h + 23); g.clip();
  // 残り火と火の玉の落ちる所
  for (const z of b.pools) { const k = Math.min(1, z.t / 20), x = z.x - ox, y = q.F + 8 + (z.dy || 0) - oy; add(() => { glow(g, x, y - 1, 15, '#ff5a20', 0.55 * k); }); for (let i = 0; i < 5; i++) { const h = (5 + 3.4 * S(f * 0.3 + i * 2 + z.x)) * k, fx = x - 8 + i * 4; poly(g, [fx - 2.4, y + 1, fx - 1, y - h * 0.6, fx + S(f * 0.2 + i) * 1.4, y - h, fx + 1.4, y - h * 0.5, fx + 2.4, y + 1]); g.fillStyle = i % 2 ? '#ff8a2c' : '#ffd35a'; g.globalAlpha = k; g.fill(); g.globalAlpha = 1; } }
  for (const z of b.shots) { const k = z.t / FLY, y = q.F + 7 + (z.dy || 0) - oy; g.save(); g.globalAlpha = 0.76 + 0.2 * S(f * 0.5); oval(g, z.x1 - ox, y, 13 - k * 4, 3.2); stroke(g, '#ff6a30', 1.4); g.restore(); }
  // 節
  const P = [{ x: b.x, y: b.y }, ...b.segs];
  for (let i = n; i >= 1; i--) {
    const z = P[i], a = Math.atan2(P[i - 1].y - z.y, P[i - 1].x - z.x), r = 7.6 - Math.max(0, i - 9) * 0.45, sp = b.run ? 0.5 : 0.08; g.save(); g.translate(z.x - ox + jx * (i % 2 ? 1 : -1), z.y - oy); g.rotate(a);
    for (const d of [-1, 1]) { const w = S(f * sp - i * 0.95 + (d > 0 ? 1.6 : 0)) * 2.8, y1 = d * (r + 2.6), y2 = d * (r + 5.4); ln(g, '#5a200e', 2.8, 0, d * r * 0.6, 1.4 + w * 0.5, y1, -1.6 + w, y2); ln(g, '#ff8436', 1.7, 0, d * r * 0.6, 1.4 + w * 0.5, y1, -1.6 + w, y2); if (i % 5 === 2 && d > 0) bell(g, -1.6 + w, y2 + 1, 2.1); }
    ball(g, 0, 0, 4.9, i % 2 ? '#1c6a62' : '#26897b', { ry: r, hi: 0.5, lo: 0.5, lw: 1 }); g.beginPath(); g.moveTo(2.6, -r * 0.8); g.quadraticCurveTo(4.6, 0, 2.6, r * 0.8); stroke(g, 'rgba(245,200,90,0.85)', 0.8); oval(g, -0.4, 0, 1.5, 1.9); g.fillStyle = '#ffcf5a'; g.fill(); g.restore();
  }
  // 頭
  const x = b.x - ox + jx, y = b.y - oy, [dx, dy] = b.dir, mad = b.st === 'rush' || (b.st === 'tell'), a = Math.atan2(dy, dx); g.save(); g.translate(x, y); g.rotate(a); if (dx < -0.2) g.scale(1, -1);
  for (const d of [-1, 1]) { const w = S(f * 0.16 + d) * 2; for (const [k, c] of [[2, '#5a200e'], [1.1, '#ff8436']]) { g.beginPath(); g.moveTo(6, d * 3); g.quadraticCurveTo(14, d * 6 + w, 18, d * 12 + w); g.lineCap = 'round'; stroke(g, c, k); } const o = b.st === 'spit' || mad ? 1.6 : 0; poly(g, [6, d * (3 + o), 13, d * (6 + o), 14.6, d * (1.4 + o), 11, d * (3 + o), 7, d * 1]); body(g, '#ee6a2c', -7, 7, { lw: 0.8 }); }
  ball(g, 0, 0, 9.4, '#1f7a6c', { ry: 9.8, hi: 0.55, lo: 0.5, lw: 1.3 }); g.beginPath(); g.moveTo(-3.6, -7.6); g.quadraticCurveTo(-7, 0, -3.6, 7.6); stroke(g, '#f0c050', 1.2);
  if (b.st === 'flee') for (const d of [-1, 1]) { ln(g, '#fff6e0', 1.3, 1, d * 4.4 - 2, 5, d * 4.4 + 2); ln(g, '#fff6e0', 1.3, 5, d * 4.4 - 2, 1, d * 4.4 + 2); }
  else for (const d of [-1, 1]) { oval(g, 3, d * 4.5, 3.4, 3.1); g.fillStyle = '#fff6e0'; g.fill(); stroke(g, '#0a2a26', 0.8); oval(g, 4.2, d * 4.2, 1.6, 1.7); g.fillStyle = mad ? '#e02a18' : '#2a1410'; g.fill(); ln(g, '#0a2a26', 1.5, 0.4, d * 7.6, 6, d * (mad ? 6 : 7.4)); }
  g.restore();
  if (mad || b.st === 'spit') add(() => glow(g, x + dx * 6, y + dy * 6, 17, b.kind === 'spit' ? '#ff9a30' : '#ff4a28', 0.5 + 0.25 * S(f * 0.5)));
  for (const z of b.shots) { const k = z.t / FLY, X = z.x0 + (z.x1 - z.x0) * k - ox, Y = z.y0 + (q.F + 6 + (z.dy || 0) - z.y0) * k * k - S(k * Math.PI) * 14 - oy; add(() => glow(g, X, Y, 15, '#ff7a28', 0.8)); ball(g, X, Y, 5, '#ff8a2c', { hi: 0.8, lo: 0.3, lw: 0.8 }); oval(g, X, Y, 2.4, 2.4); g.fillStyle = '#fff2b0'; g.fill(); }
  // 巻きついているとき: 残りの手ごたえ
  if (b.st === 'coil' && b.on) for (let i = 0; i < 3; i++) bell(g, s.coreAt.c * 16 + 8 - ox - 12 + i * 12, s.coreAt.r * 16 - oy - 42 + S(f * 0.1 + i) * 1.2 + (i < b.grip ? 0 : 400), 4);
  g.restore();
}
// 予告
export function mukadeTell(g, s, ox, oy, f, add, label) {
  const b = s.boss, q = box(s), a = beat(f); if (b.st !== 'tell') return; const x = b.tx - ox;
  if (b.kind === 'drop') { const y0 = q.C - 8 - oy, y1 = q.F + (b.bell ? -24 : 8) - oy; add(() => { const h = g.createLinearGradient(0, y0, 0, y1); h.addColorStop(0, `rgba(255,80,40,${a * 0.55})`); h.addColorStop(1, `rgba(255,80,40,${a * 0.12})`); g.fillStyle = h; g.fillRect(x - 13, y0, 26, y1 - y0); glow(g, x, y1, 20, '#ff5a30', a); }); label('!', x, y1 - 14, 12, '#ffd060'); }
  else if (b.kind === 'low') { const y = b.ty - oy, d = b.dir2[0]; add(() => { const h = g.createLinearGradient(x, 0, x + d * 170, 0); h.addColorStop(0, `rgba(255,80,40,${a * 0.55})`); h.addColorStop(1, 'rgba(255,80,40,0)'); g.fillStyle = h; g.fillRect(Math.min(x, x + d * 170), y - 10, 170, 20); glow(g, x, y, 24, '#ff5a30', a); }); arrows(g, x + d * 14, y - 3, d, a, f); label('!', x + d * 48, y - 18, 12, '#ffd060'); }
  else label('!', b.x - ox, b.y - oy + 24, 12, '#ffd060');
}
