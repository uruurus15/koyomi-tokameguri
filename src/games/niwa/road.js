// road.js — 庭の虫道の描き足し（庭を焼くときに一度だけ）: 角の丸み、真ん中の草、敷石、虫の足あと、落ち葉、角の杭となわ
import { T, OX, OY, VW, VH } from './data.js';
import { h2, css, mix, lite, dark, poly, rr, oval, body, stroke, shadow } from '../../core/art.js';
const pt = ([c, r]) => [OX + (c + 0.5) * T, OY + (r + 0.5) * T];
// 曲がり角: [角x, 角y, 来た方ux, uy, 行く方vx, vy]
export function corners(st) { const L = []; for (const p of st.paths) for (let i = 1; i < p.length - 1; i++) { const [a, b, c] = [pt(p[i - 1]), pt(p[i]), pt(p[i + 1])], n = (q) => { const x = q[0] - b[0], y = q[1] - b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, u = n(a), v = n(c); if (Math.abs(u[0] * v[0] + u[1] * v[1]) < 0.1) L.push([b[0], b[1], ...u, ...v]); } return L; }
// 内がわの角を丸くした距離
export function roundIn(L, x, y, d, C = 13.4) { for (const [px, py, ux, uy, vx, vy] of L) { const a = (x - px) * ux + (y - py) * uy; if (a < 0 || a > C) continue; const b = (x - px) * vx + (y - py) * vy; if (b < 0 || b > C) continue; const q = Math.abs(C - Math.hypot(C - a, C - b)); if (q < d) d = q; } return d; }
function walk(p, step, f) { let k = 0; for (let i = 1; i < p.length; i++) { const a = pt(p[i - 1]), b = pt(p[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; for (let q = step / 2; q < l; q += step) { const x = a[0] + ux * q, y = a[1] + uy * q; if (x > OX - 4 && x < VW + 4 && y > -4 && y < VH + 4) f(x, y, ux, uy, k, Math.min(q, l - q)); k++; } } }
export function roadTop(g, st, th, dist, sd) {
  g.save(); g.lineCap = 'round'; const S = th.s, G = th.g, wet = th.wet, ice = th.frost;
  st.paths.forEach((p, n) => {
    // 半ばうもれた敷石: ところどころに三つ四つ
    walk(p, 5.4, (x, y, ux, uy, k, e) => { const grp = Math.floor(k / 5); if (e < 9 || h2(grp, n, 301 + sd) > 0.3) return; const o = (h2(k, n, 302) - 0.5) * 3.4, X = x - uy * o, Y = y + ux * o, r = 2 + h2(k, n, 303) * 0.9, q = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + h2(k, 304) * 2, z = r * (0.86 + h2(k, i, 305) * 0.28); q.push(X + Math.cos(a) * z * 1.15, Y + Math.sin(a) * z * 0.82); } g.save(); g.translate(0.4, 0.7); poly(g, q); g.fillStyle = 'rgba(30,14,8,0.42)'; g.fill(); g.restore(); poly(g, q); g.lineJoin = 'round'; body(g, th.dark > 0.3 ? '#a096ae' : css(mix('#cdc6bc', S[2], 0.22)), Y - r, Y + r, { hi: 0.4, lo: 0.16, lw: 0.45 }); });
    // わだちの間の草
    walk(p, 2.3, (x, y, ux, uy, k, e) => { if (e < 7 || h2(Math.floor(k / 7), n, 311 + sd) > 0.46 || h2(k, n, 312) > 0.8) return; const o = (h2(k, n, 313) - 0.5) * 2.6, X = x - uy * o, Y = y + ux * o; for (let i = 0; i < 4; i++) { const a = -1.57 + (i - 1.5) * 0.42 + (h2(k, i, 314) - 0.5) * 0.3, l = 1.5 + h2(k, i, 315) * 1.3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); stroke(g, css(mix(G[i % 2 ? 1 : 0], G[2], h2(k, i, 316) * 0.6), 0.9), 0.55); } });
    // 虫の足あと: 小さな点が左右に三つずつ
    walk(p, 6.2, (x, y, ux, uy, k, e) => { if (e < 5 || h2(Math.floor(k / 6), n, 321 + sd) > 0.42) return; const o = (Math.floor(k / 6) % 2 ? 1 : -1) * 2.8; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = o + s * (1.1 + (i === 1 ? 0.5 : 0)), b = (i - 1) * 1.3 + (s > 0 ? 0.6 : 0); oval(g, x - uy * a + ux * b, y + ux * a + uy * b, 0.42, 0.34); g.fillStyle = css(dark(S[0], 0.1), 0.5); g.fill(); } });
    // 水たまり（雨の庭）・霜のすじ（冬）・落ち葉
    walk(p, 9, (x, y, ux, uy, k) => { const z = h2(k, n, 331 + sd), o = (h2(k, n, 332) - 0.5) * 8, X = x - uy * o, Y = y + ux * o; if (wet && z < 0.13) { oval(g, X, Y, 3.6, 1.9); g.fillStyle = 'rgba(40,60,96,0.6)'; g.fill(); stroke(g, 'rgba(220,236,255,0.4)', 0.4); oval(g, X - 0.9, Y - 0.6, 1.3, 0.4); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill(); } else if (ice && z < 0.3) { oval(g, X, Y, 2.8, 1); g.fillStyle = 'rgba(244,250,255,0.42)'; g.fill(); } else if (z > 0.8) { const c = th.fallen ? th.fallen[k % 4] : css(mix(th.leaf, S[1], 0.35)); g.save(); g.translate(X, Y); g.rotate(h2(k, 333) * 6.3); oval(g, 0, 0, 1.5, 0.75); g.fillStyle = c; g.fill(); stroke(g, 'rgba(30,20,10,0.4)', 0.3); g.beginPath(); g.moveTo(-1.4, 0); g.lineTo(1.7, 0); stroke(g, 'rgba(255,255,220,0.35)', 0.3); g.restore(); } });
  });
  // 外がわの角に、杭三本となわ
  const D = new Set(st.deco.map(([c, r]) => c + ',' + r));
  corners(st).forEach(([px, py, ux, uy, vx, vy], n) => {
    const at = (a, b) => [px - ux * a - vx * b, py - uy * a - vy * b], P = [at(10.6, -3.6), at(9.8, 9.8), at(-3.6, 10.6)]; if (P.some(([x, y]) => x < OX + 6 || x > VW - 8 || y < 8 || y > VH - 4 || dist(x, y) < 9.2 || D.has(Math.floor((x - OX) / T) + ',' + Math.floor((y - OY) / T)))) return;
    const rope = (dy, c, w) => { g.beginPath(); P.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y - 4.4 + dy); const [x0, y0] = P[i - 1]; g.quadraticCurveTo((x + x0) / 2, (y + y0) / 2 - 2.2 + dy, x, y - 4.4 + dy); }); stroke(g, c, w); };
    rope(4.8, 'rgba(20,20,10,0.25)', 1.1); const wood = th.dark > 0.3 ? '#6c5468' : '#a87848'; for (const [x, y] of P.slice().sort((a, b) => a[1] - b[1])) { shadow(g, x + 0.6, y + 0.5, 2.4, 1.1, 0.42); rr(g, x - 1.25, y - 6.2, 2.5, 6.8, 0.7); body(g, wood, y - 6.2, y + 0.6, { hi: 0.36, lo: 0.3, lw: 0.55 }); oval(g, x, y - 6, 1.25, 0.6); g.fillStyle = css(lite(wood, 0.3)); g.fill(); stroke(g, 'rgba(50,24,12,0.7)', 0.35); }
    rope(0, '#5c3c20', 1.25); rope(-0.1, th.dark > 0.3 ? '#b8a8b4' : '#e4c890', 0.7);
  });
  g.restore();
}
