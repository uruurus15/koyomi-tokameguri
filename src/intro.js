// intro.js — 主の登場。盤面を止めて主へ寄り、斜めの帯に大きな立ち姿と名を出す。しずめたときの印もここ
import { glow, poly, rr, stroke, lite, dark, clamp01 } from './core/art.js';
import { SERIF } from './hud.js';
import { BOSSES } from './foes.js';
import { drawHero, newHero } from './hero.js';
import { FOE_WORDS, WORD_KIND } from './foewords.js';
import { BOSS_ART } from './portraits2.js';
import { drawSumika, drawNagare } from './sumika.js';
import { drawMie, drawKuzure, mieHit } from './mie.js';

const VW = 480, VH = 270;
const out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, seg = (t, a, b) => clamp01((t - a) / (b - a));
const IN = 26, BAND = 34; // 寄りおわる・帯がひらく
let it = null, seal = null, H = null;
const MOOD = { back: 'fierce', re: 'fierce', old: 'happy', oni: 'fierce' };

export const introOn = () => !!it, introAt = () => (it ? { t: it.t, calm: !!it.calm, cut: !!it.cut, slam: it.cut ? 7 : it.F.in === 'ochi' ? IN + 11 : IN } : null);
// kind: first 初めて / back・re・old・oni 再会のひとこと / '' 短い登場。oni は鬼の段の色
export function startIntro(o, kind = 'first', oni = false) { const F = BOSSES[o.id]; if (!F) return false; const again = kind !== 'first', word = again && kind ? FOE_WORDS[o.id][kind] : ''; it = { ...o, F, t: 0, len: word ? 150 : again ? 84 : o.id === 'yoko' ? 210 : 168, out: 0, again, kind, oni, say: again ? word : o.say || F.say }; return true; }
// 体力が半分を切ったときの、目元の大写し
export function startCut(o) { const F = BOSSES[o.id]; if (F) it = { ...o, F: o.c ? { ...F, c: o.c, d: o.d } : F, t: 0, len: o.v ? 88 : 74, cut: true }; }
export function skipIntro() { if (it && it.calm) { if (it.t > 26 && it.t < it.len - 14) it.t = it.len - 14; return; } if (it && it.cut) { if (it.t > 16 && it.t < it.len - 9) it.t = it.len - 9; return; } if (it && it.t > (it.again ? 14 : 40) && it.t < it.len - 20) it.t = it.len - 20; }
// 一こま進める。返り値: 鳴らす音の名
export function stepIntro() { if (!it) return ''; it.t++; const t = it.t; if (t >= it.len) { const c = it.calm; it = null; return c ? 'calmed' : 'end'; } if (it.calm) return t === 1 ? 'hush' : t === 40 ? 'bell' : ''; if (it.cut) return t === 1 ? 'hush' : t === 7 ? 'slam' : t === it.len - 9 ? 'whoosh' : ''; const drop = it.F.in === 'ochi'; return t === 1 ? 'hush' : t === IN ? (drop ? 'whoosh' : 'slam') : drop && t === IN + 11 ? 'slam' : it.F.in === 'tame' && it.len > 200 && t === IN + 40 ? 'bell' : mieHit(it.id) && t === IN + mieHit(it.id) ? 'whoosh' : t === it.len - 18 ? 'whoosh' : ''; }
export function resetIntro() { it = null; seal = null; }

// 盤面のカメラ。描き手が setTransform で始めても寄りが効くように、描くあいだだけ差しかえる
export function camOn(g) {
  if (!it || it.cut || it.calm) return false; const t = it.t, k = out(seg(t, 0, IN)) * (1 - out(seg(t, it.len - 18, it.len))), z = 1 + k * 0.85 + 0.0006 * t * k, [x, y] = it.at(), sh = t >= IN && t < IN + 12 ? (12 - t + IN) * 0.5 : 0, SS = g.canvas.width / VW;
  const cx = Math.max(VW / 2 / z, Math.min(VW - VW / 2 / z, x)), cy = Math.max(VH / 2 / z, Math.min(VH - VH / 2 / z, y)), mx = VW / 2 + (cx - VW / 2) * k, my = VH / 2 + (cy - VH / 2) * k, ox = (VW / 2 - mx * z + Math.sin(t * 2.3) * sh) * SS, oy = (VH / 2 - my * z + Math.cos(t * 2.9) * sh) * SS;
  const raw = CanvasRenderingContext2D.prototype.setTransform; g.setTransform = (a, b, c, d, e, f) => raw.call(g, a * z, b * z, c * z, d * z, e * z + ox, f * z + oy); return true;
}
export const introK = () => (it && !it.cut && !it.calm ? out(seg(it.t, 0, IN)) * (1 - out(seg(it.t, it.len - 18, it.len))) : 0);
export function camOff(g) { delete g.setTransform; }

