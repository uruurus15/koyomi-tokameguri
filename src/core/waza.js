// waza.js — 技が決まった瞬間の絵。筆で払った三日月（nagi）・上から叩いた筆あと（tataki）・ぶつかった衝撃（ataru）。文字のかわりに、形で伝える
import { h2, glow, oval, clamp01 } from './art.js';
const TAU = 6.2832, L = { nagi: 20, tataki: 18, ataru: 16 };
// 穂先のそろわない筆の弧。a0→a1 を n 本の細い線で重ね、はじめは太く、終わりはかすれる
function fude(g, r, w, a0, a1, sd, col, al) {
  const n = 13; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = r - w * (0.5 - u), s = (h2(i, sd, 3) - 0.3) * 0.28, e = h2(i, sd, 5) * 0.5, b = a0 + (a1 - a0) * Math.max(0, s), z = a1 - (a1 - a0) * e, thin = w / n * (1.2 + h2(i, sd, 7) * 1.5), edge = Math.sin((u * 0.9 + 0.05) * 3.14); g.beginPath(); const S = 14; for (const o of [1, -1]) for (let j = 0; j <= S; j++) { const k = o > 0 ? j / S : 1 - j / S, a = b + (z - b) * k, t = thin * Math.sin(Math.min(1, k * 1.25 + 0.12) * 3.0) * (0.45 + edge * 0.7), R = q + o * t * 0.5 + Math.sin(k * 3.14) * w * 0.28; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); g.globalAlpha = al * (0.5 + edge * 0.5); g.fillStyle = i % 4 === 1 ? '#ffffff' : col; g.fill(); }
}
// 八方へのびる、とがった光
function toge(g, r, k, sd, col, n = 9, a = null) { for (let i = 0; i < n; i++) { const q = a === null ? i / n * TAU + h2(i, sd) * 0.5 : a + (i / (n - 1) - 0.5) * 2.3, z = r * (0.55 + h2(i, sd, 2) * 0.75), b = z * k, c = z * Math.max(0, k * 1.5 - 0.62), w = (1 - k) * 2.6 + 0.2, C = Math.cos(q), S = Math.sin(q); g.beginPath(); g.moveTo(C * b * 1.15, S * b * 1.15); g.lineTo(C * (b + c) / 2 - S * w, S * (b + c) / 2 + C * w); g.lineTo(C * c, S * c); g.lineTo(C * (b + c) / 2 + S * w, S * (b + c) / 2 - C * w); g.closePath(); g.fillStyle = i % 3 ? col : '#ffffff'; g.fill(); } }
export function createWaza() {
  const Q = []; // kasane: 同じ一振りの二体め以降。筆あとは一本だけにして、白く飛ばさない
  let last = -1, sd = 0;
  return {
    clear() { Q.length = 0; }, add(kind, x, y, o = {}) { if (Q.length > 14) Q.shift(); const kasane = Q.some(q => q.kind === kind && q.t < 3 && !q.kasane); Q.push({ kasane, kind, x, y, a: 0, k: 1, c: '#ffd45a', t: 0, sd: ++sd % 97, ...o }); },
    draw(g, f) {
      if (f !== last) { for (const q of Q) q.t++; for (let i = Q.length - 1; i >= 0; i--) if (Q[i].t >= L[Q[i].kind]) Q.splice(i, 1); last = f; }
      for (const q of Q) { const u = q.t / L[q.kind], go = clamp01(q.t / 5), e = 1 - (1 - go) ** 3, al = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55; g.save(); g.translate(q.x, q.y); g.scale(q.k, q.k);
        if (q.kind === 'nagi') { if (!q.kasane) { g.save(); g.translate(-Math.cos(q.a) * 20, -Math.sin(q.a) * 20); g.rotate(q.a); const r = 25 + u * 9; fude(g, r + 1.4, 13, -1.5, -1.5 + 3 * e, q.sd, 'rgba(60,24,10,0.55)', al * 0.55); g.globalCompositeOperation = 'lighter'; fude(g, r, 11 * (1 - u * 0.5), -1.45, -1.45 + 2.9 * e, q.sd, q.c, al * 0.62); g.restore(); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; if (!q.kasane) glow(g, 0, 0, 16 * (1 - u) + 4, q.c, 0.36); toge(g, 30, Math.min(1, 0.25 + u * 1.1), q.sd, q.c, 7, q.a); }
        else if (q.kind === 'tataki') { if (!q.kasane) { g.save(); g.rotate(0.5); g.translate(-14, -6); fude(g, 19, 8, -1.7, -1.7 + 2.5 * e, q.sd, q.c, al * 0.7); g.restore(); } g.save(); g.scale(1, 0.42); for (const [d, w] of [[0, 1.8], [0.2, 1]]) { const k = clamp01(u * 1.25 - d); if (k <= 0) continue; g.globalAlpha = al * (1 - k * 0.6); oval(g, 0, 8, 5 + k * 17); g.strokeStyle = '#fff6dc'; g.lineWidth = w; g.stroke(); } g.restore(); g.globalAlpha = al; for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, v = 5 + h2(i, q.sd) * 13, k = 1 - (1 - u) ** 2; oval(g, s * v * k * 1.2, 4 - Math.sin(u * 3.14) * (3 + h2(i, q.sd, 4) * 7), 2.2 * (1 - u) + 0.4); g.fillStyle = i % 3 ? 'rgba(232,220,196,0.8)' : q.c; g.fill(); } }
        else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; glow(g, 0, 0, 18 * (1 - u) + 5, q.c, 0.4); toge(g, 27, Math.min(1, 0.3 + u), q.sd, q.c); }
        g.restore(); }
    } };
}
