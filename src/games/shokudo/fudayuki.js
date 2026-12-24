// fudayuki.js — 注文札の行き先。残った札は滑って詰まる。出せた札は朱の丸が押されて上がり、逃した札は破れて落ちる。信用が減ったときは、帰る客の頭の上で心臓の形が割れる
import { glow, oval, stroke, body, clamp01 } from '../../core/art.js';
export const DONE = 20, TORN = 34, HEART = 46;
export function createFuda() {
  const pos = new Map(), end = new Map(), go = [], hearts = [];
  return {
    get n() { return go.length; }, get h() { return hearts.length; }, clear() { pos.clear(); end.clear(); go.length = hearts.length = 0; },
    mark(n, k) { end.set(n, k); }, // 'done' 出せた ／ 'torn' 逃した
    broke(x, y) { hearts.push({ x, y, t: 0 }); },
    // 並び L（左から）に、いまの場所 [x, w] を返す。消えた札は行き先へ
    place(L, X, W) {
      const seen = new Set(); const R = L.map((o, i) => { seen.add(o.n); const tx = X(i); let q = pos.get(o.n); if (!q) pos.set(o.n, q = { x: tx, w: W }); q.x += (tx - q.x) * 0.2; q.w += (W - q.w) * 0.2; if (Math.abs(tx - q.x) < 0.2) q.x = tx; if (Math.abs(W - q.w) < 0.2) q.w = W; q.o = o; return q; });
      for (const [n, q] of pos) if (!seen.has(n)) { pos.delete(n); const k = end.get(n); end.delete(n); if (k) go.push({ ...q, o: { ...q.o, ready: false }, k, t: 0 }); } return R;
    },
    // card(o, x, y, w) = 札の絵
    draw(g, card) {
      for (let i = go.length - 1; i >= 0; i--) { const q = go[i], t = ++q.t; if (t > (q.k === 'done' ? DONE : TORN)) { go.splice(i, 1); continue; }
        if (q.k === 'done') { const u = clamp01((t - 8) / (DONE - 8)), y = 4 - u * u * 44, z = 1 + 0.06 * Math.max(0, 1 - Math.abs(t - 6) / 4), s = clamp01(t / 6), m = 2.2 - 1.2 * s; g.save(); g.translate(q.x + q.w / 2, y + 16); g.scale(z, z); g.rotate(-u * 0.12); g.translate(-q.w / 2, -16); card(q.o, 0, 0, q.w); g.translate(q.w / 2, 18); g.rotate(-0.2); g.scale(m, m); g.globalAlpha = s; for (const [r, w, a] of [[10, 2.2, 0.85], [6.6, 1.1, 0.8]]) { oval(g, 0, 0, r, r * 0.96); g.strokeStyle = `rgba(216,48,36,${a})`; g.lineWidth = w; g.stroke(); } g.restore(); }
        else { const u = t / TORN; for (const d of [-1, 1]) { g.save(); g.globalAlpha = clamp01((1 - u) * 2.2); g.translate(q.x + q.w / 2 + d * (1 + u * 9), 20 + u * 14 + u * u * 46); g.rotate(d * u * 0.55); g.beginPath(); const h = 20; g.moveTo(d * (q.w / 2 + 3), -h); for (let j = 0; j <= 6; j++) g.lineTo((j & 1 ? 2.2 : -2.2) + (3 - j) * 1.1, -h + j * h / 3); g.lineTo(d * (q.w / 2 + 3), h); g.closePath(); g.clip(); card(q.o, -q.w / 2, -16, q.w); g.fillStyle = `rgba(60,20,30,${0.18 + 0.3 * u})`; g.fillRect(-q.w / 2, -16, q.w, 32); g.restore(); } } }
      for (let i = hearts.length - 1; i >= 0; i--) { const q = hearts[i], t = ++q.t; if (t > HEART) { hearts.splice(i, 1); continue; } const u = clamp01((t - 14) / (HEART - 14)), z = t < 8 ? 0.6 + t * 0.07 : 1.16, j = t > 7 && t < 14 ? Math.sin(t * 2.6) * 1.1 : 0; if (t < 14) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, q.x, q.y, 16, '#ff5070', 0.5); g.restore(); }
        for (const d of [-1, 1]) { g.save(); g.globalAlpha = clamp01((1 - u) * 1.8); g.translate(q.x + j + d * u * 9, q.y + u * u * 30 - Math.sin(Math.min(1, u * 2) * 3.14) * 3); g.rotate(d * u * 0.9); g.scale(z * 1.5, z * 1.5); g.beginPath(); g.moveTo(d * 9, -7); g.lineTo(0.7, -7); g.lineTo(-1, -2.4); g.lineTo(1.1, -0.4); g.lineTo(-0.7, 1.8); g.lineTo(0, 6); g.lineTo(d * 9, 6); g.closePath(); g.clip(); g.beginPath(); g.moveTo(0, 3.6); g.bezierCurveTo(-6, -0.6, -3, -5, 0, -2); g.bezierCurveTo(3, -5, 6, -0.6, 0, 3.6); body(g, u > 0 ? '#a8506a' : '#ff5c84', -4, 4, { hi: 0.4, lw: 0.6 }); if (t > 7) { g.beginPath(); g.moveTo(0.5, -3); g.lineTo(-1, -1.6); g.lineTo(1.1, 0); g.lineTo(-0.5, 1.6); g.lineTo(0, 3.6); stroke(g, '#4a1420', 0.7); } g.restore(); } }
    },
  };
}