// 登場の型。u = 帯がひらいてからのコマ。どれも 22 コマまでに立ち位置へ収まる（再会の短い版は 40 コマで閉じはじめる）
// 返り値: x・y ずれ / sx・sy のびちぢみ（足もとが軸） / r 傾き / a 濃さ / k 影絵の濃さ
const REST = { x: 0, y: 0, sx: 1, sy: 1, r: 0, a: 1, k: 0 };
const COME = {
  ochi: u => { const p = seg(u, 3, 11), q = seg(u, 11, 22), w = Math.sin(q * Math.PI * 2) * (1 - q); return { y: -230 * (1 - p * p), sx: 1 + (p < 1 ? -0.06 : w * 0.16), sy: 1 + (p < 1 ? 0.1 : -w * 0.2) }; },
  seri: u => { const p = back(seg(u, 2, 21)), q = 1 - seg(u, 4, 21); return { y: 190 * (1 - p), x: Math.sin(u * 2.4) * 3.2 * q }; },
  mau: u => { const p = out(seg(u, 2, 22)), q = 1 - p; return { x: 150 * q * Math.cos(q * 2.6), y: -170 * q + Math.sin(p * Math.PI) * 24, r: 0.42 * q * Math.cos(q * 5), sx: 1 - 0.3 * q, sy: 1 - 0.3 * q }; },
  yami: u => { const p = out(seg(u, 2, 22)); return { a: seg(u, 2, 9), k: 1 - seg(u, 11, 22), sx: 1.1 - 0.1 * p, sy: 1.1 - 0.1 * p, y: 6 * (1 - p) }; },
  me: u => { const p = back(seg(u, 5, 19)); return { sx: 0.3 + 0.7 * out(seg(u, 2, 13)), sy: Math.max(0.02, p), mid: 1, k: 0.7 * (1 - seg(u, 9, 20)) }; },
  koro: u => { const p = out(seg(u, 2, 20)); return { x: 210 * (1 - p), r: 6.2832 * 1.5 * (1 - p) * (1 - p * 0.2), mid: 1, y: -Math.abs(Math.sin(seg(u, 2, 20) * Math.PI * 2)) * 16 * (1 - p) }; },
  hau: u => { const s = seg(u, 1, 22), w = Math.sin(s * Math.PI * 3); return { x: 170 * (1 - s) - w * 10 * (1 - s), sx: 1 + 0.2 * w * (1 - s * 0.7), sy: 1 - 0.15 * w * (1 - s * 0.7) }; },
  kiri: u => { const p = out(seg(u, 2, 8)); return { x: 230 * (1 - p) - 14 * Math.sin(seg(u, 6, 20) * Math.PI), r: -0.12 * (1 - seg(u, 6, 18)), a: seg(u, 2, 4) }; },
  tame: (u, long) => { const e = long ? 40 : 14; return { a: seg(u, 2, 10), k: 1 - seg(u, e, e + 7), sx: 1.04 - 0.04 * out(seg(u, e, e + 8)), sy: 1.04 - 0.04 * out(seg(u, e, e + 8)) }; },
};
const FRONT = { kiri: 1, tame: 1, ochi: 1 }; // 主の手前に出すもの
let shade = null;
function drawCome(g, id, F, t, u, z, long) {
  const q = { ...REST, ...COME[F.in](u, long) }, piv = q.mid ? (F.in === 'me' ? 4 : 0) : 78; if (q.a <= 0 || u < 1) return; g.save(); g.globalAlpha *= q.a; g.translate(q.x, q.y); g.scale(z, z); g.translate(0, piv); g.rotate(q.r); g.scale(q.sx, q.sy); g.translate(0, -piv);
  if (q.k <= 0) drawMie(g, id, t, u); else { // 影絵: 別の画布に描いて、色を上から塗る
    const Q = 3, W = 400, H = 300; if (!shade) { shade = document.createElement('canvas'); shade.width = W * Q; shade.height = H * Q; } const c = shade.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W * Q, H * Q); c.setTransform(Q, 0, 0, Q, W * Q / 2, H * Q / 2); drawMie(c, id, t, u);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = Math.min(1, q.k * 1.15); c.fillStyle = dark(F.d, 0.35); c.fillRect(0, 0, W * Q, H * Q); g.drawImage(shade, -W / 2, -H / 2, W, H);
    if (F.in !== 'me') { const e = F.eye, w = q.k * seg(u, 4, 11); g.globalCompositeOperation = 'lighter'; g.globalAlpha = w; const ew = e[3] || 8, ez = ew > 12 ? 2.4 : 1; for (const s of [-1, 1]) { glow(g, e[0] + s * ew, e[1], 13 * ez, F.c, 0.9); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(e[0] + s * ew, e[1], 3.4 * ez, 1.3 * ez, s * (ew > 12 ? -0.3 : 0.2), 0, 7); g.fill(); } }
  }
  g.restore();
}
// 型ごとの、足もとの土けむり・走る筋・集まる火
function drawComeFx(g, F, u, x, long) {
  const k = F.in, foot = 226; if (u < 1 || (u > 34 && k !== 'tame') || (k === 'tame' && u > (long ? 62 : 34))) return; g.save(); const al = g.globalAlpha;
  if (k === 'ochi' || k === 'seri' || k === 'koro') { const t0 = k === 'ochi' ? 11 : 3, p = seg(u, t0, t0 + 22); if (p > 0 && p < 1) for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, h2 = Math.abs(Math.sin(i * 78.233) * 24634.6) % 1, v = 0.3 + h1 * 0.75, px = x + s * (k === 'seri' ? 10 + v * 90 : k === 'ochi' ? 44 + out(p) * 130 * v : 24 + out(p) * 130 * v), py = foot - (k === 'seri' ? Math.sin(p * Math.PI) * (20 + 80 * h2) : out(p) * (4 + 34 * h2)); g.globalAlpha = al * (1 - p) * (i % 3 ? (k === 'ochi' ? 0.62 : 0.42) : 0.95); if (i % 3) { g.fillStyle = lite(F.c, 0.45); g.beginPath(); g.arc(px, py, (3 + h2 * 9) * (0.5 + p), 0, 7); g.fill(); } else { g.fillStyle = dark(F.c, 0.45); g.save(); g.translate(px, py - 6 - Math.sin(p * Math.PI) * 30 * h2); g.rotate(u * 0.2 * s + i); const r = 1.6 + h1 * 2.6; poly(g, [-r, -r * 0.5, -r * 0.2, -r, r, -r * 0.4, r * 0.7, r * 0.8, -r * 0.6, r * 0.7]); g.fill(); g.restore(); } } }
  if (k === 'mau') { const p = seg(u, 2, 32); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const w = seg(p, i / 60, i / 60 + 0.55), q = 1 - i / 26; if (w <= 0 || w >= 1) continue; g.globalAlpha = al * Math.sin(w * Math.PI) * 0.9; glow(g, x + 150 * q * Math.cos(q * 2.6) + Math.sin(i * 5.1) * 46, 146 - 150 * q + Math.cos(i * 3.7) * 46 + w * 34, 5 + i % 3 * 2, i % 2 ? lite(F.c, 0.5) : F.c, 0.8); } }
  if (k === 'kiri') { const p = seg(u, 7, 12), o = 1 - seg(u, 11, 22); if (p > 0 && o > 0) { g.globalCompositeOperation = 'lighter'; const X0 = x + 150, Y0 = 44, X1 = X0 - 320 * p, Y1 = Y0 + 176 * p, nx = 0.48, ny = 0.877; for (const [w, c, a] of [[15, F.c, 0.4], [6, lite(F.c, 0.5), 0.8], [2.2, '#fff', 1]]) { g.globalAlpha = al * o * a; g.fillStyle = c; const mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2, h = w * o; g.beginPath(); g.moveTo(X0, Y0); g.quadraticCurveTo(mx + nx * h, my + ny * h, X1, Y1); g.quadraticCurveTo(mx - nx * h, my - ny * h, X0, Y0); g.fill(); } } }
  if (k === 'yami' || k === 'me') { const p = seg(u, 0, 24); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const w = seg(p, i / 70, i / 70 + 0.6); if (w <= 0 || w >= 1) continue; const a = i * 2.4 + w * 1.6, r = (1 - w) * (90 + i % 4 * 20) + 12; g.globalAlpha = al * Math.sin(w * Math.PI) * 0.8; glow(g, x + Math.cos(a) * r, 140 + Math.sin(a) * r * 0.8, 6, F.c, 0.8); } }
  if (k === 'hau') { g.globalAlpha = al * 0.55 * (1 - seg(u, 20, 34)); const w = 170 * seg(u, 1, 22); g.fillStyle = lite(F.c, 0.55); g.beginPath(); g.ellipse(x + 170 - w / 2, foot + 2, w / 2 + 14, 3.4, 0, 0, 7); g.fill(); }
  if (k === 'tame') { const e = long ? 40 : 14, p = seg(u, 1, e), fl = seg(u, e - 1, e + 3) * (1 - seg(u, e + 3, e + 20)); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + u * 0.09, r = 128 - 104 * p * p, px = x + Math.cos(a) * r, py = 132 + Math.sin(a) * r * 0.72, s = u < e ? 1 : 1 - seg(u, e, e + 6); if (s <= 0) continue; g.globalAlpha = al * s * seg(u, 1 + i, 8 + i); glow(g, px, py, 17, F.c, 0.9); g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(px, py - 9 - Math.sin(u * 0.5 + i) * 2); g.quadraticCurveTo(px + 5, py, px, py + 4.4); g.quadraticCurveTo(px - 5, py, px, py - 9); g.fill(); } if (fl > 0) { g.globalAlpha = al * fl; glow(g, x, 132, 190, '#bfe6ff', 0.95); } }
  g.restore();
}
let big = 0;
export const introPort = v => { big = v ? 1 : 0; }; // 縦画面では小さい字を大きく
function vtext(g, s, x, y, px, gap, col, line, k0, step, t) { // 縦書き。一文字ずつ、筆でおくように出る
  g.font = `800 ${px}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  [...s].forEach((c, i) => { const k = seg(t, k0 + i * step, k0 + i * step + 9); if (!k) return; const e = out(k); g.save(); g.translate(x + (c === 'ー' ? 0 : 0), y + i * gap); if (c === 'ー') g.rotate(Math.PI / 2); g.scale(1 + (1 - e) * 1.3, 1 + (1 - e) * 1.3); g.globalAlpha = e; g.strokeStyle = line; g.lineWidth = px * 0.2; g.strokeText(c, 0, 0); g.fillStyle = col; g.fillText(c, 0, 0); g.restore(); });
  g.textBaseline = 'alphabetic';
}
export function drawIntro(g) {
  if (!it) return; if (it.calm) { drawCalm(g); return; } if (it.cut) { drawCut(g); return; } const { t, len, F } = it, close = out(seg(t, len - 18, len - 2)), bar = 24 * out(seg(t, 0, 16)) * (1 - close), b = back(seg(t, IN, BAND + 6)) * (1 - close), u = t - IN;
  g.save();
  // まわりを落とす
  g.globalAlpha = 0.5 * seg(t, 0, IN) * (1 - close); g.fillStyle = F.d; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1;
  if (F.in === 'ochi' && u >= 11 && u < 23) { const k = (23 - u) * 0.42; g.translate(Math.sin(u * 2.9) * k * 0.5, Math.cos(u * 2.6) * k); } // 着地の揺れ
  { const h = mieHit(it.id), k = u - h; if (h && k >= 0 && k < 9 && close <= 0) g.translate(Math.sin(u * 2.9) * (9 - k) * 0.22, Math.cos(u * 2.6) * (9 - k) * 0.2); } // 見得が決まる揺れ
  if (t >= IN - 1 && close < 1) {
    const h = 92 * Math.max(0, b), my = 138, sl = 26; // 斜めの帯
    const P = q => { g.beginPath(); g.moveTo(-10, my - h * q + sl * q); g.lineTo(VW + 10, my - h * q - sl * q); g.lineTo(VW + 10, my + h * q - sl * q); g.lineTo(-10, my + h * q + sl * q); g.closePath(); };
    g.save(); P(1.06); g.fillStyle = F.c; g.fill(); P(1); const gr = g.createLinearGradient(0, 0, VW, 0); gr.addColorStop(0, dark(F.d, 0.45)); gr.addColorStop(0.45, F.d); gr.addColorStop(0.75, dark(F.c, 0.42)); gr.addColorStop(1, dark(F.c, 0.62)); g.fillStyle = gr; g.fill(); g.clip();
    drawSumika(g, it.id, F, u, 1 - close);
    // 放射の筋（景色が見えるよう、うすく）
    g.save(); g.translate(338, 138); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832 + (i * 7 % 5) * 0.03 + t * 0.002, w = 0.02 + (i * 13 % 7) * 0.006, r0 = 78 + (i * 29 % 40) + Math.sin(t * 0.2 + i) * 6; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - w) * 420, Math.sin(a - w) * 420); g.lineTo(Math.cos(a + w) * 420, Math.sin(a + w) * 420); g.closePath(); g.fillStyle = F.c; g.globalAlpha = 0.05 + 0.05 * (i % 3); g.fill(); } g.globalAlpha = 1; glow(g, 0, 0, 150, F.c, 0.5); g.restore();
    // 走る横すじ
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = ((i * 97 - t * (5 + i % 4 * 2.4)) % 620 + 620) % 620 - 70, y = 52 + i * 11.3; g.globalAlpha = 0.12 + (i % 3) * 0.06; g.fillStyle = lite(F.c, 0.5); poly(g, [x, y, x + 60 + i % 5 * 20, y - 6 - i % 3, x + 60 + i % 5 * 20, y - 5 - i % 3]); g.fill(); } g.globalCompositeOperation = 'source-over'; drawNagare(g, it.id, u, 1 - close); g.restore();
    if (it.oni) oniFire(g, t, my, h, sl, 1 - close);
    // 帯のふち
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-10, my + q * h + sl * 1); g.lineTo(VW + 10, my + q * h - sl); stroke(g, lite(F.c, 0.55), 1.4); }
    // 立ち姿
    const drift = u * 0.05, long = it.len > 200, bx = 344 + (F.x || 0) - drift + close * 60, z = (1.2 + u * 0.0005) * (F.z || 1); g.save(); g.globalAlpha = 1 - close; if (!FRONT[F.in]) drawComeFx(g, F, u, bx, long); g.save(); g.translate(bx, 146 + (F.y || 0) + Math.sin(t * 0.04) * 1.2); drawCome(g, it.id, F, t + 40, u, z, long); g.restore(); if (FRONT[F.in]) drawComeFx(g, F, u, bx, long); g.restore();
    // 向かいあう、こよみ（ひとことのある再会だけ）
    if (it.again && it.say) { const a = back(seg(t, IN + 6, IN + 22)), x = 62 - (1 - a) * 170 + drift - close * 60; H ||= newHero(); g.save(); g.globalAlpha = seg(t, IN + 6, IN + 12) * (1 - close); glow(g, x, 158, 74, it.oni ? '#ff6a3c' : '#ffb060', 0.34); drawHero(g, H, { x, y: 229, scale: 3.7, f: t, cx: 0.85, sy: 0.5, mood: MOOD[it.kind], happy: it.kind === 'old', alpha: 1, every: 1 }); g.restore(); }
    // 名
    const n = [...F.name].length, px = Math.min(36, 150 / n), gap = px * 1.08, y0 = 128 - (n - 1) * gap / 2, st = it.again ? 1 : 3; g.save(); g.globalAlpha = 1 - close; g.translate(-close * 50, 0);
    { const m = [...F.sub].length * (big ? 13.1 : 12), k = seg(t, IN + 12, IN + 30); glow(g, big ? 190 : 191, (big ? 54 : 62) + m / 2 - 6, 17, '#000', 0.62 * k, m * 0.68); }
    vtext(g, F.name, 150, y0, px, gap, '#fffaf0', dark(F.d, 0.3), IN + 8, st, t); vtext(g, F.sub, big ? 190 : 191, big ? 54 : 62, big ? 12.6 : 10.4, big ? 13.1 : 12, lite(F.c, 0.55), dark(F.d, 0.3), IN + 14, 1, t);
    { const k = out(seg(t, IN + 10, IN + 34)); g.fillStyle = F.c; g.fillRect(173.4, 52, 0.9, 172 * k); }
    // 角印
    { const k = seg(t, IN + 12 + n * st, IN + 20 + n * st); if (k) { g.save(); g.translate(191, 205); g.rotate(-0.06); g.scale(1.8 - 0.8 * out(k), 1.8 - 0.8 * out(k)); g.globalAlpha *= k; rr(g, -10, -10, 20, 20, 2.4); g.fillStyle = '#c42a22'; g.fill(); stroke(g, '#ffd8c0', 0.8); g.font = `800 14px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = '#fff0e0'; g.fillText(it.oni ? '鬼' : '主', 0, 5); g.restore(); } }
    // ひとこと
    if (it.say) { const a0 = it.again ? 22 : 40, k = out(seg(t, IN + a0, IN + a0 + 16)); if (k) { g.globalAlpha = k * (1 - close); const Z = big ? 1.42 : 1; g.translate(8, 241); g.scale(Z, Z); g.translate(-8, -241); g.font = `700 9.6px ${SERIF}`; g.textAlign = 'left'; const tag = it.again ? WORD_KIND[it.kind] : '', tw = tag ? tag.length * 8 + 12 : 0, w = g.measureText(it.say).width + tw; g.fillStyle = 'rgba(8,4,12,0.72)'; poly(g, [16, 224, 34 + w, 224 - w * 0.0, 26 + w, 241, 8, 241]); g.fill(); const x0 = 20 + (1 - k) * 10; if (tag) { g.fillStyle = it.oni ? '#c42a22' : dark(F.c, 0.35); rr(g, x0 - 2, 227, tw - 6, 11.4, 2.4); g.fill(); g.font = `800 7.6px ${SERIF}`; g.fillStyle = '#fff4e0'; g.fillText(tag, x0 + 1.4, 235.6); g.font = `700 9.6px ${SERIF}`; } g.fillStyle = '#fff4e0'; g.fillText(it.say, x0 + tw, 236); } }
    g.restore();
    // 出だしの白い光
    const fl = 1 - seg(t, IN, IN + 9); if (fl > 0 && t >= IN) { g.globalAlpha = fl * 0.75; g.fillStyle = '#fff'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  }
  // 上下の帯
  g.fillStyle = '#08040c'; if (bar > 0) { g.fillRect(0, 0, VW, bar * 0.8); g.fillRect(0, VH - bar * 0.8, VW, bar); }
  g.restore();
}

