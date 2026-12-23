// rage.js — 体力が半分を切った主の「荒ぶり」（回廊・坑道・庭・掘り場で共用）。
// 目元の大写しのあとも続く変化: 体のうしろから気が立ちのぼり、まわりを主ごとのものが舞い、舞台のふちが色づく。絵だけで、強さは変えない
import { css, glow, oval, poly, stroke, h2, mk, vignette } from './core/art.js';
const S = Math.sin, C = Math.cos;
// c 気の色 / e ふちの色 / m 舞うもの
export const RAGE = {
  beetle: ['#ffc060', '#5a3408', 'chip'], moth: ['#a8dcff', '#123c70', 'dust'], golem: ['#ff8038', '#701c04', 'ember'], sansho: ['#8ae4ff', '#0a4668', 'bubble'], eater: ['#b070ff', '#38106c', 'soul'], shade: ['#ff6a90', '#641030', 'ember'],
  tengu: ['#e0ecb0', '#3c5418', 'feather'], gama: ['#c4d850', '#3c4a08', 'dust'], gasha: ['#a8c8ff', '#1c2c68', 'soul'], priest: ['#ffcc68', '#5c3808', 'fuda'], kage: ['#9088ff', '#1c1860', 'soul'], yoko: ['#90c8ff', '#142c70', 'soul'],
  slug: ['#c8e080', '#38500c', 'bubble'], queen: ['#ffd050', '#6a4404', 'dust'], kama: ['#b0ec68', '#264c0c', 'leaf'], mino: ['#f0cc80', '#583c0c', 'leaf'],
  worm: ['#ffb060', '#5a2c0c', 'chip'], mukade: ['#ff7040', '#681408', 'ember'], yado: ['#ffd070', '#5c3c08', 'dust'], komori: ['#b8a0ff', '#2c1c64', 'feather'],
};
const DRAW = {
  ember(g, k, c) { glow(g, 0, 0, 5, c, 0.9); oval(g, 0, 0, 1.1); g.fillStyle = '#fff2d0'; g.fill(); },
  dust(g, k, c) { g.rotate(k * 5); poly(g, [0, -2.2, 0.6, -0.6, 2.2, 0, 0.6, 0.6, 0, 2.2, -0.6, 0.6, -2.2, 0, -0.6, -0.6]); g.fillStyle = '#fffdf0'; g.fill(); glow(g, 0, 0, 5, c, 0.6); },
  shard(g, k, c) { g.rotate(k * 4); poly(g, [0, -3, 1.5, 0, 0, 3, -1.5, 0]); g.fillStyle = css(c, 0.9); g.fill(); poly(g, [0, -3, 1.5, 0, 0, 0]); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); stroke(g, '#ffffff', 0.3); },
  chip(g, k, c) { g.rotate(k * 7); poly(g, [-2, -1.2, 0.8, -1.8, 2.2, 0.4, 0, 1.8, -1.8, 0.8]); g.fillStyle = '#8a6a44'; g.fill(); stroke(g, '#2a1a10', 0.5); g.fillStyle = css(c, 0.8); g.fillRect(-0.8, -1.2, 1.2, 0.8); },
  soul(g, k, c) { glow(g, 0, 0, 6, c, 0.75); g.beginPath(); g.moveTo(0, 1.8); g.bezierCurveTo(-2.4, 1.6, -1.8, -1.4, S(k * 20) * 0.8, -4); g.bezierCurveTo(1.8, -1.4, 2.4, 1.6, 0, 1.8); g.fillStyle = '#f6f0ff'; g.fill(); },
  feather(g, k, c) { g.rotate(S(k * 9) * 0.9 + 0.6); g.beginPath(); g.moveTo(-3.6, 0); g.quadraticCurveTo(0, -2.2, 3.8, 0); g.quadraticCurveTo(0, 1.7, -3.6, 0); g.fillStyle = css(c, 0.95); g.fill(); stroke(g, 'rgba(20,16,30,0.7)', 0.45); g.beginPath(); g.moveTo(-3.6, 0); g.lineTo(3, 0); stroke(g, 'rgba(20,16,30,0.6)', 0.35); },
  bubble(g, k, c) { const r = 1.4 + k * 1.8; oval(g, 0, 0, r); g.fillStyle = css(c, 0.28); g.fill(); stroke(g, css(c, 0.95), 0.6); oval(g, -r * 0.35, -r * 0.4, r * 0.24); g.fillStyle = '#ffffff'; g.fill(); },
  fuda(g, k, c) { g.rotate(S(k * 7) * 0.5); g.transform(C(k * 11) * 0.7 + 0.3, 0, 0, 1, 0, 0); g.fillStyle = '#fff6e0'; g.fillRect(-1.6, -3.2, 3.2, 6.4); g.strokeStyle = '#3a1448'; g.lineWidth = 0.4; g.strokeRect(-1.6, -3.2, 3.2, 6.4); g.fillStyle = css(c, 1); g.fillRect(-0.4, -2.2, 0.8, 3.8); g.fillRect(-1, -1.2, 2, 0.6); },
  leaf(g, k, c) { g.rotate(k * 8); g.beginPath(); g.moveTo(-2.8, 0); g.quadraticCurveTo(0, -2.4, 2.8, 0); g.quadraticCurveTo(0, 2.4, -2.8, 0); g.fillStyle = css(c, 0.95); g.fill(); g.beginPath(); g.moveTo(-2.8, 0); g.lineTo(2.8, 0); stroke(g, 'rgba(40,40,10,0.7)', 0.4); },
};
export function createRage(W, H) {
  let k = 0, id = '', vig = null, vid = '';
  return {
    get k() { return k; },
    // 毎コマ、主を描く前に。on 半分を切っているか
    set(i, on) { if (i && RAGE[i]) id = i; k += ((on && id ? 1 : 0) - k) * 0.035; if (!on && k < 0.01) k = 0; },
    // 体のうしろ: 立ちのぼる気。(x, y) 体のまん中、r 体の半径
    back(g, x, y, r, f, a = 1) {
      if (k < 0.02 || a <= 0) return; const [c] = RAGE[id]; g.save(); g.globalAlpha *= a * k; g.globalCompositeOperation = 'lighter'; glow(g, x, y, r * 2.6, c, 0.5 + 0.12 * S(f * 0.16)); g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 13; i++) { // 外の色と、明るい芯の二重
        const t = (f * 0.016 + h2(i, 3) + i / 13) % 1, q = (i / 12 - 0.5) * 2, X = x + q * r * 1.22 + S(f * 0.07 + i * 2) * 2, Y = y + r * (0.75 - Math.abs(q) * 0.35) - t * r * 1.5, w0 = r * 0.27 * (1 - t * 0.55), h0 = r * (1.05 + h2(i, 5) * 0.6), sw = S(f * 0.11 + i) * r * 0.2 + q * r * 0.12;
        for (const z of [1, 0.52]) { const w = w0 * z, h = h0 * z; g.beginPath(); g.moveTo(X - w, Y); g.bezierCurveTo(X - w, Y - h * 0.45, X + sw * z, Y - h * 0.55, X + sw * 1.4 * z, Y - h); g.bezierCurveTo(X + sw * z + w * 0.6, Y - h * 0.5, X + w, Y - h * 0.4, X + w, Y); g.quadraticCurveTo(X, Y + w * 1.3, X - w, Y); g.fillStyle = z === 1 ? css(c, 0.62 * S(t * Math.PI)) : `rgba(255,250,232,${0.6 * S(t * Math.PI)})`; g.fill(); }
      }
      g.restore();
    },
    // 体の前: まわりをめぐって昇る、主ごとのもの
    front(g, x, y, r, f, a = 1) {
      if (k < 0.02 || a <= 0) return; const [c, , m] = RAGE[id];
      for (let i = 0; i < 8; i++) { const t = (f * 0.0085 + i / 8 + h2(i, 7) * 0.08) % 1, w = i * 2.4 + t * 4.2, d = r * (1.08 + 0.32 * h2(i, 9)); g.save(); g.globalAlpha *= a * k * S(t * Math.PI); g.translate(x + C(w) * d, y + r * 0.75 - t * r * 2.1 + S(w) * r * 0.16); DRAW[m](g, t, c); g.restore(); }
    },
    // 舞台: 画面のふちが主の色に染まり、息をする（画面の座標で）
    stage(g, f) {
      if (k < 0.02) return; const [c, e, m] = RAGE[id];
      if (vid !== id) { // ふちの色は一枚に焼いておく（毎コマ三本のぼかしを塗ると重い）
        vid = id; vig = mk(W, H, 0.5); const v = vig.g; v.drawImage(vignette(W, H, e, 1).c, 0, 0, W, H); v.globalCompositeOperation = 'lighter';
        for (const [x0, y0, x1, y1] of [[0, 0, 46, 0], [W, 0, W - 46, 0], [0, H, 0, H - 40]]) { const q = v.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, css(c, 0.3)); q.addColorStop(1, css(c, 0)); v.fillStyle = q; v.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || W, Math.abs(y1 - y0) || H); }
      }
      g.save(); g.globalAlpha = k * (0.88 + 0.12 * S(f * 0.045)); g.drawImage(vig.c, 0, 0, W, H);
      // 舞うものは両脇だけ。まん中に出すと敵の弾とまぎれる
      for (let i = 0; i < 16; i++) { const t = (f * (0.0022 + h2(i, 11) * 0.0016) + h2(i, 13)) % 1, s = 1 + h2(i, 17) * 0.8; g.save(); g.globalAlpha = k * 0.75 * S(t * Math.PI); const sx = h2(i, 19) * W * 0.13 + S(f * 0.012 + i) * 6; g.translate(i % 2 ? W - sx : sx, H * 1.04 - t * H * 0.95); g.scale(s, s); DRAW[m](g, t, c); g.restore(); }
      g.restore();
    },
  };
}
