// kageview.js — 影踏みの石像と、追ってくる影
import { glow, oval, rr, poly, body, stroke, shadow, flame, blob } from '../../core/art.js';
import { ghostHero } from '../../hero.js';
const V = ['#5a2ac0', '#b07cff', '#f0e0ff'];
export function drawKage(g, s, H, f, inView) {
  const k = s.kage; if (!k) return; if (inView(k.x)) statue(g, k.x, k.y, f, k);
  if (k.st !== 'run' || k.t < 6) return; const x = k.sx, y = k.sy, a = Math.min(1, k.t / 40);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 24, V[0], 0.7 * a); g.restore(); for (let i = 0; i < 3; i++) { const q = f * 0.07 + i * 2.1; oval(g, x + Math.cos(q) * 9, y + 5 + Math.sin(q * 1.3) * 3, 3.4, 2); g.fillStyle = 'rgba(30,10,60,0.45)'; g.fill(); }
  ghostHero(g, H, x, y + 7.4, 0.92 * a, '#3a1680'); g.save(); g.globalCompositeOperation = 'lighter'; ghostHero(g, H, x, y + 7.4, 0.3 * a, V[1]); for (const d of [-1, 1]) { glow(g, x + d * 2.1 + k.sf * 1.2, y - 2.2, 3.6, '#ffd0ff', 0.95); oval(g, x + d * 2.1 + k.sf * 1.2, y - 2.2, 0.9, 1.2); g.fillStyle = '#fff'; g.fill(); } g.restore();
}
function statue(g, x, y, f, k) {
  const on = k.st === 'idle', p = 0.5 + 0.5 * Math.sin(f * 0.07); shadow(g, x, y, 11, 2.2, 0.45); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 14, (k.arm ? 34 : 24) + 3 * p, V[0], (k.arm ? 0.8 : 0.55) + 0.2 * p); g.restore(); }
  for (const [w, b, h, c] of [[20, 0, 4, '#6e6880'], [15, 4, 3.4, '#858098']]) { rr(g, x - w / 2, y - b - h, w, h, 0.9); body(g, c, y - b - h, y - b, { hi: 0.4, lo: 0.4, lw: 0.7 }); }
  const Y = y - 7.4; g.beginPath(); g.moveTo(x + 4, Y); g.bezierCurveTo(x + 12, Y - 1, x + 11, Y - 11, x + 6.4, Y - 13); g.bezierCurveTo(x + 8, Y - 8, x + 6, Y - 4, x + 2, Y - 2); g.closePath(); body(g, '#8d87a2', Y - 13, Y, { lw: 0.7 });
  blob(g, [x - 5, Y, x - 4.6, Y - 6, x - 1.6, Y - 10, x + 3, Y - 9, x + 5, Y - 4, x + 5, Y]); body(g, '#9a94ae', Y - 10, Y, { hi: 0.42, lo: 0.4, lw: 0.8 });
  for (const d of [-1, 1]) { poly(g, [x - 2 + d * 4.6 - 1.6, Y - 13.4, x - 2 + d * 4.9, Y - 20.6, x - 2 + d * 1.2, Y - 16]); body(g, '#9a94ae', Y - 20, Y - 13, { lw: 0.7 }); } oval(g, x - 2, Y - 12, 5.8, 4.9); body(g, '#a6a0ba', Y - 17, Y - 7, { hi: 0.45, lo: 0.34, lw: 0.8 });
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x - 2 + d * 3.6, Y - 12.4); g.quadraticCurveTo(x - 2 + d * 2.2, Y - 13.6, x - 2 + d * 0.9, Y - 12.2); stroke(g, on ? '#e0b8ff' : '#4a4460', 0.9); if (on && k.arm) { oval(g, x - 2 + d * 2.2, Y - 12.2, 1.1, 1.3); g.fillStyle = '#fff0ff'; g.fill(); } } oval(g, x - 2, Y - 10.4, 0.8, 0.55); g.fillStyle = '#4a4460'; g.fill(); rr(g, x - 5.4, Y - 7.8, 7, 1.8, 0.8); body(g, k.st === 'won' ? '#ffd45a' : '#c84a5a', Y - 8, Y - 6, { lw: 0.5 });
  if (on || k.st === 'won') flame(g, x + 9.6, Y - 13, 3.6, 8 + p * 1.6, f, k.st === 'won' ? ['#ff9a2a', '#ffd45a', '#fffbe0'] : V);
}
// 影踏みに勝ったあと: 金の蛍のいる方を、こよみのそばの矢じるしで知らせる
export function drawHotMark(g, s, f) {
  if (!s.hotCalm || s.arena || s.p.deadT) return; const e = s.enemies.find(q => q.type === 'hotaru' && !q.dead); if (!e) return; const px = s.p.x + 5, py = s.p.y + 4, dx = e.x + 5 - px, dy = e.y + 5 - py, d = Math.hypot(dx, dy); if (d < 70) return; const a = Math.atan2(dy, dx), R = 30 + Math.sin(f * 0.12) * 1.6;
  g.save(); g.translate(px + Math.cos(a) * R, py + Math.sin(a) * R); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 12, '#ffd84a', 0.6); g.restore(); g.rotate(a); poly(g, [7, 0, -3.4, -5, -1.2, 0, -3.4, 5]); body(g, '#ffe06a', -5, 5, { hi: 0.6, lw: 0.8 }); g.restore();
}
