// okuri.js — とげや水に落ちたあと、もとの足場へ戻るまで。火の玉に包まれて、落ちた所から足場まで弧をえがいて運ばれる
// 灯が身代わりになったときは提灯の形の灯、傷を受けたときは青い狐火。長さ（26 こま）と戻る場所は決まりの側のまま
import { glow, flame, oval, clamp01, smooth, h2 } from '../../core/art.js';
import { VW, VH } from './core.js';
export const HAZ = 26; const S = Math.sin, C = Math.cos, TAU = 6.2832;
export const going = p => p.hazT > 0 && !!p.lastSafe;
// 運ばれている場所（体の左上）。u は 0〜1
export const posOf = (p, u) => { const q = p.lastSafe, d = Math.hypot(q.x - p.x, q.y - p.y), h = Math.min(44, 16 + d * 0.2); return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u - S(u * 3.1416) * h }; };
export const ratio = p => smooth(5, HAZ - 2, HAZ - p.hazT);
export function createOkuri() {
  let done = 0, at = null; const COL = uke => (uke ? ['#ff9a30', '#ffd070', '#fff6d8'] : ['#2f7cff', '#7cc8ff', '#eefaff']);
  return {
    clear() { done = 0; at = null; }, land(x, y, uke) { at = { x, y, uke }; done = 22; }, tick() { if (done > 0) done--; },
    back(g, p, f) { // 尾と、うしろの光
      const c = COL(p.uke), u = ratio(p), k = clamp01((HAZ - p.hazT) / 5); g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 12; i > 0; i--) { const w = u - i * 0.032; if (w <= 0) continue; const q = posOf(p, w), z = 1 - i / 13; glow(g, q.x + 5 + S(i * 1.9 + f * 0.2) * 2, q.y + 7, 5 + 13 * z, c[0], 0.42 * z); }
      const q = posOf(p, u); glow(g, q.x + 5, q.y + 6, 34 * k, c[0], 0.7); glow(g, q.x + 5, q.y + 6, 20 * k, c[1], 0.55); g.restore();
    },
    front(g, p, f) {
      const c = COL(p.uke), u = ratio(p), t = HAZ - p.hazT, k = clamp01(t / 6), q = posOf(p, u), x = q.x + 5, y = q.y + 5, r = 13 + 5 * (1 - (1 - k) ** 3); g.save();
      if (p.uke) { // 提灯: 骨の輪と、上下の口。灯がかわりに受けて、ひと呼吸だけ強く光る
        g.globalAlpha = 0.9; for (const [w, a, col] of [[2.6, 0.45, '#8a4210'], [1.1, 0.95, c[1]]]) { g.lineWidth = w; g.strokeStyle = col; g.globalAlpha = a; oval(g, x, y, r, r * 1.1); g.stroke(); } g.globalAlpha = 0.4; g.lineWidth = 0.7; g.strokeStyle = c[2]; for (const v of [-0.62, 0.62, 0.86]) { const w = r * Math.sqrt(1 - v * v); g.beginPath(); g.ellipse(x, y + v * r * 1.1, w, w * 0.16, 0, 0, 3.1416); g.stroke(); }
        g.globalAlpha = 1; for (const v of [-1, 1]) { g.fillStyle = '#5a2c14'; g.fillRect(x - r * 0.42, y + v * r * 1.1 - 1.5, r * 0.84, 3); g.fillStyle = '#ffce5a'; g.fillRect(x - r * 0.42, y + v * r * 1.1 - 0.5, r * 0.84, 0.8); }
        if (t < 13) { const b = t / 13; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.2, r0 = 15 + 22 * b, r1 = r0 + 9 * (1 - b); g.beginPath(); g.moveTo(x + C(a) * r0, y + S(a) * r0); g.lineTo(x + C(a) * r1, y + S(a) * r1); g.strokeStyle = `rgba(255,226,150,${1 - b})`; g.lineWidth = 1.8 * (1 - b) + 0.3; g.stroke(); } }
      } else { g.globalAlpha = k; for (let i = 0; i < 5; i++) { const a = f * 0.3 + i * TAU / 5; flame(g, x + C(a) * r, y + S(a) * r * 0.86 + 5, 5, 8.5, f + i * 7, c); } }
      g.restore();
    },
    veil(g, p, ox, oy) { // 運ばれるあいだ、まわりを少し暗くする
      const a = S(clamp01((HAZ - p.hazT) / HAZ) * 3.1416) * 0.5, q = posOf(p, ratio(p)), x = q.x + 5 - ox, y = q.y + 6 - oy, G = g.createRadialGradient(x, y, 24, x, y, 190); G.addColorStop(0, 'rgba(6,4,10,0)'); G.addColorStop(1, `rgba(6,4,10,${a})`); g.fillStyle = G; g.fillRect(0, 0, VW, VH);
    },
    after(g) { // 着いた所で、玉がほどける
      if (!at || done <= 0) return; const u = 1 - done / 22, c = COL(at.uke); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, at.x, at.y + 4, 30 * (1 - u) + 6, c[0], 0.6 * (1 - u)); for (let i = 0; i < 12; i++) { const a = h2(i, 61) * TAU, r = 15 + (12 + 16 * h2(i, 62)) * u; glow(g, at.x + C(a) * r, at.y + 5 + S(a) * r * 0.5 - u * 9, 4 * (1 - u) + 0.6, c[i % 2 + 1], 1 - u); } g.restore();
    },
  };
}
