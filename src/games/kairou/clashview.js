// clashview.js — 結びの狐火の絵。月、二すじの光、五つの場所の灯
import { VW, VH } from './core.js';
import { IN_T, BOSS_AT, P_AT } from './clash.js';
import { glow, oval, stroke, flame, ball, rr, body, h2 } from '../../core/art.js';
import { nineBack } from './nineview.js';
export const LAMPS5 = [['庭', '#8ae06a', 54, 196], ['坑道', '#5ad0ff', 116, 232], ['食堂', '#ffb84a', 426, 196], ['掘り場', '#d79aff', 364, 232], ['回廊', '#ff7a8a', 240, 250]];
const mid = x => P_AT[1] - 26 + (BOSS_AT[1] + 20 - P_AT[1] + 26) * x;
function beam(g, x, y0, y1, w, cols, f, dir) { // たての光。波うつふちを三重に
  const n = 14; g.save(); g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 3; j++) { const ww = w * [1, 0.64, 0.3][j]; g.beginPath(); for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, q = ww * (0.86 + 0.14 * Math.sin(f * 0.5 * dir + i * 1.3 + j)) + Math.sin(f * 0.31 * dir + i * 0.8) * 1.4; i ? g.lineTo(x - q, y) : g.moveTo(x - q, y); } for (let i = n; i >= 0; i--) { const y = y0 + (y1 - y0) * i / n, q = ww * (0.86 + 0.14 * Math.sin(f * 0.5 * dir + i * 1.3 + j + 2)) + Math.sin(f * 0.27 * dir + i * 0.8) * 1.4; g.lineTo(x + q, y); } g.closePath(); g.globalAlpha = [0.4, 0.65, 0.95][j]; g.fillStyle = cols[j]; g.fill(); }
  g.globalAlpha = 0.8; for (let i = 0; i < 12; i++) { const k = (f * 0.035 + i / 12) % 1, y = y0 + (y1 - y0) * k, d = (h2(i, 3) - 0.5) * w * 1.9; g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d, y + (y1 > y0 ? -1 : 1) * 12); stroke(g, cols[2], 1.1); } g.restore();
}
// 主と主人公の下（背の闇と月、尾、光）
export function clashBack(g, s, f) {
  const c = s.clash, a = Math.min(1, c.t / 26), go = c.t >= IN_T; g.save(); g.globalAlpha = 0.93 * a; const q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#0c1238'); q.addColorStop(0.5, '#0a0c26'); q.addColorStop(1, '#2a1420'); g.fillStyle = q; g.fillRect(-20, -20, VW + 40, VH + 40); g.globalAlpha = a;
  const mx = BOSS_AT[0], my = 66; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, mx, my, 140, '#5a8cff', 0.6); glow(g, mx, my, 74, '#e8f2ff', 0.5); g.restore(); oval(g, mx, my, 50, 50); const m = g.createRadialGradient(mx - 14, my - 14, 6, mx, my, 52); m.addColorStop(0, '#ffffff'); m.addColorStop(0.7, '#dbe8ff'); m.addColorStop(1, '#a4bdf0'); g.fillStyle = m; g.fill(); for (const [x, y, r] of [[-20, 12, 9], [16, -18, 7], [24, 14, 5], [-6, -28, 5], [2, 30, 6]]) { oval(g, mx + x, my + y, r, r * 0.9); g.fillStyle = 'rgba(130,156,214,0.35)'; g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const k = (f * (0.004 + h2(i, 5) * 0.006) + h2(i, 6)) % 1, x = h2(i, 7) * VW, y = VH - k * VH; g.globalAlpha = a * 0.7 * Math.sin(k * 3.14); g.fillStyle = i % 3 ? '#ffb060' : '#8fc4ff'; g.fillRect(x + Math.sin(f * 0.03 + i) * 6, y, 1.3, 1.3); } g.restore();
  LAMPS5.forEach(([name, col, x, y], i) => { const on = i < c.lit; g.globalAlpha = a; if (i < 4) { rr(g, x - 6, y - 8, 12, 14, 2.4); body(g, on ? '#fff0c8' : '#4a4660', y - 8, y + 6, { hi: 0.4, lw: 0.9 }); rr(g, x - 8, y - 11, 16, 4, 1.4); body(g, '#5a4a5c', y - 11, y - 7, { lw: 0.7 }); rr(g, x - 5, y + 6, 10, 4, 1); body(g, '#5a4a5c', y + 6, y + 10, { lw: 0.7 }); }
    if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 34, col, 0.9); g.restore(); if (i < 4) flame(g, x, y + 5, 7, 13, f + i * 21, [col, '#ffe9a0', '#ffffff']);
      g.save(); g.globalCompositeOperation = 'lighter'; const tx = P_AT[0], ty = P_AT[1] - 4; if (i < 4) for (let j = 0; j < 16; j++) { const k = (f * 0.022 + j / 16) % 1, e = k * k, px = x + (tx - x) * e, py = y + (ty - y) * e - Math.sin(k * 3.14) * 34; glow(g, px, py, 8 * (1 - k * 0.4), col, 0.8); ball(g, px, py, 1.3, '#ffffff', { lw: 0 }); } g.restore(); }
    if (i < 4) { g.font = 'bold 8px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(10,8,24,0.9)'; g.strokeText(name, x, y + 21); g.fillStyle = on ? '#fff4d0' : '#8c88a4'; g.fillText(name, x, y + 21); } }); g.globalAlpha = 1;
  nineBack(g, s.p.x, s.p.y - 1, c.t, 99, f);
  if (go) { const u = c.t - IN_T, gr = Math.min(1, u / 8), y = mid(c.x), w = 9 + c.lit * 2 + (c.tap > 0 ? 3 : 0); beam(g, 240, BOSS_AT[1] + 12, y, (17 - c.lit * 1.6) * gr, ['#3c5cff', '#9cb8ff', '#ffffff'], f, 1); beam(g, 240, P_AT[1] - 16, y, w * gr, ['#ff6a1e', '#ffb84a', '#fffbe0'], f, -1); }
  g.restore();
}
// 主と主人公の上（ぶつかる所の火花、うながし）
export function clashFront(g, s, f, label) {
  const c = s.clash; if (c.t < IN_T) return; const y = mid(c.x), z = 1 + 0.12 * Math.sin(f * 0.9) + (c.tap > 0 ? 0.3 : 0); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 240, y, 62 * z, '#ffc070', 0.8); glow(g, 240, y, 30 * z, '#ffffff', 1);
  for (let i = 0; i < 18; i++) { const a = h2(i, (f / 5 | 0)) * 6.283, r = 10 + h2(i, (f / 5 | 0) + 9) * 34 * z, k = (f % 5) / 5; g.beginPath(); g.moveTo(240 + Math.cos(a) * r * (0.4 + k * 0.5), y + Math.sin(a) * r * (0.4 + k * 0.5)); g.lineTo(240 + Math.cos(a) * r * (0.7 + k * 0.6), y + Math.sin(a) * r * (0.7 + k * 0.6)); stroke(g, i % 2 ? '#ffe9a0' : '#a8c8ff', 1.4); } for (let i = 0; i < 2; i++) { const k = (f * 0.05 + i * 0.5) % 1; g.globalAlpha = 1 - k; oval(g, 240, y, 14 + k * 46, 5 + k * 17); stroke(g, '#ffffff', 1.6 * (1 - k)); } g.restore();
  label(f % 10 < 5 ? '連打！' : '連打！', 326, 150, f % 10 < 5 ? 17 : 15, c.x < 0.25 ? '#ff9a7a' : '#ffe98a', '#3a1010');
}
