// fest.js — 鐘の余韻: 大ミミズをしずめたあとのごほうびの時間（DOM 非依存）。鐘の間が光る石で埋まり、休まず狐掘りできる。負けはない
import { FEST_GOALS } from '../../festgoals.js';
import { T, W, AIR, ORE, DIRT, TREASURE, ORES } from './data.js';
import { bag } from '../../foods.js';
export const FEST_T = 60 * 16, WAIT = 70, ROW_T = 4, REFILL = 60 * 5, GOALS = FEST_GOALS.horiba, GIFT = ['daikon', 'yamaimo', 'daikon'];
export function startFest(s) { s.fest = { f: 0, n: 0, got: 0, fill: null }; s.boss = null; s.weak = null; s.mobs = []; s.worms = []; s.falls = []; s.p.hurt = 0; s.p.drill = null; }
const h = (a, b, c) => { let x = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
// 石は四升ほどのかたまりで同じ種類。つながってはじけやすい
function row(s, r, lap) {
  const q = s.hall, p = s.p, pc = p.x / T, pr = p.y / T, out = [];
  for (let c = q.c0; c <= q.c1; c++) { const i = r * W + c; if (s.g[i] !== AIR || (Math.abs(c + 0.5 - pc) < 1.6 && Math.abs(r + 0.5 - pr) < 1.6)) continue; s.g[i] = ORE; s.sub[i] = 2 + Math.floor(h((c + (r >> 1)) >> 2, r >> 1, lap + 7) * (ORES.length - 2)); /* 銀から星石まで */ out.push([c, r]); }
  return out;
}
export function festStep(s, fx, snd, msg) {
  const F = s.fest, p = s.p, q = s.hall; F.f++; s.limit++; p.zen = Math.max(p.zen, 3); p.heat = 0; p.oil = Math.max(p.oil, 60); s.falls.length = 0;
  const t = F.f - WAIT; if (t === 0) { msg(s, '鐘の余韻！ 鐘の間が、光る石でいっぱいになる。掘れるだけ掘ろう'); snd(s, 'ring'); }
  if (t >= 0 && t % REFILL === 0 && t < FEST_T - 120) F.fill = { r: q.r1, lap: t / REFILL, w: 0 };
  if (F.fill && --F.fill.w <= 0) { const L = row(s, F.fill.r, F.fill.lap); if (L.length) fx(s, 'quakeOre', { tiles: L.filter((_, i) => i % 3 === 0), col: '#ffe07a' }); snd(s, 'creak'); F.fill.w = ROW_T; if (--F.fill.r <= q.r0) F.fill = null; }
  while (F.got < GOALS.length && F.n >= GOALS[F.got]) { bag(s, GIFT[F.got], 1, p.x, p.y - 10); F.got++; snd(s, 'treasure'); fx(s, 'festGoal', { x: p.x, y: p.y, n: F.got }); }
  if (t >= FEST_T) { snd(s, 'win'); return true; } return false;
}
export const festLeft = s => Math.max(0, Math.ceil((FEST_T + WAIT - s.fest.f) / 60));
void DIRT; void TREASURE;
