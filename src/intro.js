// intro.js — 主の登場。盤面を止めて主へ寄り、斜めの帯に大きな立ち姿と名を出す。しずめたときの印もここ
import { glow, poly, rr, stroke, lite, dark, clamp01 } from './core/art.js';
import { SERIF } from './hud.js';
import { BOSSES } from './foes.js';
import { drawHero, newHero } from './hero.js';
import { FOE_WORDS, WORD_KIND } from './foewords.js';
import { BOSS_ART } from './portraits2.js';

const VW = 480, VH = 270;
const out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, seg = (t, a, b) => clamp01((t - a) / (b - a));
const IN = 26, BAND = 34; // 寄りおわる・帯がひらく
let it = null, seal = null, H = null;
const MOOD = { back: 'fierce', re: 'fierce', old: 'happy', oni: 'fierce' };

export const introOn = () => !!it;
// kind: first 初めて / back・re・old・oni 再会のひとこと / '' 短い登場。oni は鬼の段の色
export function startIntro(o, kind = 'first', oni = false) { const F = BOSSES[o.id]; if (!F) return false; const again = kind !== 'first', word = again && kind ? FOE_WORDS[o.id][kind] : ''; it = { ...o, F, t: 0, len: word ? 150 : again ? 84 : o.id === 'yoko' ? 210 : 168, out: 0, again, kind, oni, say: again ? word : F.say }; return true; }
// 体力が半分を切ったときの、目元の大写し
export function startCut(o) { const F = BOSSES[o.id]; if (F) it = { ...o, F, t: 0, len: 74, cut: true }; }
export function skipIntro() { if (it && it.calm) { if (it.t > 26 && it.t < it.len - 14) it.t = it.len - 14; return; } if (it && it.cut) { if (it.t > 16 && it.t < it.len - 9) it.t = it.len - 9; return; } if (it && it.t > (it.again ? 14 : 40) && it.t < it.len - 20) it.t = it.len - 20; }
// 一こま進める。返り値: 鳴らす音の名
export function stepIntro() { if (!it) return ''; it.t++; const t = it.t; if (t >= it.len) { const c = it.calm; it = null; return c ? 'calmed' : 'end'; } if (it.calm) return t === 1 ? 'hush' : t === 40 ? 'bell' : ''; if (it.cut) return t === 1 ? 'hush' : t === 7 ? 'slam' : t === it.len - 9 ? 'whoosh' : ''; return t === 1 ? 'hush' : t === IN ? 'slam' : t === it.len - 18 ? 'whoosh' : ''; }
export function resetIntro() { it = null; seal = null; }

