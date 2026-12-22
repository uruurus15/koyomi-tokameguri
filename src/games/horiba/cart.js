// cart.js — 暴れトロッコ: 地の底の古い線路に残ったトロッコ。乗ると土も岩もつきやぶって走り、上下で曲がれる。山の端に当たると折り返す
import { T, W, H, SURF, AIR, DIRT, ROCK, ORE, GAS, LAVA, CORE, WALL, TREASURE, HARD, SEAL, dep } from './data.js';
import { K, tileAt, breakTile, batDie, gasBlast, gain, fx, snd, msg, playerRow, ZEN_MAX } from './sim.js';

export const CART_AT = [0.13, 0.52], RIDE_T = 190, CART_V = 4.5, STEER = 0.44, CART_XP = 0.5;
const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// 小部屋（よこ4・たて2）を、ほかの部屋にかからない所へ。くじは hash だけで引く（世界のくじ rnd の順を変えない）
export function placeCarts(s, g, sub, bot, keep) {
  const top = SURF + (s.st.hard ? 9 : 5), rows = bot - top; s.carts = [];
  CART_AT.forEach((k, n) => {
    for (let t = 0; t < 160; t++) {
      const left = hash(s.seed, n, t) < 0.5, c0 = left ? 2 + Math.floor(hash(s.seed, n + 9, t) * 5) : W - 6 - Math.floor(hash(s.seed, n + 9, t) * 5), r = top + Math.floor(rows * k + (hash(s.seed, n + 5, t) - 0.3) * (6 + t * 0.2)); let ok = r > top && r < bot;
      for (let y = r - 2; y <= r + 1 && ok; y++) for (let c = c0 - 1; c <= c0 + 4; c++) { const j = y * W + c, v = g[j]; if (keep.has(j) || v === AIR || v === WALL || v === HARD || v === SEAL || v === CORE || sub[j] >= 20) { ok = false; break; } }
      if (!ok) continue;
      for (let c = c0; c < c0 + 4; c++) { for (let y = r - 1; y <= r; y++) { g[y * W + c] = AIR; sub[y * W + c] = 0; } g[(r + 1) * W + c] = ROCK; sub[(r + 1) * W + c] = 0; keep.add((r + 1) * W + c); }
      s.carts.push({ c0, r, c: left ? c0 + 1 : c0 + 2, dir: left ? 1 : -1, used: false, kind: 'cart' }); break;
    }
  });
}
export const cartNear = s => (s.p.drill || s.p.cart || s.boss ? null : s.carts.find(q => !q.used && Math.abs(s.p.x - q.c * T - 8) < 15 && Math.abs(s.p.y - q.r * T - 8) < 13));
export function board(s, q) {
  const p = s.p; q.used = true; q.seen = true; s.rides = (s.rides || 0) + 1; p.face = q.dir; p.vx = p.vy = 0; p.dash = 0;
  p.cart = { x: q.c * T + 8, y: q.r * T + 8, dir: q.dir, ang: 0, v: 0.6, t: 0, n: 0, dug: 0, r0: q.r }; fx(s, 'cartOn', { x: p.x, y: p.y, d: q.dir }); snd(s, 'cartOn');
}
export function cartHints(s) { for (const q of s.carts) if (!q.used && !q.seen && Math.abs(s.p.x - q.c * T) < 84 && Math.abs(s.p.y - q.r * T) < 60) { q.seen = true; msg(s, '古い線路の音がする。近くにトロッコがある'); snd(s, 'rare'); } }

