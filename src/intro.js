// intro.js — 主の登場。盤面を止めて主へ寄り、斜めの帯に大きな立ち姿と名を出す。しずめたときの印もここ
import { glow, poly, rr, stroke, lite, dark, clamp01 } from './core/art.js';
import { SERIF } from './hud.js';
import { BOSSES } from './foes.js';
import { BOSS_ART } from './portraits2.js';

const VW = 480, VH = 270;
const out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, seg = (t, a, b) => clamp01((t - a) / (b - a));
const IN = 26, BAND = 34; // 寄りおわる・帯がひらく
let it = null, seal = null;

export const introOn = () => !!it;
export function startIntro(o, again) { const F = BOSSES[o.id]; if (!F) return false; it = { ...o, F, t: 0, len: again ? 84 : o.id === 'yoko' ? 210 : 168, out: 0, again }; return true; }
export function skipIntro() { if (it && it.t > (it.again ? 14 : 40) && it.t < it.len - 20) it.t = it.len - 20; }
// 一こま進める。返り値: 鳴らす音の名
export function stepIntro() { if (!it) return ''; it.t++; const t = it.t; if (t >= it.len) { it = null; return 'end'; } return t === 1 ? 'hush' : t === IN ? 'slam' : t === it.len - 18 ? 'whoosh' : ''; }
export function resetIntro() { it = null; seal = null; }

// 盤面のカメラ。描き手が setTransform で始めても寄りが効くように、描くあいだだけ差しかえる
export function camOn(g) {
  if (!it) return false; const t = it.t, k = out(seg(t, 0, IN)) * (1 - out(seg(t, it.len - 18, it.len))), z = 1 + k * 0.85 + 0.0006 * t * k, [x, y] = it.at(), sh = t >= IN && t < IN + 12 ? (12 - t + IN) * 0.5 : 0, SS = g.canvas.width / VW;
  const cx = Math.max(VW / 2 / z, Math.min(VW - VW / 2 / z, x)), cy = Math.max(VH / 2 / z, Math.min(VH - VH / 2 / z, y)), mx = VW / 2 + (cx - VW / 2) * k, my = VH / 2 + (cy - VH / 2) * k, ox = (VW / 2 - mx * z + Math.sin(t * 2.3) * sh) * SS, oy = (VH / 2 - my * z + Math.cos(t * 2.9) * sh) * SS;
  const raw = CanvasRenderingContext2D.prototype.setTransform; g.setTransform = (a, b, c, d, e, f) => raw.call(g, a * z, b * z, c * z, d * z, e * z + ox, f * z + oy); return true;
}
export const introK = () => (it ? out(seg(it.t, 0, IN)) * (1 - out(seg(it.t, it.len - 18, it.len))) : 0);
export function camOff(g) { delete g.setTransform; }

