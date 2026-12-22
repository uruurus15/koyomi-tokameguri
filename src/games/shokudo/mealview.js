// mealview.js — 昼の三膳の出しものの絵: 朝のざる、昼のお重、宵のいろり
import { T, OX, OY, RECIPES } from './data.js';
import { IRORI_T, JUU_N } from './meals.js';
import { glow, shadow, poly, rr, oval, body, ball, stroke, flame, h2 } from '../../core/art.js';
import { drawItem } from './food.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
function zaru(g, x, y) { shadow(g, x, y + 4, 11, 4, 0.4); oval(g, x, y + 1, 10.6, 7.4); body(g, '#d8ac60', y - 7, y + 9, { hi: 0.4, lw: 0.8 }); oval(g, x, y, 8.8, 5.8); body(g, '#b8863c', y - 6, y + 6, { lw: 0.5 }); g.save(); oval(g, x, y, 8.8, 5.8); g.clip(); for (let i = -4; i < 5; i++) { L(g, 'rgba(255,232,170,0.5)', 0.6, x + i * 2.4 - 3, y - 6, x + i * 2.4 + 3, y + 6); L(g, 'rgba(90,50,14,0.4)', 0.5, x + i * 2.4 + 3, y - 6, x + i * 2.4 - 3, y + 6); } g.restore(); }
function irori(g, x, y, f, t, add) { // 台にはめた炭火の炉
  rr(g, x - 11, y - 7, 22, 16, 1.6); body(g, '#4c3428', y - 7, y + 9, { hi: 0.3, lw: 0.9 }); rr(g, x - 9, y - 5.2, 18, 12.4, 1); body(g, '#c8bcb0', y - 5, y + 7, { hi: 0.1, lo: 0.3, lw: 0.6 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = x + C(a) * (i ? 5 : 0), w = y + 1 + S(a) * (i ? 3 : 0), k = 0.5 + 0.5 * S(f * 0.07 + i * 2.1); rr(g, q - 2, w - 1.4, 4, 2.8, 0.7); g.fillStyle = `rgb(${150 + k * 105 | 0},${40 + k * 70 | 0},24)`; g.fill(); stroke(g, '#2c1410', 0.5); }
  add(() => glow(g, x, y, 22 + S(f * 0.1 + x) * 2, '#ff7a30', 0.62)); if (!t.item) { flame(g, x - 3, y + 1, 4, 6 + S(f * 0.3) * 1.2, f); flame(g, x + 3, y + 2, 3.6, 5 + S(f * 0.26 + 2), f + 50); }
  L(g, '#2c2428', 1.1, x - 10, y - 3, x + 10, y - 3); L(g, '#2c2428', 1.1, x - 10, y + 4, x + 10, y + 4);
}
function juu(g, s, f, add) { // 三つに仕切った重箱
  const J = s.juu, k = Math.min(1, (s.f - J.t0) / 16), x = OX + (J.c + 1) * T, y = OY + 6 * T + 6 - (1 - k) * 22, w = 45, h = 18, up = J.done ? Math.max(0, s.f - J.done - 26) : 0; g.save(); g.globalAlpha = k * Math.max(0, 1 - up / 40); g.translate(up * 0.4, -up * 0.9);
  if (!J.done) add(() => glow(g, x, y, 34, '#ffd070', 0.3 + 0.12 * S(f * 0.09), 16)); shadow(g, x, y + 10, 25, 5, 0.5); rr(g, x - w / 2 - 1.6, y - h / 2 - 1.6, w + 3.2, h + 5.6, 1.8); body(g, '#1c1014', y - 11, y + 13, { hi: 0.3, lw: 0.9 }); rr(g, x - w / 2, y - h / 2, w, h, 1); body(g, '#c0301f', y - 9, y + 9, { hi: 0.16, lo: 0.3, lw: 0.6 }); L(g, '#e8b850', 0.7, x - w / 2 - 0.4, y + h / 2 + 2.4, x + w / 2 + 0.4, y + h / 2 + 2.4);
  for (let i = 0; i < JUU_N; i++) { const cx = x + (i - 1) * 15; if (i) { rr(g, cx - 8.2, y - h / 2, 1.4, h, 0.2); g.fillStyle = '#1c1014'; g.fill(); } if (J.ids[i]) drawItem(g, { plate: true, parts: [...RECIPES[J.ids[i]].parts].sort() }, cx, y + 0.4, 0.66); else { g.setLineDash([2, 1.8]); oval(g, cx, y, 5, 4.4); stroke(g, 'rgba(255,220,160,0.7)', 0.8); g.setLineDash([]); } }
  if (J.done) { const t = Math.min(1, (s.f - J.done) / 18); g.globalAlpha *= t; rr(g, x - w / 2 - 1.6, y - h / 2 - 3 - (1 - t) * 16, w + 3.2, h + 5, 1.8); body(g, '#241418', y - 13, y + 11, { hi: 0.4, lw: 0.9 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; oval(g, x + C(a) * 3.4, y - 1 + S(a) * 3.4 - (1 - t) * 16, 2.3); g.fillStyle = '#e8b850'; g.fill(); } ball(g, x, y - 1 - (1 - t) * 16, 1.6, '#fff0c0', { lw: 0.3 }); }
  g.restore();
}
export function mealBack(g, s, add, label) {
  const f = s.f; for (const t of s.tiles) { const x = OX + t.c * T + 12, y = OY + t.r * T + 7; if (t.zaru && s.ev === 'asa') zaru(g, x, y); if (t.kind === 'irori') irori(g, x, y, f, t, add); }
  if (s.juu && !(s.juu.done && s.juu.off)) if (!s.juu.off) { juu(g, s, f, add); if (!s.juu.done) label(`お重 ${s.juu.ids.length}／${JUU_N}`, OX + (s.juu.c + 1) * T, OY + 6 * T - 8, 7, '#ffe9a0'); }
}
export function mealFront(g, s, add) { // 温まり具合と、あつあつの湯気
  const f = s.f, hot = (x, y) => { for (let i = 0; i < 3; i++) { const k = (f * 0.02 + i / 3) % 1; g.beginPath(); g.moveTo(x - 5 + i * 5, y - 4 - k * 9); g.quadraticCurveTo(x - 3 + i * 5 + S(f * 0.1 + i) * 2, y - 8 - k * 9, x - 5 + i * 5, y - 12 - k * 9); stroke(g, `rgba(255,240,220,${0.8 * S(k * 3.14)})`, 1.2); } add(() => glow(g, x, y, 14, '#ff9040', 0.4)); };
  for (const t of s.tiles) { const x = OX + t.c * T + 12, y = OY + t.r * T + 7; if (t.item && t.item.hot) hot(x, y); if (t.kind === 'irori' && t.warm > 0 && t.item && !t.item.hot) { g.beginPath(); g.arc(x, y - 14, 4.4, 0, TAU); g.fillStyle = 'rgba(30,12,10,0.85)'; g.fill(); g.beginPath(); g.moveTo(x, y - 14); g.arc(x, y - 14, 3.6, -TAU / 4, -TAU / 4 + TAU * t.warm / IRORI_T); g.closePath(); g.fillStyle = '#ff9a40'; g.fill(); } }
  if (s.p.hold && s.p.hold.hot) hot(OX + s.p.x + s.p.fx * 8, OY + s.p.y - 2);
}
void poly; void h2;
