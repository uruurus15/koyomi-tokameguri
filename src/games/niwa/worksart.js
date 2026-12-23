// worksart.js — 庭の名物の絵。小川と橋は庭に焼きこみ、流れ・灯籠・ししおどしは毎コマ描く
import { mk, css, mix, lite, dark, glow, shadow, blob, poly, rr, oval, body, ball, stroke, h2 } from '../../core/art.js';
import { riverLine, bridgesOf, RIVER_W, SHI } from './works.js';
import { VH, T, OX, OY } from './data.js';
import { bakeBed, drawLife } from './kawa.js';
import { season } from '../../season.js';
const S = Math.sin, C = Math.cos;
const L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
const fill = (g, c) => { g.fillStyle = c; g.fill(); };
const line = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
export function bakeRiver(g, st, th, sd) {
  if (!st.river) return; const P = riverLine(st.river), night = th.dark > 0.3, W = RIVER_W * 2; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, c] of [[W + 11, css(th.g[0], 0.4)], [W + 6.5, css(mix(th.s[0], th.g[0], 0.4))], [W + 3.4, dark(th.s[0], 0.3)], [W, night ? '#1c3c70' : '#3c8cb8']]) { line(g, P); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } bakeBed(g, P, night, th, sd);
  // 岸の石と草
  for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, y] = P[i], D = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / D, ny = (x - a) / D; for (const s of [-1, 1]) { const q = h2(i, s + 2, sd), o = RIVER_W + 1 + q * 1.6, px = x + nx * o * s, py = y + ny * o * s, r = 1.7 + h2(i, s + 5, sd) * 2; if (q < 0.7) { shadow(g, px, py + r * 0.6, r * 1.1, r * 0.5, 0.4); const Q = []; for (let k = 0; k < 7; k++) { const t = k / 7 * 6.283, v = 0.85 + h2(i, k, 9) * 0.3; Q.push(px + C(t) * r * v, py + S(t) * r * 0.74 * v); } blob(g, Q); body(g, night ? '#7480a0' : '#a8a89c', py - r, py + r, { hi: 0.4, lo: 0.4, lw: 0.5 }); } else for (let k = 0; k < 4; k++) L(g, css(mix(th.leaf, th.g[2], h2(i, k, 7))), 0.7, px, py + 1, px + (k - 1.5) * 1.7, py - 4 - h2(i, k, 8) * 3); } }
  // 菖蒲の群れ
  const ix = season(); for (let i = 0; i < 9; i++) { const j = 3 + Math.floor(h2(i, 77, sd) * (P.length - 6)), [x, y] = P[j], s = i % 2 ? 1 : -1, px = x + s * (RIVER_W + 5.4), py = y; if (ix === 1) { for (let k = 0; k < 4; k++) { const tx = px + (k - 1) * 3.4, ty = py - 8 - (k % 2) * 3; L(g, '#a88c4c', 0.7, px, py + 3, tx, ty); const d = k < 2 ? -1 : 1; for (let q = 0; q < 9; q++) { const u = q / 8; g.beginPath(); g.moveTo(tx - d * u * 1.4, ty + u * 5); g.quadraticCurveTo(tx + d * (1.4 - u), ty + u * 5 - 2.4, tx + d * (3.6 - u * 1.4), ty + u * 5 - 0.6); stroke(g, night ? `rgba(190,184,208,0.7)` : 'rgba(255,240,212,0.8)', 0.5); } } continue; } if (ix === 2) { oval(g, px, py + 0.6, 6.4, 3); fill(g, night ? '#6c80b0' : '#b8c8e0'); oval(g, px - 0.6, py - 0.4, 5.6, 2.4); fill(g, night ? '#c0d0f0' : '#ffffff'); for (const [a, b] of [[-2, -3.4], [0.4, -5], [2.4, -3], [0.8, -2.4]]) { L(g, '#6c4c3c', 0.5, px, py, px + a, py + b); oval(g, px + a, py + b, 1.05); fill(g, '#e83c44'); oval(g, px + a - 0.3, py + b - 0.3, 0.35); fill(g, '#ffd0c8'); } continue; } for (let k = 0; k < 4; k++) L(g, css(th.leaf), 1, px + k * 1.6 - 2.4, py + 3, px + k * 2.2 - 3.3, py - 6 - k % 2 * 2); for (const [a, b] of [[-1.8, -7], [2, -8.6]]) { for (const q of [-0.7, 0, 0.7]) { oval(g, px + a + S(q) * 1.7, py + b + 0.8 - Math.abs(q) * 0.4, 0.9, 1.7, -q); fill(g, i % 3 ? '#a080f0' : '#e8dcff'); } oval(g, px + a, py + b, 0.6); fill(g, '#ffe070'); } }
  g.restore();
}
// 反り橋。道の上に、横向きに架かる
export function bakeBridges(g, st) {
  if (!st.river) return; const P = riverLine(st.river); for (const { x, y } of bridgesOf(st, P)) {
    const w = 15.4, h = 8.6, up = t => -2.6 * (1 - t * t); g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-w, h + 2.6); g.quadraticCurveTo(0, h + 0.4, w, h + 2.6); g.lineTo(w, h - 2); g.lineTo(-w, h - 2); g.closePath(); fill(g, 'rgba(6,10,26,0.5)');
    for (let i = 0; i < 12; i++) { const a = -w + i * w / 6, b = a + w / 6, u0 = up((a + b) / 2 / w); g.beginPath(); g.rect(a, -h + u0, w / 6, h * 2); const q = 0.88 + h2(i, 3) * 0.2; g.fillStyle = css(mix('#7c4424', '#c08050', q * 0.7)); g.fill(); g.fillStyle = 'rgba(30,10,8,0.6)'; g.fillRect(b - 0.5, -h + u0, 0.6, h * 2); g.fillStyle = 'rgba(255,226,180,0.24)'; g.fillRect(a + 0.2, -h + u0, 0.6, h * 2); }
    rail(g, w, -h - 0.6, up); rail(g, w, h, up); g.restore();
  }
}
function rail(g, w, y, up) { for (const [lw, c, o] of [[3, '#4c1414', 0], [1.9, '#d43c2c', 0], [0.6, '#ff9c78', -0.5]]) { g.beginPath(); g.moveTo(-w - 1, y + o); g.quadraticCurveTo(0, y - 5.4 + o, w + 1, y + o); stroke(g, c, lw); g.beginPath(); g.moveTo(-w - 1, y - 4 + o); g.quadraticCurveTo(0, y - 9.4 + o, w + 1, y - 4 + o); stroke(g, c, lw * 0.8); } for (const a of [-w - 1, -w / 2, 0, w / 2, w + 1]) { const u = up(a / (w + 1)), end = Math.abs(a) > w; rr(g, a - (end ? 1.4 : 0.9), y - 6.4 + u, end ? 2.8 : 1.8, 8.4, 0.4); body(g, '#c83828', y - 7, y + 2, { hi: 0.4, lw: 0.45 }); if (end) { ball(g, a, y - 7.6 + u, 1.7, '#e8c060', { hi: 0.6, lw: 0.4 }); } } }
// 流れ: 光の筋・月の照り返し・流し灯籠（夜）/ 花びら（昼）
let memo = null;
const track = st => { if (memo && memo.st === st.river) return memo; const P = riverLine(st.river), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return (memo = { st: st.river, P, D, len: D[D.length - 1] }); };
export function flowAt(st, d) { const { P, D, len } = track(st); d = ((d % len) + len) % len; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const k = (d - D[i - 1]) / (D[i] - D[i - 1] || 1), [a, b] = P[i - 1], [x, y] = P[i]; return [a + (x - a) * k, b + (y - b) * k, Math.atan2(y - b, x - a)]; }
export function flowNear(st, x, y) { const { P, D } = track(st); let v = 1e9, d = 0; P.forEach((q, i) => { const h = Math.hypot(q[0] - x, q[1] - y); if (h < v) { v = h; d = D[i]; } }); return d; }
export const LAMPN = 7, lampAt = (st, f, i) => { const { len } = track(st), [x, y, a] = flowAt(st, f * 0.13 + i * len / LAMPN), o = S(f * 0.011 + i * 2.2) * 2.6; return [x - S(a) * o, y + C(a) * o, a]; };
// 川の中の飛び石（garden.js の scenery と同じ並び）
let memS = null; const stonesOf = st => { if (memS && memS.k === st.view) return memS.v; const v = []; for (const L of st.view?.step || []) { let n = 0; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], m = Math.round(Math.hypot(c - a, d - b) * T / 13); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, x = OX + (a + (c - a) * t) * T, y = OY + (b + (d - b) * t) * T + (n++ % 2 ? 1.6 : -1.6); if (track(st).P.some(q => Math.hypot(q[0] - x, q[1] - y) < 13)) v.push([x, y]); } } } memS = { k: st.view, v }; return v; };
const gap = (br, Z, x, y) => { let v = 99; for (const q of br) v = Math.min(v, Math.max(Math.abs(x - q.x) - 17, Math.abs(y - q.y) - 14.5)); for (const [a, b] of Z) v = Math.min(v, Math.hypot(x - a, (y - b) * 1.25) - 5.6); return v; };
const under = (br, x, y) => br.some(q => Math.abs(x - q.x) < 16 && Math.abs(y - q.y) < 11);
export function drawRiver(g, st, br, f, night, vis) {
  if (!st.river) return; const { len } = track(st), Z = stonesOf(st); g.save(); g.lineCap = 'round'; drawLife(g, d => flowAt(st, d), len, f, night, vis, (x, y) => gap(br, Z, x, y));
  for (let i = 0; i < 44; i++) { const [x, y, a] = flowAt(st, f * (0.42 + h2(i, 3) * 0.3) + i * len / 44); if (!vis(x, y, 10) || under(br, x, y)) continue; const o = (h2(i, 4) - 0.5) * RIVER_W * 1.6, px = x - S(a) * o, py = y + C(a) * o, l = 2 + h2(i, 5) * 3.4; if (gap(br, Z, px, py) > 0) L(g, night ? `rgba(170,206,255,${0.24 + h2(i, 6) * 0.34})` : `rgba(240,252,255,${0.3 + h2(i, 6) * 0.4})`, 0.55 + h2(i, 7) * 0.4, px, py, px + C(a) * l, py + S(a) * l); }
  if (night) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const [x, y] = flowAt(st, i * len / 26 + 7), k = Math.max(0, S(f * 0.05 + i * 1.9)); if (!vis(x, y, 10) || under(br, x, y)) continue; oval(g, x + (h2(i, 8) - 0.5) * 9, y, 2.4 * k + 0.2, 0.7); fill(g, `rgba(255,244,196,${k * 0.6})`); } g.restore(); for (let i = 0; i < LAMPN; i++) { const [x, y] = lampAt(st, f, i); if (vis(x, y, 20) && !under(br, x, y)) floatLamp(g, x, y + S(f * 0.06 + i) * 0.5, i, f); } }
  g.restore();
}
function floatLamp(g, x, y, i, f) { const c = ['#ffb060', '#ff9ab0', '#ffd878', '#b8e0ff'][i % 4]; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 2, 19 + S(f * 0.08 + i) * 1.4, c, 0.75); glow(g, x, y + 5, 8, c, 0.4, 4); g.restore(); rr(g, x - 4, y + 0.8, 8, 2, 0.5); body(g, '#6c4028', y, y + 3, { lw: 0.45 }); poly(g, [x - 3, y + 1, x + 3, y + 1, x + 2.5, y - 6, x - 2.5, y - 6]); body(g, c, y - 6, y + 1, { hi: 0.75, lo: 0.1, lw: 0.5 }); L(g, 'rgba(90,40,20,0.6)', 0.4, x, y - 6, x, y + 1); oval(g, x, y - 2, 1, 1.7); fill(g, '#fffbe0'); }
// ししおどし: 石の手水と、傾く竹
export function drawShi(g, q, f) {
  const { x, y } = q, full = q.w >= 1, k = q.tip > 28 ? 1 - (q.tip - 28) / 12 : q.tip > 8 ? 1 : q.tip / 8, a = q.tip > 0 ? 0.62 * k - 0.24 * (1 - k) : -0.24 + (full ? S(f * 0.5) * 0.02 : 0.16 * q.w * q.w); shadow(g, x + 2, y + 8, 14, 4.6, 0.45);
  for (const [dx, dy, r, c] of [[-10, 6, 3.6, '#8c948c'], [12, 7, 3, '#a0a49c'], [-5, 9.4, 2.6, '#a8a89c']]) { oval(g, x + dx, y + dy, r, r * 0.76); body(g, c, y + dy - r, y + dy + r, { hi: 0.4, lw: 0.6 }); }
  oval(g, x + 8.6, y + 5, 7.6, 4.6); body(g, '#98a09c', y, y + 10, { hi: 0.35, lo: 0.45, lw: 0.75 }); oval(g, x + 8.6, y + 3.8, 5.6, 2.9); fill(g, '#4c9cc8'); oval(g, x + 7.6 + S(f * 0.06), y + 3.4, 2.8, 1); stroke(g, 'rgba(255,255,255,0.65)', 0.5);
  L(g, '#3c5c28', 3.4, x - 9, y + 7, x - 9, y - 15); L(g, '#8cb454', 2.2, x - 9, y + 7, x - 9, y - 15); L(g, '#3c5c28', 2.8, x - 9, y - 13, x + 0.6, y - 11); L(g, '#a4c868', 1.7, x - 9, y - 13, x + 0.6, y - 11); // 樋
  if (!q.tip && !full) { L(g, 'rgba(200,236,255,0.9)', 1.1, x + 0.8, y - 10.6, x + 2, y - 5); if (f % 5 === 0) { oval(g, x + 2 + S(f), y - 5, 0.8); fill(g, '#ffffff'); } }
  for (const s of [-1, 1]) { L(g, '#4c3420', 2.2, x + s * 1.2 - 1, y + 7, x + s * 1.2 - 1, y - 4); }
  g.save(); g.translate(x - 0.6, y - 2.6); g.rotate(a); rr(g, -12, -2.5, 25, 5, 2); body(g, '#94bc58', -2.5, 2.5, { hi: 0.55, lo: 0.4, lw: 0.8 }); for (const b of [-6, 2, 8]) { g.fillStyle = 'rgba(56,84,30,0.75)'; g.fillRect(b, -2.4, 0.8, 4.8); } poly(g, [9, -2.6, 13.4, -2.6, 13.4, 2.4]); fill(g, '#dcecac'); if (q.w > 0.05) { rr(g, 1, -1.2, 9.6 * q.w, 2.2, 1); fill(g, 'rgba(110,190,236,0.85)'); } g.restore(); ball(g, x - 0.6, y - 2.6, 1.2, '#5c4028', { lw: 0.4 });
  if (q.tip > 6 && q.tip < 36) for (let i = 0; i < 5; i++) { const t = (36 - q.tip + i * 3) % 14; L(g, 'rgba(180,226,252,0.85)', 0.9, x + 10 + i * 0.8, y + 1 + t * 0.3, x + 10.6 + i * 0.8, y + 3 + t * 0.3); }
  if (full && !q.tip) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y - 3, 22 + S(f * 0.14) * 3, '#a8e8ff', 0.5); g.restore(); g.save(); g.setLineDash([3, 4]); g.lineDashOffset = -f * 0.2; oval(g, x, y, SHI.R, SHI.R); g.strokeStyle = 'rgba(190,240,255,0.4)'; g.lineWidth = 0.9; g.stroke(); g.restore(); const b = Math.abs(S(f * 0.1)) * 2.6; poly(g, [x - 3.4, y - 23 - b, x + 3.4, y - 23 - b, x, y - 18 - b]); body(g, '#ffe070', y - 24 - b, y - 18 - b, { hi: 0.6, lw: 0.6 }); }
}
void lite; void mk; void VH;
