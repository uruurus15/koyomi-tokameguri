// nineview.js — 九尾の舞の絵。九つの尾、背の月、こよみの大写しの帯
import { VW, VH } from './core.js';
import { glow, poly, oval, stroke, flame, h2 } from '../../core/art.js';
import { newHero, drawHero } from '../../hero.js';

const out = k => 1 - (1 - k) ** 3, seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), back = k => { const c = 1.7; return k <= 0 ? 0 : k >= 1 ? 1 : 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
// 尾ひとすじ。根もと (0,0) から右へ L の長さ。先は白、まわりに青い狐火
function tail(g, L, w, bend, lit) {
  const P = (k, s) => { const x = L * k, y = bend * Math.sin(k * 2.4) * L * 0.3; return [x, y + s * w * Math.sin(Math.PI * Math.min(1, k * 0.92 + 0.05)) ** 0.8 * (0.35 + k * 0.85)]; };
  const edge = (k0, k1, grow) => { g.beginPath(); for (let i = 0; i <= 9; i++) { const [x, y] = P(k0 + (k1 - k0) * i / 9, -1 - grow); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = 9; i >= 0; i--) { const [x, y] = P(k0 + (k1 - k0) * i / 9, 1 + grow); g.lineTo(x, y); } g.closePath(); };
  edge(0, 1, 0.16); g.fillStyle = '#5a2410'; g.fill(); const q = g.createLinearGradient(0, -w, 0, w); q.addColorStop(0, '#ffc070'); q.addColorStop(0.5, '#ff9238'); q.addColorStop(1, '#d25a1c'); edge(0, 1, 0); g.fillStyle = q; g.fill();
  // 白い先は、ぎざぎざの境目で
  g.beginPath(); const n = 5; for (let i = 0; i <= n; i++) { const s = -1 + 2 * i / n, [x, y] = P(0.66 + (i % 2 ? 0.09 : 0), s); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = 6; i >= 0; i--) { const [x, y] = P(0.66 + 0.34 * (1 - i / 6), 1); g.lineTo(x, y); } for (let i = 0; i <= 6; i++) { const [x, y] = P(1 - 0.34 * i / 6, -1); g.lineTo(x, y); } g.closePath(); g.fillStyle = '#fff6e8'; g.fill();
  g.beginPath(); for (let i = 1; i <= 7; i++) { const [x, y] = P(i / 9, -0.42); i > 1 ? g.lineTo(x, y) : g.moveTo(x, y); } stroke(g, 'rgba(255,232,180,0.6)', 0.7); return lit ? P(1, 0) : null;
}
// 舞のあいだ、こよみの後ろに描く。v: 始まってからのコマ、left: 残りのコマ
export function nineBack(g, x, y, v, left, f) {
  const o = back(seg(v, 10, 36)) * seg(left, 0, 12), k = Math.min(1, o); if (k <= 0) return; g.save(); g.translate(x, y);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, -10, 84 * k, '#3c8cff', 0.5); glow(g, 0, -10, 46 * k, '#ffd090', 0.55); g.globalAlpha = 0.5 * k; oval(g, 0, -14, 44 * k, 44 * k); stroke(g, '#bfe4ff', 1); oval(g, 0, -14, 47.5 * k, 47.5 * k); stroke(g, '#6ab4ff', 0.5);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832 + f * 0.006, r = 50 * k, z = i % 3 ? 2 : 4.4; g.beginPath(); g.moveTo(Math.cos(a) * r, -14 + Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + z), -14 + Math.sin(a) * (r + z)); stroke(g, '#9fd8ff', 0.7); } g.restore();
  const ord = [0, 8, 1, 7, 2, 6, 3, 5, 4]; for (const i of ord) { const a = -Math.PI / 2 + (i - 4) * 0.36, sw = Math.sin(f * 0.11 + i * 0.8) * 0.06, L = (37 + (4 - Math.abs(i - 4)) * 2.2) * o; g.save(); g.translate(0, 0); g.rotate(a + sw); const tip = tail(g, L, 5.4 * k, (i - 4) * 0.13 + Math.sin(f * 0.09 + i) * 0.16, true); g.translate(tip[0], tip[1]); g.rotate(-a - sw); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 11, '#4aa4ff', 0.75 * k); g.restore(); flame(g, 0, 3, 6.4 * k, 11 * k, f * 1.3 + i * 9, ['#2a7ae0', '#7cc8ff', '#f4fcff']); g.restore(); }
  g.restore();
}
// 狐火の弾
export function drawFox(g, q, f) {
  const a = Math.atan2(q.vy, q.vx), z = q.big ? 1.35 : 1; g.save(); g.translate(q.x, q.y); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 19 * z, '#3c9cff', 0.8); glow(g, 0, 0, 8 * z, '#ffffff', 0.6); g.restore(); g.rotate(a + Math.PI / 2); flame(g, 0, 5 * z, 9 * z, 19 * z, f * 1.7 + q.x, ['#2468d8', '#74c4ff', '#ffffff']); g.restore();
}
// こよみの大写し: 画面を斜めに横切る帯。字は右
const HC = newHero(); const T0 = 32;
export const CUT_T = T0;
export function nineCut(g, v, f, SERIF, text = '九尾の舞') {
  if (v >= T0) return; const op = out(seg(v, 0, 7)), cl = out(seg(v, T0 - 7, T0)), h = 45 * op * (1 - cl), my = 132, sl = 15; g.save(); g.globalAlpha = 0.5 * seg(v, 0, 5) * (1 - cl); g.fillStyle = '#04081c'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; if (h < 0.5) { g.restore(); return; }
  const P = q => poly(g, [-10, my - q + sl, VW + 10, my - q - sl, VW + 10, my + q - sl, -10, my + q + sl]); g.save(); P(h + 2.6); g.fillStyle = '#ffe2a0'; g.fill(); P(h); const q = g.createLinearGradient(0, 0, VW, 0); q.addColorStop(0, '#12245c'); q.addColorStop(0.5, '#2c62c0'); q.addColorStop(1, '#0e1a48'); g.fillStyle = q; g.fill(); g.clip();
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = VW - ((i * 83 + v * (15 + i % 4 * 6)) % 700) + 100, y = 76 + i * 4.5; g.globalAlpha = 0.16 + (i % 3) * 0.1; g.fillStyle = i % 3 ? '#6ab8ff' : '#fff0c0'; g.fillRect(x, y - (x - 240) * 0.0625, 80 + i % 5 * 26, 0.8 + i % 3 * 0.5); }
  for (let i = 0; i < 9; i++) { const k = (v * 0.03 + i / 9) % 1; g.globalAlpha = 0.8 * (1 - k); flame(g, 20 + i * 54 + h2(i, 1) * 20, my + 60 - k * 70, 10, 20, f + i * 7, ['#2a7ae0', '#7cc8ff', '#ffffff']); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const s = out(seg(v, 3, 12)); g.save(); glow(g, 150, my, 80, '#ffd8a0', 0.5); drawHero(g, HC, { x: 150 - (1 - s) * 90 + v * 0.25, y: 244, scale: 7.4, f, cx: 0.6, sy: 0.8, mood: 'happy', happy: true, staff: false, every: 1 }); g.restore();
  g.font = `900 34px ${SERIF}`; g.textAlign = 'center'; const N = [...text], n0 = 339 - (N.length - 1) * 21; N.forEach((c, i) => { const k = out(seg(v, 6 + i * 2, 13 + i * 2)); if (!k) return; g.save(); g.globalAlpha = k; g.translate(n0 + i * 42, my + 10 - (i - 1) * 2.4); g.scale(2 - k, 2 - k); g.lineJoin = 'round'; g.strokeStyle = '#0a1438'; g.lineWidth = 6; g.strokeText(c, 0, 0); g.fillStyle = '#fffaf0'; g.fillText(c, 0, 0); g.restore(); });
  g.restore(); g.restore();
}
