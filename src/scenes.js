// scenes.js — 物語の一枚絵: 表紙・日めくり・術を得た場面・巻き戻り・結び
import { mk, h2, css, mix, lite, dark, glow, puff, shadow, blob, poly, rr, oval, body, ball, stroke, flame, clamp01, smooth, vignette, noise } from './core/art.js';
import { drawSky, moon, palOf } from './sky.js';
import { newHero, drawHero } from './hero.js';
import { drawFrog, drawFruit, drawGuideLamp, LAMP_COL } from './things.js';
import { PLACE_KEYS } from './days.js';
import { paintDish, paintItem } from './games/shokudo/food.js';
import { onigiri, SERIF, KAN } from './hud.js';
const VW = 480, VH = 270, sin = Math.sin, TAU = Math.PI * 2; let vig = null, hillM = null, H = newHero(), H2 = newHero();
const V = (g, a = 1) => { vig = vig || vignette(VW, VH, '#0a0414', 0.72); g.save(); g.globalAlpha = a; g.drawImage(vig.c, 0, 0, VW, VH); g.restore(); };
export const resetHeroes = () => { H = newHero(); H2 = newHero(); };

function hill() { // 表紙の手前の丘: 里の灯と、草
  const m = mk(VW, VH), g = m.g; let q = g.createLinearGradient(0, 170, 0, 270); q.addColorStop(0, '#2c2450'); q.addColorStop(1, '#140c28'); g.beginPath(); g.moveTo(0, 270); g.lineTo(0, 196); for (let x = 0; x <= 480; x += 4) g.lineTo(x, 194 - sin(x * 0.013 + 1) * 9 - sin(x * 0.041) * 3 - Math.abs(sin(x * 0.35)) * 2.6 - Math.abs(sin(x * 0.61)) * 1.8); g.lineTo(480, 270); g.closePath(); g.fillStyle = q; g.fill();
  for (let i = 0; i < 26; i++) { const x = 214 + h2(i, 1, 7) * 262, y = 202 + h2(i, 2, 7) * 26, s = 0.5 + (y - 200) / 40; poly(g, [x - 9 * s, y - 6 * s, x, y - 13 * s, x + 9 * s, y - 6 * s, x + 7 * s, y - 6 * s, x + 7 * s, y, x - 7 * s, y, x - 7 * s, y - 6 * s]); g.fillStyle = css(mix('#241a40', '#382a58', h2(i, 3, 7))); g.fill(); g.fillStyle = '#ffce70'; g.fillRect(x - 3.6 * s, y - 4.6 * s, 2.6 * s, 2.6 * s); g.fillRect(x + 1 * s, y - 4.6 * s, 2.6 * s, 2.6 * s); }
  q = g.createLinearGradient(0, 196, 0, 270); q.addColorStop(0, '#3a5a4c'); q.addColorStop(0.3, '#25402f'); q.addColorStop(1, '#0c1614'); g.beginPath(); g.moveTo(0, 270); g.lineTo(0, 226); g.bezierCurveTo(70, 210, 190, 212, 270, 238); g.bezierCurveTo(340, 258, 420, 262, 480, 260); g.lineTo(480, 270); g.closePath(); g.fillStyle = q; g.fill();
  const top = x => x < 270 ? 226 - 14 * sin(clamp01(x / 230) * Math.PI) + Math.max(0, (x - 150) / 120) * 12 : 238 + (x - 270) * 0.105; for (let i = 0; i < 900; i++) { const x = h2(i, 1, 8) * 480, y = top(x) + 2 + h2(i, 2, 8) ** 2 * 46, k = h2(i, 3, 8), L = 5 + h2(i, 5, 8) * 10, l = 2 + (h2(i, 4, 8) - 0.4) * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.3, y - L * 0.6, x + l, y - L); stroke(g, css(mix(mix('#28503a', '#7ca878', k), '#0c1614', clamp01((y - top(x)) / 50)), 0.9), 0.9); }
  return m;
}
export function drawTitle(g, f, dim, say) { // say: 語りのあいだの { mood, talk }
  hillM = hillM || hill(); drawSky(g, VW, 204, 60, 8.4, f, { mx: -100, my: -100 }); moon(g, 148, 98, 74, 9.6, f); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 148, 98, 190, '#ff9a70', 0.34); g.restore(); for (let i = 0; i < 5; i++) puff(g, ((i * 130 + f * 0.09) % 660) - 90, 128 + (i % 3) * 19, 66, '#c07898', 0.42, i % 4, 17);
  g.drawImage(hillM.c, 0, 0, VW, VH); const hx = 146, hy = 230; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, hx, hy - 60, 100, '#ffb070', 0.32); g.restore(); shadow(g, hx, hy, 46, 8, 0.75);
  const orb = (i, front) => { const a = f * 0.0066 + i * TAU / 5, z = sin(a); if ((z > 0) !== front) return; const x = hx + Math.cos(a) * 112, y = 148 + z * 50 + sin(f * 0.03 + i * 2) * 5,  s = 11 + z * 3.6, c = LAMP_COL[PLACE_KEYS[i]]; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, s * 3.4, c[0], 0.8); g.restore(); flame(g, x, y + s * 0.7, s, s * 1.8 + sin(f * 0.13 + i) * 1.4, f + i * 17, [c[0], c[1], '#ffffff']); };
  for (let i = 0; i < 5; i++) orb(i, false); if (say) { g.fillStyle = 'rgba(14,6,22,0.5)'; g.fillRect(0, 0, VW, VH); } drawHero(g, H, { x: hx, y: hy, scale: 5.3, f, cx: 0.42, sy: 0.8, arts: { lamp: 1 }, happy: !say && f % 640 < 400, mood: say ? say.mood : '', talk: say && say.talk }); if (!say) for (let i = 0; i < 5; i++) orb(i, true);
  for (let i = 0; i < 30; i++) { const t = (f * (0.0012 + h2(i, 1, 81) * 0.0016) + h2(i, 2, 81)) % 1, x = h2(i, 3, 81) * 480 + sin(f * 0.012 + i) * 12; g.fillStyle = `rgba(255,${170 + h2(i, 4, 81) * 70 | 0},130,${sin(t * Math.PI) * 0.8})`; oval(g, x, 270 - t * 280, 0.5 + h2(i, 5, 81) * 0.9); g.fill(); }
  const q = g.createLinearGradient(240, 0, 400, 0); q.addColorStop(0, 'rgba(16,6,28,0)'); q.addColorStop(1, 'rgba(16,6,28,0.6)'); g.fillStyle = q; g.fillRect(240, 0, 240, VH); V(g, 0.8); if (dim && !say) { g.fillStyle = 'rgba(14,6,22,0.66)'; g.fillRect(0, 0, VW, VH); }
}

