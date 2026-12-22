// festview.js — おひねりの時間の絵: 厨房をのぞきこむ里の人、紙ひねり、花吹雪
import { OX, OY, VW, VH, ING } from './data.js';
import { AIR, STAY, FEST_T, IN_T } from './fest.js';
import { mk, css, lite, dark, glow, shadow, poly, oval, rr, body, stroke, h2 } from '../../core/art.js';
import { guestSprite } from '../../guests.js';
import { bossSprite } from '../../bossart.js';
import { drawFood } from '../../things.js';
const TAU = Math.PI * 2, FOLK = ['usagi', 'kaeru', 'tanuki'], memo = {};
// 紙ひねり: 四角い和紙の端をまとめてねじり、赤いひもで結ぶ
function paper(k) {
  if (memo[k]) return memo[k]; const m = mk(40, 40, 3), g = m.g, gold = k === 'g', c = gold ? '#ffd24a' : '#fdf8ea', s = gold ? 1.42 : 1; g.translate(20, 24); g.scale(s, s);
  for (const [a, l] of [[-0.95, 8.4], [-0.4, 10], [0.1, 9], [0.62, 9.8], [1.05, 8]]) { poly(g, [-1.4, -3, Math.sin(a) * l - 2.4, -3 - Math.cos(a) * l, Math.sin(a) * l + 1.6, -2 - Math.cos(a) * l, 1.4, -3]); body(g, a < 0 ? c : dark(c, 0.07), -13, -2, { hi: 0.3, lo: 0.16, lw: 0.6 }); }
  g.beginPath(); g.moveTo(-1.6, -3.4); g.bezierCurveTo(-9.6, -1, -8.8, 7.4, 0, 7.4); g.bezierCurveTo(8.8, 7.4, 9.6, -1, 1.6, -3.4); g.closePath(); body(g, c, -4, 8, { hi: 0.35, lo: 0.24, lw: 0.8 });
  for (const [a, b, x, y] of [[-1, -2.6, -5, 3], [0, -2.4, -0.6, 4.6], [1, -2.6, 4.6, 2.6]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + x) / 2 + 1, (b + y) / 2, x, y); stroke(g, css(dark(c, 0.35), 0.5), 0.6); }
  rr(g, -2.6, -4.7, 5.2, 2.5, 1.1); body(g, '#e0402c', -5, -2, { lw: 0.6 }); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 1.4, -3.4); g.quadraticCurveTo(d * 5.6, -6, d * 5, -2.4); stroke(g, '#a82418', 1.7); g.beginPath(); g.moveTo(d * 1.4, -3.4); g.quadraticCurveTo(d * 5.6, -6, d * 5, -2.4); stroke(g, '#f05a40', 0.9); }
  if (gold) { g.font = 'bold 6.4px "Yu Mincho","Hiragino Mincho ProN",serif'; g.textAlign = 'center'; g.fillStyle = '#a8431c'; g.fillText('福', 0, 5); }
  return (memo[k] = m);
}
export function createFestView(g) {
  const P = [], C = [], T = []; const add = f => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  const at = (k, x, y, a, z = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.drawImage(paper(k).c, -20, -24, 40, 40); g.restore(); };
  return {
    onFx(e) {
      if (e.t === 'festTake') { const n = e.k === 'g' ? 22 : e.air ? 10 : 6, x = OX + e.x, y = OY + e.y; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = 0.8 + Math.random() * (e.k === 'g' ? 2.6 : 1.4); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.8, t: 0, n: 20 + Math.random() * 14, c: i % 3 ? '#ffe08a' : '#ffffff', r: 1 + Math.random() }); }
        for (const q of T) if (!q.big) q.t = Math.max(q.t, 34); T.push({ x, y: y - 14, s: e.air ? `受けとめ +${e.n}` : `+${e.n}`, c: e.k === 'g' ? '#ffe45a' : e.air ? '#ffd0a0' : '#fff8e0', t: 0, z: e.k === 'g' ? 12 : e.air ? 9 : 7.5 }); if (e.run % 10 === 0) T.push({ x, y: y - 30, s: `${e.run} つづけて！`, c: '#fff0a0', t: 0, z: 12, big: 1 }); }
      if (e.t === 'festLand') for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.push({ x: OX + e.x, y: OY + e.y + 4, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 0.5, t: 0, n: 18, c: '#ffd860', r: 1 }); }
      if (e.t === 'festGoal') { for (let i = 0; i < 40; i++) C.push(petal(true)); T.push({ x: VW / 2, y: 96, s: e.k ? `おひねりの中に「${ING[e.k].name}」！` : `おひねり ${e.n}！`, c: '#fff0b8', t: 0, z: 15, big: 1, food: e.k, long: 1 }); }
    },
    // 棚の向こうからのぞく里の人
    back(s) {
      const F = s.fest, k = Math.min(1, F.f / 40), up = 1 - (1 - k) ** 3, f = s.f; g.save(); g.beginPath(); g.rect(OX + 60, 0, VW, OY + 1); g.clip(); add(() => glow(g, VW / 2, 34, 150, '#ffb050', 0.5 * k, 44));
      for (let i = 0; i < 9; i++) { const x = 140 + i * 28.5, thr = F.L.some(q => q.t > -8 && q.t < 10 && Math.abs(q.x0 + OX - x) < 22), hop = Math.abs(Math.sin(f * 0.11 + i * 1.7)) * (thr ? 7 : 3), y = OY + 9 + (1 - up) * 46 - hop; if (i % 3 === 1) bossSprite(g, FOLK[(i / 3) | 0], x, y, 0.185, f, { k: { happy: true, key: true } }); else guestSprite(g, x, y, 0.172, i * 5 + (s.seedTag % 97), '', 2, f + i * 23, 'happy'); }
      g.restore();
      // 軒の提灯
      for (let i = 0; i < 9; i++) { const x = 126 + i * 28.5, y = 3 + Math.sin(i / 8 * Math.PI) * 4 + (1 - up) * -30, sw = Math.sin(f * 0.04 + i) * 0.08; if (i < 8) { g.beginPath(); g.moveTo(x, y - 1); g.quadraticCurveTo(x + 14, y + 4, x + 28.5, 2 + Math.sin((i + 1) / 8 * Math.PI) * 4 + (1 - up) * -30); stroke(g, '#5a3018', 0.8); } g.save(); g.translate(x, y); g.rotate(sw); const c = i % 2 ? '#fff0d0' : '#f0503a'; oval(g, 0, 7, 4.6, 5.6); body(g, c, 1, 13, { hi: 0.4, lo: 0.15, lw: 0.6 }); for (const d of [-2.4, 0, 2.4]) { g.beginPath(); g.ellipse(0, 7 + d, 4.4, 0.8, 0, 0, Math.PI); stroke(g, css(dark(c, 0.35), 0.45), 0.4); } rr(g, -2.2, 0.8, 4.4, 1.5, 0.5); g.fillStyle = '#3a2018'; g.fill(); rr(g, -2, 12, 4, 1.3, 0.5); g.fill(); g.restore(); add(() => glow(g, x, y + 7, 17, '#ffa040', 0.45 + 0.08 * Math.sin(f * 0.09 + i * 2))); }
    },
    // 床に落ちたもの・落ちてくる場所の影
    floor(s) {
      const F = s.fest; for (const q of F.L) { if (q.t < 0) continue; const x = OX + q.x, y = OY + q.y, u = Math.min(1, q.t / AIR);
        if (q.t < AIR) { const near = q.t > AIR - 20, r = (q.k === 'g' ? 11 : 7.6) * (0.5 + u * 0.5); oval(g, x, y + 5, r, r * 0.44); g.fillStyle = `rgba(40,12,20,${0.18 + u * 0.24})`; g.fill(); g.beginPath(); g.ellipse(x, y + 5, r + (1 - u) * 13, (r + (1 - u) * 13) * 0.46, 0, 0, TAU); stroke(g, near ? 'rgba(255,226,120,0.95)' : 'rgba(255,240,200,0.5)', near ? 1.3 : 0.8); continue; }
        const a = q.t - AIR, left = AIR + STAY - q.t, b = a < 26 ? Math.abs(Math.sin(a / 26 * Math.PI * 2)) * 8 * (1 - a / 26) : 0; if (left < 80 && (left >> 3) & 1) continue; shadow(g, x, y + 5, q.k === 'g' ? 10 : 7, 2.8, 0.42); if (q.k === 'g') add(() => glow(g, x, y - 3, 23, '#ffd040', 0.5 + 0.15 * Math.sin(s.f * 0.15))); at(q.k, x, y - b, Math.sin(q.a) * 0.18 + b * 0.04, 0.78); }
    },
    front(s) {
      const F = s.fest, f = s.f;
      for (const q of F.L) { if (q.t < 0 || q.t >= AIR) continue; const u = q.t / AIR, x = OX + q.x0 + (q.x - q.x0) * u, y = OY + q.y0 + (q.y - q.y0) * u - Math.sin(u * Math.PI) * 62; if (q.k === 'g') add(() => glow(g, x, y, 24, '#ffd040', 0.7)); at(q.k, x, y, q.a + q.t * 0.16, 0.78 + Math.sin(u * Math.PI) * 0.3); }
      if (F.f < FEST_T + IN_T && f % 5 === 0) C.push(petal(false)); for (let i = C.length - 1; i >= 0; i--) { const c = C[i]; c.x += c.vx + Math.sin((f + c.p) * 0.05) * 0.4; c.y += c.vy; c.a += c.va; if (c.y > VH + 6) { C.splice(i, 1); continue; } g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(c.a * 1.7))); g.fillStyle = c.c; if (c.sq) g.fillRect(-1.8, -1.2, 3.6, 2.4); else { oval(g, 0, 0, 2, 1.3); g.fill(); } g.restore(); }
      add(() => { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t++; p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.96; if (p.t > p.n) { P.splice(i, 1); continue; } const a = 1 - p.t / p.n; glow(g, p.x, p.y, p.r * 4, p.c, a * 0.7); oval(g, p.x, p.y, p.r * a); g.fillStyle = p.c; g.fill(); } });
      g.textAlign = 'center'; g.lineJoin = 'round'; for (let i = T.length - 1; i >= 0; i--) { const q = T[i], n = q.long ? 120 : 46; q.t++; if (q.t > n) { T.splice(i, 1); continue; } const z = q.t < 7 ? 0.6 + q.t * 0.07 : 1.05, y = q.y - (q.long ? 0 : q.t * 0.35); g.save(); g.globalAlpha = Math.min(1, (n - q.t) / 14); g.translate(q.x, y); g.scale(z, z); g.font = `bold ${q.z}px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif`; g.strokeStyle = 'rgba(60,16,10,0.92)'; g.lineWidth = q.z * 0.3; g.strokeText(q.s, 0, 0); g.fillStyle = q.c; g.fillText(q.s, 0, 0); if (q.food) drawFood(g, 0, -25, 13, q.food, f, { bob: false }); g.restore(); } g.textAlign = 'left'; void lite; void h2;
    },
  };
}
const petal = burst => ({ x: Math.random() * VW, y: -6 - Math.random() * (burst ? 90 : 10), vx: (Math.random() - 0.5) * 0.7, vy: 0.55 + Math.random() * 0.75, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.16, p: Math.random() * 90, sq: Math.random() < 0.5, c: ['#ffb8cc', '#ffe27a', '#ff8a6a', '#fff4e4', '#a8e0b0'][(Math.random() * 5) | 0] });
