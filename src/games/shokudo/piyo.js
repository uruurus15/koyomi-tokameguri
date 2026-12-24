// piyo.js — こよみの後ろをついて歩く三羽のひよこ。飾りで、当たり判定はない。歩いたあとをたどるので、台には乗らない
import { T, OX, OY } from './data.js';
import { tile } from './sim.js';
import { shadow, oval, poly, body, ball, stroke } from '../../core/art.js';
const S = Math.sin, N = 3, KOE = ['ぴ', 'ぴよ', 'ぴぴ'];
// 一羽。足もとが原点。d: 向き
function hiyoko(g, d, o) {
  const { w = 0, run = 0, hop = 0, neru = 0, tsutsu = 0, hat = 0, wow = 0, blink = 0 } = o, c = ['#ffd84c', '#ffe478', '#ffcc3c'][o.i]; shadow(g, 0, 0.6, 4.6 - hop * 0.16, 1.5, 0.4); g.save(); g.translate(0, -hop); g.scale(d, 1);
  if (!neru) for (const s of [-1, 1]) { const a = run ? S(w + (s > 0 ? Math.PI : 0)) : 0; g.beginPath(); g.moveTo(s * 1.3, -2.4); g.lineTo(s * 1.3 + a * 1.7, -0.2 - Math.max(0, a) * 0.8); g.lineTo(s * 1.3 + a * 1.7 + 1.5, 0.1 - Math.max(0, a) * 0.8); stroke(g, '#e07820', 0.9); }
  g.rotate(run ? S(w) * 0.13 : 0); const by = neru ? -3 : -4.6, sq = neru ? 0.9 + S(o.f * 0.04) * 0.03 : 1; g.save(); g.translate(0, by); g.scale(1, sq);
  poly(g, [-3.6, -1, -6.6, -2.6 - (run ? S(w * 2) * 0.6 : 0), -5.4, 0.9]); body(g, c, -3, 1, { hi: 0.3, lw: 0.6 }); ball(g, 0, 0, 4.4, c, { ry: 3.7, hi: 0.45, lw: 0.75 });
  g.save(); g.translate(2, -3.9 + tsutsu * 4.2 + (neru ? 1.5 : 0)); g.rotate(tsutsu * 0.9 + (neru ? 0.16 : 0)); ball(g, 0, 0, 3.5, c, { hi: 0.5, lw: 0.75 }); if (!hat) { g.beginPath(); g.moveTo(-0.6, -3.3); g.quadraticCurveTo(-1.5, -5, -0.2, -5.4); g.moveTo(0, -3.3); g.quadraticCurveTo(0.6, -4.8, 1.5, -4.6); stroke(g, '#c88820', 0.7); }
  g.beginPath(); g.moveTo(2.8, -0.9); g.quadraticCurveTo(4.8, wow ? -1.4 : -0.7, 4.8, wow ? -0.5 : 0.2); g.quadraticCurveTo(4.2, wow ? 0 : 0.9, 2.8, wow ? 0.2 : 0.9); g.closePath(); body(g, '#ff8a2c', -1, 1, { hi: 0.4, lw: 0.45 }); if (wow) { g.beginPath(); g.moveTo(2.7, 0.4); g.quadraticCurveTo(4.6, 0.6, 4.4, 1.3); g.quadraticCurveTo(3.4, 1.9, 2.5, 1.5); g.closePath(); body(g, '#ff8a2c', 0, 1.8, { lw: 0.45 }); }
  if (neru || blink) { g.beginPath(); g.arc(1.1, -0.7, 0.8, 0.2, 2.9); stroke(g, '#3c2018', 0.6); } else { oval(g, 1.1, -0.8, 0.75, 0.95); g.fillStyle = '#2c1810'; g.fill(); oval(g, 1.35, -1.1, 0.28); g.fillStyle = '#fff'; g.fill(); } oval(g, 0.2, 0.9, 1, 0.6); g.fillStyle = 'rgba(255,110,80,0.5)'; g.fill();
  if (hat) { g.beginPath(); g.moveTo(-3.5, -1.3); g.lineTo(-2.3, -2.5); g.lineTo(-1.2, -1.5); g.lineTo(0, -2.7); g.lineTo(1.1, -1.7); g.lineTo(2.3, -2.7); g.lineTo(3.1, -1.7); g.bezierCurveTo(3.4, -5.8, -3.6, -6, -3.5, -1.3); body(g, '#fffaf0', -5, -1, { hi: 0.2, lo: 0.14, lw: 0.65 }); } g.restore();
  const fl = o.flap ? -0.7 + S(o.f * 0.9) * 0.8 : 0.1; g.save(); g.translate(-0.8, -0.4); g.rotate(-fl * 0.7); g.beginPath(); g.moveTo(1, -0.9); g.quadraticCurveTo(-1.4, -2.2 - (o.flap ? 1.4 : 0), -3.8, -0.4 - (o.flap ? 1.8 : 0)); g.quadraticCurveTo(-1.6, 1.8, 1, 0.9); g.closePath(); body(g, '#f8bc34', -2, 2, { hi: 0.35, lw: 0.6 }); g.restore(); g.restore(); g.restore();
}
export function createPiyo(g) {
  let road = [], len = 0, q = [], last = -1, still = 0, joy = 0;
  const at = u => { let lo = 0, hi = road.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (road[m].u < u) lo = m + 1; else hi = m; } const b = road[lo], a = road[Math.max(0, lo - 1)], k = b.u > a.u ? Math.max(0, Math.min(1, (u - a.u) / (b.u - a.u))) : 1; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; };
  function begin(s) { // はじめは、空いている横の床へ並ぶ
    const { x, y } = s.p, free = d => { let n = 0; while (n < 48) { const t = tile(s, Math.floor((x + d * (n + 8)) / T), Math.floor(y / T)); if (!t || t.kind !== 'floor') break; n += 4; } return n; }, d = free(-1) >= free(1) ? -1 : 1, n = free(d); road = []; for (let i = n; i >= 0; i -= 2) road.push({ x: x + d * i, y, u: n - i }); len = n; q = Array.from({ length: N }, (_, i) => ({ u: Math.max(0, len - 13 - i * 10), v: 0, w: i * 2, d: -d, hop: 0 })); still = 0; joy = 0;
  }
  function step(s, dt) {
    const p = s.p, z = road[road.length - 1], m = z ? Math.hypot(p.x - z.x, p.y - z.y) : 99; if (!z || m > 60) return begin(s); if (m > 0.6) { len += m; road.push({ x: p.x, y: p.y, u: len }); still = 0; if (road.length > 400) road.splice(0, 160); } else still += dt; if (joy > 0) joy -= dt;
    const near = s.cat ? 0.7 : 1; q.forEach((k, i) => { const [x0, y0] = at(k.u), to = Math.max(road[0].u, len - (13 + i * 10) * near), d = to - k.u; k.v = d > 0.4 ? Math.min(d * 0.16 + 0.3, 3.1) : 0; k.u = Math.min(to, Math.max(road[0].u, k.u + k.v * dt)); k.fast = d > 22; k.w += k.v * dt * 0.62; const [x, y] = at(k.u), yuka = a => { const t = tile(s, Math.floor((x + a) / T), Math.floor(y / T)); return !!t && t.kind === 'floor'; }, side = Math.abs(x - p.x) < 9 ? [-14, 14, -23][i] : 0, want = still > 10 && side ? [side, -side, [23, -14, 14][i]].find(a => yuka(a + Math.sign(a) * 4) && yuka(a / 2)) || 0 : 0; // 縦に並んだら、止まったときに左右へ広がる
      const ox = (k.ox || 0) + Math.max(-0.9 * dt, Math.min(0.9 * dt, want - (k.ox || 0))); k.side = Math.abs(ox - (k.ox || 0)) > 0.1; if (k.side) { k.d = ox > (k.ox || 0) ? 1 : -1; k.w += dt * 0.5; } k.ox = yuka(ox) ? ox : 0; k.x = x + k.ox; k.y = y; if (Math.abs(x - x0) > 0.1) k.d = x > x0 ? 1 : -1; });
  }
  return {
    reset() { road = []; last = -1; }, joy() { joy = 70; },
    update(s) { const dt = last < 0 || s.f < last ? 0 : Math.min(6, s.f - last); if (last < 0 || s.f < last || !road.length) begin(s); else if (dt) step(s, dt); else return; last = s.f; },
    where: () => q, draw(s, front) { // front: こよみより手前か
      const f = s.f; q.forEach((k, i) => { if (k.x === undefined) [k.x, k.y] = at(k.u); if ((k.y > s.p.y + 0.5) !== front) return; const x = OX + k.x, y = OY + k.y + 7.4, run = k.v > 0.35 || k.side, j = joy > 0 ? Math.abs(S((joy + i * 7) * 0.2)) * 5 : 0, sleep = !run && !j && !s.cat && still > 420 + i * 90, pk = !run && !sleep && !j && !s.cat ? Math.max(0, S(f * 0.16 + i * 2)) * ((f + i * 67) % 190 < 58 ? 1 : 0) : 0, sh = s.cat ? S(f * 1.3 + i * 2) * 0.5 : 0;
        g.save(); g.translate(x + sh, y); hiyoko(g, !run && still > 30 ? (s.p.x >= k.x ? 1 : -1) : k.d, { i, f, w: k.w * 1.5, run, hop: j + (k.fast ? Math.abs(S(k.w * 1.5)) * 2 : 0), flap: k.fast || j > 1 || s.cat, neru: sleep, tsutsu: pk, hat: i === 2, wow: s.cat || k.fast, blink: (f + i * 41) % 170 < 6 }); if (sleep) { const u = (f * 0.012 + i * 0.3) % 1; g.font = 'bold 5px "Yu Mincho",serif'; g.fillStyle = `rgba(90,60,50,${S(u * 3.14) * 0.8})`; g.fillText('z', 4 + u * 4, -9 - u * 7); }
        if (j > 0 && joy > 30) { g.font = 'bold 5.4px "Yu Gothic UI",sans-serif'; g.textAlign = 'center'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(80,36,12,0.85)'; g.strokeText(KOE[i], 0, -15 - j * 0.3); g.fillStyle = '#fff2b0'; g.fillText(KOE[i], 0, -15 - j * 0.3); } g.restore(); });
    } };
}
export const PIYO = hiyoko;
