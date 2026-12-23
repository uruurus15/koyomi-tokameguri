// kawa.js — 庭の小川の水。川底（焼きこみ）と、鯉・光の網・流れるもの（毎コマ）
import { css, mix, oval, stroke, h2, blob, poly } from '../../core/art.js';
import { RIVER_W as R } from './works.js';
import { season } from '../../season.js';
const S = Math.sin, C = Math.cos, fill = (g, c) => { g.fillStyle = c; g.fill(); };
const side = (P, o) => P.map(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * o, y + (b[0] - a[0]) / l * o]; });
const trace = (g, Q) => { g.beginPath(); Q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); };
const along = (P, t) => { const q = t * (P.length - 1), i = Math.min(P.length - 2, q | 0), k = q - i, [a, b] = P[i], [x, y] = P[i + 1]; return [a + (x - a) * k, b + (y - b) * k, Math.atan2(y - b, x - a)]; };
export function bakeBed(g, P, night, th, sd) {
  g.save(); const A = side(P, R), B = side(P, -R).reverse(); g.beginPath(); [...A, ...B].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.clip(); g.lineCap = g.lineJoin = 'round';
  const lay = (o, w, c) => { trace(g, side(P, o)); stroke(g, c, w); };
  lay(0, R * 2.4, night ? '#16305c' : '#2a6c8c'); for (let i = 0; i < 9; i++) lay(S(i) * 0.4, R * (1.75 - i * 0.16), night ? `rgba(72,124,196,${0.1 + i * 0.012})` : `rgba(140,216,232,${0.13 + i * 0.014})`);
  // 川底の玉石: 浅い所ほどはっきり
  for (let i = 0; i < 190; i++) { const [x, y, a] = along(P, h2(i, 401, sd)), o = (h2(i, 402, sd) - 0.5) * R * 1.9, e = Math.abs(o) / R, r = 0.7 + h2(i, 403, sd) * 1.5, px = x - S(a) * o, py = y + C(a) * o, c = mix(['#8c9c98', '#b0a890', '#7c8c9c', '#c4b8a0'][i % 4], night ? '#24447c' : '#5cb0cc', 0.62 - e * 0.24); oval(g, px + 0.3, py + 0.45, r * 1.1, r * 0.8); fill(g, night ? 'rgba(6,14,40,0.3)' : 'rgba(12,56,84,0.3)'); oval(g, px, py, r * 1.05, r * 0.76, h2(i, 404) * 3); fill(g, css(c)); oval(g, px - r * 0.3, py - r * 0.26, r * 0.4, r * 0.2); fill(g, 'rgba(255,255,255,0.22)'); }
  // 水草: 流れになびく束
  for (let i = 0; i < 26; i++) { const [x, y, a] = along(P, h2(i, 411, sd)), s = i % 2 ? 1 : -1, o = s * R * (0.55 + h2(i, 412, sd) * 0.35), px = x - S(a) * o, py = y + C(a) * o; for (let k = 0; k < 4; k++) { const l = 5 + h2(i, k, 413) * 5, z = (k - 1.5) * 0.8; g.beginPath(); g.moveTo(px - S(a) * z, py + C(a) * z); g.bezierCurveTo(px + C(a) * l * 0.4 - S(a) * (z + 1), py + S(a) * l * 0.4 + C(a) * (z + 1), px + C(a) * l * 0.7 - S(a) * (z - 1), py + S(a) * l * 0.7 + C(a) * (z - 1), px + C(a) * l, py + S(a) * l); stroke(g, night ? `rgba(40,112,112,0.7)` : css(mix(th.leaf, '#2c8c7c', 0.45), 0.75), 0.75); } }
  // 上手の岸の影と、下手の明るいふち
  for (let i = 0; i < 4; i++) { lay(R, 5 - i * 1.1, night ? 'rgba(4,8,30,0.2)' : 'rgba(8,36,58,0.17)'); lay(-R, 5 - i * 1.1, night ? 'rgba(4,8,30,0.2)' : 'rgba(8,36,58,0.17)'); } g.translate(0.5, 1.5); lay(R - 1.2, 0.5, `rgba(235,250,255,${night ? 0.3 : 0.55})`); lay(-R + 1.2, 0.5, `rgba(235,250,255,${night ? 0.2 : 0.4})`);
  g.restore();
}
const KOI = [['#fffaf0', '#e8502c'], ['#f0882c', '#ffd070'], ['#fff4e4', '#2c2830'], ['#e84830', '#fff0d8'], ['#ffcf50', '#fff4c0']];
function koi(g, x, y, a, sw, c, z, night) { // 体は五つの節でくねる
  const p = [], W = [1.6, 2.05, 2.05, 1.5, 0.85, 0.45], n = 6, sp = []; let px = 0, py = 0, t = 0; for (let i = 0; i < n; i++) { sp.push([px, py, t]); t = S(sw - i * 0.85) * (0.1 + i * 0.1); px -= C(t) * 1.75; py -= S(t) * 1.75; }
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); if (night) g.globalAlpha *= 0.78;
  g.save(); g.translate(0.9, 1.5); g.beginPath(); g.ellipse(-3.6, 0, 5.4, 1.7, 0, 0, 7); fill(g, 'rgba(4,24,44,0.32)'); g.restore();
  for (const s of [-1, 1]) { const f = S(sw * 0.7 + s) * 0.25; g.beginPath(); g.moveTo(sp[1][0], sp[1][1] + s * 1.3); g.quadraticCurveTo(sp[1][0] - 1.2, s * (3.6 + f), sp[1][0] - 2.9, s * (3.3 + f)); g.quadraticCurveTo(sp[1][0] - 2, s * 1.9, sp[2][0], sp[2][1] + s * 1.3); g.closePath(); fill(g, css(mix(c[0], '#ffffff', 0.35), 0.8)); }
  const [tx, ty, ta] = sp[5], u = ta + S(sw - 5.2) * 0.4; g.beginPath(); g.moveTo(tx + 0.6, ty); for (const s of [1, -1]) { g.quadraticCurveTo(tx - C(u + s * 0.3) * 1.8, ty - S(u + s * 0.3) * 1.8, tx - C(u + s * 0.5) * 4, ty - S(u + s * 0.5) * 4); g.lineTo(tx - C(u) * 2.1, ty - S(u) * 2.1); } g.closePath(); fill(g, css(mix(c[0], '#ffffff', 0.3), 0.9));
  for (let i = 0; i < n; i++) p.push(sp[i][0] + S(sp[i][2]) * -W[i], sp[i][1] + C(sp[i][2]) * W[i]); for (let i = n - 1; i >= 0; i--) p.push(sp[i][0] - S(sp[i][2]) * -W[i], sp[i][1] - C(sp[i][2]) * W[i]); p.push(1.5, -0.95, 1.95, 0, 1.5, 0.95); blob(g, p); fill(g, c[0]); g.save(); g.clip(); for (const [i, r, o] of [[0, 0.95, 0.2], [2, 1.35, -0.9], [3, 0.9, 0.8], [5, 0.8, 0]]) { oval(g, sp[i][0], sp[i][1] + o, r * 1.25, r); fill(g, c[1]); } g.beginPath(); sp.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1] - 0.3)); stroke(g, 'rgba(255,255,255,0.45)', 0.55); g.restore(); blob(g, p); stroke(g, 'rgba(40,20,30,0.55)', 0.4); for (const s of [-1, 1]) { oval(g, 0.5, s * 1, 0.28); fill(g, '#20141c'); }
  g.restore();
}
// flow(d) = 川すじの位置と向き。gap(x, y) = 橋や飛び石のへりまでの近さ（0より下は、その下）
export function drawLife(g, flow, len, f, night, vis, gap) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 5; i++) { const cyc = f * 0.0011 + i * 0.37, d0 = len * (0.12 + ((i * 0.29) % 0.8)) + S(cyc * 6.283) * 34, dir = C(cyc * 6.283), [x, y, a] = flow(d0), o = S(f * 0.009 + i * 2.1) * R * 0.42; if (!vis(x, y, 16)) continue; const al = Math.max(0, Math.min(1, (gap(x, y) - 3) / 6)); if (al <= 0) continue; const turn = Math.max(-1, Math.min(1, dir * 5)), ang = a + (1 - (turn + 1) / 2) * Math.PI * (i % 2 ? 1 : -1) + C(f * 0.009 + i * 2.1) * 0.12; g.globalAlpha = al; koi(g, x - S(a) * o, y + C(a) * o, ang, f * (0.09 + Math.abs(dir) * 0.09) + i * 2, KOI[i], 1.02 + (i % 3) * 0.12, night); } g.globalAlpha = 1;
  // 光の網
  g.save(); g.globalCompositeOperation = 'lighter'; const n = Math.floor(len / 9); for (let i = 0; i < n; i++) { const [x, y, a] = flow(i * 9 + S(i) * 2); if (!vis(x, y, 14) || gap(x, y) < 3) continue; for (let k = -1; k < 2; k++) { const o = k * 4.4, w = S(f * 0.03 + i * 1.3 + k * 2) * 1.6, v = 0.5 + 0.5 * S(f * 0.021 + i * 0.9 + k * 1.7); if (v < 0.15) continue; const X = (u, q) => x + C(a) * u - S(a) * q, Y = (u, q) => y + S(a) * u + C(a) * q; g.beginPath(); g.moveTo(X(-4.4, o + w), Y(-4.4, o + w)); g.quadraticCurveTo(X(0, o - w * 1.4), Y(0, o - w * 1.4), X(4.4, o + w), Y(4.4, o + w)); stroke(g, night ? `rgba(110,160,255,${v * 0.16})` : `rgba(210,248,255,${v * 0.24})`, 0.8); } } g.restore();
  // 流れる花びら・もみじ・氷のかけら
  const ix = season(), col = [['#ffc4d8', '#ffe4ee'], ['#e0502a', '#f4b03c'], ['#eef6ff', '#ffffff'], ['#7cc850', '#a4dc68']][ix] || ['#ffc4d8', '#ffe4ee']; for (let i = 0; i < 12; i++) { const [x, y, a] = flow(f * (0.24 + h2(i, 421) * 0.08) + i * len / 12), o = S(f * 0.016 + i * 1.9) * R * 0.55; if (!vis(x, y, 8) || gap(x - S(a) * o, y + C(a) * o) < 1) continue; g.save(); g.translate(x - S(a) * o, y + C(a) * o); g.rotate(f * 0.02 * (i % 2 ? 1 : -1) + i); oval(g, 0.3, 0.6, 1.5, 0.9); fill(g, 'rgba(6,30,50,0.25)'); if (ix === 1) { poly(g, [2, 0, 0.6, 0.6, 0.5, 1.9, -0.4, 0.8, -1.7, 1.1, -1, 0, -1.7, -1.1, -0.4, -0.8, 0.5, -1.9, 0.6, -0.6]); } else oval(g, 0, 0, 1.5, 0.95); fill(g, night ? css(mix(col[i % 2], '#4458a0', 0.3)) : col[i % 2]); g.restore(); }
  g.restore();
}
