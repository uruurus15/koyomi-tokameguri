// fest.js — 蛍の宴: 最後の波を守りきったあとのごほうびの時間（DOM 非依存）。蛍の光が列になって飛ぶ。追いかけて集める。負けはない
import { FEST_GOALS } from '../../festgoals.js';
import { WW, WH, T, OX, OY, COLS, ROWS } from './data.js';
import { bag } from '../../foods.js';
export const FEST_T = 60 * 18, WAIT = 80, GOALS = FEST_GOALS.niwa, GIFT = ['mitsu', 'aona', 'mitsu'];
const hyp = Math.hypot, h = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
export function startFest(s) { s.fest = { f: 0, n: 0, got: 0, wave: 0, L: [], best: 0, run: 0, runT: 0 }; s.shots = []; s.bolts = []; s.rolls = []; s.stinks = []; s.spawnQ = []; s.spot = null; s.rainT = 0; s.boss = null; s.p.stun = 0; s.p.dance = 0; }
// 池や木の上に出た光は、いちばん近い歩ける所へ寄せる
const wet = (s, x, y) => { const c = Math.floor((x - OX) / T), r = Math.floor((y - OY) / T); return c < 0 || r < 0 || c >= COLS || r >= ROWS || s.grid[r][c] === 2; };
function clear(s, x, y) { for (let d = 0; d < 60; d += 8) for (let i = 0; i < 8; i++) { const a = i * 0.785, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (!wet(s, u, v)) return [u, v]; } return [x, y]; }
// 列のかたち: 波・弧・輪・らせん。先頭から順に光るので、走る道すじになる
function flock(s, F) {
  const k = F.wave++, p = s.p, a0 = h(k, s.stage + 1) * 6.283, m = 34; let a = a0, bx = 0, by = 0;
  for (let i = 0; i < 12; i++) { a = a0 + i * 0.55; bx = p.x + Math.cos(a) * 62; by = p.y + Math.sin(a) * 50; if (bx > m && by > m && bx < WW - m && by < WH - m) break; }
  const toC = Math.atan2(WH / 2 - by, WW / 2 - bx), dir = toC + (h(k, 5) - 0.5) * 1.6, kind = k % 4, n = 9, put = (x, y, i, big) => { const q = clear(s, Math.max(m, Math.min(WW - m, x)), Math.max(m, Math.min(WH - m, y))); F.L.push({ x: q[0], y: q[1], t: -i * 4, v: big ? 5 : 1, ph: i }); };
  for (let i = 0; i < n; i++) { const u = i / (n - 1), last = i === n - 1 && k % 2 === 1;
    if (kind === 2) put(bx + Math.cos(dir + i / n * 6.283) * 24, by + Math.sin(dir + i / n * 6.283) * 20, i, false);
    else { const q = u * 104, w = kind === 0 ? Math.sin(u * 6.283) * 17 : kind === 1 ? Math.sin(u * 3.1416) * 30 : u * 26 * Math.sin(u * 9); put(bx + Math.cos(dir) * q - Math.sin(dir) * w, by + Math.sin(dir) * q + Math.cos(dir) * w, i, last); } }
  if (kind === 2) put(bx, by, n, true);
}
export function festStep(s, R, io) {
  const F = s.fest, p = s.p; F.f++; const t = F.f - WAIT; if (t === 0) io.msg('蛍の宴！ 光の列をたどって走ろう。斬っても集まる');
  if (t >= 0 && t < FEST_T - 100 && (t % 74 === 0 || (t % 20 === 0 && F.L.length < 7))) flock(s, F);
  const r = p.dash > 0 ? 21 : p.atk > 0 ? R : 13; if (F.runT > 0 && --F.runT === 0) F.run = 0;
  for (const q of F.L) { q.t++; if (q.t < 0) continue; const d = hyp(q.x - p.x, q.y - p.y + 5) || 1; if (d < r + 12) { q.x += (p.x - q.x) / d * 2.4; q.y += (p.y - 5 - q.y) / d * 2.4; } if (d < r) { q.dead = true; F.n += q.v; F.run++; F.runT = 70; F.best = Math.max(F.best, F.run); io.snd(q.v > 1 ? 'buddy' : 'dew'); io.fx('mote', { x: q.x, y: q.y, v: q.v, run: F.run }); } else if (q.t > 330) q.dead = true; }
  F.L = F.L.filter(q => !q.dead);
  while (F.got < GOALS.length && F.n >= GOALS[F.got]) { bag(s, GIFT[F.got], 1, p.x, p.y - 12); F.got++; io.snd('heal'); io.fx('festGoal', { x: p.x, y: p.y, n: F.got }); }
  return t >= FEST_T;
}
export const festLeft = s => Math.max(0, Math.ceil((FEST_T + WAIT - s.fest.f) / 60));
