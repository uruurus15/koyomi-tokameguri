// hajimari.js — はじまりの負け戦の絵: 開く前の語り（赤い月・消えた灯・ひとりの石段）／敗れた庭／巻き戻し／まさかの勝ち／結果の札の後ろ
import { mk, h2, css, mix, glow, puff, shadow, poly, oval, stroke, clamp01, smooth, vignette } from './core/art.js';
import { newHero, drawHero } from './hero.js';
import { drawPrologue, resetPrologue } from './prologue.js';
import { drawMaki, resetMaki, setMaki } from './makimodosi.js';
import { drawSaigo, resetSaigo } from './saigo.js';
import { drawMoon } from './games/kairou/okunoin.js';
import { yokoArt } from './yokoart.js';
import { drawGuideLamp } from './things.js';
import { page } from './scenes.js';
const VW = 480, VH = 270, S = Math.sin, C = Math.cos, CX = 326, MX = 232, MY = 78, MR = 112, KEYS = ['niwa', 'koudou', 'shokudo', 'horiba', 'kairou'];
let H = newHero(), vig = null, niwaM = null; const add = (g, fn) => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const V = (g, a) => { vig = vig || vignette(VW, VH, '#07020e', 0.86); g.save(); g.globalAlpha = a; g.drawImage(vig.c, 0, 0, VW, VH); g.restore(); };
function niwa() { // 月の庭の石だたみ。奥から手前へ広がり、ところどころ割れている（動かない絵）
  if (niwaM) return niwaM; const m = mk(VW, VH), g = m.g, Y = 168, q = g.createLinearGradient(0, Y - 6, 0, VH); q.addColorStop(0, '#6c2c4c'); q.addColorStop(0.3, '#3c1c42'); q.addColorStop(1, '#140a24'); g.beginPath(); g.moveTo(0, VH); g.lineTo(0, Y + 7); g.quadraticCurveTo(CX, Y - 9, VW, Y + 5); g.lineTo(VW, VH); g.closePath(); g.fillStyle = q; g.fill(); g.save(); g.clip();
  const row = k => Y + 104 * k ** 1.7, X = (u, k) => CX + u * (26 + 86 * k ** 1.35);
  for (let r = 0; r < 9; r++) { const a = r / 9, b = (r + 1) / 9, y0 = row(a), y1 = row(b); for (let i = -13; i < 9; i++) { const o = r % 2 ? 0.5 : 0, n = h2(i, r, 21); poly(g, [X(i + o + 0.03, a), y0 + 0.5, X(i + o + 0.97, a), y0 + 0.5, X(i + o + 0.97, b), y1 - 0.5, X(i + o + 0.03, b), y1 - 0.5]); g.fillStyle = css(mix(n < 0.5 ? '#8a4a6a' : '#4c3a6c', '#1c1030', 0.34 + n * 0.22 + a * 0.26), 0.78); g.fill(); g.beginPath(); g.moveTo(X(i + o + 0.03, a), y0 + 0.5); g.lineTo(X(i + o + 0.97, a), y0 + 0.5); stroke(g, `rgba(255,170,170,${0.34 - a * 0.22})`, 0.8); if (n > 0.72) { const u = i + o + 0.3 + n * 0.3; g.beginPath(); g.moveTo(X(u, a), y0); g.lineTo(X(u + 0.12, a), (y0 * 2 + y1) / 3); g.lineTo(X(u - 0.06, b), y1); stroke(g, 'rgba(10,4,20,0.7)', 0.9); } } }
  g.restore(); return niwaM = m;
}
function sora(g, f, dark) { // 赤い夜空と、近すぎる月
  const q = g.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, '#0e0418'); q.addColorStop(0.5, '#4a1030'); q.addColorStop(1, '#c04434'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(255,236,226,${0.2 + 0.5 * Math.abs(S(f * 0.02 + k * 1.3))})`; oval(g, h2(k, 1, 91) * VW, h2(k, 2, 91) * 140, 0.4 + h2(k, 3, 91) * 0.6); g.fill(); }
  add(g, () => { glow(g, MX, MY, 240, '#ff4a34', 0.62); glow(g, MX, MY, 160, '#ff9a60', 0.42); }); drawMoon(g, 'aka', MX, MY, MR); if (dark > 0) { g.save(); oval(g, MX, MY, MR + 1); g.clip(); g.fillStyle = `rgba(16,4,26,${0.9 * dark})`; g.fillRect(MX - 130, -60, 260, 260); g.restore(); add(g, () => { oval(g, MX, MY, MR); stroke(g, `rgba(255,120,90,${0.5 * dark})`, 2.4); }); }
  for (let k = 0; k < 9; k++) puff(g, ((h2(k, 1, 93) * 700 + f * (0.1 + h2(k, 2, 93) * 0.16)) % 700) - 110, 120 + h2(k, 3, 93) * 50, 60 + h2(k, 4, 93) * 40, k % 2 ? '#601438' : '#e87058', 0.28, k % 4, 9);
}
function tate(g, f, dark, k) { sora(g, f, dark); g.drawImage(niwa().c, 0, 0, VW, VH); shadow(g, CX, 205, 108, 13, 0.6); g.save(); g.translate(CX, 133 - k * 3); g.scale(0.88 + k * 0.05, 0.88 + k * 0.05); yokoArt(g, f, { n: 9, mouth: 0 }); g.restore();
  KEYS.forEach((p, i) => { const x = [28, 186, 214, 436, 462][i], y = [184, 182, 212, 212, 186][i]; shadow(g, x, y, 13, 3, 0.5); drawGuideLamp(g, x, y, 1.3, 0, p, f + i * 11); puff(g, x + S(f * 0.02 + i) * 4, y - 40 - (f * 0.2 + i * 9) % 26, 9, '#a898b8', 0.2 * (1 - ((f * 0.2 + i * 9) % 26) / 26), i % 4, 7); }); }
const kona = (g, f, n, c) => { for (let k = 0; k < n; k++) { const u = (f * (0.002 + h2(k, 1, 95) * 0.002) + h2(k, 2, 95)) % 1; g.save(); g.globalAlpha = S(u * 3.14) * 0.85; g.fillStyle = k % 3 ? c : '#ffe0c0'; oval(g, (h2(k, 3, 95) * 540 + u * 90) % 540 - 30 + S(f * 0.03 + k) * 9, 262 - u * 262, 0.8 + h2(k, 4, 95) * 1.2); g.fill(); g.restore(); } };
// 敗れた庭: 0 妖狐が見おろす / 1 月が閉じ、闇が寄る。杖の火だけが残る
function yabure(g, f, i, t, told) {
  const z = i ? 1 + 0.12 * smooth(0, 1, clamp01(t / 260)) : 1.06 - 0.06 * smooth(0, 1, clamp01(t / 150)), d = i ? smooth(0, 1, clamp01(t / 170)) : 0; g.save(); g.translate(130, 190); g.scale(z, z); g.translate(-130, -190); tate(g, f, d, i ? 1 : smooth(0, 1, clamp01(t / 200)));
  if (d) { g.fillStyle = `rgba(8,2,18,${0.5 * d})`; g.fillRect(-60, -60, VW + 120, VH + 120); add(g, () => { for (const s of [-1, 1]) glow(g, CX + s * 19.4, 73, 15, '#8ad0ff', 0.6 * d); }); }
  shadow(g, 104, 207, 32, 6, 0.6); add(g, () => glow(g, 122, 180, 62 + S(f * 0.07) * 4, '#5ab4ff', 0.34 + 0.2 * d)); drawHero(g, H, { x: 104, y: 208, scale: 2.9, f, cx: 0.7, sy: i ? 0.5 : -0.1, pose: 'sit', mood: i ? told.mood || 'worry' : 'hurt', arts: {} }); g.restore(); kona(g, f, 26, i ? '#8a90e0' : '#ff7a5a'); V(g, 0.8 + 0.2 * d);
}
function kachi(g, f, i, t, told) { // 術も灯もないまま、しずめてしまった
  const w = i ? 1 : smooth(0, 1, clamp01(t / 160)); sora(g, f, 0); g.save(); g.globalAlpha = w * 0.86; const q = g.createLinearGradient(0, 0, 0, 200); q.addColorStop(0, '#1c2c60'); q.addColorStop(0.6, '#7a7cc0'); q.addColorStop(1, '#ffd0b0'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); g.restore(); g.save(); g.globalAlpha = w; add(g, () => glow(g, MX, MY, 210, '#dfe8ff', 0.6)); drawMoon(g, 'shiro', MX, MY, MR); g.restore(); g.drawImage(niwa().c, 0, 0, VW, VH); g.fillStyle = `rgba(190,200,255,${0.16 * w})`; g.fillRect(0, 160, VW, 110);
  shadow(g, CX, 205, 108, 13, 0.45); g.save(); g.translate(CX, 133); g.scale(0.88, 0.88); yokoArt(g, f, { v: 'nagomi', n: 9 }); g.restore(); shadow(g, 104, 207, 30, 6, 0.5); drawHero(g, H, { x: 104, y: 208, scale: 2.9, f, cx: 0.7, sy: 0.2, mood: told.mood || 'wow', talk: told.talk, arts: {} }); kona(g, f, 24, '#ffffff'); V(g, 0.5);
}
export const resetHajimari = () => { H = newHero(); resetPrologue(); resetSaigo(); setMaki({}, 0); resetMaki(); };
export const drawHajime = (g, f, i, t, told) => (i < 2 ? drawPrologue(g, f, i, t, told) : drawSaigo(g, f, 0, t, { ...told, kurai: true }));
export const drawYabure = yabure, drawKachi = kachi;
export const drawModoru = (g, f, i, t, told) => (i < 3 ? drawMaki(g, f, i + 1, t, told) : drawPrologue(g, f, i, t, told));
// 結果の札の後ろ: 闇の中に「十一日目」の紙がひとひら。ひざをついたこよみと、杖の火
export function drawMakeKekka(g, f, port) {
  const x = port ? 240 : 104, q = g.createRadialGradient(x, 150, 10, x, 150, 330); q.addColorStop(0, '#33306e'); q.addColorStop(0.45, '#181238'); q.addColorStop(1, '#06030f'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); const a = smooth(0, 1, clamp01(f / 40));
  for (let k = 0; k < 9; k++) puff(g, ((h2(k, 1, 97) * 640 + f * 0.14) % 640) - 80, 214 + h2(k, 2, 97) * 50, 54 + h2(k, 3, 97) * 30, '#5a58a8', 0.2, k % 4, 9);
  for (let k = 0; k < 10; k++) { const u = (f * 0.0011 * (0.6 + h2(k, 4, 97)) + h2(k, 5, 97)) % 1; g.save(); g.globalAlpha = S(u * 3.14) * 0.36 * a; g.translate((h2(k, 6, 97) * 520 + S(f * 0.01 + k) * 14) % 520 - 20, u * 330 - 30); g.rotate(S(f * 0.012 + k * 2) * 0.7); g.scale(0.2, 0.2 * (0.4 + 0.6 * Math.abs(C(f * 0.018 + k)))); page(g, k + 1, 122, 172); g.restore(); }
  g.save(); g.globalAlpha = a; g.translate(x + 26, 88 - (1 - a) * 26 + S(f * 0.02) * 2); g.rotate(0.09 + S(f * 0.015) * 0.02); add(g, () => glow(g, 0, 0, 120, '#ff5a44', 0.3)); g.scale(0.84, 0.84); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(-57, -82, 122, 172); page(g, 11, 122, 172); g.save(); g.beginPath(); g.rect(-61, -86, 122, 172); g.clip(); poly(g, [38, -90, 26, -62, 33, -40, 20, -12, 25, 6, 14, 30, 17, 5, 13, -13, 25, -41, 17, -63, 24, -90]); g.fillStyle = '#17112f'; g.fill(); g.beginPath(); g.moveTo(24, -90); g.lineTo(17, -63); g.lineTo(25, -41); g.lineTo(13, -13); g.lineTo(17, 5); g.lineTo(14, 30); stroke(g, '#fffaf0', 1.3); g.restore(); g.restore();
  shadow(g, x - 20, 249, 34, 6, 0.6); add(g, () => glow(g, x, 220, 70 + S(f * 0.06) * 5, '#5ab4ff', 0.42)); drawHero(g, H, { x: x - 20, y: 251, scale: 3, f, cx: 0.5, sy: 0.8, pose: 'sit', mood: 'worry', arts: {} });
}
