// props.js — 坑道のつらら石と壺。原点は足もと（つららは先）のまん中。描くだけで、遊びには関わらない
//  つらら石 = 場所ごとの石（苔・水晶・焼け石・もみじ岩…）で、先から水が垂れる / 揺れるとひびが走って粉が落ちる / 落ちると天井に根が残る
//  壺 = 炎の口の深鉢・紙ぶたの丸壺・釉のたれた徳利の三つ。ときどき中の光がカタッと鳴る / 割れると、かけらが飛び、底が残る
import { withRim } from '../../core/rim.js';
import { lite, dark, glow, poly, rr, oval, body, stroke, puff, h2 } from '../../core/art.js';
const S = Math.sin, TAU = 6.2832, cl = v => Math.max(0, Math.min(1, v));
const line = (g, c, w, p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); stroke(g, c, w); };
const STONE = { moss: '#7c8078', crystal: '#5f8cd0', forge: '#7a5648', abyss: '#5c5480', dawn: '#8a7080', momiji: '#8c7470' };

// 一本のつらら。x0 は根もと、w は幅、len は長さ。段のついた輪郭
function spike(g, x, y, w, len, col, seed, L) {
  const n = 5, l = [], r = []; for (let i = 0; i <= n; i++) { const k = i / n, q = w * (1 - k) ** 0.82, j = i && i < n ? (h2(seed, i, 1) - 0.5) * 0.9 : 0; l.push([x - q + j, y + k * len]); r.push([x + q * 0.96 + (i && i < n ? (h2(seed, i, 2) - 0.5) * 0.9 : 0), y + k * len]); }
  g.beginPath(); g.moveTo(...l[0]); for (let i = 1; i <= n; i++) g.quadraticCurveTo(l[i - 1][0] + 0.5, l[i][1] - len / n * 0.3, ...l[i]); for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo(r[i][0] - 0.5, r[i + 1][1] - len / n * 0.7, ...r[i]); g.closePath(); body(g, col, y, y + len, { hi: 0.42, lo: 0.42, lw: 0.65, ...L });
}
export function drawRock(g, e, f, sd, C, L, white, th, nm) {
  const st = e.state | 0, c = STONE[nm] || STONE.moss, top = -e.h, u = Math.round(sd), gem = nm === 'crystal' || nm === 'abyss'; if (st < 2) e.ry0 = e.y;
  const k = st === 1 ? cl(1 - e.t / 18) : 0;
  // 天井に残った根
  if (st === 2 && !white) { const dy = (e.ry0 ?? e.y) - e.y; g.save(); g.translate(0, dy); poly(g, [-6.4, top, 6.4, top, 4.8, top + 2.6, 3.2, top + 1.6, 1.4, top + 3.8, -0.8, top + 1.9, -2.6, top + 3.4, -4.6, top + 1.8]); body(g, dark(c, 0.18), top, top + 4, { lw: 0.6 }); g.restore(); for (let i = 0; i < 3; i++) { const x = (i - 1) * 3; line(g, `rgba(236,240,255,${0.16 + 0.05 * Math.min(6, e.vy || 0)})`, 0.8, [x, top - 3 - i % 2 * 3, x, top - 6 - (e.vy || 0) * 3]); } }
  g.save(); if (st === 2) g.scale(1 - 0.02 * Math.min(6, e.vy || 0), 1 + 0.03 * Math.min(6, e.vy || 0));
  withRim(g, 0, -8, 14, g => {
    spike(g, -4.4, top, 2.2, 6.4 + h2(u, 3) * 1.6, C(dark(c, 0.16)), u + 5, L); spike(g, 4.7, top, 1.9, 4.8 + h2(u, 4) * 1.8, C(dark(c, 0.2)), u + 9, L); spike(g, 0, top, 5, 14, C(c), u, L);
    if (!white) {
      g.save(); poly(g, [-3.8, top + 0.6, -1.2, top + 0.6, -0.5, top + 8, -0.4, -1.4, -2, top + 7]); g.fillStyle = gem ? 'rgba(255,255,255,0.42)' : 'rgba(255,250,235,0.26)'; g.fill(); poly(g, [2.2, top + 0.6, 4.4, top + 0.6, 2.4, top + 7, 0.6, -2.4]); g.fillStyle = 'rgba(14,10,28,0.26)'; g.fill();
      if (gem) { line(g, 'rgba(255,255,255,0.75)', 0.4, [-1.2, top + 0.8, -0.4, top + 8, 0, -1]); glow(g, -1, top + 5, 5, nm === 'crystal' ? '#a8dcff' : '#8affea', 0.5 + 0.2 * S(f * 0.05 + u)); }
      else for (let i = 0; i < 4; i++) { const y = top + 2.6 + i * 2.3, w = 4 * (1 - (y - top) / 14) ** 0.8; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 1.1, w * 0.9, y - 0.2); stroke(g, 'rgba(24,18,34,0.34)', 0.45); }
      g.restore();
      if (k > 0) { line(g, '#1c1626', 0.5 + k * 0.5, [-3.4, top + 1.6, -1.6, top + 2.8, -0.6, top + 1.7, 1.2, top + 3.2, 2.4, top + 2, 3.8, top + 2.7].slice(0, 4 + 2 * Math.ceil(k * 4))); if (k > 0.4) line(g, '#1c1626', 0.6, [1.2, top + 3.2, 0.6, top + 5.4, 1.4, top + 7]); }
    }
    // 根もとの苔・霜・灰
    g.beginPath(); g.moveTo(-6.6, top - 0.6); g.lineTo(-6.8, top + 0.8); for (let i = 0; i < 9; i++) { const x = -6.8 + i * 1.5, h = 0.6 + h2(u, i, 6) * (i % 3 === 1 ? 3.4 : 1.4); g.quadraticCurveTo(x + 0.1, top + 0.8 + h, x + 0.7, top + 0.8 + h); g.quadraticCurveTo(x + 1.2, top + 0.8 + h, x + 1.5, top + 0.9); } g.lineTo(6.6, top - 0.6); g.closePath(); body(g, C(th.top), top - 0.6, top + 3.6, { hi: 0.35, lo: 0.5, lw: 0.5, ...L }); if (!white) for (let i = 0; i < 6; i++) { const x = -5.4 + i * 2.1 + h2(u, i, 8) * 0.8; line(g, th.top2, 0.45, [x, top + 0.2, x + 0.2, top + 1 + h2(u, i, 9)]); }
  });
  g.restore(); if (white) return;
  if (st === 0) { const t = (f + u * 13) % 150; if (t < 60) { oval(g, 0, 0.4, 0.35 + t / 110, 0.45 + t / 90); g.fillStyle = nm === 'forge' ? '#ffb050' : 'rgba(190,232,255,0.9)'; g.fill(); } else if (t < 84) { const q = t - 60; oval(g, 0, 0.6 + q * q * 0.11, 0.5, 1); g.fillStyle = nm === 'forge' ? '#ffb050' : `rgba(190,232,255,${0.9 - q / 40})`; g.fill(); } }
  else if (st === 1) for (let i = 0; i < 5; i++) { const q = ((18 - e.t) / 14 + i / 5) % 1; puff(g, (h2(i, u, 2) - 0.5) * 11, top + 2 + q * 16, 1.2 + q * 1.8, lite(c, 0.3), 0.6 * (1 - q), i % 3); }
}

