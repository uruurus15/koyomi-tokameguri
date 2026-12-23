// kekka.js — 一日の結果の場面。遊んだ所を暗くして、筆の帯の上にこよみが立つ。勝てば花丸と紙吹雪、負ければしるべ灯がそばで照らす
import { mk, h2, css, mix, dark, glow, shadow, oval, poly, rr, body, stroke, puff } from './core/art.js';
import { newHero, drawHero } from './hero.js';
import { LAMP_COL, drawFood, drawGuideLamp } from './things.js';
const VW = 480, VH = 270, S = Math.sin, C = Math.cos, TAU = Math.PI * 2, X = 98, BIT = ['#f0483c', '#ffd458', '#fff4e0', '#58b8d8', '#7cc860', '#ff9cc0'];
let H = newHero(); export const resetKekka = () => { H = newHero(); };
const ease = t => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3, memo = {};
// 筆の帯（斜めの一はらい）。細い毛のすじを重ねて、終わりをかすれさせる
function band(k, win) {
  const key = k + win; if (memo[key]) return memo[key]; const m = mk(560, 230), g = m.g, c = win ? mix((LAMP_COL[k] || LAMP_COL.kairou)[0], '#5c1428', 0.18) : mix('#2c3458', '#141428', 0.25); g.lineCap = 'round';
  for (let i = 0; i < 150; i++) { const v = i / 149, y = 22 + v * 186, e = Math.abs(v - 0.5) * 2, x0 = 8 + h2(i, 1) * 16 + e * e * 26, x1 = 548 - h2(i, 2) * 90 * (0.4 + e) - e * 30, w = S(v * Math.PI) * 5; g.beginPath(); g.moveTo(x0, y + w); g.bezierCurveTo(180, y - 6 + h2(i, 3) * 3, 380, y + 5 - h2(i, 4) * 3, x1, y + (h2(i, 5) - 0.5) * 5); stroke(g, css(mix(c, h2(i, 6) < 0.5 ? '#ffffff' : '#000000', h2(i, 7) * 0.13), 0.94), 1.7 + h2(i, 8) * 1.1); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { const y = 20 + h2(i, 11) * 190, x = 330 + h2(i, 12) * 200, l = 20 + h2(i, 13) * 80; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + 1.5); stroke(g, `rgba(0,0,0,${0.3 + h2(i, 14) * 0.6})`, 0.6 + h2(i, 15) * 1.2); } g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 34; i++) { oval(g, 30 + h2(i, 21) * 520, h2(i, 22) < 0.5 ? 6 + h2(i, 23) * 14 : 210 + h2(i, 23) * 14, 0.7 + h2(i, 24) * 2.4); g.fillStyle = css(c, 0.8); g.fill(); } return memo[key] = m;
}
// 花丸。うずまき → 花びらの順に、筆がひとりでに描く
const PATH = (() => { const P = []; for (let i = 0; i <= 90; i++) { const a = -Math.PI / 2 + i / 90 * TAU * 2.35, r = 2 + i / 90 * 15; P.push([C(a) * r, S(a) * r]); } const a0 = -Math.PI / 2 + TAU * 2.35; for (let i = 0; i <= 130; i++) { const a = a0 + i / 130 * TAU, r = 19.5 + Math.abs(S((a - a0) * 4)) * 7.5; P.push([C(a) * r, S(a) * r]); } return P; })();
function hanamaru(g, x, y, s, t) { const n = Math.floor(PATH.length * Math.min(1, t)); if (n < 2) return; g.save(); g.translate(x, y); g.rotate(-0.12); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#fff6e4', 5.4], ['#e4342a', 2.9], ['rgba(255,150,120,0.5)', 0.8]]) { g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(PATH[i][0], PATH[i][1]); stroke(g, c, w); } g.restore(); }
function kago(g, x, y, food, f) { // 今日の籠
  const L = Object.keys(food || {}).filter(k => food[k] > 0).slice(0, 5); if (!L.length) return; shadow(g, x, y + 1, 24, 4, 0.5); L.forEach((k, i) => { const t = ease((f - 26 - i * 7) / 16); if (t <= 0) return; const q = i - (L.length - 1) / 2; drawFood(g, x + q * 8.8, y - 21 - (Math.abs(q) < 1 ? 6 : 0) - S(t * Math.PI) * 20, 9.6 * t, k, f); });
  poly(g, [x - 22, y - 15, x + 22, y - 15, x + 17, y + 1, x - 17, y + 1]); body(g, '#c8965a', y - 15, y + 1, { hi: 0.4, lw: 1 }); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * 4.8, y - 14); g.lineTo(x + i * 3.8, y); stroke(g, i % 2 ? 'rgba(90,46,20,0.55)' : 'rgba(255,226,170,0.45)', 1); } for (const b of [-10, -5]) { g.beginPath(); g.moveTo(x - 20, y + b); g.lineTo(x + 20, y + b); stroke(g, 'rgba(90,46,20,0.5)', 0.9); } rr(g, x - 23.5, y - 17, 47, 4, 2); body(g, '#e0b070', y - 17, y - 13, { hi: 0.4, lw: 0.9 });
}
export function drawKekka(g, f, o) { // o: win・quit・place・food・arts・port（縦画面は札が下にあるので、まん中に立つ）
  const x = o.port ? 240 : X, win = !!o.win, k = LAMP_COL[o.place] ? o.place : 'kairou', c = LAMP_COL[k], t = ease(f / 22); g.fillStyle = win ? `rgba(16,6,22,${0.6 * t})` : `rgba(8,8,26,${0.74 * t})`; g.fillRect(0, 0, VW, VH);
  const b = band(k, win); g.save(); g.translate(x, 152); g.rotate(-0.42); g.beginPath(); g.rect(-290, -120, 580 * t, 240); g.clip(); g.globalAlpha = 0.93; g.drawImage(b.c, -280, -115, 560, 230); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; if (win) { g.translate(x, 150); g.rotate(f * 0.003); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); poly(g, [0, 0, 190, -15, 190, 15]); const q = g.createLinearGradient(0, 0, 190, 0); q.addColorStop(0, css(c[1], 0.34 * t)); q.addColorStop(1, css(c[1], 0)); g.fillStyle = q; g.fill(); } } else glow(g, x + 46, 190, 92, c[1], 0.36 * t); g.restore();
  if (win) hanamaru(g, x + 58, 56, 1.12, (f - 16) / 44);
  if (win) for (let i = 0; i < 46; i++) { const s = 0.5 + h2(i, 3) * 0.7, y = (f * s + h2(i, 1) * 300) % 300 - 15, u = x + (h2(i, 2) - 0.5) * (o.port ? 470 : 230) + S(f * 0.03 + i) * 8; if (y > f * 6) continue; g.save(); g.translate(u, y); g.rotate(f * 0.03 * (i % 2 ? 1 : -1) + i); g.scale(1, C(f * 0.09 + i * 1.7)); g.fillStyle = BIT[i % 6]; if (i % 3) g.fillRect(-2.2, -1.5, 4.4, 3); else { oval(g, 0, 0, 2.3, 1.5); g.fill(); } g.restore(); }
  else for (let i = 0; i < 5; i++) puff(g, x - 90 + ((f * 0.12 + i * 57) % 230), 246 + S(i * 2 + f * 0.01) * 5, 26, '#8890c0', 0.11, i, 7);
  if (!win) drawGuideLamp(g, x + 50, 240, 1.75, 0.75 + 0.25 * S(f * 0.05), o.place && LAMP_COL[o.place] ? o.place : 'kairou', f);
  shadow(g, x, 238, 40, 6.5, 0.55); const up = (1 - ease(f / 18)) * 60;
  drawHero(g, H, { x: x - (win ? 4 : 8), y: 238 + up, scale: 4.5, f, cx: win ? 0.3 : 0.55, sy: 1, pose: win ? 'up' : '', happy: win, mood: win ? '' : o.quit ? '' : 'sad', staff: win, arts: o.arts });
  kago(g, x + (win ? 56 : -56), 252, o.food, f);
}