// 盤面のカメラ。描き手が setTransform で始めても寄りが効くように、描くあいだだけ差しかえる
export function camOn(g) {
  if (!it || it.cut || it.calm) return false; const t = it.t, k = out(seg(t, 0, IN)) * (1 - out(seg(t, it.len - 18, it.len))), z = 1 + k * 0.85 + 0.0006 * t * k, [x, y] = it.at(), sh = t >= IN && t < IN + 12 ? (12 - t + IN) * 0.5 : 0, SS = g.canvas.width / VW;
  const cx = Math.max(VW / 2 / z, Math.min(VW - VW / 2 / z, x)), cy = Math.max(VH / 2 / z, Math.min(VH - VH / 2 / z, y)), mx = VW / 2 + (cx - VW / 2) * k, my = VH / 2 + (cy - VH / 2) * k, ox = (VW / 2 - mx * z + Math.sin(t * 2.3) * sh) * SS, oy = (VH / 2 - my * z + Math.cos(t * 2.9) * sh) * SS;
  const raw = CanvasRenderingContext2D.prototype.setTransform; g.setTransform = (a, b, c, d, e, f) => raw.call(g, a * z, b * z, c * z, d * z, e * z + ox, f * z + oy); return true;
}
export const introK = () => (it && !it.cut && !it.calm ? out(seg(it.t, 0, IN)) * (1 - out(seg(it.t, it.len - 18, it.len))) : 0);
export function camOff(g) { delete g.setTransform; }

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
  if (t >= IN - 1 && close < 1) {
    const h = 92 * Math.max(0, b), my = 138, sl = 26; // 斜めの帯
    const P = q => { g.beginPath(); g.moveTo(-10, my - h * q + sl * q); g.lineTo(VW + 10, my - h * q - sl * q); g.lineTo(VW + 10, my + h * q - sl * q); g.lineTo(-10, my + h * q + sl * q); g.closePath(); };
    g.save(); P(1.06); g.fillStyle = F.c; g.fill(); P(1); const gr = g.createLinearGradient(0, 0, VW, 0); gr.addColorStop(0, dark(F.d, 0.45)); gr.addColorStop(0.45, F.d); gr.addColorStop(0.75, dark(F.c, 0.42)); gr.addColorStop(1, dark(F.c, 0.62)); g.fillStyle = gr; g.fill(); g.clip();
    // 放射の筋
    g.save(); g.translate(338, 138); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832 + (i * 7 % 5) * 0.03 + t * 0.002, w = 0.02 + (i * 13 % 7) * 0.006, r0 = 78 + (i * 29 % 40) + Math.sin(t * 0.2 + i) * 6; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - w) * 420, Math.sin(a - w) * 420); g.lineTo(Math.cos(a + w) * 420, Math.sin(a + w) * 420); g.closePath(); g.fillStyle = F.c; g.globalAlpha = 0.16 + 0.1 * (i % 3); g.fill(); } g.globalAlpha = 1; glow(g, 0, 0, 150, F.c, 0.5); g.restore();
    // 走る横すじ
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = ((i * 97 - t * (5 + i % 4 * 2.4)) % 620 + 620) % 620 - 70, y = 52 + i * 11.3; g.globalAlpha = 0.12 + (i % 3) * 0.06; g.fillStyle = lite(F.c, 0.5); poly(g, [x, y, x + 60 + i % 5 * 20, y - 6 - i % 3, x + 60 + i % 5 * 20, y - 5 - i % 3]); g.fill(); } g.restore();
    if (it.oni) oniFire(g, t, my, h, sl, 1 - close);
    // 帯のふち
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-10, my + q * h + sl * 1); g.lineTo(VW + 10, my + q * h - sl); stroke(g, lite(F.c, 0.55), 1.4); }
    // 立ち姿
    const p = back(seg(t, IN + 3, IN + 19)), drift = u * 0.05; g.save(); g.globalAlpha = seg(t, IN + 3, IN + 9) * (1 - close); g.translate(344 + (F.x || 0) + (1 - p) * 190 - drift + close * 60, 146 + (F.y || 0) + Math.sin(t * 0.04) * 1.2); const z = (1.2 + u * 0.0005) * (F.z || 1); g.scale(z, z); BOSS_ART[it.id](g, t + 40, {}); g.restore();
    // 向かいあう、こよみ（ひとことのある再会だけ）
    if (it.again && it.say) { const a = back(seg(t, IN + 6, IN + 22)), x = 62 - (1 - a) * 170 + drift - close * 60; H ||= newHero(); g.save(); g.globalAlpha = seg(t, IN + 6, IN + 12) * (1 - close); glow(g, x, 158, 74, it.oni ? '#ff6a3c' : '#ffb060', 0.34); drawHero(g, H, { x, y: 229, scale: 3.7, f: t, cx: 0.85, sy: 0.5, mood: MOOD[it.kind], happy: it.kind === 'old', alpha: 1, every: 1 }); g.restore(); }
    // 名
    const n = [...F.name].length, px = Math.min(36, 150 / n), gap = px * 1.08, y0 = 128 - (n - 1) * gap / 2, st = it.again ? 1 : 3; g.save(); g.globalAlpha = 1 - close; g.translate(-close * 50, 0);
    vtext(g, F.name, 150, y0, px, gap, '#fffaf0', dark(F.d, 0.3), IN + 8, st, t); vtext(g, F.sub, 191, 62, 10.4, 12, lite(F.c, 0.55), dark(F.d, 0.3), IN + 14, 1, t);
    { const k = out(seg(t, IN + 10, IN + 34)); g.fillStyle = F.c; g.fillRect(173.4, 52, 0.9, 172 * k); }
    // 角印
    { const k = seg(t, IN + 12 + n * st, IN + 20 + n * st); if (k) { g.save(); g.translate(191, 205); g.rotate(-0.06); g.scale(1.8 - 0.8 * out(k), 1.8 - 0.8 * out(k)); g.globalAlpha *= k; rr(g, -10, -10, 20, 20, 2.4); g.fillStyle = '#c42a22'; g.fill(); stroke(g, '#ffd8c0', 0.8); g.font = `800 14px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = '#fff0e0'; g.fillText(it.oni ? '鬼' : '主', 0, 5); g.restore(); } }
    // ひとこと
    if (it.say) { const a0 = it.again ? 22 : 40, k = out(seg(t, IN + a0, IN + a0 + 16)); if (k) { g.globalAlpha = k * (1 - close); g.font = `700 9.6px ${SERIF}`; g.textAlign = 'left'; const tag = it.again ? WORD_KIND[it.kind] : '', tw = tag ? tag.length * 8 + 12 : 0, w = g.measureText(it.say).width + tw; g.fillStyle = 'rgba(8,4,12,0.72)'; poly(g, [16, 224, 34 + w, 224 - w * 0.0, 26 + w, 241, 8, 241]); g.fill(); const x0 = 20 + (1 - k) * 10; if (tag) { g.fillStyle = it.oni ? '#c42a22' : dark(F.c, 0.35); rr(g, x0 - 2, 227, tw - 6, 11.4, 2.4); g.fill(); g.font = `800 7.6px ${SERIF}`; g.fillStyle = '#fff4e0'; g.fillText(tag, x0 + 1.4, 235.6); g.font = `700 9.6px ${SERIF}`; } g.fillStyle = '#fff4e0'; g.fillText(it.say, x0 + tw, 236); } }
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
  const s0 = seg(t, 8, 18), z = e[2] * (1.14 - 0.14 * out(s0)) + t * 0.0016, shk = t > 14 && t < 24 ? Math.sin(t * 2.7) * (24 - t) * 0.22 : 0; g.save(); g.globalAlpha = s0 * (1 - cl); g.translate(172 + (1 - out(s0)) * -90 + t * 0.12 + shk, my + 2); g.scale(z, z); g.translate(-e[0], -e[1]); BOSS_ART[it.id](g, t + 40, {}); g.restore();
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
  g.globalCompositeOperation = 'source-over'; const Q = 3, W = 300, H = 270; if (!ghost) { ghost = document.createElement('canvas'); ghost.width = W * Q; ghost.height = H * Q; }
  if (ghost.id !== id || t < 36) { ghost.id = id; const q = ghost.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W * Q, H * Q); q.setTransform(Q * z, 0, 0, Q * z, W * Q / 2, cy * Q); BOSS_ART[id](q, t * 0.5 + 40, {}); }
  // 下から順に、細い帯ごとにほどける
  const N = 90, hh = H / N; for (let i = 0; i < N; i++) { const u = 1 - i / N, a = seg(k * 1.5 - u * 0.62, 0, 0.42), e = a * a; if (a >= 1) continue; g.globalAlpha = o * (1 - a); g.drawImage(ghost, 0, i * hh * Q, W * Q, hh * Q, Math.round((cx - W / 2 + Math.sin(i * 0.5 + t * 0.12) * e * 16) * 3) / 3, i * hh - Math.round(e * 102) / 3, W, hh); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 84; i++) { const u = ((i * 37) % 84) / 84, a = seg(k * 1.5 - u * 0.62, 0.02, 0.9); if (a <= 0 || a >= 1) continue; const sx = Math.sin(i * 12.9898) * (30 + 52 * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.7))), x = cx + sx + Math.sin(t * 0.06 + i) * 9 * a, y = 236 - u * 190 - a * (70 + i % 5 * 16), r = (0.9 + i % 4 * 0.42) * (1 - a * 0.5); g.globalAlpha = o * Math.sin(a * Math.PI); glow(g, x, y, r * 4.4, i % 3 ? '#ffd880' : F.c, 0.6); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = i % 3 ? '#fff4cc' : lite(F.c, 0.6); g.fill(); }
  g.globalCompositeOperation = 'source-over'; const fl = 1 - seg(t, 0, 12); if (fl > 0) { g.globalAlpha = fl * 0.85; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, VW, VH); } g.restore();
}

// しずめた印: 朱の判が画面のまんなかに押される
export function startSeal(id, kin = 0) { const F = BOSSES[id]; if (F) seal = { id, F, kin, t: -12 }; }
export function stepSeal() { if (seal && ++seal.t > 150) seal = null; if (seal && seal.t === 0) it = { id: seal.id, F: seal.F, t: 0, len: 102, calm: true }; return seal && seal.t === 22 ? 'stamp' : ''; }
export function drawSeal(g) {
  if (!seal || seal.t < 12) return; const { t, F, kin } = seal, k = seg(t, 12, 22), e = 1 - (1 - k) ** 2, o = 1 - seg(t, 118, 150); g.save(); g.globalAlpha = o * k;
  const y = 96; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 240, y, 120, '#ffd890', 0.35 * o); if (t > 22) for (let i = 0; i < 18; i++) { const a = i * 0.349, r = 30 + out(seg(t, 22, 60)) * (56 + i % 4 * 12); g.globalAlpha = o * (1 - seg(t, 30, 74)); g.beginPath(); g.moveTo(240 + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(240 + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)); stroke(g, '#ffe0a0', 1.6); } g.restore();
  g.save(); g.translate(240, y); g.rotate(-0.1); const z = 2.6 - 1.6 * e; g.scale(z, z); rr(g, -27, -27, 54, 54, 6); if (kin) { const q = g.createLinearGradient(-27, -27, 27, 27), sh = (t * 0.02) % 1.6 - 0.3; q.addColorStop(0, '#a86a10'); q.addColorStop(clamp01(sh), '#e8b030'); q.addColorStop(clamp01(sh + 0.12), '#fff6c0'); q.addColorStop(clamp01(sh + 0.24), '#e8b030'); q.addColorStop(1, '#a86a10'); g.fillStyle = q; } else g.fillStyle = 'rgba(196,38,30,0.94)'; g.fill(); rr(g, -23.4, -23.4, 46.8, 46.8, 4); stroke(g, kin ? '#6a3a08' : '#ffe6d0', 1.6); g.font = `800 38px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = kin ? '#5a2c06' : '#fff2e2'; g.fillText('鎮', 0, 13.6); g.restore();
  const q = out(seg(t, 28, 44)); g.globalAlpha = o * q; g.font = `800 13px ${SERIF}`; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(24,6,14,0.9)'; const s = `${F.name}を ${kin ? '傷ひとつなく ' : ''}しずめた`; g.strokeText(s, 240, y + 50 + (1 - q) * 6); g.fillStyle = '#fff2d8'; g.fillText(s, 240, y + 50 + (1 - q) * 6); g.restore();
}