// 鬼の段: 帯の上下から赤い火がのぼる
function oniFire(g, t, my, h, sl, al) {
  g.save(); g.globalCompositeOperation = 'lighter'; for (const q of [-1, 1]) for (let i = 0; i < 26; i++) { const x = i * 20 - 10, y = my + q * h + sl * (1 - x / VW * 2), k = 0.5 + 0.5 * Math.sin(t * 0.17 + i * 2.1 + q), len = (13 + (i * 37 % 17)) * (0.65 + 0.5 * k), w = 8 + i % 3 * 2.5; for (const [c, s, a] of [['#d8201a', 1, 0.5], ['#ff7a2c', 0.62, 0.6], ['#ffe08a', 0.3, 0.6]]) { g.globalAlpha = a * al; g.fillStyle = c; const tx = x + Math.sin(t * 0.12 + i) * 6, ty = y - len * s * 1.6; g.beginPath(); g.moveTo(x - w * s, y); g.bezierCurveTo(x - w * s * 1.5, y - len * s * 0.7, x + w * s * 0.1, y - len * s * 0.8, tx, ty); g.bezierCurveTo(tx + w * s * 0.1, y - len * s * 0.95, x + w * s * 1.7, y - len * s * 0.6, x + w * s, y); g.quadraticCurveTo(x, y + 6 * s, x - w * s, y); g.fill(); } }
  for (let i = 0; i < 22; i++) { const p = ((t * (0.7 + i % 4 * 0.25) + i * 31) % 120) / 120; g.globalAlpha = (1 - p) * 0.8 * al; g.fillStyle = i % 3 ? '#ff8a3c' : '#ffe08a'; g.beginPath(); g.arc((i * 83 + Math.sin(t * 0.05 + i) * 9) % VW, my + h * 1.05 - p * h * 2.3, 0.8 + i % 3 * 0.5, 0, 6.3); g.fill(); }
  g.restore();
}

