// yougan.js — 溶けた岩が空洞に面したふち: 上は波と泡、下は垂れ、横はふくらみ。冷えた皮の石が、升目のまっすぐな切り口をかくす
import { glow, poly, oval, ball, stroke, h2 } from '../../core/art.js';
const S = Math.sin;
// 冷えた皮: 角ばった黒い石。下のふちが赤く焼けている
const kawa = (g, x, y, r, i, c) => { const p = [], n = 6; for (let k = 0; k < n; k++) { const a = k * 6.2832 / n + h2(i, c, 7) * 3, q = r * (0.72 + h2(k + 3, i, c) * 0.5); p.push(x + Math.cos(a) * q * 1.18, y + S(a) * q * 0.82); } poly(g, p); g.fillStyle = '#2c1a1e'; g.fill(); stroke(g, 'rgba(255,110,30,0.75)', 0.55); poly(g, p.map((v, k) => (k & 1 ? y + (v - y) * 0.58 - r * 0.2 : x + (v - x) * 0.6 - r * 0.08))); g.fillStyle = '#58444a'; g.fill(); };
// air(dc, dr): となりが 0 土や岩・1 空・2 溶けた岩。x, y は升の左上（16升角）
export function drawYougan(g, c, r, x, y, f, air) {
  const is = (a, b) => (air(a, b) === 1 ? 1 : 0), up = is(0, -1), dn = is(0, 1), lf = is(-1, 0), rt = is(1, 0); if (!up && !dn && !lf && !rt) return; const R = i => h2(c * 3 + i, r, 57), hot = (fn, w = 1) => { fn(true); g.fillStyle = '#ff7a1c'; g.fill(); fn(false); stroke(g, '#ffd060', w); };
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + 8 + (rt - lf) * 9, y + 8 + (dn - up) * 9, 17, '#ff6a1c', 0.3 + 0.05 * S(f * 0.06 + c)); g.restore();
  for (const [on, sx] of [[lf, -1], [rt, 1]]) if (on) { const X = sx < 0 ? x : x + 16; hot(uchi => { g.beginPath(); g.moveTo(X - sx * 1.5, y + (up ? 1 : -0.6)); for (let i = 0; i <= 4; i++) { const Y = y + 2 + i * 3, b = 1.1 + R(i + (sx > 0 ? 9 : 0)) * 1.3 + S(f * 0.04 + i * 1.7 + c) * 0.35; g.quadraticCurveTo(X + sx * b * 1.5, Y - 0.6, X + sx * b * 0.8, Y + 1.5); } if (uchi) { g.lineTo(X - sx * 1.5, y + 16.4); g.closePath(); } }, 0.6); for (let i = 0; i < 4; i++) if (R(i + 32) < 0.68) kawa(g, X + sx * (R(i + 20) * 2 - 0.9), y + 1.6 + i * 4.2 + R(i + 24) * 2.6, 0.9 + R(i + 28) ** 2 * 2.7, i + c, r); }
  if (dn) { // 天井から垂れる
    hot(uchi => { g.beginPath(); g.moveTo(x - 0.6, y + 14.4); for (let i = 0; i < 4; i++) { const X = x + i * 4.15, b = 1 + R(i + 40) * 3.4 + S(f * 0.03 + i * 2 + c) * 0.7; g.quadraticCurveTo(X + 0.6, y + 16 + b * 1.4, X + 2.1, y + 16.2 + b); g.quadraticCurveTo(X + 3.6, y + 16 + b * 1.2, X + 4.15, y + 16.2); } if (uchi) { g.lineTo(x + 16.6, y + 14.4); g.closePath(); } }, 0.7);
    for (let i = 0; i < 4; i++) if (R(i + 64) < 0.66) kawa(g, x + 1.4 + i * 4.2 + R(i + 50) * 2.8, y + 14.9 + R(i + 54) * 1.8, 0.9 + R(i + 58) ** 2 * 2.7, i + c, r + 3); const t = (f + (R(60) * 170 | 0)) % 170, X = x + 3 + R(61) * 10; if (t < 26) { oval(g, X, y + 17.6 + t * 0.09, 1 + t * 0.03, 1.2 + t * 0.06); g.fillStyle = '#ffb040'; g.fill(); } else if (t < 48) { const q = (t - 26) / 22; g.save(); g.globalAlpha = 1 - q; oval(g, X, y + 20 + q * q * 16, 1.3, 2); g.fillStyle = '#ffb040'; g.fill(); g.restore(); }
  }
  if (up) { // 面: 波のふちと、ふくれてはじける泡
    g.beginPath(); g.moveTo(x - 0.4, y + 3.4); for (let i = 0; i <= 8; i++) g.lineTo(x + i * 2.05 - 0.2, y + 0.5 + S(f * 0.06 + (c * 16 + i * 2) * 0.42) * 0.8 + S(f * 0.037 - (c * 16 + i * 2) * 0.23) * 0.5); g.lineTo(x + 16.4, y + 3.4); g.closePath(); g.fillStyle = 'rgba(255,196,80,0.75)'; g.fill(); g.beginPath(); for (let i = 0; i <= 8; i++) g[i ? 'lineTo' : 'moveTo'](x + i * 2, y + 0.5 + S(f * 0.06 + (c * 16 + i * 2) * 0.42) * 0.8 + S(f * 0.037 - (c * 16 + i * 2) * 0.23) * 0.5); stroke(g, '#fff4b8', 1.1);
    const t = (f + (R(70) * 110 | 0)) % 110, n = Math.floor((f + (R(70) * 110 | 0)) / 110), X = x + 3 + h2(n, c, r) * 10; if (t < 40) ball(g, X, y + 1, 0.5 + t * 0.055, '#ff9a34', { hi: 0.6, lw: 0.4 }); else if (t < 52) for (let i = -1; i <= 1; i++) { const q = (t - 40) / 12; g.save(); g.globalAlpha = 1 - q; oval(g, X + i * (1.4 + q * 4), y - q * 6 + q * q * 5, 0.7); g.fillStyle = '#ffe08a'; g.fill(); g.restore(); }
    if (!air(-1, 0)) { kawa(g, x + 0.2, y + 1.6, 2.9, c, r); kawa(g, x + 3.2, y + 2.4, 1.3, c + 5, r); } if (!air(1, 0)) { kawa(g, x + 15.9, y + 1.8, 2.7, c + 2, r); kawa(g, x + 13, y + 2.8, 1.2, c + 7, r); }
  }
}
