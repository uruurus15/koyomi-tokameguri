// things.js — どの場所にも出てくるもの: 実・お供の蛙・しるべ灯
import { glow, blob, body, ball, oval, stroke, poly, rr, eye, flame, css, lite } from './core/art.js';
import { FRUITS } from './days.js';
import { FOODS } from './foods.js';
import { drawItem } from './games/shokudo/food.js';
const sin = Math.sin, TAU = Math.PI * 2;

export function drawFruit(g, x, y, r, kind, f = 0, { aura = true } = {}) {
  const c = FRUITS[kind].color; if (aura) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 3.4, c, 0.55 + 0.12 * sin(f * 0.1)); g.restore(); g.save(); g.translate(x, y); g.rotate(f * 0.012); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); poly(g, [r * 1.35, -0.3, r * (2 + 0.3 * sin(f * 0.08 + i * 2)), 0, r * 1.35, 0.3]); g.fillStyle = css(lite(c, 0.5), 0.7); g.fill(); } g.restore(); }
  const leaf = (a, k = 1) => { g.save(); g.translate(x, y - r * 0.9); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.5 * k, -r * 0.6 * k, r * 1.15 * k, -r * 0.1); g.quadraticCurveTo(r * 0.5 * k, r * 0.35 * k, 0, 0); body(g, '#5cb04a', -r * 0.5, r * 0.3, { lw: r * 0.1 }); g.restore(); };
  if (kind === 'inochi') { g.beginPath(); g.moveTo(x, y + r * 1.05); g.bezierCurveTo(x - r * 1.75, y + r * 0.1, x - r * 1.05, y - r * 1.25, x, y - r * 0.6); g.bezierCurveTo(x + r * 1.05, y - r * 1.25, x + r * 1.75, y + r * 0.1, x, y + r * 1.05); const q = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r * 1.4); q.addColorStop(0, '#ffd8d0'); q.addColorStop(0.4, '#ff7a88'); q.addColorStop(1, '#c4203c'); g.fillStyle = q; g.fill(); stroke(g, '#5a0a1c', r * 0.13); leaf(-0.5, 0.85); }
  else if (kind === 'chikara') { ball(g, x, y + r * 0.08, r * 1.02, '#ff9428', { ry: r * 0.88, lw: r * 0.13 }); for (const a of [-2.6, -1.9, -1.2, -0.5]) { g.save(); g.translate(x, y - r * 0.72); g.rotate(a + Math.PI / 2); oval(g, 0, -r * 0.3, r * 0.2, r * 0.42); body(g, '#6a9a38', -r * 0.7, 0, { lw: r * 0.08 }); g.restore(); } }
  else if (kind === 'ashi') { ball(g, x, y + r * 0.06, r * 0.95, '#68d08c', { lw: r * 0.13 }); g.beginPath(); g.moveTo(x + r * 0.1, y - r * 0.8); g.quadraticCurveTo(x - r * 0.5, y, x + r * 0.05, y + r * 0.85); stroke(g, 'rgba(20,90,60,0.5)', r * 0.12); g.beginPath(); g.moveTo(x, y - r * 0.85); g.lineTo(x + r * 0.15, y - r * 1.4); stroke(g, '#5a3a1c', r * 0.2); leaf(-0.2); }
  else { oval(g, x, y + r * 0.35, r * 0.9, r * 0.75); body(g, '#5c9cf4', y - r * 0.4, y + r, { hi: 0.5, lw: r * 0.13 }); oval(g, x, y - r * 0.55, r * 0.55, r * 0.5); body(g, '#5c9cf4', y - r, y, { hi: 0.5, lo: 0.1, lw: r * 0.13 }); g.fillStyle = '#5c9cf4'; g.fillRect(x - r * 0.38, y - r * 0.32, r * 0.76, r * 0.24); g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.3, y - r * 1.3, x + r * 0.1, y - r * 1.5); stroke(g, '#5a3a1c', r * 0.18); g.beginPath(); g.moveTo(x - r * 0.8, y - r * 0.12); g.lineTo(x + r * 0.8, y - r * 0.12); stroke(g, '#e23b3a', r * 0.2); }
  g.fillStyle = 'rgba(255,255,255,0.85)'; oval(g, x - r * 0.38, y - r * 0.32, r * 0.2, r * 0.13, -0.6); g.fill();
}

// 食材: 道に落ちている姿。めずらしいものは光の筋がまわる
export function drawFood(g, x, y, r, k, f = 0, { aura = true, bob = true } = {}) {
  const F = FOODS[k], y1 = y + (bob ? sin(f * 0.07 + x) * 1.3 : 0); if (aura) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y1, r * (F.rare ? 3.6 : 2.3), F.rare ? '#ffe28a' : lite(F.col, 0.25), F.rare ? 0.75 + 0.15 * sin(f * 0.1) : 0.42); if (F.rare) { g.translate(x, y1); g.rotate(f * 0.014); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); poly(g, [-r * 0.16, 0, 0, -r * 2.5, r * 0.16, 0]); g.fillStyle = 'rgba(255,236,170,0.2)'; g.fill(); } } g.restore(); }
  drawItem(g, { k, st: 'raw' }, x, y1, r / 8.4);
}

