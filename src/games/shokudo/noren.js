// noren.js — 膳と膳のあいだの幕あい。大きなのれんが下り、染めぬいた空の日が次の膳の時まで移り、こよみが皿を抱えて前を走り、ひよこが追う。
// 次の膳が始まると、のれんが上がる。待ちの長さ（130 こま）は決まりの側のまま
import { VW, VH } from './data.js';
import { body, stroke, oval, rr, poly, glow, puff, shadow, clamp01, smooth } from '../../core/art.js';
import { newHero, drawHero } from '../../hero.js';
import { PIYO } from './piyo.js';
const S = Math.sin, DOWN0 = 40, DOWN = 70, RUN0 = 64, RUN = 66; export const UP = 26; // DOWN0〜DOWN 下りる・RUN0 から走る・UP 上がる長さ
// 時ごとの色: 空の上・下、山、里の屋根、地面
const SKY = [['#ffcf8e', '#ffeccb', '#d99a70', '#8a5a4c', '#c98f5e'], ['#5fb4e6', '#d2f0f6', '#7cbf90', '#3f6a78', '#b99a68'], ['#2c2560', '#e8806c', '#4a3468', '#2a1f48', '#5a4058']];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lerp = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join()})`; };
const N = 5, W = VW / N, LONG = VH + 6;
export function createNoren(g) {
  let w = 0, up = 0, at = 0, H = newHero(), pic = null, pf = -1, last = -1;
  // のれんに染めぬいた景色（一枚に描いてから、布ごとに切って垂らす）
  function scene(q, k, f) {
    const a = SKY[at], b = SKY[Math.min(2, at + 1)], c = i => lerp(a[i], b[i], k), G = q.createLinearGradient(0, 0, 0, 200); G.addColorStop(0, c(0)); G.addColorStop(1, c(1)); q.fillStyle = G; q.fillRect(0, 0, VW, VH + 8);
    const v = (at + k) / 2, x = 46 + v * 388, y = 176 - S(0.3 + v * 2.55) * 142, sun = lerp(at ? '#fff6c8' : '#fff0c0', at ? '#ff7a4c' : '#fff6c8', k);
    q.save(); q.translate(x, y); q.rotate(f * 0.004); const R = q.createRadialGradient(0, 0, 18, 0, 0, 96); R.addColorStop(0, 'rgba(255,246,210,0.55)'); R.addColorStop(1, 'rgba(255,246,210,0)'); q.fillStyle = R; for (let i = 0; i < 16; i++) { q.rotate(0.3927); poly(q, [-2, -20, 2, -20, i % 2 ? 6 : 10, i % 2 ? -70 : -96, i % 2 ? -6 : -10, i % 2 ? -70 : -96]); q.fill(); } q.restore();
    for (const [r, o] of [[27, 0.22], [22, 0.35]]) { oval(q, x, y, r); q.fillStyle = `rgba(255,250,226,${o})`; q.fill(); } oval(q, x, y, 17); q.fillStyle = sun; q.fill(); stroke(q, '#fffaf0', 1.6);
    if (at === 1 && k > 0.35) { const n = (k - 0.35) / 0.65; for (let i = 0; i < 22; i++) { q.globalAlpha = n * (0.5 + 0.5 * S(f * 0.1 + i)); oval(q, (i * 97) % VW, 10 + (i * 53) % 84, 0.9); q.fillStyle = '#fff4d0'; q.fill(); } q.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const cx = ((i * 118 + f * 0.5 + 40) % 580) - 50; puff(q, cx, 34 + (i * 37) % 60, 30, '#ffffff', at === 1 ? 0.5 * (1 - k) + 0.12 : 0.5, i % 3, 13); }
    for (const [h, y0, m] of [[34, 176, 0.75], [22, 194, 1]]) { q.beginPath(); q.moveTo(0, VH + 8); q.lineTo(0, y0); for (let i = 0; i <= 8; i++) q.quadraticCurveTo(i * 60 + 30, y0 - h * (0.6 + 0.5 * S(i * 2.3 + h)), i * 60 + 60, y0); q.lineTo(VW, VH + 8); q.closePath(); q.globalAlpha = m; q.fillStyle = c(2); q.fill(); q.globalAlpha = 1; }
    // 里の家並み: 瓦の屋根・二階家・木・塔。日が落ちると窓に灯がともる
    const lit = at === 1 ? clamp01((k - 0.4) * 3) : 0, wall = c(3), roof = lerp('#241a30', b[3], at === 1 ? 1 - k * 0.5 : 0.55), win = lit ? `rgba(255,214,120,${lit})` : 'rgba(255,255,255,0.22)';
    const house = (hx, wd, hh) => { q.fillStyle = wall; q.fillRect(hx, 212 - hh, wd, hh); poly(q, [hx - 7, 213 - hh, hx + 5, 202 - hh, hx + wd - 5, 202 - hh, hx + wd + 7, 213 - hh]); q.fillStyle = roof; q.fill(); q.beginPath(); q.moveTo(hx + 4, 202 - hh); q.lineTo(hx + wd - 4, 202 - hh); stroke(q, 'rgba(255,255,255,0.4)', 1.6); q.strokeStyle = 'rgba(255,255,255,0.13)'; q.lineWidth = 0.7; for (let j = 1; j < wd / 6; j++) { q.beginPath(); q.moveTo(hx + j * 6, 203 - hh); q.lineTo(hx + j * 6 + (j * 6 - wd / 2) * 0.24, 212 - hh); q.stroke(); } for (let j = 0; j < Math.floor(wd / 13); j++) { q.fillStyle = win; q.fillRect(hx + 5 + j * 13, 218 - hh, 7, 6); q.strokeStyle = 'rgba(30,16,30,0.35)'; q.beginPath(); q.moveTo(hx + 8.5 + j * 13, 218 - hh); q.lineTo(hx + 8.5 + j * 13, 224 - hh); q.stroke(); } };
    const tree = (x0, r) => { q.fillStyle = roof; q.fillRect(x0 - 1.4, 212 - r, 2.8, r); for (const [dx, dy, z] of [[0, -1.7, 1], [-0.7, -1.1, 0.75], [0.7, -1.1, 0.75]]) { oval(q, x0 + dx * r, 212 + dy * r, r * z); q.fillStyle = c(2); q.fill(); stroke(q, 'rgba(255,255,255,0.2)', 0.8); } };
    for (const [x0, r] of [[62, 11], [140, 9], [212, 13], [330, 10], [405, 12], [470, 9]]) tree(x0, r); for (const [hx, wd, hh] of [[6, 40, 20], [78, 48, 17], [152, 44, 26], [232, 34, 16], [346, 46, 22], [422, 38, 17]]) house(hx, wd, hh);
    for (let i = 0; i < 4; i++) { const z = 1 - i * 0.17, y0 = 212 - i * 17; q.fillStyle = wall; q.fillRect(300 - 11 * z, y0 - 15, 22 * z, 15); q.fillStyle = win; q.fillRect(297, y0 - 9, 6, 6); q.beginPath(); q.moveTo(300 - 21 * z, y0 - 11); q.quadraticCurveTo(300 - 12 * z, y0 - 15, 300 - 9 * z, y0 - 20); q.lineTo(300 + 9 * z, y0 - 20); q.quadraticCurveTo(300 + 12 * z, y0 - 15, 300 + 21 * z, y0 - 11); q.closePath(); q.fillStyle = roof; q.fill(); stroke(q, 'rgba(255,255,255,0.22)', 0.8); } q.beginPath(); q.moveTo(300, 142); q.lineTo(300, 124); stroke(q, roof, 2);
    q.fillStyle = c(4); q.fillRect(0, 210, VW, 70); q.save(); q.beginPath(); q.rect(0, 210, VW, 70); q.clip(); for (let r = 0; r < 7; r++) for (let i = -1; i < 21; i++) { const X = i * 24 + (r % 2) * 12, Y = 222 + r * 10; for (const z of [12, 8, 4]) { q.beginPath(); q.arc(X, Y, z, Math.PI, 6.2832); if (z === 12) { q.fillStyle = c(4); q.fill(); } q.strokeStyle = 'rgba(255,255,255,0.26)'; q.lineWidth = 0.9; q.stroke(); } } q.restore(); q.fillStyle = 'rgba(255,255,255,0.35)'; q.fillRect(0, 210, VW, 1.2);
  }
  function cook(f) { const u = (w - RUN0) / RUN; if (up || u <= 0 || u >= 1.1) return; const x = -40 + 570 * u, y = 226, bob = Math.abs(S(f * 0.34)) * 1.4; shadow(g, x, y, 13, 3.4, 0.4); drawHero(g, H, { x, y, scale: 1.5, f, cx: 1, sy: 0.25, run: true, pace: 1.7, staff: false, pose: 'carry', arts: {}, happy: true });
    for (let i = 0; i < 6; i++) { const py = y - 10 - i * 3 - bob, px = x + 22 + S(f * 0.3 + i * 0.7) * i * 0.35; oval(g, px, py, 8.4, 2.7); body(g, i % 2 ? '#e8f0f8' : '#fffdf6', py - 3, py + 3, { lw: 0.8 }); } for (let i = 0; i < 3; i++) { const px = x - 34 - i * 17, ph = f * 0.55 + i * 1.3; g.save(); g.translate(px, y + 1); g.scale(1.35, 1.35); PIYO(g, 1, { i, f, w: ph, run: 1, hop: Math.abs(S(ph)) * 3, flap: true, hat: i === 2 }); g.restore(); } }
  return {
    get on() { return w > DOWN0 || up > 0; }, get shut() { return up ? 0 : clamp01((w - DOWN0) / (DOWN - DOWN0)); }, clear() { w = up = 0; },
    hold(meal, t) { if (t === 1) H = newHero(); at = meal; w = t; up = 0; }, lift() { if (w > DOWN0) up = UP; w = 0; },
    draw(f) {
      if (up && f !== last) { last = f; up--; } if (!(w > DOWN0) && !up) return; const n = up ? up : w, k = up ? smooth(0, 1, up / UP) : clamp01((w - DOWN0) / (DOWN - DOWN0)), e = up ? k : 1 - (1 - k) ** 3, day = up ? 1 : smooth(0, 1, (w - DOWN + 4) / 48), F = up ? f + 500 : w;
      if (!pic) pic = document.createElement('canvas'); if (!pic.width || pic.width !== VW * 2) { pic.width = VW * 2; pic.height = (VH + 8) * 2; } if (pf !== n) { const q = pic.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.globalAlpha = 1; scene(q, day, F); pf = n; }
      const Y = -LONG * (1 - e); g.save(); g.fillStyle = `rgba(20,10,16,${0.4 * e})`; g.fillRect(0, 0, VW, VH);
      for (let i = 0; i < N; i++) { const x = i * W, sw = S(F * 0.09 + i * 0.8) * (3 + 9 * (1 - e)), y = Y - Math.abs(S(i * 1.7)) * 16 * (1 - e); g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W, y); g.lineTo(x + W + sw * 0.2, y + LONG); g.quadraticCurveTo(x + W / 2 + sw, y + LONG + 7, x + sw * 0.2, y + LONG); g.closePath(); g.clip(); g.drawImage(pic, x * 2, 0, W * 2, (VH + 8) * 2, x, y, W, VH + 8);
        const L = g.createLinearGradient(x, 0, x + W, 0); for (const [a, c] of [[0, 'rgba(30,14,30,0.42)'], [0.07, 'rgba(30,14,30,0.05)'], [0.3, 'rgba(255,255,255,0.13)'], [0.52, 'rgba(30,14,30,0.1)'], [0.76, 'rgba(255,255,255,0.1)'], [0.94, 'rgba(30,14,30,0.07)'], [1, 'rgba(30,14,30,0.42)']]) L.addColorStop(a, c); g.fillStyle = L; g.fillRect(x - 12, y, W + 24, LONG + 10); g.restore(); }
      const top = Y < -LONG + 12 ? Y + LONG - 12 : 0; rr(g, -6, top - 2, VW + 12, 7, 3); body(g, '#b88a4a', top - 2, top + 5, { hi: 0.4, lw: 0.9 }); for (let i = 0; i < N * 3; i++) { rr(g, i * W / 3 + 12, top - 3, 9, 10, 1.5); body(g, '#f6ecd8', top - 3, top + 7, { lw: 0.6 }); }
      g.restore(); cook(F);
    },
  };
}
