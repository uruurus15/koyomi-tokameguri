// sazuke.js — お守りを授かった場面。神使の顔が頭の上に現れ、お守りになって手もとへ降り、足もとにその神使の紋がひらく。
// 組み合わせのお守りは二柱が左右から寄りそい、二つの紋が重なる。旅立ちの三つは順に降りる（決まりには関わらない）
import { SPIRITS, DUOS } from './data.js';
import { spiritPic } from './actors.js';
import { glow, oval, poly, rr, body, stroke, flame, h2, css, lite, dark, clamp01 } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, KY = 0.62, RISE = 16, HOLD = 22, HIT = 42, MON = 74, GAP = 30; export const LAST = HIT + MON; // RISE 顔が現れきる・HOLD お守りに変わる・HIT 手に届く・MON 紋の長さ
const ofElem = e => Object.keys(SPIRITS).find(k => SPIRITS[k].elem === e);
export const pairOf = e => (e.duo ? DUOS[e.duo].elems.map(ofElem) : [e.spirit]);
function charm(g, x, y, z, c, rot) { // 袋のお守り
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, -6.4); g.quadraticCurveTo(q * 5.4, -11.4, q * 3, -6.6); stroke(g, '#fff4d8', 0.9); } poly(g, [-3.4, -6.6, 3.4, -6.6, 5, -4, 5, 6.4, -5, 6.4, -5, -4]); body(g, dark(c, 0.18), -7, 7, { hi: 0.5, lw: 0.8 }); rr(g, -2.2, -3.4, 4.4, 8, 0.5); body(g, '#fff8e4', -4, 5, { lw: 0.4 }); g.beginPath(); g.moveTo(0, -2); g.lineTo(0, 3.2); stroke(g, dark(c, 0.45), 1); for (const v of [-1, 1.4]) { g.beginPath(); g.moveTo(-1.2, v); g.lineTo(1.2, v); stroke(g, dark(c, 0.45), 0.7); } oval(g, 0, -6.2, 1.5); body(g, '#ffd45a', -8, -5, { lw: 0.4 }); g.restore();
}
// 紋: 足もとの楕円の上に描く。u = 0..1, r = 半径, a = 濃さ
const MONS = {
  fire(g, r, a, u, f) { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 8; i++) { const q = i * 0.7854 + u * 1.2; g.globalAlpha = a; flame(g, C(q) * r, S(q) * r * KY + 3, 6 * (1.2 - u * 0.6), 13 * (1.2 - u * 0.6), f + i * 9); } },
  thunder(g, r, a, u, f) { for (let i = 0; i < 7; i++) { const q = i * TAU / 7 + 0.3, n = 5, k = (f >> 2) + i * 5; for (const [w, c] of [[3, `rgba(255,214,60,${0.4 * a})`], [1.1, `rgba(255,252,220,${a})`]]) { g.beginPath(); for (let j = 0; j <= n; j++) { const d = 9 + (r - 4) * j / n, o = j && j < n ? (h2(k, j) - 0.5) * 9 : 0, x = C(q) * d - S(q) * o, y = (S(q) * d + C(q) * o) * KY; g[j ? 'lineTo' : 'moveTo'](x, y); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); } } },
  frost(g, r, a, u) { g.scale(1, KY); g.rotate(0.26); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); for (const [w, c] of [[3.2, `rgba(130,210,255,${0.35 * a})`], [1.2, `rgba(236,250,255,${a})`]]) { g.beginPath(); g.moveTo(0, -7); g.lineTo(0, -r); for (const k of [0.45, 0.68, 0.88]) for (const q of [-1, 1]) { g.moveTo(0, -r * k); g.lineTo(q * r * 0.2 * (1.3 - k * 0.6), -r * (k + 0.15)); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); } } void u; },
  guard(g, r, a, u) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; for (let i = 0; i < 8; i++) { const q = i * 0.7854 + 0.39 - u * 0.7, x = C(q) * r * 0.9, y = S(q) * r * 0.9 * KY; g.save(); g.translate(x, y - 3); poly(g, [-5, -6, 0, -8, 5, -6, 5, 2, 0, 7, -5, 2]); body(g, '#d8b070', -8, 7, { hi: 0.45, lw: 0.8 }); poly(g, [-2.6, -4, 0, -5, 2.6, -4, 2.6, 1, 0, 3.6, -2.6, 1]); g.fillStyle = '#fff0c8'; g.fill(); g.restore(); } },
  moon(g, r, a, u, f) { for (let i = 0; i < 8; i++) { const q = i * 0.7854 - 1.57 + u * 0.8, x = C(q) * r * 0.92, y = S(q) * r * 0.92 * KY, k = 1 - Math.abs(4 - i) / 4; glow(g, x, y, 11, '#a090ff', 0.3 * a); g.save(); g.globalCompositeOperation = 'source-over'; oval(g, x, y, 5); g.fillStyle = `rgba(52,42,104,${0.92 * a})`; g.fill(); if (k > 0) { oval(g, x + (i < 4 ? 1 : -1) * 4.6 * (1 - k), y, 4.6 * k, 4.6); g.fillStyle = `rgba(255,244,196,${a})`; g.fill(); } g.restore(); } void f; },
  wind(g, r, a, u, f) { g.scale(1, KY); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 2.094 + u * 5); for (const [w, c] of [[4.4, `rgba(130,230,180,${0.3 * a})`], [1.4, `rgba(236,255,244,${a})`]]) { g.beginPath(); for (let j = 0; j <= 12; j++) { const q = j / 12 * 2.4, d = 8 + (r - 8) * j / 12; g[j ? 'lineTo' : 'moveTo'](C(q) * d, S(q) * d); } g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; for (let j = 1; j < 4; j++) { const q = j * 0.7 + 0.2, d = r * (0.3 + j * 0.2); g.save(); g.translate(C(q) * d, S(q) * d); g.rotate(q + f * 0.12); g.beginPath(); g.moveTo(-3.6, 0); g.quadraticCurveTo(0, -2.2, 3.6, 0); g.quadraticCurveTo(0, 2.2, -3.6, 0); g.fillStyle = j & 1 ? '#fff2b8' : '#ffc0d4'; g.fill(); g.restore(); } g.restore(); } },
};
export function createSazuke() {
  let Q = [];
  return {
    get n() { return Q.length; }, get up() { return Q.some(q => q.t > 4 && q.t < HIT + 34); },
    clear() { Q = []; },
    start(e) { const last = Q[Q.length - 1]; Q.push({ L: pairOf(e), rar: e.rar || 0, t: last ? Math.min(0, last.t - GAP) : 0, x: 0, y: 0 }); if (Q.length > 4) Q.shift(); },
    tick() { for (const q of Q) q.t++; Q = Q.filter(q => q.t <= LAST); },
    // 足もとの紋（こよみより先に描く）
    floor(g, p, f) { for (const q of Q) { if (q.t < HIT) { q.x = p.x; q.y = p.y + 6; continue; } const u = (q.t - HIT) / MON, r = (30 + q.rar * 5) * (1 - (1 - Math.min(1, u * 2.6)) ** 3), a = clamp01(u * 10) * clamp01((1 - u) * 2.6), n = q.L.length;
      g.save(); g.translate(q.x, q.y); g.globalCompositeOperation = 'lighter'; q.L.forEach((id, i) => { const c = SPIRITS[id].color; g.save(); g.scale(1, KY); glow(g, 0, 0, r * 1.5, c, 0.4 * a / n); g.beginPath(); g.arc(0, 0, r * (1.12 - i * 0.14), 0, TAU); g.strokeStyle = css(c, 0.8 * a); g.lineWidth = 1.2; g.stroke(); g.restore(); g.save(); MONS[SPIRITS[id].elem](g, r * (i ? 0.66 : 1), a, u, f); g.restore(); }); g.restore(); } },
    // 神使の顔とお守り、のぼる光（明かりを敷いたあとに描く）
    front(g, p, f) { for (const q of Q) { const t = q.t, n = q.L.length; if (t < 0) continue;
      if (t < HIT) { const m = clamp01(t / RISE), e = 1 - (1 - m) ** 3, k = clamp01((t - HOLD) / (HIT - HOLD)), top = Math.max(26, p.y - 44); q.L.forEach((id, i) => { const c = SPIRITS[id].color, sd = n > 1 ? (i ? 1 : -1) : 0, X = p.x + sd * (22 - 14 * k * k) + (n > 1 ? 0 : S(k * 3.14) * 18), Y = top + (p.y + 1 - top) * k * k; g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(0, top - 26, 0, top + 34); G.addColorStop(0, css(c, 0)); G.addColorStop(0.5, css(c, 0.34 * e * (1 - k))); G.addColorStop(1, css(c, 0)); g.fillStyle = G; g.fillRect(X - 9, top - 26, 18, 60); glow(g, X, Y, 24 * e, c, 0.7); g.restore();
        if (t < HOLD) { const z = 13 * e * (t > HOLD - 5 ? 1 - (t - HOLD + 5) / 8 : 1); if (z > 1) spiritPic(g, id, X, Y, z, f); } else charm(g, X, Y, (1.25 + q.rar * 0.1) * (1 - k * 0.5) * Math.min(1, (t - HOLD + 2) / 5), c, S(t * 0.4) * 0.3 * (1 - k)); }); }
      else { const u = (t - HIT) / 40; if (u >= 1) continue; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const id = q.L[i % n], a = h2(i, 71) * TAU, d = 17 + h2(i, 72) * 16, v = clamp01(u * 1.4 - h2(i, 73) * 0.4); if (v <= 0 || v >= 1) continue; glow(g, q.x + C(a) * d, q.y + S(a) * d * KY - v * 34, 4.4 - v * 2, lite(SPIRITS[id].color, 0.3), S(v * 3.14)); } g.restore(); } } },
  };
}