function drawCut(g) {
  const { t, len, F } = it, op = out(seg(t, 5, 13)), cl = out(seg(t, len - 9, len)), h = 47 * op * (1 - cl), my = 128, sl = -15, e = F.eye || [0, -40, 2.4]; g.save();
  g.globalAlpha = 0.55 * seg(t, 0, 6) * (1 - cl); g.fillStyle = '#08030c'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; if (h < 0.5) { g.restore(); return; }
  const P = q => { g.beginPath(); g.moveTo(-10, my - q + sl); g.lineTo(VW + 10, my - q - sl); g.lineTo(VW + 10, my + q - sl); g.lineTo(-10, my + q + sl); g.closePath(); };
  g.save(); P(h + 3); g.fillStyle = F.c; g.fill(); P(h); const gr = g.createLinearGradient(0, my - 50, 0, my + 50); gr.addColorStop(0, dark(F.d, 0.35)); gr.addColorStop(0.5, dark(F.c, 0.5)); gr.addColorStop(1, dark(F.d, 0.35)); g.fillStyle = gr; g.fill(); g.clip();
  // 走る横すじ
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const x = ((i * 83 + t * (11 + i % 4 * 5)) % 700) - 130, y = 72 + i * 5.3; g.globalAlpha = 0.14 + (i % 3) * 0.08; g.fillStyle = i % 4 ? '#ff5a3a' : lite(F.c, 0.5); g.fillRect(x, y - (x - 240) * 0.0625, 90 + i % 5 * 26, 0.8 + i % 3 * 0.5); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // 目元
  const s0 = seg(t, 8, 18), z = e[2] * (1.14 - 0.14 * out(s0)) + t * 0.0016, shk = t > 14 && t < 24 ? Math.sin(t * 2.7) * (24 - t) * 0.22 : 0; g.save(); g.globalAlpha = s0 * (1 - cl); g.translate(172 + (1 - out(s0)) * -90 + t * 0.12 + shk, my + 2); g.scale(z, z); g.translate(-e[0], -e[1]); BOSS_ART[it.id](g, t + 40, { v: it.v }); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const fl = Math.max(0, 1 - Math.abs(t - 20) / 9); if (fl) { g.globalAlpha = fl; glow(g, 172, my, 130, '#ff7a50', 0.55); g.fillStyle = '#fff0d8'; g.fillRect(172 - 190 * fl, my - 0.7, 380 * fl, 1.4); } g.restore();
  const rg = g.createLinearGradient(250, 0, 330, 0); rg.addColorStop(0, 'rgba(20,4,10,0)'); rg.addColorStop(1, 'rgba(20,4,10,0.86)'); g.fillStyle = rg; g.fillRect(250, 0, 240, VH);
  // 字
  g.textAlign = 'center'; g.lineJoin = 'round'; g.globalAlpha = 1 - cl; const nm = it.name || F.name, n = [...nm].length, k0 = seg(t, 13, 21), sz = Math.min(25, 164 / n), big = 2.1 - 1.1 * out(k0); if (k0) { g.save(); g.translate(386, my - 11); g.rotate(-0.05); g.scale(big, big); g.globalAlpha *= k0; rr(g, -15, -28, 30, 30, 4); g.fillStyle = '#c4261a'; g.fill(); rr(g, -13, -26, 26, 26, 3); stroke(g, '#ffd8c0', 0.9); g.font = `800 22px ${SERIF}`; g.fillStyle = '#fff2e2'; g.fillText('怒', 0, -5.2); g.restore(); }
  const k1 = out(seg(t, 20, 31)); if (k1) { g.globalAlpha *= k1; const y = my + 18 - 386 * 0 ; g.font = `800 ${sz}px ${SERIF}`; g.strokeStyle = dark(F.d, 0.2); g.lineWidth = sz * 0.22; g.strokeText(nm, 386 + (1 - k1) * 26, y); g.fillStyle = '#fffaf0'; g.fillText(nm, 386 + (1 - k1) * 26, y); g.font = `700 8.4px ${SERIF}`; g.fillStyle = lite(F.c, 0.55); g.fillText(it.name ? `${F.name}の大技` : '荒ぶり、勢いを増した', 386 + (1 - k1) * 26, y + 13); }
  g.restore(); const wh = 1 - seg(t, 5, 12); if (t >= 5 && wh > 0) { g.globalAlpha = wh * 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, VW, VH); } g.restore();
}