// ---------- 日めくり ----------
let paperM = null;
function page(g, day, w, h) { // 中心が原点の紙
  if (!paperM) { paperM = mk(160, 200, 2); const n = noise(256, 9, 5, 5), im = paperM.g.getImageData(0, 0, 320, 400), d = im.data; for (let i = 0; i < 320 * 400; i++) { const x = i % 320, y = (i / 320) | 0, v = n[(y % 256) * 256 + x % 256], k = 0.93 + v * 0.12; d[i * 4] = 250 * k; d[i * 4 + 1] = 242 * k; d[i * 4 + 2] = 222 * k; d[i * 4 + 3] = 255; } paperM.g.putImageData(im, 0, 0); }
  g.drawImage(paperM.c, -w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(90,50,30,0.7)'; g.lineWidth = 0.8; g.strokeRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#c03428'; g.lineWidth = 1.4; g.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12); g.lineWidth = 0.5; g.strokeRect(-w / 2 + 8.4, -h / 2 + 8.4, w - 16.8, h - 16.8);
  const last = day === 10, fin = day > 10; g.textAlign = 'center'; g.fillStyle = last || fin ? '#b8241c' : '#2a1a24'; const t = KAN(day); if (t.length === 1) { g.font = `800 82px ${SERIF}`; g.fillText(t, 0, 22); } else { g.font = `800 58px ${SERIF}`; [...t].forEach((c, i) => g.fillText(c, 0, -14 + i * 54)); } g.font = `bold 15px ${SERIF}`; g.fillStyle = '#5a3a34'; g.fillText('日目', 0, h / 2 - 17);
  // 月のかたち
  g.save(); g.translate(w / 2 - 21, -h / 2 + 22); const k = Math.min(1, (day - 1) / 10); oval(g, 0, 0, 7); g.fillStyle = css(mix('#e8c060', '#d84030', k)); g.fill(); if (k < 0.96) { oval(g, 0, 0, 7.2); g.save(); g.clip(); oval(g, -14 * k - 1, 0, 8); g.fillStyle = '#6a5a70'; g.fill(); g.restore(); } g.restore();
}
export function drawDayCard(g, f, t, from, to, back, say) { // t: 0〜1 で前の日の紙がちぎれて落ちる
  drawSky(g, VW, 330, 100, to, f); g.fillStyle = `rgba(16,8,24,${0.42})`; g.fillRect(0, 0, VW, VH); V(g, 0.7); g.save(); g.translate(240, 128); shadow(g, 4, 100, 76, 10, 0.6); rr(g, -68, -98, 136, 14, 3); body(g, '#7a3a2a', -98, -84, { hi: 0.35, lw: 1 }); for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 0.9 - 1, 3 - i * 0.8); g.fillStyle = css(mix('#c8b898', '#f0e4c8', i / 4)); g.fillRect(-61, -86, 122, 172); g.strokeStyle = 'rgba(90,60,40,0.4)'; g.lineWidth = 0.4; g.strokeRect(-61, -86, 122, 172); g.restore(); } g.save(); page(g, to, 122, 172); g.restore();
  if (from && t < 1) { const k = smooth(0.12, 1, t), sgn = back ? -1 : 1; g.save(); g.globalAlpha = 1 - smooth(0.72, 1, t); g.translate(k * k * 150 * sgn, k * k * 170 - k * 20); g.rotate(sgn * k * 0.95); g.scale(1, 1 - k * 0.32); page(g, from, 122, 172); const q = g.createLinearGradient(-61, -86, 61, 86); q.addColorStop(0, `rgba(60,30,20,${0.3 * k})`); q.addColorStop(0.5, 'rgba(255,255,255,0)'); q.addColorStop(1, `rgba(60,30,20,${0.35 * k})`); g.fillStyle = q; g.fillRect(-61, -86, 122, 172); g.restore(); }
  for (const x of [-34, 34]) { oval(g, x, -91, 3.4); body(g, '#e8c060', -95, -87, { lw: 0.6 }); } g.restore();
  drawHero(g, H2, { x: 92, y: 236, scale: 3.4, f, cx: say ? 0.42 : 0.8, sy: 0.6, happy: to < 10 && !say, mood: say ? say.mood : to >= 10 ? 'fierce' : '', talk: say && say.talk, day: to <= 10 ? KAN(to) : '夜' });
}

