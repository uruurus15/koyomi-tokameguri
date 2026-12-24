// hud.js — どの場所でも同じ計器（canvas に描く）。場所ごとの違いは mode.hud() が返す値だけ
import { rr, stroke, glow, oval, poly, body, flame, css, lite, blob } from './core/art.js';
import { newHero, drawHero } from './hero.js';
import { drawItem } from './games/shokudo/food.js';
import { FOODS } from './foods.js';
import { keyName } from './core/input.js';
export const SERIF = '"Shippori Mincho", "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
export const SANS = '"BIZ UDPGothic", "Hiragino Maru Gothic ProN", "Yu Gothic UI", "Meiryo", sans-serif';
export const KAN = n => (n <= 10 ? '〇一二三四五六七八九十'[n] : '十' + '〇一二三四五六七八九'[n - 10]);
let H = newHero(), seen = 1, bossSeen = 1, bossName = '', hurtT = 0, last = null, gl = null;

export function label(g, t, x, y, px, col, edge = '#160810', al = 'left', font = SERIF) { g.font = `bold ${px}px ${font}`; g.textAlign = al; g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = Math.max(1.4, px * 0.24); g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
export function onigiri(g, x, y, r, on = true) { g.save(); if (!on) g.globalAlpha *= 0.28; blob(g, [x, y - r * 1.25, x + r * 0.9, y - r * 0.2, x + r * 1.25, y + r, x, y + r * 1.15, x - r * 1.25, y + r, x - r * 0.9, y - r * 0.2]); body(g, '#fffdf6', y - r, y + r, { lo: 0.12, line: 0.7, lw: 0.6 }); rr(g, x - r * 0.42, y + r * 0.1, r * 0.84, r * 0.86, 0.4); g.fillStyle = '#1c2a24'; g.fill(); g.restore(); }
export function heart(g, x, y, r, k) { // k: 0 空 / 1 満ちている
  g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.9, y - r * 1.35, x, y - r * 0.42); g.bezierCurveTo(x + r * 0.9, y - r * 1.35, x + r * 1.7, y - r * 0.2, x, y + r); g.closePath();
  if (k) { const q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, '#ffa07a'); q.addColorStop(0.5, '#f0483c'); q.addColorStop(1, '#a01426'); g.fillStyle = q; } else g.fillStyle = 'rgba(30,10,18,0.75)'; g.fill(); stroke(g, k ? '#4a0a14' : '#8a5a4a', 0.7);
  if (k) { g.fillStyle = 'rgba(255,255,255,0.75)'; oval(g, x - r * 0.45, y - r * 0.4, r * 0.24, r * 0.16, -0.6); g.fill(); }
}
let outT = 0; // 負けてからのコマ
export function resetHud() { outT = 0; seen = 1; bossSeen = 1; bossName = ''; hurtT = 0; last = null; gl = null; }

