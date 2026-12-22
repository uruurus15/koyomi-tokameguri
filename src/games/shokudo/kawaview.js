// kawaview.js — 川床の出店の絵: 手前の小川・笹舟・奥のすだれ・左の谷川の景色
import { T, OX, OY, VW, VH } from './data.js';
import { KAWA_END } from './kawa.js';
import { SS, mk, h2, css, mix, lite, dark, glow, puff, shadow, blob, poly, rr, oval, body, ball, stroke } from '../../core/art.js';
import { drawItem } from './food.js';
const S = Math.sin, C = Math.cos, Y0 = OY + 8 * T;
const L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.lineCap = 'round'; stroke(g, c, w); };
const Q = (g, c, w, x0, y0, x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.lineCap = 'round'; stroke(g, c, w); };
const WATER = [['#8cc4d8', '#4a90b8', '#2c6494'], ['#8edce4', '#3aa0c4', '#1f6ca0'], ['#e8a890', '#8a6c9c', '#44487c']]; // 朝・昼・宵
// ---------- 焼く ----------
const memo = {};
export function bakeRiver(st) { // 川と岸。店の手前いっぱい
  if (memo[st]) return memo[st]; const m = mk(VW, VH - Y0 + 4), g = m.g, W = WATER[st % 3], H = VH - Y0 + 4, q = g.createLinearGradient(0, 4, 0, H); W.forEach((c, i) => q.addColorStop(i / 2, c)); g.fillStyle = q; g.fillRect(0, 4, VW, H);
  for (let i = 0; i < 60; i++) { const x = h2(i, 1) * VW, y = 14 + h2(i, 2) * 26, r = 1.6 + h2(i, 3) * 3.4; oval(g, x, y, r, r * 0.55); g.fillStyle = css(mix(W[2], i % 3 ? '#d8d0b0' : '#203050', 0.3), 0.4); g.fill(); }
  // 床のはし: 板の木口と、川に立つ杭
  const e = g.createLinearGradient(0, 0, 0, 9); e.addColorStop(0, '#d8a468'); e.addColorStop(0.35, '#a06a3c'); e.addColorStop(1, '#5a3420'); g.fillStyle = e; g.fillRect(0, 0, VW, 7.4); for (let x = 0; x < VW; x += 12) { g.fillStyle = 'rgba(40,18,10,0.5)'; g.fillRect(x, 0, 0.7, 7.4); g.fillStyle = 'rgba(255,232,190,0.4)'; g.fillRect(x + 0.7, 0, 0.6, 7); } L(g, 'rgba(255,246,216,0.8)', 0.8, 0, 0.6, VW, 0.6); { const s = g.createLinearGradient(0, 7, 0, 15); s.addColorStop(0, 'rgba(10,20,50,0.6)'); s.addColorStop(1, 'rgba(10,20,50,0)'); g.fillStyle = s; g.fillRect(0, 7.4, VW, 8); }
  for (let i = 0; i < 9; i++) { const x = OX + 14 + i * 45; rr(g, x - 2.4, 5, 4.8, 11, 1); body(g, '#7a4a2c', 5, 16, { hi: 0.35, lw: 0.7 }); oval(g, x, 16, 4.2, 1.3); stroke(g, 'rgba(236,250,255,0.6)', 0.6); }
  for (let i = 0; i < 34; i++) { const x = h2(i, 8) * VW, r = 2.6 + h2(i, 9) * 4.6, y = H - 1 + h2(i, 10) * 2; if (x > OX + 13 * T && x < OX + 16 * T + 4) continue; oval(g, x, y, r, r * 0.66); body(g, mix('#8c94a4', '#b8b0a0', h2(i, 11)), y - r, y + r, { hi: 0.4, lw: 0.7 }); if (h2(i, 12) > 0.6) { oval(g, x - r * 0.2, y - r * 0.44, r * 0.6, r * 0.2); g.fillStyle = 'rgba(120,170,80,0.8)'; g.fill(); } }
  return (memo[st] = m);
}
export function sudare(g, K, st) { // 奥の壁: 川風の通るすだれと風鈴
  for (let i = 0; i < 6; i++) { const x = OX + 3 + i * 64, w = 58; const q = g.createLinearGradient(0, 0, 0, OY - 5); q.addColorStop(0, '#8c9c50'); q.addColorStop(1, '#c4c078'); g.fillStyle = q; g.fillRect(x, 0, w, OY - 7); for (let y = 1; y < OY - 7; y += 1.9) L(g, y % 3.8 < 1.9 ? 'rgba(70,80,30,0.45)' : 'rgba(250,246,190,0.35)', 0.6, x, y, x + w, y); for (const a of [9, 29, 49]) L(g, 'rgba(90,50,30,0.7)', 0.9, x + a, 0, x + a, OY - 7); rr(g, x - 1, OY - 8.6, w + 2, 2.6, 1); body(g, '#a86c3c', OY - 9, OY - 6, { lw: 0.6 }); g.fillStyle = K.night ? 'rgba(40,14,50,0.26)' : 'rgba(255,255,255,0.05)'; g.fillRect(x, 0, w, OY - 7); }
  for (let i = 0; i < 5; i++) { rr(g, OX + 62.4 + i * 64, 0, 3.4, OY, 0.4); body(g, K.face, -30, OY, { hi: 0.3, lw: 0.7 }); }
}
// 左の景色: 滝のある谷川と、向こう岸の床。t = scene.js の道具箱（grad, ridge, trunk, crown）
export function valley(g, q, t) {
  const W = OX; t.grad(g, 0, 170, ...q.sky); for (let i = 0; i < 6; i++) puff(g, h2(i, 1) * W, 60 + (i % 3) * 18, 17, q.cl, 0.85, i % 4, 8); if (q.sun) { const [x, , c] = q.sun; glow(g, x, 104, 40, c, 0.95); ball(g, x, 104, 7, c, { lo: 0.05, lw: 0 }); }
  t.ridge(g, 132, 12, 1, ...q.far, 90); t.ridge(g, 152, 8, 4, ...q.near, 90, 3);
  blob(g, [-6, 150, 8, 140, 16, 152, 17, 196, 8, 214, -6, 214]); body(g, mix(q.near[0], '#4c5060', 0.5), 140, 214, { hi: 0.25, lw: 0.8 }); blob(g, [54, 146, 38, 142, 29, 156, 28, 196, 36, 212, 54, 212]); body(g, mix(q.near[1], '#4c5060', 0.5), 140, 212, { hi: 0.25, lw: 0.8 });
  { const a = g.createLinearGradient(0, 146, 0, 202); a.addColorStop(0, '#ffffff'); a.addColorStop(1, '#bfe4f2'); poly(g, [18, 147, 28, 147, 31, 202, 14, 202]); g.fillStyle = a; g.fill(); for (let i = 0; i < 6; i++) L(g, i % 2 ? 'rgba(90,150,190,0.55)' : 'rgba(255,255,255,0.9)', 0.8, 18.6 + i * 1.7, 149 + h2(i, 5) * 6, 16 + i * 2.7, 199); }
  g.beginPath(); g.moveTo(10, 200); g.quadraticCurveTo(24, 196, 36, 200); g.bezierCurveTo(44, 214, 22, 222, 34, 236); g.lineTo(-2, 236); g.bezierCurveTo(-2, 220, 8, 214, 10, 200); g.closePath(); const w = g.createLinearGradient(0, 198, 0, 238); w.addColorStop(0, '#d8f2f8'); w.addColorStop(0.4, q.lit ? '#8a78a8' : '#5cacc8'); w.addColorStop(1, q.lit ? '#5c5890' : '#3a86b0'); g.fillStyle = w; g.fill(); for (let i = 0; i < 5; i++) puff(g, 14 + i * 4.6, 202, 4, '#ffffff', 0.9, i, 5);
  // 向こう岸の床と、赤い野点傘
  t.grass(g, 214, ...q.ground, [30, 50]); rr(g, 28, 219, 24, 3.4, 0.4); body(g, '#c48c54', 219, 222.4, { lw: 0.6 }); for (const x of [31, 39, 46]) L(g, '#6a4028', 1.4, x, 222, x, 231); L(g, '#5c3424', 1, 40, 219, 40, 201); g.beginPath(); g.moveTo(27, 206); g.quadraticCurveTo(40, 192, 53, 206); g.quadraticCurveTo(40, 202.6, 27, 206); body(g, '#d8382e', 195, 206, { hi: 0.4, lw: 0.7 }); for (const x of [33, 40, 47]) L(g, 'rgba(110,16,16,0.5)', 0.5, 40, 198.6, x, 204.2);
  t.trunk(g, 4, 230, 188, 2.6, '#5c3c2c'); t.crown(g, 5, 184, 10, q.leaf, 2, 6); if (q.lit) { glow(g, 34, 214, 12, '#ffb850', 0.9); ball(g, 34, 213, 2.6, '#ffe0a0'); }
}
// ---------- 動く ----------
export function drawRiver(g, s, add, ft = null) { // ft: 向いているます
  const f = s.f, st = s.stage; g.drawImage(bakeRiver(st).c, 0, Y0 - 1, VW, VH - Y0 + 4); g.save(); g.beginPath(); g.rect(0, Y0 + 7, VW, VH); g.clip();
  for (let i = 0; i < 26; i++) { const v = 0.5 + h2(i, 4) * 0.35, x = (h2(i, 1) * 560 + f * v) % 560 - 40, y = Y0 + 12 + h2(i, 2) * 24, l = 9 + h2(i, 3) * 18; Q(g, i % 3 ? 'rgba(255,255,255,0.36)' : 'rgba(20,50,90,0.24)', 0.8, x, y, x + l / 2, y - 1.8 + S(f * 0.05 + i), x + l, y); }
  if (st < 2) for (let i = 0; i < 7; i++) { const x = (h2(i, 21) * 520 + f * 0.6) % 520 - 20, y = Y0 + 13 + h2(i, 22) * 20, k = Math.max(0, S(f * 0.11 + i * 2)); add(() => glow(g, x, y, 5, '#ffffff', 0.55 * k)); }
  for (let i = 0; i < 2; i++) { const x = (h2(i, 31) * 600 + f * (0.24 + i * 0.1)) % 600 - 50, y = Y0 + 25 + i * 5, w = S(f * 0.12 + i) * 2; g.save(); g.globalAlpha = 0.5; blob(g, [x - 8, y, x - 2, y - 2.6, x + 7, y, x - 2, y + 2.6]); g.fillStyle = i ? '#e8603c' : '#28405c'; g.fill(); poly(g, [x - 7, y, x - 12, y - 2.4 + w, x - 12, y + 2.4 + w]); g.fill(); g.restore(); }
  g.restore();
  // 川下の受けとり場: 小さな桟橋と、のぼり
  const x = OX + KAWA_END * T, wait = s.boats.length && s.boats[0].x >= KAWA_END; for (const a of [-9, 9]) { L(g, '#4c2c1c', 3, x + 14 + a, Y0 + 12, x + 14 + a, Y0 + 27); L(g, '#96603a', 1.7, x + 14 + a, Y0 + 12, x + 14 + a, Y0 + 26); } rr(g, x + 11, Y0 + 9, 34, 9, 1); body(g, '#c89058', Y0 + 9, Y0 + 18, { hi: 0.4, lw: 0.8 }); for (let i = 1; i < 5; i++) L(g, 'rgba(70,36,16,0.5)', 0.6, x + 11 + i * 6.8, Y0 + 9.6, x + 11 + i * 6.8, Y0 + 17.4);
  L(g, '#6a4028', 1.4, x + 40, Y0 + 10, x + 40, Y0 - 17); const w = S(f * 0.06) * 1.4; g.beginPath(); g.moveTo(x + 40, Y0 - 16); g.quadraticCurveTo(x + 34, Y0 - 15 + w, x + 29, Y0 - 16 + w); g.lineTo(x + 29, Y0 + 1 + w); g.quadraticCurveTo(x + 34, Y0 + 2 + w, x + 40, Y0 + 1); g.closePath(); body(g, wait && f % 40 < 20 ? '#ffb040' : '#2c74b4', Y0 - 16, Y0 + 2, { hi: 0.3, lw: 0.7 }); blob(g, [x + 31.6, Y0 - 5 + w, x + 34.6, Y0 - 9 + w, x + 37.8, Y0 - 5, x + 34.6, Y0 - 3 + w]); g.fillStyle = '#fff8e8'; g.fill();
  for (const b of s.boats) boat(g, b, f);
  if (ft && ft.kind === 'kawa' && s.p.hold && s.p.hold.plate && s.p.hold.parts.length) { const x = OX + (ft.c + 0.5) * T, y = Y0 + 18, k = 1 + S(f * 0.12) * 0.08; g.save(); g.setLineDash([4, 3]); g.lineDashOffset = -f * 0.2; g.beginPath(); g.ellipse(x, y, 14 * k, 6 * k, 0, 0, 6.283); stroke(g, 'rgba(255,250,210,0.95)', 1.2); g.restore(); }
}
function boat(g, b, f) {
  const x = OX + b.x * T, y = Y0 + 16 + S(f * 0.07 + b.x * 0.3) * (b.stop ? 1 : 0.7); for (const q of [0, 1]) { const k = ((f * 0.012 + q * 0.5) % 1); g.beginPath(); g.ellipse(x - (b.stop ? 0 : 6 * k), y + 4, 12 + k * 7, 3.6 + k * 2, 0, 0, 6.283); stroke(g, `rgba(255,255,255,${0.5 * (1 - k)})`, 0.7); }
  shadow(g, x, y + 5, 14, 3.4, 0.4); blob(g, [x - 16, y - 1.4, x - 8, y - 1, x, y - 0.4, x + 8, y - 1, x + 16, y - 1.4, x + 9, y + 5.4, x, y + 6.8, x - 9, y + 5.4]); body(g, '#5caa44', y - 2, y + 7, { hi: 0.5, lw: 0.8 }); Q(g, 'rgba(230,255,190,0.8)', 0.7, x - 14, y - 0.4, x, y + 4, x + 14, y - 0.4); for (const a of [-7, -3.5, 3.5, 7]) L(g, 'rgba(40,90,30,0.45)', 0.5, x + a * 0.8, y + 5.4, x + a * 1.2, y + 0.6); drawItem(g, b.it, x, y - 4, 0.92);
  if (b.wait > 40) { const k = Math.min(1, (b.wait - 40) / 12); g.save(); g.translate(x, y - 21 + S(f * 0.08)); g.scale(k, k); blob(g, [-8, -5, 0, -7, 8, -5, 8, 3, 2, 5, 0, 8.4, -2, 5, -8, 3]); body(g, '#fff6e0', -7, 8, { lw: 0.8 }); for (const a of [-3.4, 0, 3.4]) { oval(g, a, -0.8, 1); g.fillStyle = S(f * 0.12 - a * 0.5) > 0 ? '#c84c30' : '#d8b890'; g.fill(); } g.restore(); }
}
export function chimes(g, f) { for (let i = 0; i < 5; i++) { const x = OX + 64 + i * 64, a = S(f * 0.035 + i * 1.3) * 0.22, c = ['#a8e4f0', '#ffc8c0', '#d8f0b0', '#e0d0ff', '#ffe8a8'][i]; g.save(); g.translate(x, 9); g.rotate(a); L(g, '#e8e0d0', 0.6, 0, 0, 0, 6); g.beginPath(); g.arc(0, 11, 5, Math.PI * 0.86, Math.PI * 2.14); g.closePath(); body(g, c, 6, 14, { hi: 0.7, lw: 0.6 }); L(g, '#c0a080', 0.6, 0, 12, 0, 19); g.rotate(a * 1.4); rr(g, -2, 18, 4, 11, 0.3); body(g, '#fff6e4', 18, 29, { lw: 0.5 }); L(g, '#e06050', 0.6, 0, 20, 0, 26); g.restore(); } }
void SS; void lite; void dark; void C;
