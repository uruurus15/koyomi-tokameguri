// wormview.js — 底の大ミミズ（小鐘の間の主）。登場の絵（portraits2.js の worm）と同じ姿を盤面で動かす
// 技ごとの動き: 予告 = 壁や床に穴があき、歯の輪が回ってのぞく / 突進 = 体をしごいて進み、口をかみ合わせる / 突き上げ = 口を花のように開いて伸び、てっぺんで閉じて身をひるがえす / ひるみ = 口をすぼめて縮み、身をよじって沈む
import { T } from './data.js';
import { css, lite, dark, glow, poly, blob, oval, body, stroke, h2 } from '../../core/art.js';
const S = Math.sin, C = Math.cos, TAU = 6.2832, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = (a, b, k) => a + Math.atan2(S(b - a), C(b - a)) * k;
const GEM = ['#5ad8c0', '#ffb03a', '#c08aff'];
const fill = (g, c) => { g.fillStyle = c; g.fill(); };
// 歯の輪のある口。横から見た長円（w:h）で、o = 開き（0 すぼめる 〜 1 大口）、spin = 歯の回り
function maw(g, w, h, o, spin, f, hot) {
  const W = w * (0.45 + 0.55 * o), HH = h * (0.3 + 0.7 * o); oval(g, 0, 0, W, HH); fill(g, '#2c0614'); stroke(g, '#4a1024', 0.9);
  if (o < 0.2) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.beginPath(); g.moveTo(C(a) * W * 0.3, S(a) * HH * 0.3); g.lineTo(C(a) * W * 1.5, S(a) * HH * 1.5); stroke(g, 'rgba(90,20,44,0.8)', 0.7); } return; }
  g.save(); g.scale(W / HH, 1); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, HH * 0.85, hot ? '#ff7a30' : '#ff4a2a', 0.75 * o + 0.1 * S(f * 0.3)); g.restore();
  for (const [n, r0, r1, c, d] of [[13, 1, 0.56, '#f8f0dc', 1], [9, 0.66, 0.34, '#dccaa8', -1.4]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + spin * d, q = 0.2; poly(g, [C(a - q) * HH * r0, S(a - q) * HH * r0, C(a + d * 0.12) * HH * r1, S(a + d * 0.12) * HH * r1, C(a + q) * HH * r0, S(a + q) * HH * r0]); fill(g, c); stroke(g, 'rgba(80,24,30,0.65)', 0.35); }
  g.restore();
}
// 穴: 土のめくれた口。d = 穴の向き（中から外へ）
function hole(g, x, y, a, k, sd) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(a); const w = 5 * k, h = 15.5 * k; g.save(); g.globalAlpha *= 0.85; const Q = []; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, r = 1.16 + h2(i, sd) * 0.2; Q.push(C(t) * w * r, S(t) * h * r); } blob(g, Q); fill(g, '#6a4a34'); g.restore(); oval(g, 0, 0, w, h); fill(g, '#12060a');
  for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + 0.2, r = 1.7 + h2(i, sd + 2) * 1.6; g.save(); g.translate(C(t) * w * 1.15, S(t) * h * 1.08); g.rotate(h2(i, sd + 4) * 6); poly(g, [-r, r * 0.4, -r * 0.4, -r * 0.8, r * 0.7, -r * 0.6, r, r * 0.3, 0, r * 0.8]); body(g, i % 2 ? '#8a6a50' : '#74563e', -r, r, { hi: 0.35, lw: 0.5 }); g.restore(); } g.restore();
}
export function createWorm() {
  let va = 0, on = false, o = 0.6, spin = 0, last = -1;
  return function draw(g, s, ox, oy, f) {
    const b = s.boss, q = s.hall; if (!b || !q || b.st === 'wait') { on = false; return; } const L = q.c0 * T, R = (q.c1 + 1) * T, F = (q.r1 + 1) * T, hot = s.shell < s.shellMax / 2, tick = last !== f; last = f;
    g.save(); g.beginPath(); g.rect(L - ox - 3, q.r0 * T - oy - 3, R - L + 6, F - q.r0 * T + 5); g.clip(); g.translate(-ox, -oy);
    const up = b.kind === 'up', a0 = Math.atan2(b.dir[1], b.dir[0]);
    if (b.st === 'tell') { // 穴がひらき、奥で歯の輪が回る。飛び出す寸前にいちど引っこむ
      const T0 = Math.max(20, s.st.worm.tell), k = clamp(1 - b.t / T0, 0, 1), e = clamp(k * 1.6, 0, 1), back = clamp((k - 0.82) / 0.18, 0, 1), j = S(f * 1.3) * 0.7 * e; hole(g, b.tx + b.dir[0] * 1.5, b.ty + b.dir[1] * 1.5 + (up ? 0 : j), a0, e * (1 + 0.05 * S(f * 0.5)), b.n || 1);
      if (e > 0.4) { spin += tick ? 0.05 + k * 0.16 : 0; g.save(); g.translate(b.tx + b.dir[0] * (2.4 - back * 3), b.ty + b.dir[1] * (2.4 - back * 3)); g.rotate(a0); g.globalAlpha = clamp((e - 0.4) * 2.4, 0, 1) * (1 - back * 0.35); maw(g, 4.2, 12.4, 0.35 + 0.4 * k, spin, f, hot); g.restore(); }
      g.restore(); va = a0; on = true; o = 0.8; return;
    }
    if (!on) { va = a0; on = true; }
    const flee = b.st === 'flee', apex = up && b.st === 'rush' ? clamp(1 - Math.abs(b.vy) / 1.7, 0, 1) : 0;
    if (tick) { va = turn(va, flee ? Math.PI / 2 : a0, up ? 0.13 : flee ? 0.12 : 0.4); const want = flee ? 0 : up ? (b.vy < -0.6 ? 1 : 0.12) : 0.72 + 0.28 * S(f * 0.34); o += (want - o) * (flee ? 0.4 : 0.2); spin += flee ? 0 : up ? 0.1 : 0.19; }
    if (b.st === 'rush' && b.tx !== undefined) hole(g, b.tx + b.dir[0] * (up ? 0 : 1.5), b.ty, up ? -Math.PI / 2 : a0, 1, b.n || 1); if (b.st === 'rush' && !up && (b.dir[0] > 0 ? b.x > R - 16 : b.x < L + 16)) hole(g, b.dir[0] > 0 ? R - 1.5 : L + 1.5, b.y, a0 + Math.PI, 1, (b.n || 1) + 9);
    // 体の節: 後ろから。しごく波が頭から尾へ流れ、ひるむと縮んでよじれる
    const Z = [{ x: b.x, y: b.y }, ...b.segs], n = Z.length, P = Z.map((z, i) => { const p = Z[Math.max(0, i - 1)], m = Z[Math.min(n - 1, i + 1)], dx = p.x - m.x, dy = p.y - m.y, a = dx || dy ? Math.atan2(dy, dx) : va, w = flee ? S(f * 0.7 - i * 0.9) * 2.6 : up ? S(f * 0.16 - i * 0.55) * 1.5 * Math.min(1, i / 4) : S(f * 0.24 - i * 0.7) * (b.kind === 'high' ? 2 : 1) * Math.min(1, i / 4); return { x: z.x - S(a) * w, y: z.y + C(a) * w, a: i === 0 ? va : a, r: (12.6 - i * 0.62) * (1 + (flee ? 0.16 : 0.09) * S(f * (flee ? 0.6 : 0.36) + i * 0.95)) }; });
    // 下地のふち取り（暗い部屋でも形が読めるように）
    for (let i = n - 1; i > 0; i--) { g.save(); g.translate(P[i].x, P[i].y); g.rotate(P[i].a); oval(g, 0, 0, 6.6, P[i].r); stroke(g, hot ? 'rgb(214,120,76)' : 'rgb(214,150,160)', 3.6); g.restore(); }
    for (let i = n - 1; i > 0; i--) {
      const z = P[i], r = z.r, fl = C(z.a) < 0 ? -1 : 1, band = i % 5 === 3, c = band ? '#eaa090' : i % 2 ? '#a04460' : '#b85a74'; g.save(); g.translate(z.x, z.y); g.rotate(z.a); g.scale(1, fl);
      if (i % 3 === 1) for (const d of [-1, 1]) { const y = d * r * 0.86, h = 5.4 + (d < 0 ? 1.4 : 0) + S(f * 0.3 + i) * 0.7; poly(g, [2.6, y, -3.4 - h * 0.4, y + d * h, -3, y]); body(g, '#e8d8b8', Math.min(y, y + d * h), Math.max(y, y + d * h), { hi: 0.5, lw: 0.65 }); }
      oval(g, 0, 0, 6.6, r); const q2 = g.createLinearGradient(0, -r, 0, r); q2.addColorStop(0, lite(c, 0.5)); q2.addColorStop(0.32, css(c)); q2.addColorStop(1, dark(c, 0.55)); g.fillStyle = q2; g.fill(); stroke(g, '#40101f', 1);
      g.beginPath(); g.ellipse(-1.6, 0, 4.4, r * 0.86, 0, 1.9, 4.4); stroke(g, 'rgba(70,14,36,0.45)', 0.8); oval(g, 1, -r * 0.62, 2.3, r * 0.14); fill(g, 'rgba(255,232,228,0.6)');
      if (hot && i % 2 === 0) { g.beginPath(); g.moveTo(0, -r * 0.3); g.lineTo(-1.6, 0); g.lineTo(1, r * 0.25); g.lineTo(-0.6, r * 0.6); stroke(g, `rgba(255,150,70,${0.55 + 0.35 * S(f * 0.2 + i)})`, 0.8); }
      if (i === 2 || i === 5 || i === 8) { const k = GEM[(i - 2) / 3], y = -r * 0.8; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, y - 3, 9, k, 0.5 + 0.2 * S(f * 0.1 + i)); g.restore(); for (const [x, h, w, t] of [[-2.6, 5, 1.5, -0.35], [2.2, 5.6, 1.6, 0.3], [0, 8.6, 2, -0.04]]) { g.save(); g.translate(x, y + 1); g.rotate(t); poly(g, [-w, 0, -w, -h * 0.65, 0, -h, w, -h * 0.65, w, 0]); body(g, k, -h, 0, { hi: 0.6, lo: 0.3, lw: 0.55 }); g.beginPath(); g.moveTo(-w * 0.35, -0.6); g.lineTo(-w * 0.35, -h * 0.66); stroke(g, 'rgba(255,255,255,0.75)', 0.45); g.restore(); } }
      g.restore();
    }
    // 頭: 前へひらくラッパ形の襟と、いぼのついた唇
    { const z = P[0], fl = C(z.a) < 0 ? -1 : 1, H = 13.4 * (0.74 + 0.34 * o), sh = flee ? S(f * 1.6) * 0.9 : 0; g.save(); g.translate(z.x, z.y + sh); g.rotate(z.a); g.scale(1, fl); const Lh = 7 + (flee ? -2.6 : up ? 2.6 * o : 1.6 * S(f * 0.34));
      g.beginPath(); g.moveTo(-8, -11); g.bezierCurveTo(-2, -12, Lh - 4, -H * 0.94, Lh, -H); g.quadraticCurveTo(Lh + 3.4, 0, Lh, H); g.bezierCurveTo(Lh - 4, H * 0.94, -2, 12, -8, 11); g.quadraticCurveTo(-11, 0, -8, -11); g.closePath(); stroke(g, hot ? 'rgba(255,150,90,0.5)' : 'rgba(255,190,200,0.42)', 3.4); const q2 = g.createLinearGradient(0, -13, 0, 13); q2.addColorStop(0, '#f0a0b0'); q2.addColorStop(0.34, '#c8647c'); q2.addColorStop(1, '#6c2440'); g.fillStyle = q2; g.fill(); stroke(g, '#40101f', 1.2);
      for (const y of [-7, -2.4, 2.4, 7]) { g.beginPath(); g.moveTo(-6, y); g.quadraticCurveTo(0, y * 1.02, Lh - 3, y * H / 12); stroke(g, 'rgba(96,20,44,0.4)', 0.7); } oval(g, -1.4, -8.4, 4, 1.4); fill(g, 'rgba(255,236,232,0.6)');
      g.translate(Lh, 0); oval(g, 0, 0, 6.2 * (0.7 + 0.3 * o), H); body(g, '#d87a8c', -H, H, { hi: 0.45, lo: 0.4, lw: 1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, w = 1 + 0.16 * S(f * 0.3 + i * 2); oval(g, C(a) * 5.6 * (0.7 + 0.3 * o), S(a) * H * 0.95, 1.7 * w, 1.9 * w); body(g, '#f0b0a0', S(a) * H - 2, S(a) * H + 2, { hi: 0.4, lw: 0.55 }); }
      maw(g, 4.6, H * 0.8, o, spin, f, hot); g.restore();
      if (flee) for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.9 - Math.PI / 2, d = 18 + (f * 0.8 + i * 5) % 9; g.beginPath(); g.moveTo(z.x + C(a) * d, z.y + S(a) * d); g.lineTo(z.x + C(a) * (d + 4), z.y + S(a) * (d + 4)); stroke(g, 'rgba(255,240,200,0.85)', 1.1); }
      if (b.st === 'rush' && !up) for (let i = 0; i < 5; i++) { const t = (f * 0.07 + i * 0.2) % 1; g.save(); g.globalAlpha = 1 - t; const px = z.x + b.dir[0] * (8 - t * 30), py = z.y + (b.kind === 'low' ? 9 : 6) * (i % 2 ? 1 : b.kind === 'low' ? 1 : -1) - S(t * 3.14) * (5 + i * 2); oval(g, px, py, 1.7 - t, 1.4 - t * 0.8); fill(g, i % 2 ? '#a08068' : '#c8b098'); g.restore(); }
      if (apex > 0.2) { g.save(); g.globalAlpha = apex * 0.7; for (const d of [-1, 1]) { g.beginPath(); g.arc(z.x, z.y, 19, -Math.PI / 2 + d * 0.5, -Math.PI / 2 + d * 1.2, d < 0); stroke(g, '#ffe8d0', 1.2); } g.restore(); } }
    g.restore();
  };
}
