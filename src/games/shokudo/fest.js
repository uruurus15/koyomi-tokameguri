// fest.js — おひねりの時間: 三膳に満足した里の人が、紙にくるんだお礼を厨房へ投げてくれる（DOM 非依存）。受けそこなっても失うものはない
import { FEST_GOALS } from '../../festgoals.js';
import { T, COLS, ROWS, K } from './data.js';
import { walk, tile } from './sim.js';
export const FEST_T = 60 * 15, IN_T = 70, STAY = 270, AIR = 58, GOALS = FEST_GOALS.shokudo, NEAR = 14;
const fx = (s, t, o = {}) => { o.t = t; s.fx.push(o); }, snd = (s, n, v = 1, r = 1) => s.fx.push({ t: 'snd', n, v, r });
const h = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
// 立てる床のまんなか
const floors = s => { const L = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (tile(s, c, r).kind === 'floor') L.push([c, r]); return L; };
export function startFest(s) {
  s.orders = []; s.cat = null; s.flying = []; s.outT = 0; s.rush = false; s.ikioi = 0; s.p.hold = null; s.p.pile = []; s.tsura = null; s.p.chopping = false; s.p.dash = 0; for (const t of s.tiles) { t.item = null; t.t = 0; t.fire = null; t.toss = null; t.high = false; }
  s.fest = { f: 0, n: 0, got: 0, run: 0, runT: 0, best: 0, wave: 0, L: [], fl: floors(s), gifts: [] };
}
function toss(s, c, r, k, wait, who) { const F = s.fest, i = F.wave * 31 + F.L.length, x = (c + 0.5) * T + (h(i, 1) - 0.5) * 7, y = (r + 0.5) * T + (h(i, 2) - 0.5) * 7; F.L.push({ x, y, k, t: -wait, who, x0: 92 + who * 40, y0: -14, a: h(i, 3) * 6.28 }); }
// 投げ方: ぱらぱら・横一列に走る・ひと所へどっさり・金の大きなひとつ
function volley(s) {
  const F = s.fest, w = F.wave++, sd = s.seedTag, who = Math.floor(h(w + sd, 5) * 7), at = q => F.fl[Math.floor(h(w * 7 + q, sd + 3) * F.fl.length)];
  if (w % 6 === 2) { const r = [1, 2, 4, 5, 7][Math.floor(h(w, sd) * 5)], d = h(w, sd + 1) < 0.5; for (let i = 0; i < 7; i++) { const c = d ? 1 + i * 2 : 13 - i * 2; if (tile(s, c, r).kind === 'floor') toss(s, c, r, 'w', i * 9, i); } }
  else if (w % 6 === 4) { const [c, r] = at(0); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = tile(s, c + a, r + b); if (t && t.kind === 'floor') toss(s, c + a, r + b, 'w', 3 * Math.abs(a) + 5 * Math.abs(b), who); } }
  else if (w % 6 === 5) toss(s, ...at(0), 'g', 0, who); else for (let i = 0; i < 3; i++) toss(s, ...at(i), 'w', i * 8, (who + i * 2) % 7);
}
export function festStep(s, inp, gifts) {
  const F = s.fest, P = inp & ~s.prevIn, p = s.p; s.prevIn = inp; F.f++; s.f++; walk(s, inp & (K.L | K.R | K.U | K.D | K.S), P & K.S); const t = F.f - IN_T;
  if (F.f === 1) snd(s, 'star'); if (t > 0 && t < FEST_T - AIR - 60 && t % 27 === 1) volley(s);
  if (F.runT > 0 && --F.runT === 0) F.run = 0;
  for (const q of F.L) { q.t++; if (q.t === 1 && q.k === 'g') snd(s, 'vip', 0.8); const d = Math.hypot(q.x - p.x, q.y - p.y - 3), left = AIR - q.t;
    if (q.t === AIR && q.k === 'g') fx(s, 'festLand', { x: q.x, y: q.y }); if (left > 9 || q.t < 0) continue; const air = left > 0; if (d < (p.dash > 0 ? NEAR + 7 : NEAR)) {
      q.dead = true; const n = (q.k === 'g' ? 6 : 1) * (air ? 2 : 1); F.n += n; F.run++; F.runT = 75; F.best = Math.max(F.best, F.run); fx(s, 'festTake', { x: q.x, y: q.y - 8, k: q.k, n, air, run: F.run }); snd(s, q.k === 'g' ? 'streak' : 'done', air ? 1 : 0.7, 1 + Math.min(12, F.run) * 0.045); }
    else if (q.t > AIR + STAY) q.dead = true; }
  F.L = F.L.filter(q => !q.dead);
  while (F.got < GOALS.length && F.n >= GOALS[F.got]) { const k = gifts[F.got]; if (k) { s.stock[k] = (s.stock[k] || 0) + 1; F.gifts.push(k); } F.got++; snd(s, 'star'); fx(s, 'festGoal', { x: p.x, y: p.y, k, n: GOALS[F.got - 1] }); }
  return t >= FEST_T;
}
export const festLeft = s => Math.max(0, Math.ceil((FEST_T + IN_T - s.fest.f) / 60));
