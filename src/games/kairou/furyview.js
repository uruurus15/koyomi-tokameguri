// furyview.js — 怒った主の大技の絵。当たる範囲と予告の長さは sim.js の warn のまま、その中で何が起きるかを描く（計算には関わらない）
// w.fury: 'o' 妖狐の九尾の輪 / 'ame' 大ガマの大雨 / 'kage' 影法師の追い影 / 'te' がしゃ髑髏の大なぎ。大天狗の羽の大渦は e.state === 'storm' を見る
import { clamp01, css, glow, oval, stroke, shadow, poly, flame } from '../../core/art.js';
const sin = Math.sin, cos = Math.cos, ease = k => k * k * (3 - 2 * k);
let wet = 0, vort = 0, moon = 0, after = [];
export const furyHit = w => { after.push({ w, t: 0 }); }; // 落ちたあとの余韻

// 床に敷く分（予告の輪の上、キャラの下）
export function furyBack(g, s, f) {
  const b = s.boss, on = b && !b.dead && b.state === 'storm'; vort += ((on ? 1 : 0) - vort) * 0.08;
  if (b && vort > 0.02) { // 羽の大渦: 主のまわりを巻く風の帯。外へ行くほど薄い
    g.save(); g.translate(b.x, b.y + 4); g.scale(1, 0.72); shadow(g, 0, 8, 30, 14, 0.5 * vort);
    for (let i = 0; i < 9; i++) { const r = 24 + i * 15, a = f * (0.15 - i * 0.008) + i * 2.1, L = 1.5 + (i % 3) * 0.5, al = vort * (0.62 - i * 0.05); for (const [w, c, q] of [[5.5, '#2c5a4c', 0.5], [2.6, '#c8f0d0', 1], [0.9, '#ffffff', 1]]) { g.beginPath(); g.arc(0, 0, r, a, a + L); stroke(g, css(c, al * q), w * (1 - i * 0.05)); } }
    g.restore();
  }
  moon += ((b && !b.dead && b.state === 'nine' ? 1 : 0) - moon) * 0.1;
  if (b && moon > 0.02) { const kuro = b.form === 2; // 九尾の輪: 主を囲む月の輪と、九つの狐火
    g.save(); g.translate(b.x, b.y + 4); g.scale(1, 0.72); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 74, kuro ? '#ff3a58' : '#6a9cff', 0.5 * moon); g.globalCompositeOperation = 'source-over'; for (const [r, w2, c] of (kuro ? [[58, 3.4, 'rgba(70,6,40,'], [58, 1.5, 'rgba(255,190,170,'], [47, 0.8, 'rgba(255,100,120,']] : [[58, 3.4, 'rgba(30,50,130,'], [58, 1.5, 'rgba(200,226,255,'], [47, 0.8, 'rgba(160,200,255,']])) { oval(g, 0, 0, r * (0.7 + 0.3 * moon)); stroke(g, c + 0.85 * moon + ')', w2); } g.restore();
    for (let i = 0; i < 9; i++) { const a = f * 0.03 + i * 0.698, x = b.x + cos(a) * 58, y = b.y + 4 + sin(a) * 42; g.save(); g.globalAlpha *= moon; flame(g, x, y + 5, 8, 15, f * 0.3 + i, kuro ? ['#ff3a5a', '#4a0a2c', '#12041a'] : ['#3a6cff', '#8fd0ff', '#ffffff']); g.restore(); }
  }
  for (const w of s.warns) if (w.fury === 'kage') { // 追い影: 主から伸びた影が足もとにたまる
    const k = clamp01(1 - w.t / w.t0), R = w.r * (0.35 + 0.6 * ease(k)); if (b && !b.dead && k < 0.8) { const dx = w.x - b.x, dy = w.y - b.y - 14, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = 14, e = clamp01(k * 3); for (const [lw, al] of [[9, 0.3], [4.5, 0.55]]) { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n * e, m = sin(u * 7 + f * 0.2) * 5 * sin(u * 3.14); g[i ? 'lineTo' : 'moveTo'](b.x + dx * u + nx * m, b.y + 14 + dy * u + ny * m); } stroke(g, `rgba(14,6,34,${al * (1 - k)})`, lw); } }
    g.save(); const q = g.createRadialGradient(w.x, w.y, 0, w.x, w.y, R); q.addColorStop(0, 'rgba(8,2,22,0.95)'); q.addColorStop(0.7, 'rgba(26,10,54,0.8)'); q.addColorStop(1, 'rgba(60,24,110,0)'); g.fillStyle = q; oval(g, w.x, w.y, R); g.fill(); for (let i = 0; i < 2; i++) { const a = f * 0.13 + i * 3.14; g.beginPath(); g.arc(w.x, w.y, R * (0.45 + i * 0.22), a, a + 2.2); stroke(g, 'rgba(176,130,255,0.55)', 1); } g.restore();
  }
}