export function cartStep(s, inp) {
  const p = s.p, q = p.cart, lo = (SURF + 2) * T, bell = s.suzu.find(b => !b.got), hi = Math.min(s.hall.r0 - 5, bell ? Math.max(bell.r, q.r0) : 999) * T + 6;
  q.t++; p.safe = 30; // 乗っているあいだは傷つかない。次の鈴より深くへは行かない（掘っては上れないため）
 
  const end = q.t > RIDE_T, want = ((inp & K.D) ? 1 : 0) - ((inp & K.FLY) ? 1 : 0); q.v += ((end ? 0.4 : CART_V) - q.v) * (end ? 0.12 : 0.06); q.ang += (want * STEER - q.ang) * 0.13;
  q.x += Math.cos(q.ang) * q.v * q.dir; q.y += Math.sin(q.ang) * q.v; if (q.y < lo) { q.y = lo; q.ang = Math.max(0, q.ang); } if (q.y > hi) { q.y = hi; q.ang = Math.min(0, q.ang); }
  // 前とまわりのマスをつきやぶる。こわせないものは、よけるか、はね返る
  const fxx = q.x + q.dir * 8, c0 = Math.floor((fxx - 9) / T), c1 = Math.floor((fxx + 9) / T), r0 = Math.floor((q.y - 9) / T), r1 = Math.floor((q.y + 7.9) / T); let turn = false;
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const v = tileAt(s, c, r); if (v === AIR) continue;
    if (v === WALL || v === SEAL || v === CORE || (v === HARD && !s.eff.hard) || s.keep.has(r * W + c)) { const dy = r * T + 8 - q.y; if (c <= 0 || c >= W - 1) turn = true; else if (Math.abs(dy) < 7) { q.y += dy > 0 ? -2.4 : 2.4; if (q.stuck = (q.stuck || 0) + 1, q.stuck > 14) { turn = true; q.stuck = 0; } } else { q.y += dy > 0 ? -1.6 : 1.6; } continue; }
    q.dug++;
    if (v === GAS || v === LAVA) { s.g[r * W + c] = AIR; s.sub[r * W + c] = 0; fx(s, 'break', { c, r, v, k: 0 }); if (v === GAS) { fx(s, 'boom', { x: c * T + 8, y: r * T + 8 }); snd(s, 'boom'); gasBlast(s, c, r, 1); } else { fx(s, 'lava', { x: c * T + 8, y: r * T + 8 }); snd(s, 'sizzle'); } continue; }
    if (v === ROCK && s.sub[r * W + c] === 1) { s.geodes = (s.geodes || 0) + 1; fx(s, 'geode', { c, r }); snd(s, 'treasure'); gain(s, 45 * CART_XP, c * T + 8, r * T + 8); }
    if (v === ORE || v === TREASURE) q.n++; const xp = s.xp; if (v !== ROCK && !p.zen && p.heat < ZEN_MAX && (p.heat = Math.min(ZEN_MAX, p.heat + 0.7)) === ZEN_MAX) { fx(s, 'ready', { x: p.x, y: p.y }); snd(s, 'rare'); } breakTile(s, c, r); if (v === ORE || v === TREASURE) s.xp = xp + (s.xp - xp) * CART_XP;
  }
  if (turn && q.t > 4) { q.dir *= -1; q.x += q.dir * 6; q.v *= 0.55; fx(s, 'cartTurn', { x: q.x - q.dir * 14, y: q.y }); snd(s, 'clank'); }
  for (const m of s.mobs) if (!m.dead && Math.hypot(m.x - q.x, m.y - q.y) < 22) { batDie(s, m); q.n++; }
  for (const w of s.worms) if (w.cd < 60 && Math.hypot(w.x - q.x, w.y - q.y) < 22) { w.cd = 150; w.dir ^= 1; fx(s, 'wormPoke', { x: w.x, y: w.y }); }
  p.x = q.x; p.y = q.y; p.face = q.dir; p.vx = p.vy = 0; if (q.t % 11 === 0) snd(s, 'rattle'); if (q.t % 3 === 0) fx(s, 'cartRun', { x: q.x - q.dir * 9, y: q.y + 7, d: q.dir });
  s.maxRow = Math.max(s.maxRow, playerRow(s));
  if (end && q.v < 1.1) { // 降りる: いまいるマスの床へ
    const c = Math.max(1, Math.min(W - 2, Math.floor(q.x / T))), r = Math.floor(q.y / T); if (tileAt(s, c, r) !== AIR && !s.keep.has(r * W + c)) breakTile(s, c, r);
    p.cart = null; p.x = c * T + 8; p.y = r * T + T - p.h / 2 - 0.01; p.vy = -2.4; p.ground = false; s.bestCart = Math.max(s.bestCart || 0, q.n); fx(s, 'cartEnd', { x: p.x, y: p.y, n: q.n, dug: q.dug }); snd(s, 'boom'); if (q.n >= 10) snd(s, 'treasure');
  }
}
void dep; void H; void DIRT;