// 鎮まるひと間: 盤面を止め、主が足もとから光の粒にほどけて空へのぼる
let ghost = null;
function drawCalm(g) {
  const { t, len, F, id } = it, o = out(seg(t, 0, 10)) * (1 - seg(t, len - 14, len)), k = seg(t, 36, 96), z = 1.12 * (F.z || 1), cx = 240, cy = 142 + (F.y || 0); g.save();
  g.globalAlpha = 0.74 * o; g.fillStyle = dark(F.d, 0.55); g.fillRect(0, 0, VW, VH); g.globalAlpha = o; g.globalCompositeOperation = 'lighter'; glow(g, cx, 136, 150, F.c, 0.34 + 0.14 * k); glow(g, cx, 136, 84, '#ffe8b0', 0.2 + 0.4 * k);
  const ray = g.createRadialGradient(cx, 136, 10, cx, 136, 250); ray.addColorStop(0, '#ffe6b0'); ray.addColorStop(0.45, 'rgba(255,214,140,0.45)'); ray.addColorStop(1, 'rgba(255,200,120,0)'); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 0.004 + (i % 2) * 0.09, w = 0.035 + (i % 3) * 0.022; g.globalAlpha = o * (0.1 + 0.16 * k); g.beginPath(); g.moveTo(cx, 136); g.lineTo(cx + Math.cos(a - w) * 330, 136 + Math.sin(a - w) * 330); g.lineTo(cx + Math.cos(a + w) * 330, 136 + Math.sin(a + w) * 330); g.closePath(); g.fillStyle = ray; g.fill(); }
  g.globalCompositeOperation = 'source-over'; const Q = 3, W = 460, H = 270; if (!ghost) { ghost = document.createElement('canvas'); ghost.width = W * Q; ghost.height = H * Q; }
  if (ghost.id !== id || t < 36) { ghost.id = id; const q = ghost.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W * Q, H * Q); q.setTransform(Q * z, 0, 0, Q * z, W * Q / 2, cy * Q); drawKuzure(q, id, t + 40, t); }
  // 下から順に、細い帯ごとにほどける
  const N = 90, hh = H / N; for (let i = 0; i < N; i++) { const u = 1 - i / N, a = seg(k * 1.5 - u * 0.62, 0, 0.42), e = a * a; if (a >= 1) continue; g.globalAlpha = o * (1 - a); g.drawImage(ghost, 0, i * hh * Q, W * Q, hh * Q, Math.round((cx - W / 2 + Math.sin(i * 0.5 + t * 0.12) * e * 16) * 3) / 3, i * hh - Math.round(e * 102) / 3, W, hh); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 84; i++) { const u = ((i * 37) % 84) / 84, a = seg(k * 1.5 - u * 0.62, 0.02, 0.9); if (a <= 0 || a >= 1) continue; const sx = Math.sin(i * 12.9898) * (30 + 52 * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.7))), x = cx + sx + Math.sin(t * 0.06 + i) * 9 * a, y = 236 - u * 190 - a * (70 + i % 5 * 16), r = (0.9 + i % 4 * 0.42) * (1 - a * 0.5); g.globalAlpha = o * Math.sin(a * Math.PI); glow(g, x, y, r * 4.4, i % 3 ? '#ffd880' : F.c, 0.6); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = i % 3 ? '#fff4cc' : lite(F.c, 0.6); g.fill(); }
  g.globalCompositeOperation = 'source-over'; const fl = 1 - seg(t, 0, 12); if (fl > 0) { g.globalAlpha = fl * 0.85; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, VW, VH); } g.restore();
}

