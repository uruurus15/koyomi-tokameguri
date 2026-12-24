// clashview.js — 結びの狐火の絵。赤い月の下、妖狐の月の光と、里の五つの灯を束ねた狐火がぶつかる。押すほど月は白くもどり、押しきると妖狐は光にほどける
import { VW, VH } from './core.js';
import { IN_T } from './clash.js';
import { glow, oval, stroke, flame, css, mix, h2 } from '../../core/art.js';
import { yokoArt, cloud } from '../../yokoart.js';
import { nineBack } from './nineview.js';
import { yamiBody, YAMI_POSES } from '../../yamibody.js';
import { villageSky, streams, SPOTS5, PURE } from './okunoin.js';
export const LAMPS5 = SPOTS5.map(([, col, x, y]) => [0, col, x, y]);
const S = Math.sin, C = Math.cos, FOOT = 132, BZ = 0.57, HX = 240, HY = 243, HZ = 1.5, Y0 = 120, Y1 = 184, mid = x => Y1 + (Y0 - Y1) * Math.min(1, x * 0.96 + 0.02);
const add = (g, fn) => { g.save(); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
function beam(g, x, y0, y1, w, cols, f, dir) { // たての光。波うつふちを三重に
  const n = 14; g.save(); g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 3; j++) { const ww = w * [1, 0.64, 0.3][j]; g.beginPath(); for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, q = ww * (0.86 + 0.14 * S(f * 0.5 * dir + i * 1.3 + j)) + S(f * 0.31 * dir + i * 0.8) * 1.4; i ? g.lineTo(x - q, y) : g.moveTo(x - q, y); } for (let i = n; i >= 0; i--) { const y = y0 + (y1 - y0) * i / n, q = ww * (0.86 + 0.14 * S(f * 0.5 * dir + i * 1.3 + j + 2)) + S(f * 0.27 * dir + i * 0.8) * 1.4; g.lineTo(x + q, y); } g.closePath(); g.globalAlpha = [0.4, 0.65, 0.95][j]; g.fillStyle = cols[j]; g.fill(); }
  g.globalAlpha = 0.8; for (let i = 0; i < 12; i++) { const k = (f * 0.035 + i / 12) % 1, y = y0 + (y1 - y0) * k, d = (h2(i, 3) - 0.5) * w * 1.9; g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d, y + (y1 > y0 ? -1 : 1) * 12); stroke(g, cols[2], 1.1); } g.restore();
}
const orb = (g, x, y, r, a, b) => add(g, () => { glow(g, x, y, r * 2.6, a, 0.9); glow(g, x, y, r * 1.2, b, 1); });
// 里と月、妖狐、九つの尾
export function clashBack(g, s, c, f) {
  const a = Math.min(1, c.t / 26), w = c.won || 0, go = !w && c.t >= IN_T; villageSky(g, c, f, w); g.save(); g.globalAlpha = a;
  { // 妖狐: 押されるほど小さくのけぞり、押しきると和んで、光の粒へほどける
    const k = c.x, sh = go ? S(f * 1.9) * (0.6 + k * 1.6) : 0, out = w ? Math.max(0, Math.min(1, (w - 74) / 86)) : 0, up = S(f * 0.05) * 1.6 + (w ? -out * 14 : 0), x = HX + sh, y = FOOT + up - (w ? 0 : (k - 0.35) * 5), v = w > 16 ? 'nagomi' : 'ikari';
    if (out < 1) { g.save(); g.globalAlpha = a * (1 - out); cloud(g, x, y + 3, BZ * 1.12, f, w ? 0 : 1); g.translate(x, y); g.scale(BZ, BZ); g.translate(0, -98); if (s.boss && s.boss.form === 2 && v === 'ikari') { const R = YAMI_POSES.roar, q = go ? 1 : 0; g.translate(-14, 4); g.scale(0.84, 0.84); g.translate(0, 14); yamiBody(g, f, { ...R, m: go ? 0.6 + 0.35 * k + 0.1 * S(f * 0.7) : 0.2, kr: R.kr + 0.3 - q * 0.18 * k, ky: R.ky + S(f * 0.8) * 2 * q, cy: R.cy + S(f * 0.8 + 1) * 1.4 * q, fl: 1.2 + k }, { dark: 1 - k * 0.8 }); } else yokoArt(g, f, { v, n: 9, mouth: go ? 0.45 + 0.4 * k + 0.12 * S(f * 0.7) : 0, ear: go ? k * 0.7 : 0 }); g.restore(); }
    if (w && w < 34) add(g, () => { glow(g, HX, 78, 170, '#ffffff', 1 - w / 34); });
    if (w > 40) add(g, () => { for (let i = 0; i < 90; i++) { const t0 = 60 + h2(i, 1, 5) * 90, t = (w - t0) / 90; if (t < 0 || t > 1) continue; const px = HX + (h2(i, 2, 5) - 0.5) * 150 + S(t * 6 + i) * 9 + t * 46, py = FOOT - 8 - h2(i, 3, 5) * 128 - t * 74, z = S(t * 3.14); glow(g, px, py, 6, i % 3 ? '#a8ccff' : '#ffe0a8', z); g.fillStyle = `rgba(255,255,255,${z})`; oval(g, px, py, 1.2); g.fill(); }
      for (let i = 0; i < 9; i++) { const t = Math.max(0, Math.min(1, (w - 70 - i * 5) / 80)); if (t <= 0) continue; const an = f * 0.02 + i * 0.698, r = 30 + t * 74, px = HX + C(an) * r, py = 74 - t * 14 + S(an) * r * 0.5; glow(g, px, py, 15, '#8cc4ff', 0.9); flame(g, px, py + 5, 6, 12, f + i * 9, ['#4a90ff', '#bfe0ff', '#ffffff']); } });
  }
  streams(g, c, f, HX, Y1 + 4); g.translate(HX, HY - 5); g.scale(HZ, HZ); nineBack(g, 0, 0, c.t, 99, f); g.restore();
}
// こよみは手前に大きく
export function clashHero(g, s, c, f, fn) { const p = s.p, k = c.won ? 1 : Math.min(1, c.t / 30); g.save(); g.translate(HX, HY - 7 * HZ - (c.won ? Math.abs(S(f * 0.13)) * 3 : 0)); g.scale(1 + (HZ - 1) * k, 1 + (HZ - 1) * k); g.translate(-p.x, -p.y); fn(); g.restore(); }
// ぶつかる所の火花、うながし
export function clashFront(g, s, c, f, label) {
  if (c.won) { const w = c.won; if (w < 20) { g.fillStyle = `rgba(255,252,240,${1 - w / 20})`; g.fillRect(-10, -10, VW + 20, VH + 20); } add(g, () => { for (let i = 0; i < 3; i++) { const t = (w - i * 7) / 46; if (t > 0 && t < 1) { oval(g, HX, 86, 30 + t * 270, 30 + t * 270); stroke(g, `rgba(255,244,214,${0.7 * (1 - t)})`, 5 * (1 - t) + 1); } } }); petals(g, f, Math.min(1, w / 30)); return; }
  petals(g, f, 0.6); if (c.t < IN_T) return; const u = c.t - IN_T, gr = Math.min(1, u / 8), y = mid(c.x), pw = 10 + c.lit * 2.4 + (c.tap > 0 ? 3.4 : 0), red = css(mix('#ff2c50', '#5c80ff', PURE())), mild = css(mix('#ff9aa8', '#b0ccff', PURE()));
  beam(g, HX, Y0 - 4, y, (19 - c.lit * 1.7) * gr, [red, mild, '#ffffff'], f, 1); beam(g, HX, Y1, y, pw * gr, ['#ff6a1e', '#ffb84a', '#fffbe0'], f, -1); orb(g, HX, Y0 - 4, 12 * gr, red, '#ffffff'); orb(g, HX, Y1, 7 * gr, '#ff9a3c', '#fff6d8');
  const z = 1 + 0.12 * S(f * 0.9) + (c.tap > 0 ? 0.3 : 0) + c.lit * 0.05; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, HX, y, 66 * z, '#ffc070', 0.8); glow(g, HX, y, 32 * z, '#ffffff', 1);
  for (let i = 0; i < 22; i++) { const a = h2(i, (f / 5 | 0)) * 6.283, r = 12 + h2(i, (f / 5 | 0) + 9) * 44 * z, k = (f % 5) / 5; g.beginPath(); g.moveTo(HX + C(a) * r * (0.4 + k * 0.5), y + S(a) * r * (0.4 + k * 0.5)); g.lineTo(HX + C(a) * r * (0.7 + k * 0.6), y + S(a) * r * (0.7 + k * 0.6)); stroke(g, i % 2 ? '#ffe9a0' : '#ffc8d8', 1.5); } for (let i = 0; i < 2; i++) { const k = (f * 0.05 + i * 0.5) % 1; g.globalAlpha = 1 - k; oval(g, HX, y, 16 + k * 70, 5 + k * 22); stroke(g, '#ffffff', 1.8 * (1 - k)); } g.restore();
  if (c.t > IN_T + 6) { const b = f % 10 < 5; label('連打！', 332, 150, b ? 21 : 18, c.x < 0.25 ? '#ff9a7a' : '#ffe98a', '#3a1010'); }
}
function petals(g, f, a) { g.save(); for (let i = 0; i < 26; i++) { const t = (f * (0.0024 + h2(i, 1, 9) * 0.003) + h2(i, 2, 9)) % 1, x = (h2(i, 3, 9) * 560 + t * 120) % 560 - 40 + S(f * 0.03 + i) * 10, y = VH * 1.06 - t * VH * 1.15; g.save(); g.translate(x, y); g.rotate(f * 0.04 + i); g.scale(1, 0.6 + 0.4 * S(f * 0.07 + i)); g.globalAlpha = a * S(t * 3.14); oval(g, 0, 0, 2.6, 1.3); g.fillStyle = i % 3 ? '#ff8a6a' : '#ffe0c0'; g.fill(); g.restore(); } g.restore(); }
