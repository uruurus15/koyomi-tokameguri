// festview.js — 提灯まつりの絵: 宙にうかぶ提灯と、渡した綱の小旗、紙ふぶき
import { VW, RX0, RX1, RY0, RY1 } from './core.js';
import { paperLantern } from './scene.js';
import { glow, shadow, h2 } from '../../core/art.js';
export const LAN = ['#ff9c48', '#ff7a9a', '#ffd45a', '#8ad0ff'];
export function festShadows(g, s) { for (const q of s.fest.L) { shadow(g, q.x, q.y + 9, 6, 2.4, 0.4); } g.save(); g.globalCompositeOperation = 'lighter'; for (const q of s.fest.L) glow(g, q.x, q.y + 8, q.v > 1 ? 40 : 24, LAN[q.v > 1 ? 2 : q.hue], 0.22, q.v > 1 ? 24 : 14); g.restore(); }
export function festItems(g, s, f) { return s.fest.L.map(q => ({ y: q.y + 6, f: () => { const z = 6 + Math.sin(f * 0.06 + q.ph) * 2.4, k = q.fuse ? 1.25 : 1, big = q.v > 1; g.save(); g.translate(q.x, q.y - z); g.rotate(Math.sin(f * 0.05 + q.ph) * 0.13 - q.vx * 0.12); paperLantern(g, 0, 0, (big ? 1.95 : 1.28) * k, big ? '#ffd45a' : LAN[q.hue], q.fuse ? 1 : 0.7); if (big) { g.fillStyle = 'rgba(150,40,20,0.85)'; g.font = '600 9px "Yu Mincho", serif'; g.textAlign = 'center'; g.fillText('祭', 0, 3.4); } g.restore(); } })); }
export function festFront(g, s, f) {
  const F = s.fest, a = Math.max(0, Math.min(1, (F.f - 10) / 40, (F.left + 40) / 40)); if (a <= 0) return; g.save(); g.globalAlpha = a;
  for (const [y0, sag, o] of [[RY0 + 1, 15, 0], [RY0 - 3, 25, 1]]) { const y = u => y0 + Math.sin(u * Math.PI * 3 % Math.PI) * sag + Math.sin(f * 0.02 + u * 8) * 0.8; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, x = u * VW; i ? g.lineTo(x, y(u)) : g.moveTo(x, y(u)); } g.strokeStyle = 'rgba(40,20,20,0.8)'; g.lineWidth = 0.8; g.stroke(); for (let i = 0; i < 26; i++) { const u = (i + 0.5 + o * 0.5) / 26.5, x = u * VW, v = y(u), w = Math.sin(f * 0.07 + i) * 1.3; g.beginPath(); g.moveTo(x - 5, v); g.lineTo(x + 5, v); g.lineTo(x + w, v + 10); g.closePath(); g.fillStyle = ['#e8584a', '#f4e6c8', '#e8b040', '#5aa8b8'][(i + o * 2) % 4]; g.fill(); g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.moveTo(x, v); g.lineTo(x + 5, v); g.lineTo(x + w, v + 10); g.closePath(); g.fill(); } }
  for (let i = 0; i < 44; i++) { const v = 0.35 + h2(i, 1, 77) * 0.5, y = RY0 - 10 + (h2(i, 2, 77) * 230 + f * v) % 230, x = RX0 + (h2(i, 3, 77) * 430 + Math.sin(f * 0.03 + i) * 12 + 430) % 430, r = f * 0.08 * (i % 2 ? 1 : -1) + i; if (x > RX1 || y > RY1) continue; g.save(); g.translate(x, y); g.rotate(r); g.scale(1, Math.abs(Math.cos(f * 0.09 + i))); g.fillStyle = ['#ff8a7a', '#fff2d8', '#ffd45a', '#8ad8e0'][i % 4]; g.globalAlpha = a * 0.85; g.fillRect(-1.6, -1.1, 3.2, 2.2); g.restore(); }
  g.restore();
}