function drop(g, x, y, z, a) { g.save(); g.globalAlpha *= a; g.beginPath(); g.moveTo(x, y - 13 * z); g.bezierCurveTo(x + 2 * z, y - 6 * z, x + 6 * z, y - 2 * z, x + 5.4 * z, y + 2.4 * z); g.arc(x, y + 1.6 * z, 5.4 * z, 0.15, 3.0); g.bezierCurveTo(x - 6 * z, y - 2 * z, x - 2 * z, y - 6 * z, x, y - 13 * z); g.closePath(); const q = g.createLinearGradient(x, y - 13 * z, x, y + 7 * z); q.addColorStop(0, '#d8f4ff'); q.addColorStop(0.5, '#5ab4ea'); q.addColorStop(1, '#2468b0'); g.fillStyle = q; g.fill(); stroke(g, '#143a68', 1); oval(g, x - 1.8 * z, y + 0.4 * z, 1.1 * z, 2.2 * z, 0.3); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); g.restore(); }
function claws(g, w, k) { // 影の手が五本の爪を立てて閉じる
  const u = ease(clamp01(k)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.4, bx = w.x + cos(a) * w.r * 0.82, by = w.y + sin(a) * w.r * 0.62, h = 30 * u, tx = w.x + cos(a) * w.r * (0.82 - 0.66 * u), ty = by - h + (w.y - by) * 0.5 * u, m = 4.6; g.beginPath(); g.moveTo(bx - m, by); g.quadraticCurveTo(bx + cos(a) * 9 - 2, by - h * 0.8, tx, ty); g.quadraticCurveTo(bx + cos(a) * 3 + 3, by - h * 0.55, bx + m, by); g.closePath(); g.fillStyle = '#120626'; g.fill(); stroke(g, '#8a5ae0', 0.9); }
}
// 骨の手: 手首が上、指が下。z = 大きさ、dir = 親指の向き、grab = 指のひらき
function hand(g, x, y, z, dir, spread) {
  g.save(); g.translate(x, y); g.scale(z * dir, z); const B = (x1, y1, x2, y2, w) => { const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); g.save(); g.translate(x1, y1); g.rotate(a); g.beginPath(); g.moveTo(0, -w * 0.62); g.quadraticCurveTo(L * 0.5, -w * 0.3, L, -w * 0.62); g.arc(L, 0, w * 0.62, -1.57, 1.57); g.quadraticCurveTo(L * 0.5, w * 0.3, 0, w * 0.62); g.arc(0, 0, w * 0.62, 1.57, 4.71); g.closePath(); const q = g.createLinearGradient(0, -w * 0.6, 0, w * 0.6); q.addColorStop(0, '#fffbe8'); q.addColorStop(0.6, '#dccfb0'); q.addColorStop(1, '#8e7c74'); g.fillStyle = q; g.fill(); stroke(g, '#2a1c30', 1.1); g.restore(); };
  B(-5, -62, -4, -22, 7); B(5, -62, 5, -22, 6);
  const F = [[-19, 0.3, 0.86], [-9, 0.1, 1.05], [2, -0.05, 1.1], [12, -0.22, 0.98]]; for (const [bx, a0, L] of F) { let px = bx * 0.8, py = -14, a = 1.57 + a0 * (0.6 + spread); const n = [16, 14, 11, 9]; n.forEach((d, i) => { const qx = px + cos(a) * d * L, qy = py + sin(a) * d * L; B(px, py, qx, qy, 6.4 - i * 0.7); px = qx; py = qy; a += (1.57 - a) * 0.3; }); poly(g, [px - 3, py, px + 3, py, px + (bx > 0 ? 1 : -1), py + 9]); g.fillStyle = '#4a3448'; g.fill(); stroke(g, '#1a0e20', 0.8); }
  { let px = 15, py = -18, a = 0.75 - 0.3 * spread; for (const d of [15, 13, 10]) { const qx = px + cos(a) * d, qy = py + sin(a) * d; B(px, py, qx, qy, 6.6); px = qx; py = qy; a += 0.28; } poly(g, [px - 3, py - 1, px + 2, py - 3, px + 5, py + 7]); g.fillStyle = '#4a3448'; g.fill(); stroke(g, '#1a0e20', 0.8); }
  oval(g, 0, -20, 14, 8); g.fillStyle = '#cfc0a4'; g.fill(); stroke(g, '#2a1c30', 1.1); for (const x2 of [-7, 0, 7]) { oval(g, x2, -20, 3, 3.6); g.fillStyle = '#f4ecd4'; g.fill(); stroke(g, '#6a5a60', 0.7); }
  g.restore();
}