const CLAY = ['#b4683a', '#c89058', '#6c8a80'];
export const jarKind = (x, y) => Math.floor(h2(x | 0, y | 0, 9) * 3) % 3;
export function drawJar(g, e, f, sd, C, L, white, th) {
  const v = jarKind(e.sx || 0, e.sy || 0), c = CLAY[v], u = Math.round(sd), beat = (f + u * 37) % 190, rat = beat < 16 ? S(beat * 1.6) * 0.09 * (1 - beat / 16) : 0;
  g.save(); g.rotate(rat);
  withRim(g, 0, -7, 14, g => {
    if (v === 0) { // 炎の口の深鉢
      g.beginPath(); g.moveTo(-2.6, 0); g.bezierCurveTo(-3.6, -3.4, -6.2, -5, -5.4, -9); g.lineTo(-6.6, -10.4); g.lineTo(-6.2, -14); g.quadraticCurveTo(-5, -11.6, -3.8, -12); g.quadraticCurveTo(-3.6, -14.6, -1.6, -15.2); g.quadraticCurveTo(-1.8, -12.6, 0, -12.2); g.quadraticCurveTo(1.8, -12.6, 1.6, -15.2); g.quadraticCurveTo(3.6, -14.6, 3.8, -12); g.quadraticCurveTo(5, -11.6, 6.2, -14); g.lineTo(6.6, -10.4); g.lineTo(5.4, -9); g.bezierCurveTo(6.2, -5, 3.6, -3.4, 2.6, 0); g.closePath(); body(g, C(c), -15, 0, { hi: 0.42, lo: 0.5, lw: 0.7, ...L }); if (white) return;
      for (const q of [-1, 1]) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.62, r = 0.16 * i * 0.62; g[i ? 'lineTo' : 'moveTo'](q * 2.7 + Math.cos(a) * r * q * 1.5, -6.8 + S(a) * r * 1.5); } stroke(g, '#6a3016', 0.9); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.62, r = 0.16 * i * 0.62; g[i ? 'lineTo' : 'moveTo'](q * 2.7 + Math.cos(a) * r * q * 1.5 - 0.25, -7.1 + S(a) * r * 1.5); } stroke(g, '#eeb47c', 0.4); }
      g.beginPath(); g.moveTo(-5.6, -10); g.quadraticCurveTo(0, -8.8, 5.6, -10); stroke(g, '#6a3016', 0.7); for (let i = 0; i < 7; i++) line(g, 'rgba(90,38,18,0.75)', 0.45, [-2.8 + i * 0.94, -3.2, -2.3 + i * 0.78, -0.8]);
    } else if (v === 1) { // 紙ぶたの丸壺
      g.beginPath(); g.moveTo(-3, 0); g.bezierCurveTo(-8, -2.2, -7.4, -9, -3.2, -9.9); g.lineTo(3.2, -9.9); g.bezierCurveTo(7.4, -9, 8, -2.2, 3, 0); g.closePath(); body(g, C(c), -10, 0, { hi: 0.45, lo: 0.48, lw: 0.7, ...L });
      if (!white) { g.save(); g.clip(); for (const [y, w, k] of [[-3.4, 1.5, '#38588e'], [-6.6, 0.6, '#38588e']]) { g.beginPath(); for (let i = -4; i <= 4; i++) { g.moveTo(i * 2.2 - 1.1, y); g.quadraticCurveTo(i * 2.2, y - 2, i * 2.2 + 1.1, y); } stroke(g, k, w * 0.6); } line(g, 'rgba(56,88,142,0.9)', 0.6, [-8, -2.2, 8, -2.2]); g.restore(); }
      g.beginPath(); g.moveTo(-4.8, -8.6); g.lineTo(-3.8, -12); g.quadraticCurveTo(0, -13.6, 3.8, -12); g.lineTo(4.9, -8.5); g.lineTo(3.4, -9.3); g.lineTo(2, -8.3); g.lineTo(0.4, -9.2); g.lineTo(-1.4, -8.3); g.lineTo(-3, -9.3); g.closePath(); body(g, C('#f4ead0'), -13, -8.4, { hi: 0.3, lo: 0.26, lw: 0.6, ...L }); if (white) return; line(g, '#a8281e', 1.3, [-4, -10.5, 4, -10.5]); line(g, '#ef5a44', 0.6, [-3.8, -10.7, 3.8, -10.7]); g.save(); g.translate(1.4, -10.4); g.rotate(rat * 3 + S(f * 0.05 + u) * 0.08); line(g, '#d8402e', 0.7, [0, 0, -0.9, 3]); line(g, '#d8402e', 0.7, [0, 0, 1, 2.6]); g.restore();
    } else { // 釉のたれた徳利
      const P = () => { g.beginPath(); g.moveTo(-3.4, 0); g.bezierCurveTo(-7, -1.4, -6.4, -7, -3, -8.4); g.quadraticCurveTo(-1.9, -9.6, -2.1, -12.2); g.lineTo(-3.2, -13.6); g.lineTo(3.2, -13.6); g.lineTo(2.1, -12.2); g.quadraticCurveTo(1.9, -9.6, 3, -8.4); g.bezierCurveTo(6.4, -7, 7, -1.4, 3.4, 0); g.closePath(); }; P(); body(g, C('#a88864'), -13.6, 0, { hi: 0.4, lo: 0.5, lw: 0.7, ...L }); if (white) return; g.save(); P(); g.clip(); g.beginPath(); g.moveTo(-8, -15); g.lineTo(8, -15); g.lineTo(8, -5); for (let i = 0; i < 6; i++) { const x = 6.4 - i * 2.4, d = h2(u, i, 5) * 3.4; g.quadraticCurveTo(x - 0.1, -4 + d, x - 1.2, -4 + d); g.quadraticCurveTo(x - 2.2, -4 + d, x - 2.4, -6); } g.lineTo(-8, -6); g.closePath(); body(g, c, -14, -1, { hi: 0.5, lo: 0.3, lw: 0.5 }); g.restore(); P(); stroke(g, '#2a2230', 0.7); line(g, '#c8a860', 1, [-2.1, -10.6, 2.1, -10.6]); line(g, '#7a5a28', 0.35, [-2.1, -10.2, 2.1, -10.2]);
    }
    g.fillStyle = 'rgba(255,255,255,0.5)'; oval(g, -3.6, -6, 0.75, 2, 0.28); g.fill();
  });
  g.restore(); if (white) return; for (let i = 0; i < 5; i++) { const q = i < 3 ? -1 : 1, x = q * (3.4 + (i % 3) * 1.1), h = 1.6 + h2(u, i, 3) * 1.6, sw = q * 0.7 + S(f * 0.04 + i) * 0.3; g.beginPath(); g.moveTo(x - 0.45, 0.2); g.quadraticCurveTo(x, -h * 0.6, x + sw, -h); g.quadraticCurveTo(x + 0.5, -h * 0.5, x + 0.5, 0.2); g.closePath(); g.fillStyle = i % 2 ? th.top2 : th.top; g.fill(); }
  if (beat < 26) for (let i = 0; i < 3; i++) { const q = cl(beat / 26 - i * 0.12), a = i * 2.1 + u; if (q > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, S(a) * 3 * (1 + q), -14 - q * 6, 1.8 * (1 - q) + 0.6, '#ffe08a', 0.9 * (1 - q)); g.restore(); } }
}
// 割れたあとに残る底と、ころがるかけら
export function drawShards(g, x, by, sx, sy) { const v = jarKind(sx, sy), c = CLAY[v]; g.save(); g.translate(x, by); poly(g, [-3.6, 0, -5, -2.4, -3.4, -3.6, -2.2, -2.2, -0.4, -4, 1, -2.3, 2.8, -3.2, 4.6, -1.8, 3.6, 0]); body(g, dark(c, 0.12), -4, 0, { lw: 0.6 }); g.beginPath(); g.moveTo(-3.2, -2.2); g.lineTo(3, -1.9); stroke(g, 'rgba(30,14,20,0.55)', 0.9); for (const [q, r, z] of [[-7.6, 0.3, 1.5], [6.8, -0.4, 1.7], [9.2, 0.2, 1]]) { g.save(); g.translate(q + h2(sx, q | 0, 2), -0.7 * z); g.rotate(r); poly(g, [-z, z * 0.6, -z * 0.5, -z * 0.6, z * 0.7, -z * 0.4, z, z * 0.6]); body(g, c, -z, z, { lw: 0.45 }); g.restore(); } g.restore(); }
// 割れた瞬間のかけら（render.js の粒に渡す）
export function shardParts(e, P, nm) { const c = e.type === 'rock' ? STONE[nm] || STONE.moss : CLAY[jarKind(e.sx || 0, e.sy || 0)]; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + h2(i, e.sx | 0) * 0.5, sp = 1.1 + h2(i, 2) * 1.7; P({ x: e.x + e.w / 2 + Math.cos(a) * 3, y: e.y + e.h / 2 + S(a) * 4, vx: Math.cos(a) * sp, vy: S(a) * sp * 0.7 - 1.6, g: 0.17, life: 26 + i % 4 * 5, color: i % 4 === 3 ? dark(c, 0.35) : i % 4 === 1 ? lite(c, 0.25) : c, size: 3 + h2(i, 5) * 2.2 }); } }
void rr;