// ---------- 術のしるし ----------
export function artIcon(g, id, x, y, r, f = 0) {
  g.save(); g.translate(x, y); g.scale(r / 10, r / 10); const ring = { musubi: '#ffb060', dash: '#ff6a50', djump: '#60d8d0', frog: '#88d060', claw: '#d8b060', lamp: '#ffd060' }[id]; ball(g, 0, 0, 12, mix(ring, '#201028', 0.62), { hi: 0.2, lw: 0.8 }); oval(g, 0, 0, 12); stroke(g, ring, 1.2);
  if (id === 'musubi') onigiri(g, 0, 0.6, 5.6); else if (id === 'dash') { for (const [d, w] of [[-3.6, 7], [0, 11], [3.6, 7]]) { poly(g, [-w * 0.8, d - 0.9, w * 0.62, d - 0.4, w * 0.62, d + 0.4, -w * 0.8, d + 0.9]); g.fillStyle = '#ffd8b0'; g.fill(); } poly(g, [2, -6, 9, 0, 2, 6, 4.4, 0]); body(g, '#ff7a50', -6, 6, { lw: 0.6 }); }
  else if (id === 'djump') { for (const [d, a] of [[3.6, 0.7], [-3.4, 1]]) { g.globalAlpha = a; poly(g, [-6, d + 3, 0, d - 4, 6, d + 3, 0, d]); body(g, '#80f0e0', d - 4, d + 3, { lw: 0.6 }); } g.globalAlpha = 1; } else if (id === 'frog') drawFrog(g, 0, 8, { f, scale: 0.92, mood: 'happy' });
  else if (id === 'claw') { for (let i = -1; i <= 1; i++) { g.save(); g.translate(i * 4.6, 0); g.rotate(i * 0.12); g.beginPath(); g.moveTo(-1.9, -7); g.quadraticCurveTo(2.8, -1, -0.4, 8); g.quadraticCurveTo(-1, 0, -1.9, -7); body(g, '#e4ecf8', -7, 8, { hi: 0.6, lw: 0.6 }); g.restore(); } } else { rr(g, -4.6, -4.6, 9.2, 10, 1.4); body(g, '#ffd870', -5, 6, { hi: 0.6, lw: 0.8 }); flame(g, 0, 4.4, 5, 8, f, ['#ff8a30', '#ffd070', '#ffffff']); rr(g, -5.6, -6.6, 11.2, 2.6, 0.8); body(g, '#5a3a24', -7, -4, { lw: 0.6 }); rr(g, -5.6, 4.6, 11.2, 2.4, 0.8); body(g, '#5a3a24', 4, 7, { lw: 0.6 }); g.beginPath(); g.arc(0, -6.6, 3, Math.PI, 0); stroke(g, '#e8c060', 1); }
  g.restore();
}
const icoMemo = {}; export function iconURL(kind, id) { const k = kind + id; if (!icoMemo[k]) { const m = mk(32, 32, 4); if (kind === 'art') artIcon(m.g, id, 16, 16, 12, 9); else if (kind === 'dish' || kind === 'food') { m.g.translate(16, 16); m.g.scale(1.55, 1.55); if (kind === 'dish') paintDish(m.g, id); else paintItem(m.g, { k: id, st: 'raw' }); } else drawFruit(m.g, 16, 17.4, 8.4, id, 0, { aura: false }); icoMemo[k] = m.c.toDataURL(); } return icoMemo[k]; }
export function drawGain(g, f, art, place, arts) { // 左に主人公、右は画面（HTML）
  const c = LAMP_COL[place] || LAMP_COL.kairou, q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, dark(c[0], 0.78)); q.addColorStop(1, dark(c[0], 0.52)); g.fillStyle = q; g.fillRect(0, 0, VW, VH); g.save(); g.translate(128, 112); g.rotate(f * 0.0024); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); poly(g, [0, 0, 420, -30, 420, 30]); g.fillStyle = css(c[1], i % 2 ? 0.1 : 0.03); g.fill(); } g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 128, 104, 150, c[1], 0.5); g.restore();
  oval(g, 128, 236, 78, 13); g.fillStyle = css(dark(c[0], 0.82), 0.65); g.fill(); drawHero(g, H, { x: 128, y: 236, scale: 4.7, f, cx: 0.25, sy: 1, pose: 'up', happy: true, arts });
  if (art) { const y = 60 + sin(f * 0.05) * 3; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 128, y, 54, c[1], 0.85); g.restore(); artIcon(g, art, 128, y, 19, f); } else if (place) { drawGuideLamp(g, 210, 238, 2.1, smooth(20, 70, f), place, f); }
  for (let i = 0; i < 34; i++) { const t = (f * (0.003 + h2(i, 1, 61) * 0.003) + h2(i, 2, 61)) % 1, x = 128 + (h2(i, 3, 61) - 0.5) * 230; g.fillStyle = css(c[1], sin(t * Math.PI) * 0.9); oval(g, x + sin(f * 0.03 + i) * 6, 262 - t * 240, 0.6 + h2(i, 4, 61) * 1.1); g.fill(); } V(g, 0.7);
}
export function drawRewind(g, f, say) {
  const P = palOf(11); g.fillStyle = P.sky0; g.fillRect(0, 0, VW, VH); moon(g, 240, 104, 86, 11, f); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 240, 104, 210, '#ff5a50', 0.42); g.restore();
  for (let i = 0; i < 40; i++) { const t = (1 - ((f * 0.0034 + i / 40) % 1)), a = i * 2.4 + t * 5, r = 24 + t * 260, x = 240 + Math.cos(a) * r, y = 130 + sin(a) * r * 0.6, s = 0.12 + t * 0.34; g.save(); g.globalAlpha = Math.min(1, t * 3) * 0.92; g.translate(x, y); g.rotate(a * 1.4); g.scale(s, s * (0.55 + 0.45 * sin(f * 0.05 + i))); page(g, 10 - (i % 10), 122, 172); g.restore(); }
  drawHero(g, H, { x: 240, y: 226 + sin(f * 0.04) * 5, scale: 3.8, f, cx: 0.4, sy: 0.9, air: true, vy: 0.4, mood: say ? say.mood : 'sad', talk: say && say.talk }); V(g);
}
export function drawEnding(g, f, arts, say) {
  const day = 1 + Math.max(0, 6 - f * 0.012); drawSky(g, VW, 214, 80, day, f, { mx: 356, my: 58 }); hillM = hillM || hill(); g.save(); const q = g.createLinearGradient(0, 208, 0, 270); q.addColorStop(0, '#9ccc68'); q.addColorStop(1, '#4c8440'); g.fillStyle = q; g.fillRect(0, 212, 480, 58); g.beginPath(); g.moveTo(0, 270); g.lineTo(0, 222); g.quadraticCurveTo(200, 200, 480, 224); g.lineTo(480, 270); g.closePath(); g.fillStyle = q; g.fill(); for (let i = 0; i < 260; i++) { const x = h2(i, 1, 18) * 480, y = 216 + h2(i, 2, 18) * 54; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - 4 - h2(i, 3, 18) * 4); stroke(g, css(mix('#5c9c44', '#d0e880', h2(i, 4, 18)), 0.8), 0.8); } g.restore();
  PLACE_KEYS.forEach((p, i) => drawGuideLamp(g, 60 + i * 90, 226 - sin((i + 0.5) / 5 * Math.PI) * 9, 1.7, 1, p, f + i * 9)); shadow(g, 240, 246, 34, 6, 0.5); drawHero(g, H, { x: 240, y: 246, scale: 3.9, f, cx: 0.3, sy: 1, pose: !say && f % 260 < 130 ? 'up' : undefined, happy: !say, mood: say ? say.mood : '', talk: say && say.talk, arts }); drawFrog(g, 306, 248, { face: -1, f, scale: 2.4, hop: (f % 70) / 22 < 1 ? (f % 70) / 22 : 0, mood: 'happy' });
  for (let i = 0; i < 46; i++) { const t = (f * (0.0016 + h2(i, 1, 95) * 0.0014) + h2(i, 2, 95)) % 1; g.save(); g.translate(h2(i, 3, 95) * 520 - 20 + sin(f * 0.02 + i) * 16, t * 280 - 6); g.rotate(f * 0.03 + i); oval(g, 0, 0, 2.6, 1.4); g.fillStyle = `rgba(255,${180 + (i % 4) * 14},205,${sin(t * Math.PI)})`; g.fill(); g.restore(); } void ball; void blob; void lite;
}
