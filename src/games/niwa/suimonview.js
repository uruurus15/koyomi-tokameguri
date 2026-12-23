// suimonview.js — 水門と鉄砲水の絵。門は庭の物と重なり順をそろえて描き、鉄砲水は川の上に描く
import { glow, shadow, poly, rr, oval, body, ball, stroke, h2 } from '../../core/art.js';
import { RIVER_W } from './works.js';
import { SUI, flowPos, ready } from './suimon.js';
const S = Math.sin, C = Math.cos, fill = (g, c) => { g.fillStyle = c; g.fill(); };
const L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
// 門の上手にたまる水。たまるほど広く、明るい
export function drawPool(g, q, f) {
  const { x, y, w } = q, W = RIVER_W + 0.6 + w * 3.4; g.save(); g.beginPath(); g.moveTo(x - W, y); g.quadraticCurveTo(x - W - 2 * w, y - 12, x - RIVER_W * 0.9, y - 25); g.lineTo(x + RIVER_W * 0.9 + 2, y - 25); g.quadraticCurveTo(x + W + 2 * w, y - 12, x + W, y); g.closePath(); const G = g.createLinearGradient(0, y - 25, 0, y); G.addColorStop(0, 'rgba(50,110,170,0)'); G.addColorStop(0.5, `rgba(80,156,214,${0.5 * w})`); G.addColorStop(1, `rgba(140,210,246,${0.85 * w})`); g.fillStyle = G; g.fill();
  if (w > 0.1) for (let i = 0; i < 4; i++) { const k = (f * 0.012 + i / 4) % 1; oval(g, x, y - 4 - i * 3.4, W * (0.35 + k * 0.5), 1 + k * 0.7); stroke(g, `rgba(226,246,255,${0.55 * w * (1 - k)})`, 0.5); }
  if (w >= 1) for (let i = 0; i < 5; i++) { const k = (f * 0.03 + i * 0.37) % 1; L(g, `rgba(210,240,255,${0.8 * (1 - k)})`, 0.7, x - W + i * W / 2, y + 1, x - W + i * W / 2 + S(i * 9) * 2, y + 2 + k * 7); } g.restore();
}
// 門: 朱の柱二本、笠木、上がる板。水がたまると柱の水位の目もりが光る
export function drawSuimon(g, q, f, near) {
  const { x, y } = q, full = ready(q), op = q.open > 0 ? Math.min(1, (SUI.open - q.open) / 7, q.open / 16) : 0, X = RIVER_W + 5, jig = full ? S(f * 0.9) * 0.35 : 0;
  for (const s of [-1, 1]) shadow(g, x + s * X + 1, y + 4, 5, 2, 0.5);
  // 板（上がると笠木のうしろへ）
  const by = y - 13 - op * 12.5; g.save(); g.beginPath(); g.rect(x - X, y - 30, X * 2, 33.6); g.clip(); for (let i = 0; i < 4; i++) { rr(g, x - X + 1.4, by + i * 4 + jig, X * 2 - 2.8, 4, 0.5); body(g, i % 2 ? '#a8713e' : '#93602f', by + i * 4, by + i * 4 + 4, { hi: 0.3, lo: 0.35, lw: 0.55 }); } for (const s of [-1, 1]) { L(g, '#3c2a1c', 1.4, x + s * 5, by + 0.5, x + s * 5, by + 15.4); for (let i = 0; i < 4; i++) { oval(g, x + s * 5, by + 2 + i * 4, 0.55); fill(g, '#d8b060'); } } g.restore();
  L(g, '#e8dcb0', 0.8, x - 3.6, y - 25, x - 3.6, by + 1); L(g, '#e8dcb0', 0.8, x + 3.6, y - 25, x + 3.6, by + 1);
  for (const s of [-1, 1]) { rr(g, x + s * X - 2.4, y - 25, 4.8, 29.6, 0.8); body(g, '#cc4030', y - 25, y + 4.6, { hi: 0.42, lo: 0.42, lw: 0.75 }); g.fillStyle = '#2c2430'; g.fillRect(x + s * X - 2.5, y + 1.6, 5, 3); rr(g, x + s * X - 0.9, y - 13, 1.8, 12, 0.8); fill(g, 'rgba(40,14,20,0.75)'); const h = 11.2 * q.w; if (h > 0.4) { rr(g, x + s * X - 0.6, y - 1.4 - h, 1.2, h, 0.6); fill(g, full ? '#d8fbff' : '#6cc4f0'); } }
  poly(g, [x - X - 6.5, y - 26.4, x + X + 6.5, y - 26.4, x + X + 4.6, y - 22.4, x - X - 4.6, y - 22.4]); body(g, '#b83426', y - 26.4, y - 22.4, { hi: 0.4, lo: 0.4, lw: 0.7 }); poly(g, [x - X - 8, y - 29.6, x + X + 8, y - 29.6, x + X + 6.4, y - 26, x - X - 6.4, y - 26]); body(g, '#33303e', y - 29.6, y - 26, { hi: 0.4, lw: 0.65 });
  // 糸巻き
  rr(g, x - 5, y - 27, 10, 3.6, 1.4); body(g, '#c89458', y - 27, y - 23.4, { lw: 0.5 }); for (const s of [-1, 1]) { g.save(); g.translate(x + s * 6.4, y - 25.2); g.rotate(op * 9 * s + 0.4); for (let k = 0; k < 2; k++) { g.rotate(1.571); L(g, '#5c3c20', 1, -3, 0, 3, 0); } g.restore(); ball(g, x + s * 6.4, y - 25.2, 1.1, '#e0b050', { lw: 0.35 }); }
  if (full) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 8, 26 + S(f * 0.14) * 3, '#8cd8ff', 0.5); g.restore(); const b = Math.abs(S(f * 0.1)) * 2.6; poly(g, [x - 4, y - 38 - b, x + 4, y - 38 - b, x, y - 32.6 - b]); body(g, near ? '#fff2a0' : '#ffe070', y - 39 - b, y - 32 - b, { hi: 0.6, lw: 0.6 }); }
}
// 鉄砲水: 盛り上がった波がしら・しぶき・後ろに引く白い筋。橋の下は抜ける
export function drawSurge(g, q, f, br) {
  if (q.d < 0) return; const cov = (x, y) => br.some(b => Math.abs(x - b.x) < 15 && Math.abs(y - b.y) < 9.5); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const tail = Math.min(96, q.d - q.d0);
  for (let i = 0; i < 24; i++) { const d = q.d - i * 4; if (d < q.d - tail) break; const [x, y, a] = flowPos(q, d), k = 1 - i / 24, W = RIVER_W + 1 + 3.4 * k * (0.86 + 0.14 * S(f * 0.5 + i)); if (cov(x, y)) continue; L(g, `rgba(${88 + 90 * k | 0},${168 + 60 * k | 0},244,${0.3 + 0.6 * k})`, 5, x - S(a) * W, y + C(a) * W, x + S(a) * W, y - C(a) * W); if (i % 2) for (const s of [-1, 1]) { const o = (W + 0.6) * s + S(f * 0.7 + i) * 1.2; oval(g, x - S(a) * o, y + C(a) * o, 1.6 + 2 * k * h2(i, f >> 2, 4)); fill(g, `rgba(240,252,255,${0.85 * k})`); } }
  const [x, y, a] = flowPos(q, q.d); if (!cov(x, y)) { g.save(); g.translate(x, y); g.rotate(a); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 26, '#a0dcff', 0.7); g.restore(); const W = RIVER_W + 4.6; g.beginPath(); g.moveTo(-9, -W); g.quadraticCurveTo(9, -W * 0.8, 9 + S(f * 0.6), 0); g.quadraticCurveTo(9, W * 0.8, -9, W); g.quadraticCurveTo(-1, 0, -9, -W); g.closePath(); fill(g, '#cdeefc'); stroke(g, 'rgba(110,176,226,0.8)', 0.7); for (let i = 0; i < 9; i++) { const o = (i / 8 - 0.5) * 2 * W * 0.95, z = 9 - Math.abs(o) * 0.75 + S(f * 0.8 + i * 2) * 1.6; oval(g, z, o, 2.3 + h2(i, f >> 2, 8) * 1.4); fill(g, '#ffffff'); } g.restore(); for (let i = 0; i < 7; i++) { const t = (f * 0.09 + i * 0.31) % 1, o = (h2(i, 5) - 0.5) * 24; oval(g, x + o * (0.6 + t), y - S(t * 3.14) * 15 - 2, 1.2 * (1 - t) + 0.4); fill(g, 'rgba(236,250,255,0.95)'); } }
  g.restore();
}