function vtext(g, s, x, y, px, gap, col, line, k0, step, t) { // 縦書き。一文字ずつ、筆でおくように出る
  g.font = `800 ${px}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  [...s].forEach((c, i) => { const k = seg(t, k0 + i * step, k0 + i * step + 9); if (!k) return; const e = out(k); g.save(); g.translate(x + (c === 'ー' ? 0 : 0), y + i * gap); if (c === 'ー') g.rotate(Math.PI / 2); g.scale(1 + (1 - e) * 1.3, 1 + (1 - e) * 1.3); g.globalAlpha = e; g.strokeStyle = line; g.lineWidth = px * 0.2; g.strokeText(c, 0, 0); g.fillStyle = col; g.fillText(c, 0, 0); g.restore(); });
  g.textBaseline = 'alphabetic';
}
export function drawIntro(g) {
  if (!it) return; const { t, len, F } = it, close = out(seg(t, len - 18, len - 2)), bar = 24 * out(seg(t, 0, 16)) * (1 - close), b = back(seg(t, IN, BAND + 6)) * (1 - close), u = t - IN;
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
    // 帯のふち
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-10, my + q * h + sl * 1); g.lineTo(VW + 10, my + q * h - sl); stroke(g, lite(F.c, 0.55), 1.4); }
    // 立ち姿
    const p = back(seg(t, IN + 3, IN + 19)), drift = u * 0.05; g.save(); g.globalAlpha = seg(t, IN + 3, IN + 9) * (1 - close); g.translate(344 + (1 - p) * 190 - drift + close * 60, 146 + (F.y || 0) + Math.sin(t * 0.04) * 1.2); const z = (1.2 + u * 0.0005) * (F.z || 1); g.scale(z, z); BOSS_ART[it.id](g, t + 40, {}); g.restore();
    // 名
    const n = [...F.name].length, px = Math.min(36, 150 / n), gap = px * 1.08, y0 = 128 - (n - 1) * gap / 2, st = it.again ? 1 : 3; g.save(); g.globalAlpha = 1 - close; g.translate(-close * 50, 0);
    vtext(g, F.name, 150, y0, px, gap, '#fffaf0', dark(F.d, 0.3), IN + 8, st, t); vtext(g, F.sub, 191, 62, 10.4, 12, lite(F.c, 0.55), dark(F.d, 0.3), IN + 14, 1, t);
    { const k = out(seg(t, IN + 10, IN + 34)); g.fillStyle = F.c; g.fillRect(173.4, 52, 0.9, 172 * k); }
    // 角印
    { const k = seg(t, IN + 12 + n * st, IN + 20 + n * st); if (k) { g.save(); g.translate(191, 205); g.rotate(-0.06); g.scale(1.8 - 0.8 * out(k), 1.8 - 0.8 * out(k)); g.globalAlpha *= k; rr(g, -10, -10, 20, 20, 2.4); g.fillStyle = '#c42a22'; g.fill(); stroke(g, '#ffd8c0', 0.8); g.font = `800 14px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = '#fff0e0'; g.fillText('主', 0, 5); g.restore(); } }
    // ひとこと
    if (!it.again) { const k = out(seg(t, IN + 40, IN + 56)); if (k) { g.globalAlpha = k * (1 - close); g.font = `700 9.6px ${SERIF}`; g.textAlign = 'left'; const w = g.measureText(F.say).width; g.fillStyle = 'rgba(8,4,12,0.72)'; poly(g, [16, 224, 34 + w, 224 - w * 0.0, 26 + w, 241, 8, 241]); g.fill(); g.fillStyle = '#fff4e0'; g.fillText(F.say, 20 + (1 - k) * 10, 236); } }
    g.restore();
    // 出だしの白い光
    const fl = 1 - seg(t, IN, IN + 9); if (fl > 0 && t >= IN) { g.globalAlpha = fl * 0.75; g.fillStyle = '#fff'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  }
  // 上下の帯
  g.fillStyle = '#08040c'; if (bar > 0) { g.fillRect(0, 0, VW, bar * 0.8); g.fillRect(0, VH - bar * 0.8, VW, bar); }
  g.restore();
}

// しずめた印: 朱の判が画面のまんなかに押される
export function startSeal(id) { const F = BOSSES[id]; if (F) seal = { F, t: 0 }; }
export function stepSeal() { if (seal && ++seal.t > 150) seal = null; return seal && seal.t === 22 ? 'stamp' : ''; }
export function drawSeal(g) {
  if (!seal || seal.t < 12) return; const { t, F } = seal, k = seg(t, 12, 22), e = 1 - (1 - k) ** 2, o = 1 - seg(t, 118, 150); g.save(); g.globalAlpha = o * k;
  const y = 96; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 240, y, 120, '#ffd890', 0.35 * o); if (t > 22) for (let i = 0; i < 18; i++) { const a = i * 0.349, r = 30 + out(seg(t, 22, 60)) * (56 + i % 4 * 12); g.globalAlpha = o * (1 - seg(t, 30, 74)); g.beginPath(); g.moveTo(240 + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(240 + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10)); stroke(g, '#ffe0a0', 1.6); } g.restore();
  g.save(); g.translate(240, y); g.rotate(-0.1); const z = 2.6 - 1.6 * e; g.scale(z, z); rr(g, -27, -27, 54, 54, 6); g.fillStyle = 'rgba(196,38,30,0.94)'; g.fill(); rr(g, -23.4, -23.4, 46.8, 46.8, 4); stroke(g, '#ffe6d0', 1.6); g.font = `800 38px ${SERIF}`; g.textAlign = 'center'; g.fillStyle = '#fff2e2'; g.fillText('鎮', 0, 13.6); g.restore();
  const q = out(seg(t, 28, 44)); g.globalAlpha = o * q; g.font = `800 13px ${SERIF}`; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(24,6,14,0.9)'; const s = `${F.name}を しずめた`; g.strokeText(s, 240, y + 50 + (1 - q) * 6); g.fillStyle = '#fff2d8'; g.fillText(s, 240, y + 50 + (1 - q) * 6); g.restore();
}
