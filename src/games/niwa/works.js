// works.js — 庭の名物（DOM 非依存）。朝の庭のししおどしと、月夜の庭の小川と橋
import { T, OX, OY, ENEMIES } from './data.js';
const hyp = Math.hypot;
// ---------- ししおどし: 水がたまると、斬って鳴らせる。放っておいても小さく鳴る ----------
export const SHI = { fill: 60 * 13, wait: 60 * 6, r: 60, R: 92, held: 40, HELD: 110, kag: 3 };
export const makeShi = at => (at ? { x: OX + at[0] * T + 8, y: OY + at[1] * T + 8, w: 0, over: 0, tip: 0, n: 0 } : null);
export function shiStep(s, q, { fx, snd }) { if (q.tip > 0) { q.tip--; return; } if (q.w < 1) { q.w = Math.min(1, q.w + 1 / SHI.fill); if (q.w >= 1) { q.over = 0; fx('shiFull', { x: q.x, y: q.y }); snd('drop'); } } else if (++q.over > SHI.wait) ring(s, q, false, { fx, snd }); }
export function ring(s, q, big, { fx, snd }) {
  const R = big ? SHI.R : SHI.r; let n = 0; q.w = 0; q.over = 0; q.tip = 40; if (big) q.n++;
  for (const e of s.enemies) if (!e.dead && !e.under && hyp(e.x - q.x, e.y - q.y) < R + e.r) { e.held = Math.max(e.held || 0, (big ? SHI.HELD : SHI.held) * (e.boss ? 0.5 : 1)); n++; }
  fx('shiRing', { x: q.x, y: q.y, r: R, big, n }); snd('shishi'); return n;
}
// ---------- 小川 ----------
export const RIVER_W = 7.6;
// 折れ線（マス座標）をなめらかにして、庭の座標の点の列にする
export function riverLine(pts) {
  const P = pts.map(([c, r]) => [OX + (c + 0.5) * T, OY + (r + 0.5) * T]), out = [], at = i => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([q(0), q(1)]); }
  out.push(P[P.length - 1]); return out;
}
export const riverDist = (L, x, y) => { let v = 1e9; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], dx = c - a, dy = d - b, k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))), q = hyp(a + dx * k - x, b + dy * k - y); if (q < v) v = q; } return v; };
// 道が川をまたぐ所 = 橋。道は縦か横なので、交点と向きだけでよい
export function bridgesOf(st, L) {
  const out = []; for (const pts of st.paths) for (let i = 1; i < pts.length; i++) { const [[c0, r0], [c1, r1]] = [pts[i - 1], pts[i]]; if (r0 !== r1) continue; const y = OY + (r0 + 0.5) * T, x0 = OX + (Math.min(c0, c1) + 0.5) * T, x1 = OX + (Math.max(c0, c1) + 0.5) * T; for (let j = 1; j < L.length; j++) { const [a, b] = L[j - 1], [c, d] = L[j]; if ((b - y) * (d - y) > 0 || b === d) continue; const x = a + (c - a) * (y - b) / (d - b); if (x > x0 && x < x1 && !out.some(q => hyp(q.x - x, q.y - y) < 8)) out.push({ x, y }); } } return out;
}
export const BR_X = 13, BR_Y = 10, FALL_K = 0.6;
export const onBridge = (s, x, y) => (s.bridges || []).some(q => Math.abs(x - q.x) < BR_X && Math.abs(y - q.y) < BR_Y);
// 橋の上で強く払われた地の虫は川へ落ちる。大きな虫は、弱ってから
export const canFall = (s, e) => !e.dead && !e.boss && !e.fly && !e.under && !ENEMIES[e.id].bonusBug && (e.r <= 4 || e.hp <= e.maxHp * FALL_K) && onBridge(s, e.x, e.y);
