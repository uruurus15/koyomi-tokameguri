// migawari.js — 身代わり人形が働いた場面。布の狐の人形が横に現れて代わりに打たれ、二つに割れ、光がこよみへ戻って起き上がる。
// そのとき消えた敵の弾は、その場で紙の花びらに変わる（決まりには関わらない）
import { glow, oval, poly, body, stroke, h2, css, clamp01 } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, KY = 0.62, IN = 8, CUT = 24, BACK = 46; export const STAND = 40, LAST = 96; // IN 現れきる・CUT 割れる・BACK 光が届く・STAND 起き上がる
function half(g, q) { // 人形の片側（q = -1 左, 1 右）。まん中で割れるので、半分ずつ描く
  g.save(); g.beginPath(); g.rect(q < 0 ? -12 : 0, -20, 12, 34); g.clip();
  for (const v of [-1, 1]) { poly(g, [v * 1.6, -11.5, v * 5.8, -17, v * 6.4, -9.5]); body(g, '#e89a4c', -17, -9, { lw: 0.8 }); poly(g, [v * 3.2, -12, v * 5.2, -14.6, v * 5.4, -11]); g.fillStyle = '#fff0dc'; g.fill(); }
  poly(g, [-3.4, -2.5, 3.4, -2.5, 6.4, 9, -6.4, 9]); body(g, '#f4ead8', -3, 9, { hi: 0.3, lw: 0.8 }); poly(g, [-5.2, 4, 5.2, 4, 6.6, 9.6, -6.6, 9.6]); body(g, '#cc3a34', 4, 10, { lw: 0.8 }); oval(g, 0, -7, 6.6, 5.8); body(g, '#f0b070', -13, -1, { hi: 0.4, lw: 0.8 });
  for (const v of [-1, 1]) { g.beginPath(); g.moveTo(v * 2.6 - 1, -7.6); g.lineTo(v * 2.6 + 1, -5.8); g.moveTo(v * 2.6 + 1, -7.6); g.lineTo(v * 2.6 - 1, -5.8); stroke(g, '#5a3018', 0.8); } g.beginPath(); g.moveTo(-1.2, -3.8); g.lineTo(1.2, -3.8); stroke(g, '#5a3018', 0.7); g.beginPath(); g.moveTo(-3.6, -1.8); g.lineTo(3.6, -1.8); stroke(g, '#d83c3c', 1.6); g.restore();
}
function petal(g, x, y, r, a, c) { g.save(); g.translate(x, y); g.rotate(r); g.scale(1, 0.35 + 0.65 * Math.abs(C(r * 1.7))); poly(g, [-2.6, -1.8, 2.8, -1.4, 2.2, 1.9, -2.4, 1.5]); g.globalAlpha = a; g.fillStyle = c; g.fill(); g.restore(); }
export function createMigawari() {
  let q = null;
  return {
    get on() { return !!q; }, get kneel() { return !!q && q.t < STAND; }, get rise() { return !!q && q.t >= STAND && q.t < STAND + 30; }, clear() { q = null; },
    start(e) { q = { t: 0, x: e.x, y: e.y, shots: e.shots || [] }; }, tick() { if (q && ++q.t > LAST) q = null; },
    floor(g, p) { if (!q || q.t < BACK) return; const u = (q.t - BACK) / (LAST - BACK), e = 1 - (1 - u) ** 3; g.save(); g.translate(p.x, p.y + 6); g.scale(1, KY); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 34, '#ffd890', 0.5 * (1 - u)); g.setLineDash([7, 4]); g.beginPath(); g.arc(0, 0, 10 + 34 * e, 0, TAU); g.strokeStyle = css('#ffe8b0', 0.7 * (1 - u)); g.lineWidth = 1.4; g.stroke(); g.restore(); },
    front(g, p, f) { if (!q) return; const t = q.t, sd = q.x > 60 ? -1 : 1, X = q.x + sd * 29, Y = q.y + 2;
      q.shots.forEach(([x, y], i) => { const u = clamp01((t - (i % 5)) / 54); if (u <= 0 || u >= 1) return; petal(g, x + S(f * 0.07 + i) * 5, y - 8 * S(u * 3.14) + 16 * u, i + f * 0.13, 1 - u * u, i % 3 ? '#fffaf0' : '#ffb8b0'); });
      if (t < CUT) { const m = clamp01(t / IN), z = 1.35 * (m < 1 ? 1 - (1 - m) ** 3 : 1), hit = t > IN ? S((t - IN) * 1.9) * 2.4 * (1 - (t - IN) / (CUT - IN)) : 0, k = clamp01((t - IN) / (CUT - IN)); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - 4, 24, '#ffe0a0', 0.45 * m); g.restore(); g.save(); g.translate(X + hit, Y); g.rotate(hit * 0.05); g.scale(z, z); half(g, -1); half(g, 1);
        if (k > 0) { g.beginPath(); for (let i = 0; i <= 7; i++) { const y = -13 + 23 * k * i / 7; g[i ? 'lineTo' : 'moveTo'](i % 2 ? 1.5 : -1.3, y); } g.lineJoin = 'round'; g.strokeStyle = '#fff8d8'; g.lineWidth = 1.3; g.stroke(); } g.restore(); }
      else { const u = (t - CUT) / 40; if (u < 1) for (const v of [-1, 1]) { g.save(); g.globalAlpha = 1 - u * u; g.translate(X + v * (2 + 9 * u) + sd * 17 * u, Y - 12 * S(Math.min(1, u * 1.25) * 3.14) + 5 * u); g.rotate(v * 1.3 * u); g.scale(1.35, 1.35); half(g, v); g.restore(); }
        g.save(); for (let i = 0; i < 12; i++) { const v = clamp01((t - CUT - i * 0.7) / (BACK - CUT)); if (v <= 0 || v >= 1) continue; const a = h2(i, 5) * TAU, r = (1 - v) * v * 60, x = X + (p.x - X) * v + C(a) * r, y = Y - 4 + (p.y + 4 - Y + 4) * v + S(a) * r * 0.6; g.globalCompositeOperation = 'lighter'; glow(g, x, y, 5, '#ffd070', 0.9 * S(v * 3.14)); } g.restore();
        for (let i = 0; i < 16; i++) { const v = clamp01((t - CUT) / 62); if (v >= 1) break; const a = h2(i, 9) * TAU, d = (14 + h2(i, 8) * 20) * (1 - (1 - v) ** 2), x = X + C(a) * d + sd * 6 * v, y = Y - 4 + S(a) * d * 0.7 + 14 * v * v; if (Math.hypot(x - p.x, y - p.y + 6) < 13) continue; petal(g, x, y, i * 2 + f * 0.16, 1 - v * v, ['#fffaf0', '#e85048', '#f0b070'][i % 3]); } } },
  };
}
