// fest.js — 灯のぼり: 主をしずめたあとのごほうびの時間（DOM 非依存）。よみがえった灯の柱に乗って、坑道の底から空まで昇る。
// 座標は画面のまま。灯が上から流れてくるのを、飛びながら集める。落ちることも傷つくこともない
import { FEST_GOALS } from '../../festgoals.js';
import { K, VW, VH } from './core.js';
import { bag } from '../../foods.js';
export const RISE_T = 60 * 17, IN_T = 50, SKY_AT = 60 * 12, GOALS = FEST_GOALS.koudou, GIFT = ['kinoko', 'iwana', 'kinoko'], X0 = 92, X1 = VW - 92;
const h = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
export function startFest(s) { s.fest = { f: 0, n: 0, got: 0, wave: 0, L: [], run: 0, runT: 0, best: 0, x: VW / 2, y: VH - 74, vx: 0, vy: 0, face: s.p.face, atk: 0, atkN: 0, dash: 0, dashCd: 0, boost: 0, alt: 0, v: 0, done: false }; s.p.hurtT = 0; }
// 灯の並び: くねる帯・二重らせん・矢じり・輪の列・闇だまり
function ribbon(F) {
  const k = F.wave++, kind = k % 5, c = X0 + 46 + h(k, 1) * (X1 - X0 - 92), put = (x, y, t = 'm', ph = 0) => F.L.push({ x: Math.max(X0 + 8, Math.min(X1 - 8, x)), y: -14 - y, k: t, ph, t: 0 });
  if (kind === 0) for (let i = 0; i < 16; i++) put(c + Math.sin(i * 0.42 + k) * 52, i * 15, 'm', i); else if (kind === 1) for (let i = 0; i < 13; i++) for (const q of [0, Math.PI]) put(VW / 2 + Math.sin(i * 0.5 + q) * 66, i * 17, 'm', i);
  else if (kind === 2) { for (let i = -4; i <= 4; i++) put(c + i * 17, Math.abs(i) * 15, 'm', i + 4); put(c, 34, 'b'); put(c, 74, 'r'); } else if (kind === 3) for (let i = 0; i < 3; i++) { const x = c + Math.sin(i * 1.3 + k) * 58; put(x, i * 76, 'r'); for (let j = 1; j < 4; j++) put(x + (Math.sin((i + 1) * 1.3 + k) - Math.sin(i * 1.3 + k)) * 58 * j / 4, i * 76 + j * 19, 'm', j); }
  else for (let i = 0; i < 4; i++) { const x = X0 + 40 + i * (X1 - X0 - 80) / 3; put(x, (i % 2) * 42, 'd'); put(x, (i % 2) * 42 + 32, i % 3 ? 'm' : 'b'); }
}
export function festStep(s, io) {
  const F = s.fest, I = s.in, P = s.pressed; F.f++; const t = F.f - IN_T, k = Math.min(1, F.f / 90); if (F.boost > 0) F.boost--;
  F.v += ((2.1 + Math.max(0, t) / RISE_T * 1.3) * k + (F.boost > 0 ? 2.6 : 0) - F.v) * 0.08; F.alt += F.v;
  if (F.f === 6) { io.msg('灯のぼり！ よみがえった灯が、空まで押しあげてくれる。飛びながら灯を集めよう'); io.snd('touka'); } if (t === SKY_AT) { io.snd('relic'); io.fx('sky', {}); }
  if (t > 0 && t < RISE_T - 150 && t % 78 === 1) ribbon(F);
  // 飛ぶ
  for (const q of ['atk', 'dashCd', 'dash']) if (F[q] > 0) F[q]--; const mx = (I & K.R ? 1 : 0) - (I & K.L ? 1 : 0), my = (I & (K.D) ? 1 : 0) - (I & (K.U | K.J) ? 1 : 0), m = Math.hypot(mx, my) || 1, sp = 3.3; if (mx) F.face = mx;
  if (P & K.S && s.ab.dash && F.dashCd <= 0) { F.dash = 12; F.dashCd = 34; F.dx = mx || my ? mx / m : F.face; F.dy = mx || my ? my / m : 0; io.snd('dash'); } if ((I & K.A) && F.atk <= 0) { F.atk = 16; F.atkN++; io.snd('slash'); }
  if (F.dash > 0) { F.vx = F.dx * 7.4; F.vy = F.dy * 6.4; } else { F.vx += (mx / m * sp - F.vx) * 0.17; F.vy += (my / m * sp * 0.86 - F.vy) * 0.17; } F.x = Math.max(X0 + 9, Math.min(X1 - 9, F.x + F.vx)); F.y = Math.max(34, Math.min(VH - 34, F.y + F.vy));
  if (F.runT > 0 && --F.runT === 0) F.run = 0; const R = F.atk > 3 ? 33 : F.dash > 0 ? 24 : 15;
  const take = (q, n) => { q.dead = true; F.n += n; F.run++; F.runT = 80; F.best = Math.max(F.best, F.run); io.fx('take', { x: q.x, y: q.y, k: q.k, run: F.run }); };
  for (const q of F.L) { q.t++; q.y += F.v * (q.k === 'd' ? 0.86 : 1); if (q.y > VH + 24) { q.dead = true; continue; } if (q.y < -10) continue; const d = Math.hypot(q.x - F.x, q.y - F.y) || 1;
    if (q.k === 'r') { if (!q.got && Math.abs(q.x - F.x) < 24 && Math.abs(q.y - F.y) < 11) { q.got = true; F.n += 6; F.run++; F.runT = 80; F.boost = 34; io.fx('take', { x: q.x, y: q.y, k: 'r', run: F.run }); io.snd('ring'); } continue; }
    if (q.k === 'd') { if (d < (F.atk > 3 ? 36 : F.dash > 0 ? 20 : 0)) { take(q, 5); io.snd('jar'); } continue; }
    if (d < R + 14) { q.x += (F.x - q.x) / d * 3; q.y += (F.y - q.y) / d * 3; } if (d < R) { take(q, q.k === 'b' ? 5 : 1); io.snd(q.k === 'b' ? 'shard' : 'mote'); } }
  F.L = F.L.filter(q => !q.dead);
  while (F.got < GOALS.length && F.n >= GOALS[F.got]) { bag(s, GIFT[F.got], 1, s.p.x, s.p.y); F.got++; io.snd('heal'); io.fx('goal', { x: F.x, y: F.y }); }
  if (t >= RISE_T) F.done = true; return F.done;
}
export const festLeft = s => Math.max(0, Math.ceil((RISE_T + IN_T - s.fest.f) / 60));