export function drawTongue(g, x, y, face, t) { const k = sin(t.k * Math.PI), tx = x + face * 3 + (t.x - x - face * 3) * k, ty = y - 5 + (t.y - y + 5) * k; for (const [w, c] of [[2.6, '#6a1424'], [1.5, '#ff7a90']]) { g.beginPath(); g.moveTo(x + face * 3, y - 5); g.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 - 6, tx, ty); stroke(g, c, w); } ball(g, tx, ty, 1.7, '#ff7a90', { lw: 0.5 }); }
// お供の蛙: 赤い前かけと笹の葉の傘
export function drawFrog(g, x, y, { face = 1, hop = 0, f = 0, scale = 1, tongue = null, mood = '' } = {}) {
  const z = hop > 0 ? Math.max(0, sin(hop * Math.PI)) * 5 : 0, sq = z > 0 ? 1.08 : 1 + sin(f * 0.08) * 0.03;
  if (tongue) drawTongue(g, x, y, face, tongue);
  g.save(); g.translate(x, y - z); g.scale(face * scale, scale * sq); g.globalAlpha *= 1;
  for (const q of [-1, 1]) { oval(g, q * 3.8, -1.3 + (z ? 1.4 : 0), 2.2, 1.4); body(g, '#5aa83c', -3, 0.5, { lw: 0.5 }); }
  blob(g, [-5, -0.4, -5.6, -4.4, -3.6, -8, 0, -9, 3.6, -8, 5.6, -4.4, 5, -0.4, 0, 0.6]); body(g, '#78c850', -9, 0.5, { hi: 0.4, lo: 0.3, lw: 0.65 }); blob(g, [-3.4, -0.4, -3.6, -4, 0, -5, 4.2, -4, 4, -0.4, 0.4, 0.2]); g.fillStyle = '#f4f8d0'; g.fill();
  poly(g, [-3.4, -4.6, 4.4, -4.6, 3.4, -1.6, 0.5, -0.4, -2.4, -1.6]); body(g, '#e23b3a', -5, 0, { lw: 0.45 }); oval(g, 0.5, -3, 0.7); g.fillStyle = '#ffcf52'; g.fill();
  for (const q of [-2.6, 3]) { ball(g, q, -9, 2.2, '#78c850', { lw: 0.55 }); if (mood === 'happy') { g.beginPath(); g.arc(q + 0.3, -8.6, 1, Math.PI + 0.3, -0.3); stroke(g, '#1c2a14', 0.55); } else { oval(g, q + 0.35, -9.1, 1.45); g.fillStyle = '#fffdf0'; g.fill(); if (f % 190 < 7) { g.beginPath(); g.moveTo(q - 0.9, -9); g.lineTo(q + 1.5, -9); stroke(g, '#1c2a14', 0.6); } else eye(g, q + 0.7, -9, 0.95, '#1c2a14'); } }
  g.beginPath(); g.moveTo(-1.8, -6); g.quadraticCurveTo(0.9, -4.6, 3.8, -6.2); stroke(g, '#2c4a1c', 0.55); g.fillStyle = 'rgba(255,120,110,0.45)'; oval(g, -2.6, -5.6, 1, 0.6); g.fill(); oval(g, 4.2, -5.8, 0.8, 0.55); g.fill();
  g.beginPath(); g.moveTo(-6.4, -10.2); g.quadraticCurveTo(-1, -15.4, 0.2, -15.6); g.quadraticCurveTo(2, -15, 6.8, -10.2); g.quadraticCurveTo(0.2, -11.8, -6.4, -10.2); g.closePath(); body(g, '#c8a860', -15.6, -10, { lw: 0.6 }); g.beginPath(); for (const q of [-3, 0.2, 3.4]) { g.moveTo(0.2, -15.2); g.lineTo(q, -11.2); } stroke(g, 'rgba(90,60,20,0.5)', 0.4);
  g.restore();
}

// しるべ灯: 石の台に載った大きな灯。on 0〜1、col = 炎の色
export const LAMP_COL = { shokudo: ['#ff8a30', '#ffd070'], kairou: ['#e84a30', '#ffb070'], koudou: ['#30a8c0', '#a0fff0'], niwa: ['#58b848', '#e0ffa0'], horiba: ['#b88030', '#ffe090'] };
export function drawGuideLamp(g, x, y, s, on, place, f = 0) {
  const [c0, c1] = LAMP_COL[place] || LAMP_COL.kairou; g.save(); g.translate(x, y); g.scale(s, s);
  const st = '#8e93a6'; poly(g, [-8, 0, -6.4, -4, 6.4, -4, 8, 0]); body(g, st, -4, 0, { lw: 0.6 }); rr(g, -2.8, -13, 5.6, 9.4, 1); body(g, st, -13, -4, { lw: 0.6 }); poly(g, [-6.6, -13, -5.4, -15.6, 5.4, -15.6, 6.6, -13]); body(g, st, -16, -13, { lw: 0.55 }); rr(g, -5.2, -25, 10.4, 9.6, 1); body(g, '#767b90', -25, -15, { lw: 0.6 });
  rr(g, -3.6, -23.4, 7.2, 6.8, 0.8); g.fillStyle = on > 0 ? css(c1) : '#1a1c28'; g.fill(); if (on > 0) { g.save(); rr(g, -3.6, -23.4, 7.2, 6.8, 0.8); g.clip(); flame(g, 0, -16.6, 5.6 * on, 7.4 * on, f, [c0, c1, '#ffffff']); g.restore(); } stroke(g, '#2c2e3c', 0.7);
  g.beginPath(); g.moveTo(-9.4, -24); g.quadraticCurveTo(-5, -26, -3, -30.4); g.lineTo(3, -30.4); g.quadraticCurveTo(5, -26, 9.4, -24); g.quadraticCurveTo(0, -26, -9.4, -24); g.closePath(); body(g, st, -30, -24, { lw: 0.65 }); ball(g, 0, -32, 2, st, { lw: 0.55 });
  if (on > 0) { g.globalCompositeOperation = 'lighter'; glow(g, 0, -20, 30 + sin(f * 0.13) * 2, c0, 0.55 * on); glow(g, 0, -20, 11, c1, 0.7 * on); }
  g.restore();
}