// しずめた印: 朱の判が画面のまんなかに押される
export function startSeal(id, kin = 0) { const F = BOSSES[id]; if (F) seal = { id, F, kin, t: id === 'yoko' ? -44 : -12 }; } // 妖狐は、押し合いの場面がそのまま鎮まる場面になる（clashview.js）
export function stepSeal() { if (seal && ++seal.t > 150) seal = null; if (seal && seal.t === 0 && seal.id !== 'yoko') it = { id: seal.id, F: seal.F, t: 0, len: 102, calm: true }; return seal && seal.t === 22 ? 'stamp' : ''; }
export function drawSeal(g) {
  if (!seal || seal.t < 12) return; const { t, F, kin } = seal, k = seg(t, 12, 22), e = 1 - (1 - k) ** 2, o = 1 - seg(t, 118, 150); g.save(); if (seal.id === 'yoko') g.translate(152, -20); g.globalAlpha = o * k;
  const y = 96; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 240, y, 120, '#ffd890', 0.35 * o); if (t > 22) for (let i = 0; i < 18; i++) { const a = i * 0.349, r = 30 + out(seg(t, 22, 60)) * (56 + i % 4 * 12); g.globalAlpha = o * (1 - seg(t, 30, 74)); g.beginPath(); g.moveTo(240 + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(240 + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)); stroke(g, '#ffe0a0', 1.6); } g.restore();
  g.save(); g.translate(240, y); g.rotate(-0.1); const z = 2.6 - 1.6 * e; g.scale(z, z); rr(g, -27, -27, 54, 54, 6); if (kin) { const q = g.createLinearGradient(-27, -27, 27, 27), sh = (t * 0.02) % 1.6 - 0.3; q.addColorStop(0, '#a86a10'); q.addColorStop(clamp01(sh), '#e8b030'); q.addColorStop(clamp01(sh + 0.12), '#fff6c0'); q.addColorStop(clamp01(sh + 0.24), '#e8b030'); q.addColorStop(1, '#a86a10'); g.fillStyle = q; } else g.fillStyle = 'rgba(196,38,30,0.94)'; g.fill(); rr(g, -23.4, -23.4, 46.8, 46.8, 4); stroke(g, kin ? '#6a3a08' : '#ffe6d0', 1.6); g.font = `800 38px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = kin ? '#5a2c06' : '#fff2e2'; g.fillText('鎮', 0, 13.6); g.restore();
  const q = out(seg(t, 28, 44)); g.globalAlpha = o * q; g.font = `800 13px ${SERIF}`; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(24,6,14,0.9)'; const s = `${F.name}を ${kin ? '傷ひとつなく ' : ''}しずめた`; g.strokeText(s, 240, y + 50 + (1 - q) * 6); g.fillStyle = '#fff2d8'; g.fillText(s, 240, y + 50 + (1 - q) * 6); g.restore();
}
