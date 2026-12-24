// suzuview.js — 掘り場の鈴。台の上の姿と、手にしたときの場面: 頭の上へ浮いて三度ふれ、音の輪が土を渡って鉱石を順に光らせ、光になって左上の欄へおさまる。
// 三つめは、三つの光が底の鐘の間へ飛んでいく（決まりには関わらない）
import { glow, ball, oval, body, rr, stroke, clamp01 } from '../../core/art.js';
import { ORES, ORE, TREASURE, W, H } from './data.js';
const T = 16, V = 5, RING = [18, 38, 58], UP = 16, OFF = 78, FLY = 26, LAST = 176; // V 音の輪が一こまに進む長さ・RING ふれるこま・OFF 光に変わるこま
export function drawSuzu(g, x, y, sw, z = 1) { // 紅い紐の鈴
  g.save(); g.translate(x, y); g.rotate(sw); g.scale(z, z); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, -5.6); g.quadraticCurveTo(q * 5, -11, q * 6, -5); g.quadraticCurveTo(q * 3, -5, 0, -5.6); body(g, '#e23b3a', -10, -5, { lw: 0.5 }); }
  ball(g, 0, 0, 5.6, '#ffc83c', { hi: 0.75, lw: 0.8 }); g.beginPath(); g.moveTo(-5.4, 0.8); g.quadraticCurveTo(0, 2.8, 5.4, 0.8); stroke(g, '#8a5410', 0.8); oval(g, 0, 3, 1.1); g.fillStyle = '#4a2808'; g.fill(); rr(g, -0.5, 3, 1, 2.4, 0.2); g.fill(); g.restore();
}
const ease = v => v * v * (3 - 2 * v);
const tail = (g, at, k, c, r) => { for (let i = 0; i < 9; i++) { const u = k - i * 0.035; if (u <= 0) break; const [x, y] = at(Math.min(1, u)), a = 1 - i / 9; glow(g, x, y, r * (0.5 + a * 0.8), c, 0.75 * a * a); if (!i) glow(g, x, y, r * 0.5, '#fffbe8', 1); } };
export function createSuzu() {
  let q = null;
  return {
    get on() { return !!q && q.t < OFF; },
    start(x, y, n) { q = { x, y, n, t: 0 }; },
    draw(g, s, ox, oy, VW, VH) {
      if (!q) return; q.t++; if (q.t > LAST) { q = null; return; } const { t, n } = q, p = s.p, px = p.x - ox, py = p.y - oy - 31, bx = q.x - ox, by = q.y - oy;
      const u = ease(clamp01(t / UP)), x = bx + (px - bx) * u, y = by - 1 + (py - by) * u - Math.sin(u * 3.14) * 7; if (t === OFF) { q.fx = x; q.fy = y; } if (t < RING[0]) { q.sx = p.x; q.sy = p.y - 31; }
      g.save(); g.globalCompositeOperation = 'lighter';
      // 音の輪: 三度。うすい二重の輪が土の中を渡る
      const cx = (q.sx ?? p.x) - ox, cy = (q.sy ?? p.y - 31) - oy;
      for (const r0 of RING) { const r = (t - r0) * V, a = clamp01(1 - r / 330); if (r <= 0 || a <= 0) continue; for (const [d, w, k] of [[0, 1.3, 0.55], [-7, 0.7, 0.28], [-3, 7, 0.1]]) { if (r + d <= 0) continue; g.beginPath(); g.arc(cx, cy, r + d, 0, 6.283); g.strokeStyle = `rgba(255,226,140,${k * a})`; g.lineWidth = w; g.stroke(); } }
      // 輪が通った鉱石が、順に光る
      const c0 = Math.max(0, Math.floor(ox / T)), r0 = Math.max(0, Math.floor(oy / T)), c1 = Math.min(W - 1, c0 + Math.ceil(VW / T) + 1), r1 = Math.min(H - 1, r0 + Math.ceil(VH / T) + 1);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const v = s.g[r * W + c]; if (v !== ORE && v !== TREASURE) continue; const X = c * T + 8 - ox, Y = r * T + 8 - oy, d = Math.hypot(X - cx, Y - cy) / V; let a = 0; for (const z of RING) { const e = t - z - d; if (e > 0 && e < 34) a = Math.max(a, 1 - e / 34); } if (a <= 0) continue; const col = v === ORE ? ORES[s.sub[r * W + c]].color : '#ffd45a'; glow(g, X, Y, 15, col, 0.75 * a); glow(g, X, Y, 6, '#ffffff', 0.7 * a * a); }
      if (t < OFF) { glow(g, x, y, 24, '#ffd45a', 0.6); g.restore(); let sw = Math.sin(t * 0.09) * 0.1; for (const z of RING) { const e = t - z; if (e >= 0 && e < 20) sw = Math.sin(e * 0.75) * 0.62 * (1 - e / 20); } drawSuzu(g, x, y, sw, (1 + 0.25 * u) * (t > OFF - 8 ? 1 - (t - OFF + 8) / 11 : 1)); return; }
      const k = (t - OFF) / FLY, hx = 89.6 + (n - 1) * 8, hy = 16; if (k < 1.35) tail(g, v => { const e = v * v; return [q.fx + (hx - q.fx) * e, q.fy + (hy - q.fy) * e - Math.sin(v * 3.14) * 16]; }, k, '#ffd45a', 9); if (k > 1 && k < 2) glow(g, hx, hy, 22 * k, '#ffe9a0', 0.9 * (2 - k));
      // 三つそろうと、三つの光がより合いながら底へ飛ぶ（こよみの顔をよけて、横へふくらむ）
      if (n === 3) { const w = (t - OFF) / 70, gx = s.coreAt.c * T + 8 - ox, gy = s.coreAt.r * T - oy, L = Math.hypot(gx - q.fx, gy - q.fy) || 1, D = Math.min(L, 420); for (let i = 0; i < 3; i++) tail(g, v => { const e = v * v * (3 - 2 * v), sd = (gx < q.fx ? 1 : -1) * 36 * Math.sin(Math.sqrt(v) * 3.14) + Math.sin(v * 9 + i * 2.094) * 9 * Math.sin(v * 3.14); return [q.fx + (gx - q.fx) / L * D * e - (gy - q.fy) / L * sd, q.fy + (gy - q.fy) / L * D * e + (gx - q.fx) / L * sd]; }, w, ['#ffd45a', '#ff9a6a', '#fff0b0'][i], 10); }
      g.restore();
    },
  };
}