function plate(g, x, y, w, h, r = 3) { rr(g, x, y, w, h, r); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(30,14,26,0.86)'); q.addColorStop(1, 'rgba(12,6,16,0.86)'); g.fillStyle = q; g.fill(); stroke(g, 'rgba(226,180,96,0.85)', 0.6); }

export const gap = [0, 0]; // 主の体力の帯の空き（試験で読む）
export function drawHud(g, h, f, day, placeName) {
  const k = Math.max(0, h.hp) / h.max, low = k <= 0.3 && k > 0, out = k <= 0 || !!h.out; outT = out ? outT + 1 : 0; seen = seen < k ? k : seen + (k - seen) * 0.06;
  if (last !== null && h.hp < last) hurtT = 26; last = h.hp; if (hurtT > 0) hurtT--;
  let bl = 30, br = 474; // 上の段の空き（体力の右端から、目あて札の左端まで）。主の体力はここに入れる
  // 体力
  if (h.hearts) { const n = Math.ceil(h.max); bl = 42 + n * 11; plate(g, 30, 7, 12 + n * 11, 14, 4); for (let i = 0; i < n; i++) { const b = low && i < h.hp ? 1 + 0.12 * Math.sin(f * 0.25) : 1; heart(g, 45 + i * 11, 14, 4.3 * b, i < h.hp ? 1 : 0); } }
  else {
    const W = Math.min(150, 78 + h.max * 0.32); bl = 38 + W; plate(g, 30, 7, W + 8, 12, 4); g.save(); rr(g, 36, 9, W, 8, 2.4); g.clip(); g.fillStyle = '#2c0e18'; g.fillRect(36, 9, W, 8); g.fillStyle = '#ffe0b8'; g.fillRect(36, 9, W * seen, 8);
    const q = g.createLinearGradient(0, 9, 0, 17); if (low && f % 24 < 12) { q.addColorStop(0, '#ffb098'); q.addColorStop(1, '#d02828'); } else { q.addColorStop(0, '#ff9c5c'); q.addColorStop(0.5, '#f04c30'); q.addColorStop(1, '#a81a20'); } g.fillStyle = q; g.fillRect(36, 9, W * k, 8); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(36, 9.6, W * k, 1.5);
    g.strokeStyle = 'rgba(20,4,10,0.35)'; g.lineWidth = 0.5; g.beginPath(); for (let v = 20; v < h.max; v += 20) { const x = 36 + W * v / h.max; g.moveTo(x, 9); g.lineTo(x, 17); } g.stroke(); g.restore(); label(g, `${Math.max(0, Math.ceil(h.hp))}`, 34 + W, 16, 6.8, '#fff6e8', '#30080c', 'right', SANS);
  }
  // 気（狐火の玉・溜まり）とおむすび
  let x = 42; const y = 27;
  if (h.flames) for (let i = 0; i < h.flames[1]; i++) { const on = i < h.flames[0]; if (on) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 8, '#3c9cff', 0.55); g.restore(); flame(g, x, y + 4, 5.6, 9, f + i * 11, ['#2a7ae0', '#7cc8ff', '#f0fbff']); } else { oval(g, x, y + 1.4, 2.2); g.fillStyle = 'rgba(12,14,30,0.8)'; g.fill(); stroke(g, '#4c6a96', 0.6); } x += 9.4; }
  if (h.steps) { x += 1; for (let i = 0; i < h.steps[1]; i++) { const on = i < h.steps[0]; poly(g, [x + 1.6, y - 1.6, x + 8, y - 1.6, x + 6, y + 3.4, x - 0.4, y + 3.4]); g.fillStyle = on ? '#a8f0d0' : 'rgba(12,22,24,0.8)'; g.fill(); stroke(g, on ? '#f0fff8' : '#4a7a6a', 0.5); x += 9.4; } }
  if (h.gauge) { const [v, m, col, name] = h.gauge, w = 64, q = Math.max(0, Math.min(1, v / m)); plate(g, x - 6, y - 4, w + 4, 7.6, 3); rr(g, x - 4, y - 2.4, w, 4.4, 1.8); g.fillStyle = '#141024'; g.fill(); if (q > 0.02) { rr(g, x - 4, y - 2.4, w * q, 4.4, 1.8); const lg = g.createLinearGradient(0, y - 2.4, 0, y + 2); lg.addColorStop(0, lite(col, 0.45)); lg.addColorStop(1, col); g.fillStyle = q < 0.25 && f % 20 < 10 ? '#ffffff' : lg; g.fill(); } if (name) label(g, name, x + w + 2, y + 1.8, 6, '#f4e8d0', '#160810', 'left', SANS); x += w + (name ? name.length * 6 + 8 : 6); }
  if (h.musubi && h.musubi[1]) { x += 5; for (let i = 0; i < h.musubi[1]; i++) { onigiri(g, x, y, 3.8, i < h.musubi[0]); x += 10.5; } }
  if (h.tails) x = 38; const cy = h.tails ? 53 : y; // 回廊は、門のごほうびの絵にかからないよう尻尾の下の段へ
  if (h.chipK < 1) { g.save(); g.globalAlpha = h.chipK; } // こよみが下をくぐるあいだは薄く
  for (const c of h.chips || []) { x += 4; oval(g, x, cy, 5); g.fillStyle = 'rgba(14,8,20,0.82)'; g.fill(); stroke(g, c.col, 0.9); label(g, c.t, x, cy + 2.5, 6.4, c.col, '#0c0410', 'center'); if (c.n) label(g, String(c.n), x + 4.4, cy + 5.4, 5, '#fff', '#0c0410', 'center', SANS); x += c.n ? 9 + Math.max(0, String(c.n).length * 2.6 - 3) : 9; }
  if (h.chipK < 1) g.restore();
  if (cy === y) bl = Math.max(bl, x - 6);
  // 九つの尾（回廊）。ともった数だけ橙に、そろうと青い火がゆれる
  if (h.tails) { const [v, m] = h.tails, full = v >= m; for (let i = 0; i < m; i++) { const X = 41 + i * 7, Y = 39.4, k = Math.max(0, Math.min(1, v - i)), sw = Math.sin(f * 0.1 + i * 0.7) * (full ? 0.22 : 0.06); g.save(); g.translate(X, Y); g.rotate(sw + 0.16); if (full) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, -2, 7, '#4aa4ff', 0.6 + 0.25 * Math.sin(f * 0.15 + i)); g.restore(); } g.beginPath(); g.moveTo(0, 3.4); g.bezierCurveTo(-3.6, 1, -3, -3.4, 0.6, -5.4); g.bezierCurveTo(3.4, -2.6, 3.2, 1.2, 0, 3.4); g.closePath(); g.fillStyle = k >= 1 ? '#ff9a3c' : 'rgba(20,12,24,0.78)'; g.fill(); if (k > 0 && k < 1) { g.save(); g.clip(); g.fillStyle = '#b86428'; g.fillRect(-4, 3.4 - 8.8 * k, 8, 9); g.restore(); } if (k >= 1) { g.beginPath(); g.moveTo(-1.7, -2.8); g.quadraticCurveTo(-0.8, -4.6, 0.6, -5.4); g.quadraticCurveTo(2, -4.2, 2.4, -2.4); g.lineTo(1, -3.1); g.lineTo(0.2, -2); g.closePath(); g.fillStyle = '#fff8ec'; g.fill(); } g.beginPath(); g.moveTo(0, 3.4); g.bezierCurveTo(-3.6, 1, -3, -3.4, 0.6, -5.4); g.bezierCurveTo(3.4, -2.6, 3.2, 1.2, 0, 3.4); g.closePath(); stroke(g, k >= 1 ? '#5a2410' : 'rgba(190,150,120,0.7)', 0.6); g.restore(); } }
  // こよみの顔
  if (low) glow(g, 20, 20, 24, '#ff3020', 0.4 + 0.25 * Math.sin(f * 0.2));
  oval(g, 20, 20, 14.6); g.fillStyle = '#160a18'; g.fill(); const bg = g.createLinearGradient(0, 6, 0, 34); if (out) { bg.addColorStop(0, '#8088a8'); bg.addColorStop(1, '#262a48'); } else if (low) { bg.addColorStop(0, '#c8605a'); bg.addColorStop(1, '#5a1e38'); } else { bg.addColorStop(0, '#8fc4e8'); bg.addColorStop(1, '#3c4a8c'); } oval(g, 20, 20, 13.4); g.fillStyle = bg; g.fill(); const ring = () => { stroke(g, '#5a2c14', 2.2); stroke(g, '#e8bc64', 1.1); }; oval(g, 20, 20, 14); ring();
  // 耳と髪は輪の上へはみ出し、肩は輪の中におさまる
  g.save(); g.beginPath(); g.arc(20, 20, 13.4, 0, Math.PI); g.bezierCurveTo(6, 15, 3, 10, 2, -4); g.lineTo(38, -4); g.bezierCurveTo(37, 10, 34, 15, 33.4, 20); g.closePath(); g.clip();
  if (out) { const q = Math.min(1, outT / 16); g.translate(20, 32); g.rotate(0.17 * q + Math.sin(f * 0.05) * 0.025 * q); g.translate(-20, -32 - 2.2 * q); }
  drawHero(g, H, { x: 20 + (hurtT ? Math.sin(f * 1.4) * 1.4 : 0), y: 52.8, scale: 1.8, f, cx: 0.3, sy: 0.9, staff: false, every: 3, low, mood: out && outT > 10 ? 'down' : hurtT || out ? 'hurt' : h.happy ? 'happy' : '' }); g.restore();
  g.beginPath(); g.arc(20, 20, 14, -0.12, Math.PI + 0.12); ring();
  if (outT > 10) for (let i = 0; i < 3; i++) { const a = f * 0.06 + i * 2.094, x = 21 + Math.cos(a) * 11, y = 7.6 + Math.sin(a) * 2.6, r = 2 + Math.sin(a) * 0.5; g.beginPath(); for (let j = 0; j < 10; j++) { const n = j * Math.PI / 5 - Math.PI / 2, q = j % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(n) * q, y + Math.sin(n) * q); } g.closePath(); g.lineJoin = 'round'; stroke(g, '#5a2c14', 1.1); g.fillStyle = '#ffe07a'; g.fill(); } // 目を回した星
  // 右上: 日づけと目あて
  if (h.goal || day) {
    const t1 = day, t2 = h.goal || ''; g.font = `bold 7.4px ${SANS}`; const w = Math.max(g.measureText(t2).width, 70) + 14, X = 474 - w; br = X; plate(g, X, 6, w, t2 ? 24 : 13, 3.5); label(g, t1, X + 7, 15, 7, '#ffd98a'); label(g, placeName, X + w - 6, 15, 7, '#fff4e0', '#160810', 'right'); if (t2) label(g, t2, X + 7, 26, 7.4, '#ffffff', '#160810', 'left', SANS);
    if (h.prog !== undefined) { rr(g, X + 5, 28.4, w - 10, 1.8, 0.9); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fill(); const q = Math.max(0, Math.min(1, h.prog)); if (q > 0.01) { rr(g, X + 5, 28.4, (w - 10) * q, 1.8, 0.9); g.fillStyle = h.progCol || '#ffcf60'; g.fill(); } }
  }
  if (h.side) { let yy = 40; for (const s of h.side) { label(g, s.t, 472, yy, s.px || 7, s.col || '#fff4e0', '#160810', 'right', SANS); yy += 10; } }
  // 主
  if (h.boss && h.boss.hp > 0) { gap[0] = bl; gap[1] = br;
    const b = h.boss, w = Math.max(110, Math.min(190, br - bl - 20)), X = (bl + br - w) / 2, Y = 17, q = b.hp / b.max; if (bossName !== b.name) { bossName = b.name; bossSeen = q; } bossSeen = bossSeen < q ? q : bossSeen + (q - bossSeen) * 0.05;
    plate(g, X - 3, Y - 3, w + 6, 10, 3); g.save(); rr(g, X, Y, w, 4, 1.4); g.clip(); g.fillStyle = '#26101c'; g.fillRect(X, Y, w, 4); g.fillStyle = '#fff0d0'; g.fillRect(X, Y, w * bossSeen, 4); const lg = g.createLinearGradient(X, 0, X + w, 0); lg.addColorStop(0, b.form === 2 ? '#8a1848' : '#e0342c'); lg.addColorStop(1, b.form === 2 ? '#ff4a62' : b.phase >= 3 ? '#ff5a30' : b.phase === 2 ? '#ff8a3a' : '#f6c850'); g.fillStyle = lg; g.fillRect(X, Y, w * q, 4); g.restore(); label(g, b.name, X + w / 2, Y - 5.4, 8.4, '#ffe8bc', '#2a0a10', 'center');
    if (b.yami) { const x = X + w / 2, y = Y + 14.4, q = 0.6 + 0.4 * Math.sin(f * 0.14); plate(g, x - 40, y - 5.4, 80, 11, 3); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x - 31, y, 9, '#ff3a50', 0.5 + 0.5 * q); g.restore(); oval(g, x - 31, y, 3.7); g.fillStyle = '#07030f'; g.fill(); stroke(g, '#ff5a62', 1.2); stroke(g, '#ffe8d8', 0.4); label(g, '攻撃・防御 2倍', x + 5, y + 2.6, 7.2, '#ffb0a4', '#2a0a10', 'center', SANS); } // 灯が消えているあいだの印
  }
}
// きょう拾った食材のかご（右下）。拾ったばかりのものは、上から落ちてくる
export function drawBasket(g, food, pops, f, touch) {
  const ks = Object.keys(food); if (!ks.length) return; const w = ks.length * 23 + 5, X = (touch ? 300 : 452) - w, y = touch ? 262 : 258; plate(g, X, y - 9, w, 17, 4);
  ks.forEach((k, i) => { const x = X + 9 + i * 23, p = pops.find(q => q.k === k && q.t < 26), z = p ? 1 + 0.45 * Math.sin(p.t / 26 * 3.14) : 1; if (FOODS[k].rare) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + 1, y - 1, 11, '#ffe28a', 0.55 + 0.15 * Math.sin(f * 0.1)); g.restore(); } drawItem(g, { k, st: 'raw' }, x + 1, y - 1, 0.68 * z); label(g, String(food[k]), x + 13.4, y + 5, 7.2, p ? '#fff2a0' : '#fff4e0', '#160810', 'right', SANS); });
  for (let i = pops.length - 1; i >= 0; i--) if (++pops[i].t >= 70) pops.splice(i, 1); if (!pops.length) return; // 名前はいちばん新しいもの（めずらしい品が先）を一行だけ。積み重ねると、走っていく先の敵が隠れる
  const q = pops.filter(p => FOODS[p.k].rare).pop() || pops[pops.length - 1], n = pops.reduce((a, p) => a + (p.k === q.k ? p.n : 0), 0), k = Math.min(...pops.filter(p => p.k === q.k).map(p => p.t)) / 70; g.save(); g.globalAlpha = Math.min(1, (1 - k) * 3); label(g, `${FOODS[q.k].name} +${n}`, X + w - 2, y - 13 - Math.min(1, k * 6) * 2, 6.6, FOODS[q.k].rare ? '#ffe28a' : '#f0ffd8', '#160810', 'right', SANS); g.restore();
}
// 使える技の札（画面の下の左）。使えないあいだは暗くなる
export function drawKeys(g, keys, f, a = 1) {
  if (!keys || a <= 0.02) return; g.save(); g.globalAlpha = a; let x = 8; const y = 260;
  for (const k of keys) { const name = k.raw || keyName(k.k); g.font = `bold 6px ${SANS}`; const kw = Math.max(8.4, g.measureText(name).width + 5); g.font = `bold 6.6px ${SANS}`; const w = g.measureText(k.t).width; if (k.off) g.globalAlpha = a * 0.42; rr(g, x, y - 4.6, kw, 9, 2.2); body(g, '#f6ead2', y - 5, y + 5, { lo: 0.25, line: 0.7, lw: 0.6 }); g.fillStyle = '#3a1c18'; g.font = `bold 6px ${SANS}`; g.textAlign = 'center'; g.fillText(name, x + kw / 2, y + 2); label(g, k.t, x + kw + 2.4, y + 2.3, 6.6, '#fff8ec', '#120810', 'left', SANS); g.globalAlpha = a; x += kw + w + 8; }
  g.restore();
}
