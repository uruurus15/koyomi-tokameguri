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
export function drawRings(g, s, f, front, vis) {
  for (const r of s.rings) {
    if (r.st === 'done') continue; const run = r.st === 'run', b = Math.sin(f * 0.06) * 1.2;
    if (!run) { const [x, y] = r.at[0]; if (vis(x)) one(g, x, y + b, ang(r, 0), 1.1 + Math.sin(f * 0.08) * 0.05, f, 0, front); continue; }
    if (!front && r.i > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.setLineDash([2, 7]); g.lineDashOffset = -f * 0.7; g.beginPath(); for (let i = r.i - 1; i < Math.min(r.at.length, r.i + 3); i++) g[i === r.i - 1 ? 'moveTo' : 'lineTo'](r.at[i][0], r.at[i][1]); stroke(g, 'rgba(255,220,140,0.6)', 1.2); g.restore(); }
    for (let i = r.i; i < r.at.length; i++) { const [x, y] = r.at[i]; if (vis(x)) one(g, x, y + b, ang(r, i), i === r.i ? 1.14 : 0.86, f, i === r.i ? 2 : 1, front); }
    if (front && !s.p.deadT) { const k = 1 - r.t / r.limit, x = s.p.x + 5, y = s.p.y - 24; g.beginPath(); g.arc(x, y, 6, 0, 6.2832); g.fillStyle = 'rgba(20,10,20,0.6)'; g.fill(); g.beginPath(); g.arc(x, y, 6, -1.571, -1.571 + 6.2832 * k); stroke(g, k < 0.25 && f % 16 < 8 ? '#ff6a5a' : '#ffd45a', 2); g.font = 'bold 7px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff6dc'; g.fillText(String(r.at.length - r.i), x, y + 2.5); }
  }
}
void oval;
