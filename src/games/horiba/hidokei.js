// hidokei.js — 日時計: 底の封のそばに立つ石の日時計。斬ると日暮れがぐっと近づくかわりに、まわりの土へ夕映えの食材が散る（DOM 非依存）
import { T, W, AIR, DIRT, ROCK, ORE, GAS, LAVA, TREASURE } from './data.js';
export const COST = [40, 60, 80], N = 5, TIME = 60 * 16, BONUS = 2, SPARE = 25; // あずける秒（回ごと） / 散る数 / 消えるまで / 掘りつくしのおまけ / 残しておく秒
const h = (a, b, c) => { let x = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); x = Math.imul(x ^ (x >>> 13), 1103515245); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
export function placeDial(s, g, sub, q, keep) {
  const sd = h(s.seed, 5, 9) < 0.5 ? -1 : 1, cc = s.coreAt.c, c0 = sd > 0 ? cc + 4 : cc - 8, r = q.r0 - 4; for (let y = r - 2; y <= r; y++) for (let c = c0; c < c0 + 5; c++) { g[y * W + c] = AIR; sub[y * W + c] = 0; } for (let c = c0 - 1; c <= c0 + 5; c++) { const i = (r + 1) * W + c; g[i] = ROCK; sub[i] = 0; keep.add(i); }
  s.dial = { c: c0 + 2, r, x: (c0 + 2) * T + 8, y: (r + 1) * T, n: 0, t: 0, L: [], got: 0, sum: 0, spin: 0 };
}
export const dialCost = s => COST[Math.min(s.dial.n, COST.length - 1)];
export const canDial = s => { const d = s.dial; return !!d && !d.t && d.n < COST.length && !s.boss && !s.fest && !s.over && s.limit - s.f > (dialCost(s) + SPARE) * 60; };
export function turnDial(s, { fx, snd, msg }) {
  const d = s.dial, cost = dialCost(s), L = []; s.limit -= cost * 60; d.n++; d.t = TIME; d.got = 0; d.spin = 60;
  for (let k = 0; k < 400 && L.length < N; k++) { // 遠すぎず近すぎない所の、掘れる土へ
    const a = h(s.seed + d.n * 77, k, 1) * 6.283, z = 3.4 + h(s.seed + d.n * 77, k, 2) * 5.4, c = Math.round(d.c + Math.cos(a) * z * 1.25), r = Math.round(d.r - 1.6 + Math.sin(a) * z * 0.8); if (c < 2 || c > W - 3 || r > d.r + 1) continue; const i = r * W + c, v = s.g[i];
    if (s.keep.has(i) || !(v === DIRT || v === ORE || v === GAS || v === LAVA || v === TREASURE || (v === ROCK && k > 200)) || (v === DIRT && s.sub[i] >= 20) || L.some(q => Math.hypot(q.c - c, q.r - r) < 2.4)) continue; L.push({ c, r, i, v, k: s.sub[i], id: 20 + (L.length + d.n) % 2, got: false });
  }
  for (const q of L) { s.g[q.i] = DIRT; s.sub[q.i] = q.id; } d.L = L; snd(s, 'hidokei'); fx(s, 'dial', { x: d.x, y: d.y - 20, cost, L: L.map(q => [q.c * T + 8, q.r * T + 8]) }); msg(s, `日暮れが${cost}秒 近づいた。まわりの土に、夕映えの食材が光る`);
}
// 掘ったますが夕映えの食材だったか（breakTile から）
export function dialDug(s, i, { fx, snd, bag }) { const d = s.dial; if (!d || !d.t) return; const q = d.L.find(z => z.i === i && !z.got); if (!q) return; q.got = true; d.got++; d.sum++; fx(s, 'dialGot', { x: q.c * T + 8, y: q.r * T + 8, n: d.got, of: d.L.length }); if (d.got === d.L.length) { bag(20, BONUS); d.sum += BONUS; d.t = 0; snd(s, 'treasure'); fx(s, 'dialAll', { x: q.c * T + 8, y: q.r * T + 8, n: BONUS }); } }
export function dialStep(s, { fx }) { const d = s.dial; if (!d) return; if (d.spin > 0) d.spin--; if (!d.t || s.pend || --d.t > 0) return; for (const q of d.L) if (!q.got && s.g[q.i] === DIRT) { s.sub[q.i] = 0; fx(s, 'dialGone', { x: q.c * T + 8, y: q.r * T + 8 }); } }