// 尾: 根もとが細く、先の手前でふくらみ、先は青い。len = 伸びた割合
function tail(g, w, len, a, f) {
  const dx = w.x2 - w.x1, dy = w.y2 - w.y1, L = Math.hypot(dx, dy) * len; if (L < 6) return; const h = w.w * 0.95; g.save(); g.globalAlpha *= a; g.translate(w.x1, w.y1); g.rotate(Math.atan2(dy, dx)); const sw = k => sin(f * 0.35 + k * 5 + w.x2 * 0.05) * 2.4 * k;
  g.beginPath(); g.moveTo(0, -1.6); g.bezierCurveTo(L * 0.3, -h * 0.55 + sw(0.3), L * 0.62, -h * 1.05 + sw(0.7), L, sw(1)); g.bezierCurveTo(L * 0.62, h * 1.05 + sw(0.7), L * 0.3, h * 0.55 + sw(0.3), 0, 1.6); g.closePath(); const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, '#c8d4f4'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(0.78, '#a8d4ff'); q.addColorStop(1, '#3a78f0'); g.fillStyle = q; g.fill(); stroke(g, '#27356e', 1.1);
  g.beginPath(); g.moveTo(L * 0.12, 0.6); g.quadraticCurveTo(L * 0.5, h * 0.42 + sw(0.5), L * 0.8, sw(0.8) + 1); stroke(g, 'rgba(120,150,220,0.6)', 1.3); g.restore();
}
const see = (s, w) => (Math.abs(s.p.x - w.x - w.w / 2) < 66 ? 0.6 : 1); // こよみが手の下にいるときは透かす
// キャラより手前に出る分（敵の弾より下）
export function furyFront(g, s, f) {
  const b = s.boss, rainy = b && !b.dead && b.state === 'rain'; wet += ((rainy ? 1 : 0) - wet) * 0.06;
  if (wet > 0.02) { g.save(); const q = g.createLinearGradient(0, 0, 0, 150); q.addColorStop(0, `rgba(20,40,70,${0.5 * wet})`); q.addColorStop(1, 'rgba(20,40,70,0)'); g.fillStyle = q; g.fillRect(0, 0, 480, 150); g.beginPath(); for (let i = 0; i < 54; i++) { const x = (i * 97.3 + f * 1.4) % 500 - 10, y = (i * 61.7 + f * 9) % 300 - 20; g.moveTo(x, y); g.lineTo(x - 2.4, y + 13); } stroke(g, `rgba(190,228,255,${0.3 * wet})`, 0.8); g.restore(); }
  for (const w of s.warns) {
    if (w.fury === 'ame') { const k = clamp01(1 - w.t / w.t0), h = (1 - k) * 190; shadow(g, w.x, w.y, w.r * (0.3 + 0.45 * k), w.r * (0.2 + 0.3 * k), 0.2 + 0.3 * k); g.beginPath(); g.moveTo(w.x, w.y - h - 14); g.lineTo(w.x, w.y - h - 46); stroke(g, 'rgba(190,232,255,0.4)', 2); drop(g, w.x, w.y - h - 4, 1.25, Math.min(1, k * 4)); }
    else if (w.fury === 'o' && w.t < 14) tail(g, w, 0.16 * ease(1 - w.t / 14), 0.95, f); // 放つ前に、尾が短く張る
    else if (w.fury === 'kage' && w.t < 9) claws(g, w, 1 - w.t / 9);
    else if (w.fury === 'te') { const k = clamp01(1 - w.t / w.t0), x = w.x + w.w / 2, y = w.y + w.h * 0.62, up = w.t > 7 ? 62 + 10 * sin(f * 0.12) * (1 - k) : 62 * (w.t / 7) ** 2; shadow(g, x, y + 12, 62 + 22 * k, 26 + 8 * k, 0.25 + 0.3 * k); g.save(); g.globalAlpha *= (0.25 + 0.6 * clamp01(k * 2.4)) * see(s, w); hand(g, x, y - up, 1.55, x < 240 ? 1 : -1, w.t > 7 ? 1 : 0.4); g.restore(); }
  }
  after = after.filter(o => o.t++ < 22); for (const { w, t } of after) {
    const a = 1 - t / 22; g.save(); if (w.fury === 'ame') { for (let i = 0; i < 2; i++) { oval(g, w.x, w.y, (w.r * 0.5 + t * 1.1) * (1 - i * 0.35), (w.r * 0.32 + t * 0.7) * (1 - i * 0.35)); stroke(g, `rgba(200,240,255,${a * 0.9})`, 1.6 - i * 0.5); } for (let i = 0; i < 7; i++) { const q = i / 7 * 6.283, r = t * 1.2 + 4, z = Math.max(0, 16 * sin(Math.min(1, t / 16) * 3.14)); oval(g, w.x + cos(q) * r, w.y + sin(q) * r * 0.6 - z, 1.7 * a + 0.4); g.fillStyle = `rgba(170,226,255,${a})`; g.fill(); } }
    else if (w.fury === 'o') { if (t < 16) tail(g, w, t < 4 ? 0.4 + 0.15 * t : Math.max(0, 1 - ((t - 4) / 12) ** 2), t < 5 ? 0.95 : 0.95 - (t - 5) * 0.06, f); }
    else if (w.fury === 'kage') { g.globalAlpha = a; claws(g, w, 1 - t / 30); glow(g, w.x, w.y, w.r * 1.3, '#7a3aff', 0.4 * a); }
    else { g.globalAlpha = a * 0.95 * see(s, w); hand(g, w.x + w.w / 2, w.y + w.h * 0.62, 1.55, w.x + w.w / 2 < 240 ? 1 : -1, 1); g.globalAlpha = a; for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283, r = 40 + t * 3; oval(g, w.x + w.w / 2 + cos(q) * r * 1.3, w.y + w.h * 0.68 + sin(q) * r * 0.6, 7 * a + 2, 4 * a + 1); g.fillStyle = 'rgba(214,200,190,0.5)'; g.fill(); } }
    g.restore();
  }
}
