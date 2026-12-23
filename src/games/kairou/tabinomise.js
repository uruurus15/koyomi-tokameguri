// tabinomise.js — 旅の店の屋台と、そのまわり。どれも飾りで、当たり判定はない
import { mk, h2, css, mix, dark, glow, shadow, blob, poly, rr, oval, body, ball, stroke } from '../../core/art.js';
import { drawTanuki, paperLantern } from './scene.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2, SERIF = '"Yu Mincho","Hiragino Mincho ProN",serif';
const L = (g, c, w, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
const fill = (g, c) => { g.fillStyle = c; g.fill(); };
let back = null, front = null; const W = 116, H = 96, OX = 58, OY = 84; // 焼いた絵の中での、屋台の足もと
function wheel(g, x, y, r) { ball(g, x, y, r, '#5c3820', { hi: 0.25, lw: 1 }); oval(g, x, y, r * 0.74, r * 0.74); fill(g, '#24140e'); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2; L(g, '#8c5c34', 1.5, x, y, x + C(a) * r * 0.78, y + S(a) * r * 0.78); } ball(g, x, y, r * 0.26, '#d8a850', { hi: 0.5, lw: 0.6 }); oval(g, x, y, r, r); stroke(g, '#b88850', 0.7); }
const fuku = (g, x, y, s, c, d) => { blob(g, [x - 8 * s, y, x - 9 * s, y - 6 * s, x - 3 * s, y - 10.6 * s, x + 3 * s, y - 10.6 * s, x + 9 * s, y - 6 * s, x + 8 * s, y]); body(g, c, y - 11 * s, y, { hi: 0.3, lw: 0.8 }); g.save(); g.clip(); for (let i = 0; i < 12; i++) { oval(g, x - 8 * s + h2(i, 1) * 16 * s, y - h2(i, 2) * 9 * s, 0.9 * s); fill(g, d); } g.restore(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, y - 9.6 * s); g.quadraticCurveTo(x + q * 6 * s, y - 17 * s, x + q * 7 * s, y - 11 * s); g.quadraticCurveTo(x + q * 3 * s, y - 10 * s, x, y - 9.6 * s); body(g, c, y - 16 * s, y - 9 * s, { hi: 0.4, lw: 0.7 }); } ball(g, x, y - 10 * s, 1.9 * s, c, { lw: 0.6 }); };
const bake = fn => { const m = mk(W, H, 3), g = m.g; g.lineCap = g.lineJoin = 'round'; g.translate(OX, OY); fn(g); return m; };
function bakeBack(g) { // 店主の後ろ: 柱と、品の並ぶ棚
  for (const x of [-38, 35]) { rr(g, x, -62, 3, 56, 0.6); body(g, '#7c4c2c', -62, -6, { lw: 0.7 }); } rr(g, -36, -52, 72, 34, 0.8); body(g, '#4c2c20', -52, -18, { hi: 0.1, lw: 0.7 }); for (let i = 1; i < 9; i++) L(g, 'rgba(20,8,6,0.5)', 0.6, -36 + i * 8, -52, -36 + i * 8, -18);
  rr(g, -36, -37, 72, 2.2, 0.4); body(g, '#a87444', -37, -35, { lw: 0.5 }); [[-31, '#5088c8'], [-24.6, '#e8d8b0'], [22, '#c84c38'], [28.6, '#6ca868']].forEach(([x, c], i) => { if (i % 2) ball(g, x + 0.6, -40, 3, c, { hi: 0.5, lw: 0.6 }); else { rr(g, x - 2.4, -44, 5, 7, 1.4); body(g, c, -44, -37, { hi: 0.5, lw: 0.6 }); rr(g, x - 1.4, -45.6, 3, 2, 0.4); body(g, '#c89860', -46, -44, { lw: 0.4 }); } });
}
function bakeFront(g) { // 手前: 台・車・屋根・のれん
  for (const [x, s, c, d] of [[-50, 0.92, '#7c50a0', '#f0d870'], [-45, 0.7, '#3c8c74', '#f4f0dc']]) fuku(g, x, 4 + (s < 0.8 ? 3 : 0), s, c, d);
  L(g, '#5c3820', 3.4, 34, -6, 54, -11); L(g, '#a87444', 2, 34, -6, 54, -11); wheel(g, -24, -4, 9); wheel(g, 24, -4, 9);
  rr(g, -39, -22, 78, 18, 1); body(g, '#a86c3c', -22, -4, { hi: 0.2, lo: 0.35, lw: 1 }); for (let i = 1; i < 10; i++) L(g, 'rgba(70,34,16,0.45)', 0.6, -39 + i * 7.8, -21, -39 + i * 7.8, -5); rr(g, -42, -25, 84, 4.4, 0.8); body(g, '#d8a060', -25, -21, { hi: 0.5, lw: 0.9 });
  g.beginPath(); g.moveTo(-26, -21); g.lineTo(26, -21); g.lineTo(26, -8); g.quadraticCurveTo(13, -6, 0, -8); g.quadraticCurveTo(-13, -6, -26, -8); g.closePath(); body(g, '#2c4c84', -21, -7, { hi: 0.25, lw: 0.7 }); g.font = 'bold 10px ' + SERIF; g.textAlign = 'center'; g.fillStyle = '#fff4dc'; ['旅', 'の', '店'].forEach((c, i) => g.fillText(c, -15 + i * 15, -10.6));
  // 台の品: 狐の面・風車・茶
  g.save(); g.translate(-31, -31); poly(g, [-5, -6, -2.4, -2.4, 2.4, -2.4, 5, -6, 4.6, 2, 0, 6.4, -4.6, 2]); body(g, '#fbf6ea', -6, 6, { lw: 0.7 }); for (const q of [-1, 1]) { L(g, '#c83028', 0.9, q * 1.4, 0.4, q * 3.2, -0.8); poly(g, [q * 4.4, -4.8, q * 2.8, -2.4, q * 4.2, -1.6]); fill(g, '#e04838'); } oval(g, 0, 4.8, 0.8); fill(g, '#2c1418'); g.restore();
  for (const [x, c] of [[25, '#48a0a0'], [31.4, '#c8784c']]) { g.beginPath(); g.moveTo(x - 2.7, -29); g.lineTo(x + 2.7, -29); g.lineTo(x + 2, -25); g.lineTo(x - 2, -25); g.closePath(); body(g, c, -29, -25, { hi: 0.4, lw: 0.5 }); }
  // 屋根: 紅白の幕
  for (let i = 0; i < 8; i++) { const a = -50 + i * 12.5, b = -40 + i * 10; g.beginPath(); g.moveTo(b, -76); g.lineTo(b + 10, -76); g.lineTo(a + 12.5, -61); g.quadraticCurveTo(a + 6.25, -55, a, -61); g.closePath(); body(g, i % 2 ? '#fbf0dc' : '#d03c30', -76, -56, { hi: 0.3, lo: 0.24, lw: 0.8 }); } rr(g, -42, -79, 84, 4.4, 1.4); body(g, '#8c5430', -79, -74, { hi: 0.4, lw: 0.8 }); for (const x of [-42, 42]) ball(g, x, -76.8, 2.7, '#e8c060', { lw: 0.6 });
}
export function drawYatai(g, x, y, f) { // (x, y) 足もとのまん中
  back = back || bake(bakeBack); front = front || bake(bakeFront); glow(g, x, y - 34, 72, '#ffb860', 0.4); shadow(g, x, y + 3, 48, 6.4, 0.55); g.drawImage(back.c, x - OX, y - OY, W, H); drawTanuki(g, x + 1, y - 19, f); g.drawImage(front.c, x - OX, y - OY, W, H);
  // 風車が回る
  for (const [dx, c0, c1, sp] of [[-15.5, '#f05c78', '#ffe070', 0.05], [17.6, '#50b0e0', '#fff4e0', -0.07]]) { const X = x + dx, Y = y - 35 + (dx > 0 ? 1.4 : 0); L(g, '#8c5c34', 0.9, X, Y, X, y - 25); g.save(); g.translate(X, Y); g.rotate(f * sp); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(1.2, -4.8, 5, -4.6); g.quadraticCurveTo(4.2, -0.8, 0, 0); body(g, i % 2 ? c1 : c0, -5, 1, { lw: 0.4 }); } ball(g, 0, 0, 1, '#ffd860', { lw: 0.3 }); g.restore(); }
  for (const q of [-1, 1]) paperLantern(g, x + q * 45 + S(f * 0.035 + q) * 0.8, y - 44, 0.86); // 提灯
  g.save(); g.translate(x + 33, y - 55); g.rotate(S(f * 0.045) * 0.12); L(g, '#e8d8b0', 0.5, 0, 0, 0, 5); ball(g, 0, 6.6, 1.8, '#d8a040', { lw: 0.5 }); ball(g, 0, 10.4, 2.8, '#d8a040', { hi: 0.5, lw: 0.6 }); L(g, '#c83028', 1, -1.6, 8.2, 1.6, 8.2); g.restore();
}
export function drawAndon(g, x, y, f) { // 敷物の角に立つ行灯
  const k = 0.85 + 0.15 * S(f * 0.07 + x); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y + 2, 34, '#ff9c40', 0.28 * k, 13); g.restore(); shadow(g, x, y + 1, 7, 2, 0.5); for (const q of [-1, 1]) L(g, '#3c2018', 1.3, x + q * 3.6, y - 14, x + q * 4.6, y + 1); rr(g, x - 4.2, y - 15, 8.4, 12, 0.6); body(g, css(mix('#ffd890', '#ffb050', 0.3)), y - 15, y - 3, { hi: 0.6, lo: 0.1, lw: 0.8 }); L(g, 'rgba(120,60,20,0.6)', 0.6, x, y - 15, x, y - 3); L(g, 'rgba(120,60,20,0.6)', 0.6, x - 4, y - 9, x + 4, y - 9); rr(g, x - 5.2, y - 16.6, 10.4, 2, 0.5); body(g, '#4c2820', y - 17, y - 14, { lw: 0.5 }); glow(g, x, y - 9, 12, '#fff0b0', 0.55 * k);
}
export function drawKotanuki(g, x, y, f) { // 縁台のそばで、こまを回す子だぬき
  shadow(g, x + 16, y + 2, 20, 3.4, 0.45); for (const q of [2, 28]) { rr(g, x + q, y - 5, 2.6, 7, 0.5); body(g, '#6c4028', y - 5, y + 2, { lw: 0.6 }); } rr(g, x, y - 8, 33, 4, 0.7); body(g, '#d03c30', y - 8, y - 4, { hi: 0.35, lw: 0.8 }); for (const [dx, c] of [[21, '#f8f0e0'], [27, '#6cb080']]) { oval(g, x + dx, y - 9.6, 2.2, 2); body(g, c, y - 12, y - 8, { lw: 0.5 }); } for (let i = 0; i < 3; i++) ball(g, x + 13 + i * 2.4, y - 10.6 - (i === 1 ? 1.8 : 0), 1.7, ['#f4b0c0', '#fbf4e4', '#a8d088'][i], { lw: 0.4 });
  const h = Math.abs(S(f * 0.07)) * 1.6; g.save(); g.translate(x - 10, y + 3 - h); g.scale(0.66, 0.66); shadow(g, 0, 9 + h * 1.4, 13, 3, 0.4); drawTanuki(g, 0, 7, f + 60); g.restore();
  const X = x - 26 + S(f * 0.021) * 6, Y = y + 9 + C(f * 0.034) * 2.4; shadow(g, X, Y + 1, 5, 1.5, 0.5); g.save(); g.translate(X, Y); g.rotate(S(f * 0.16) * 0.1); poly(g, [-5, -5, 5, -5, 0.6, 1, -0.6, 1]); body(g, '#d8a040', -5, 1, { hi: 0.4, lw: 0.7 }); oval(g, 0, -5, 5, 1.8); body(g, '#d03c30', -7, -3, { lw: 0.6 }); for (let i = 0; i < 2; i++) { const a = f * 0.55 + i * PI; g.beginPath(); g.ellipse(0, -5, 3.6, 1.2, 0, a, a + 1.5); stroke(g, '#fff4d8', 0.9); } L(g, '#6c4028', 1.3, 0, -5, 0, -9); g.restore();
}
