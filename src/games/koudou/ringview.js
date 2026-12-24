// ringview.js — 狐火の輪の絵。front: 主人公の手前に来る半分
import { glow, oval, stroke, flame } from '../../core/art.js';
const ang = (r, i) => { const a = r.at[Math.max(0, i - 1)], b = r.at[Math.min(r.at.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
function one(g, x, y, a, k, f, on, front) { // k 大きさ、on 2=次の輪 1=先の輪 0=誘いの輪
  g.save(); g.translate(x, y); g.rotate(Math.max(-0.9, Math.min(0.9, a))); g.scale(k, k); const c = on === 2 ? ['#ff7a1e', '#ffc040', '#fff6d0'] : ['#2a6ae0', '#7cc8ff', '#f0fbff'], w = 6.4, h = 17, al = on === 1 ? 0.5 : 1;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha *= al; if (!front) glow(g, 0, 0, 27, c[0], 0.5 + 0.12 * Math.sin(f * 0.12));
  g.beginPath(); g.ellipse(0, 0, w, h, 0, front ? 1.571 : -1.571, front ? 4.712 : 1.571); stroke(g, c[0], 4.4, 'butt'); stroke(g, c[1], 2.3, 'butt'); stroke(g, c[2], 0.9, 'butt');
  if (on !== 1) for (let i = 0; i < 5; i++) { const q = (front ? 1.571 : -1.571) + (i + 0.5) / 5 * 3.1416; flame(g, Math.cos(q) * w, Math.sin(q) * h + 1.6, 2.6, 6 + Math.sin(f * 0.3 + i * 2) * 1.4, f + i * 11, c); }
  g.restore();
}
// くぐりきったあと: 新しい輪から順に燃えなおし、狐火になって、こよみへ飛んで吸いこまれる。返すのは [x, y, 飛んだ割合, 輪の番号]
const AO = ['#2a6ae0', '#7cc8ff', '#f0fbff'], KAESU = 96;
export function backFires(r, s) { const o = [], n = r.at.length; if (r.st !== 'done' || r.t > KAESU + n * 4) return o; const hx = s.p.x + s.p.w / 2, hy = s.p.y + s.p.h / 2 - 3; for (let i = 0; i < n; i++) { const t = r.t - (n - 1 - i) * 3; if (t < 0) { o.push([r.at[i][0], r.at[i][1], -1, i]); continue; } const k = Math.max(0, Math.min(1, (t - 26) / 38)); if (k >= 1) continue; const e = k * k * (3 - 2 * k), [x, y] = r.at[i], a = i * 2.4 + t * 0.09, w = Math.sin(k * 3.14) * (16 + i % 3 * 8); o.push([x + (hx - x) * e + Math.cos(a) * w, y + (hy - y) * e + Math.sin(a) * w * 0.7 - Math.sin(k * 3.14) * 20, k, i]); } return o; }
function drawBack(g, r, s, f) {
  for (const [x, y, k, i] of backFires(r, s)) { const t = r.t - (r.at.length - 1 - i) * 3; if (k <= 0) { if (k === 0) { const b = Math.min(1, t / 8), q = 1.3 - b * 0.3 - Math.max(0, (t - 16) / 10) * 0.7; for (const u of [false, true]) one(g, x, y, ang(r, i), q, f, 0, u); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 34 * q, '#8ad8ff', 0.7 * (1 - t / 30)); g.restore(); } continue; }
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 17, AO[0], 0.75); g.restore(); const p = r.back || (r.back = {}), L = p[i] || (p[i] = []); if (p['f' + i] !== r.t) { p['f' + i] = r.t; L.push([x, y]); if (L.length > 9) L.shift(); } g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 1; j < L.length; j++) { g.beginPath(); g.moveTo(...L[j - 1]); g.lineTo(...L[j]); stroke(g, `rgba(124,200,255,${j / L.length * 0.55})`, j * 0.5); } g.restore(); flame(g, x, y + 5, 5.4, 13, f + i * 9, AO); }
  const n = r.at.length, u = r.t - 62; if (u > 0 && u < n * 3 + 24) { const x = s.p.x + s.p.w / 2, y = s.p.y + s.p.h / 2; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 30, '#7cc8ff', 0.26 * Math.min(1, (n * 3 + 24 - u) / 24)); for (let i = 0; i < 3; i++) { const q = ((u * 0.045 + i / 3) % 1); g.beginPath(); g.ellipse(x, y + 8 - q * 26, 13 * (1 - q * 0.4), 4.4 * (1 - q * 0.4), 0, 0, 6.2832); stroke(g, `rgba(190,236,255,${Math.sin(q * 3.14) * 0.85 * Math.min(1, (n * 3 + 24 - u) / 24)})`, 1.3); } g.restore(); }
}
export function drawRings(g, s, f, front, vis) {
  for (const r of s.rings) {
    if (r.st === 'done') { if (front && !s.p.deadT) drawBack(g, r, s, f); continue; } const run = r.st === 'run', b = Math.sin(f * 0.06) * 1.2;
    if (!run) { const [x, y] = r.at[0]; if (vis(x)) one(g, x, y + b, ang(r, 0), 1.1 + Math.sin(f * 0.08) * 0.05, f, 0, front); continue; }
    if (!front && r.i > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.setLineDash([2, 7]); g.lineDashOffset = -f * 0.7; g.beginPath(); for (let i = r.i - 1; i < Math.min(r.at.length, r.i + 3); i++) g[i === r.i - 1 ? 'moveTo' : 'lineTo'](r.at[i][0], r.at[i][1]); stroke(g, 'rgba(255,220,140,0.6)', 1.2); g.restore(); }
    for (let i = r.i; i < r.at.length; i++) { const [x, y] = r.at[i]; if (vis(x)) one(g, x, y + b, ang(r, i), i === r.i ? 1.14 : 0.86, f, i === r.i ? 2 : 1, front); }
    if (front && !s.p.deadT) { const k = 1 - r.t / r.limit, x = s.p.x + 5, y = s.p.y - 24; g.beginPath(); g.arc(x, y, 6, 0, 6.2832); g.fillStyle = 'rgba(20,10,20,0.6)'; g.fill(); g.beginPath(); g.arc(x, y, 6, -1.571, -1.571 + 6.2832 * k); stroke(g, k < 0.25 && f % 16 < 8 ? '#ff6a5a' : '#ffd45a', 2); g.font = 'bold 7px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff6dc'; g.fillText(String(r.at.length - r.i), x, y + 2.5); }
  }
}
void oval;
