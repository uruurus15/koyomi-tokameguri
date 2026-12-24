// ougi.js — 奥義（満タンで 下＋狐火）の絵。こよみのうしろに狐火の大きな花がひらき、敵のひとりひとりへ火が弧をえがいて飛び、当たった所に小さな花が咲く
// 当たる範囲・傷・無敵の長さは決まり（sim.js の touka）のまま。ここは絵だけ
import { glow, flame, mk, css, clamp01, smooth, h2 } from '../../core/art.js';
export const LEN = 58, FLY = 9, SAKU = 26; const S = Math.sin, C = Math.cos, TAU = 6.2832, AO = ['#1f5cf0', '#5ab8ff', '#e6f8ff'], KIN = ['#f08a20', '#ffc648', '#fff6d0'];
// 花びらの段: 枚数・根もとの半径・長さ・太さ・回る速さ・ひらき始め・色
const DAN = [[14, 30, 82, 27, 0.006, 5, AO], [12, 23, 58, 22, -0.009, 3, AO], [10, 16, 32, 13, 0.013, 1, KIN]];
// 花びら一枚を焼いておく（下のまん中が根もと）。根もとは白く濃く、先へ行くほど色が深くなって透け、先は炎のように割れてゆらぐ。k は形ちがい
const W = 40, H = 100, baked = new Map();
function hana(c, k) {
  const key = c[0] + k; if (baked.has(key)) return baked.get(key); const m = mk(W, H, 3), g = m.g, b = k ? 5 : -5, X = W / 2;
  const kata = () => { g.beginPath(); g.moveTo(X, H - 2); g.bezierCurveTo(X - 11, H - 14, X - 19, 52, X - 11 + b * 0.4, 28); g.quadraticCurveTo(X - 8 + b, 15, X + b, 3); g.quadraticCurveTo(X + 1 + b * 0.7, 15, X + 5 + b * 0.5, 21); g.quadraticCurveTo(X + 7 + b * 0.5, 16, X + 9 + b * 0.8, 12); g.bezierCurveTo(X + 17, 40, X + 16, H - 22, X, H - 2); g.closePath(); };
  let G = g.createLinearGradient(0, H, 0, 0); G.addColorStop(0, css(c[2], 0.95)); G.addColorStop(0.24, css(c[1], 0.86)); G.addColorStop(0.62, css(c[0], 0.62)); G.addColorStop(1, css(c[0], 0.12)); kata(); g.fillStyle = G; g.fill();
  g.save(); kata(); g.clip(); G = g.createRadialGradient(X, H * 0.72, 1, X, H * 0.6, 40); G.addColorStop(0, css(c[2], 0.8)); G.addColorStop(0.5, css(c[1], 0.3)); G.addColorStop(1, css(c[1], 0)); g.save(); g.translate(X, 0); g.scale(0.36, 1); g.translate(-X, 0); g.fillStyle = G; g.fillRect(-60, 0, W + 120, H); g.restore(); g.restore();
  G = g.createLinearGradient(0, H, 0, 0); G.addColorStop(0, css(c[2], 0)); G.addColorStop(0.4, css(c[2], 0.75)); G.addColorStop(1, css(c[1], 0.35)); kata(); g.strokeStyle = G; g.lineWidth = 0.9; g.stroke(); for (const q of [-4, 3]) { g.beginPath(); g.moveTo(X + q * 0.3, H - 14); g.quadraticCurveTo(X + q * 1.6, 58, X + q + b * 0.6, 34); g.lineWidth = 0.6; g.stroke(); }
  baked.set(key, m); return m;
}
export function createOugi() {
  let t = -1, at = null, hits = [];
  return {
    get on() { return t >= 0; }, get up() { return t >= 0 && t < 34; }, get n() { return hits.length; },
    clear() { t = -1; at = null; hits = []; }, start(x, y) { t = 0; at = { x, y }; hits = []; }, hit(x, y) { hits.push({ x, y, t: -hits.length % 4, r: h2(hits.length, 7) }); },
    tick() { if (t >= 0 && ++t > LEN) t = -1; for (const q of hits) q.t++; hits = hits.filter(q => q.t < FLY + SAKU); },
    back(g, f) { // 花。体より先に描く
      if (t < 0) return; const { x, y } = at, chiru = smooth(34, LEN, t), a = 1 - chiru; g.save();
      const R = 128, k = smooth(0, 8, t) * a, G = g.createRadialGradient(x, y, 10, x, y, R); G.addColorStop(0, `rgba(8,12,46,${0.62 * k})`); G.addColorStop(0.7, `rgba(8,12,46,${0.42 * k})`); G.addColorStop(1, 'rgba(8,12,46,0)'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2);
      for (const [n, r0, len, w, v, s0, c] of DAN) { const o = 1 - (1 - clamp01((t - s0) / 13)) ** 3; if (o <= 0) continue; for (let i = 0; i < n; i++) { const z = 0.88 + 0.12 * S(f * 0.24 + i * 1.7), h = len * o * z * (1 - chiru * 0.6); g.save(); g.translate(x, y); g.rotate(i / n * TAU + (t + 20) * v + (1 - o) * 0.7); g.globalAlpha = a; const q = hana(c, i & 1), ww = w * (0.6 + 0.6 * o) * (1 - chiru * 0.5) * (1 + 0.05 * S(f * 0.3 + i)); g.transform(1, 0, 0.07 * S(f * 0.2 + i * 2.1), 1, 0, 0); g.drawImage(q.c, -ww * 0.72, -(r0 * (0.35 + 0.65 * o) + chiru * (26 + 22 * h2(i, n))) - h, ww * 1.44, h); g.restore(); } }
      g.restore();
    },
    front(g, f) { // 飛ぶ火と、当たった所の花。光を足して描く層で呼ぶ
      if (t >= 0) { const { x, y } = at, k = smooth(4, 16, t) * (1 - smooth(34, LEN, t)); for (let i = 0; i < 18; i++) { const b = i / 18 * TAU + t * 0.02, r = 40 + 78 * smooth(3, 40, t) + 12 * h2(i, 3); glow(g, x + C(b) * r, y + S(b) * r, 5, i % 3 ? '#7cc8ff' : '#ffd070', 0.6 * k); } }
      if (!at) return; for (const q of hits) { if (q.t < 0) continue; const dx = q.x - at.x, dy = q.y - at.y, bow = (q.r < 0.5 ? -1 : 1) * (14 + 22 * q.r), d = Math.hypot(dx, dy) || 1, pos = u => [at.x + dx * u - dy / d * bow * S(u * 3.1416), at.y + dy * u + dx / d * bow * S(u * 3.1416)];
        if (q.t < FLY) { for (let i = 0; i < 7; i++) { const u = clamp01((q.t + 1) / FLY - i * 0.055), p = pos(u); if (u * d < 20) continue; glow(g, p[0], p[1], 10 - i, i < 2 ? '#e6f8ff' : '#4aa4ff', 0.8 - i * 0.1); } continue; }
        const u = (q.t - FLY) / SAKU, o = 1 - (1 - Math.min(1, u * 2.4)) ** 3, a = 1 - u; glow(g, q.x, q.y, 20 * a + 3, '#4aa4ff', 0.7 * a); g.save(); g.translate(q.x, q.y); g.rotate(q.r * 3 + u * 0.8); g.globalAlpha = a * 0.85; for (let i = 0; i < 7; i++) { g.rotate(TAU / 7); flame(g, 0, -3 - 9 * u, 8, 17 * o * (1 - u * 0.4), f + i * 5, AO); } g.restore(); }
    },
  };
}
