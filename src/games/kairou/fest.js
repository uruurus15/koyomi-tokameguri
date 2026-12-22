// fest.js — 提灯まつり: 最後の主をしずめたあとのごほうびの時間（DOM 非依存）。提灯の群れが流れてくる。斬ると、となりへ火がうつって続けてはじける。
// 鳥居は開いているので、いつ帰ってもよい。負けはない
import { FEST_GOALS } from '../../festgoals.js';
import { RX0, RX1, RY0, RY1 } from './core.js';
import { bag } from '../../foods.js';
export const FEST_T = 60 * 18, WAIT = 70, GAP = 58, GOALS = FEST_GOALS.kairou, GIFT = ['takenoko', 'sansai', 'takenoko'], SPREAD = 33, DEPTH = 2;
const TAU = Math.PI * 2, h = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
export function startFest(s) { s.fest = { f: 0, n: 0, got: 0, wave: 0, L: [], run: 0, runT: 0, best: 0, left: FEST_T + WAIT, end: false }; }
// 群れのかたち: 横の列・輪・山形・格子。端から流れて、部屋を横切っていく
function flock(s, F) {
  const k = F.wave++, side = k % 4, kind = Math.floor(h(k, 3) * 4), w = RX1 - RX0, hh = RY1 - RY0, sp = 0.74 + h(k, 4) * 0.42, L = [];
  if (kind === 0) for (let i = 0; i < 12; i++) L.push([i % 2 * 24 - 12, (i - 5.5) * 15]); else if (kind === 1) { for (let i = 0; i < 11; i++) L.push([Math.cos(i / 11 * TAU) * 44, Math.sin(i / 11 * TAU) * 38]); L.push([0, 0, 1]); }
  else if (kind === 2) for (let i = 0; i < 11; i++) L.push([-Math.abs(i - 5) * 19, (i - 5) * 17, i === 5 ? 1 : 0]); else for (let i = 0; i < 12; i++) L.push([(i % 4 - 1.5) * 27, (Math.floor(i / 4) - 1) * 27]);
  const v = side < 2 ? [side ? -sp : sp, 0] : [0, side === 2 ? -sp * 0.62 : sp * 0.62], cx = side === 0 ? RX0 - 70 : side === 1 ? RX1 + 70 : RX0 + w * (0.28 + h(k, 6) * 0.44), cy = side < 2 ? RY0 + hh * (0.36 + h(k, 6) * 0.28) : side === 2 ? RY1 + 70 : RY0 - 70, a = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? -Math.PI / 2 : Math.PI / 2, c = Math.cos(a), q = Math.sin(a);
  L.forEach(([x, y, big], i) => F.L.push({ x: cx + x * c - y * q, y: cy + x * q + y * c, vx: v[0], vy: v[1], t: 0, ph: h(k, i + 20) * TAU, v: big ? 5 : 1, hue: (k + (i % 3 === 0 ? 1 : 0)) % 4, fuse: 0, d: 0 }));
}
const seen = q => q.x > RX0 - 4 && q.x < RX1 + 4 && q.y > RY0 - 4 && q.y < RY1 + 4;
function pop(s, q, d, io) {
  if (q.dead) return; const F = s.fest; q.dead = true; F.n += q.v; F.run++; F.runT = 60; F.best = Math.max(F.best, F.run); io.fx('lantern', { x: q.x, y: q.y, v: q.v, hue: q.hue, run: F.run }); io.snd(q.v > 1 ? 'taiko' : 'lan' + (F.run - 1) % 5);
  if (d < (q.v > 1 ? DEPTH + 1 : DEPTH) || q.v > 1) for (const o of F.L) if (!o.dead && !o.fuse && Math.hypot(o.x - q.x, o.y - q.y) < (q.v > 1 ? 62 : SPREAD)) { o.fuse = 6; o.d = q.v > 1 ? Math.max(1, d) : d + 1; }
}
// 斬撃が届いた提灯をはじけさせる。half が 0 ならまわり全部
export function festSwing(s, ang, range, half, io) { if (!s.fest) return; const p = s.p; for (const q of [...s.fest.L]) { if (q.dead || !seen(q)) continue; const dx = q.x - p.x, dy = q.y - p.y; if (Math.hypot(dx, dy) > range + 8) continue; let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (half && Math.hypot(dx, dy) > 12 && Math.abs(da) > half + 0.3) continue; pop(s, q, 0, io); } }
export function festStep(s, io) {
  const F = s.fest, p = s.p; F.f++; F.left = Math.max(0, FEST_T + WAIT - F.f); p.castN = Math.max(p.castN, 1); const t = F.f - WAIT;
  if (t === 0) { io.fx('toast', { text: '提灯まつり！ 流れてくる提灯を斬ろう。火がうつって、つづけてはじける' }); io.snd('taiko'); }
  if (t >= 0 && t < FEST_T - 200 && t % GAP === 0) flock(s, F);
  if (F.runT > 0 && --F.runT === 0) F.run = 0;
  for (const q of F.L) { q.t++; q.x += q.vx; q.y += q.vy; if (q.fuse > 0 && --q.fuse === 0) pop(s, q, q.d, io); if (p.dashT > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 15) pop(s, q, 1, io); for (const b of s.shots) if (!b.dead && Math.hypot(b.x - q.x, b.y - q.y) < b.r + 9) pop(s, q, 0, io); if (q.t > 90 && !(q.x > RX0 - 90 && q.x < RX1 + 90 && q.y > RY0 - 90 && q.y < RY1 + 90)) q.dead = true; }
  F.L = F.L.filter(q => !q.dead);
  while (F.got < GOALS.length && F.n >= GOALS[F.got]) { if (s.opt.food) bag(s, GIFT[F.got], 1, p.x, p.y - 12); F.got++; io.snd('clashwin'); io.fx('festGoal', { x: p.x, y: p.y }); }
  if (F.f >= FEST_T + WAIT && !F.end) { F.end = true; F.L = []; io.fx('toast', { text: `まつりはおしまい。はじけた提灯 ${F.n}。灯のともる鳥居から里へ帰ろう` }); }
}
export const festOn = s => !!s.fest && !s.fest.end;
