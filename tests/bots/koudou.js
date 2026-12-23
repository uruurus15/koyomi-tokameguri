// 坑道のボット: いまの状態を写して少し先まで試し、いちばん良さそうな動きを選ぶ（人らしく、ときどき選びそこなう）
import { B } from '../../src/core/input.js';
import { step, K, T } from '../../src/games/koudou/sim.js';
import { isSolid, cx, cy } from '../../src/games/koudou/core.js';
const SHARE = new Set(['def', 'L', 'fx', 'later', 'spawnList', 'signs', 'have', 'fruits', 'blink']);
export function cloneState(s) {
  const memo = new Map(), go = (v, top) => { if (v === null || typeof v !== 'object') return typeof v === 'function' ? null : v; if (memo.has(v)) return memo.get(v); let o;
    if (ArrayBuffer.isView(v)) { o = v.slice(); memo.set(v, o); return o; } if (v instanceof Map) { o = new Map(); memo.set(v, o); for (const [k, q] of v) o.set(go(k), go(q)); return o; } if (v instanceof Set) return new Set(v);
    if (Array.isArray(v)) { o = new Array(v.length); memo.set(v, o); for (let i = 0; i < v.length; i++) o[i] = go(v[i]); return o; }
    o = {}; memo.set(v, o); for (const k in v) o[k] = top && SHARE.has(k) ? (k === 'fx' ? [] : k === 'later' ? v[k].map(l => ({ ...l })) : v[k]) : go(v[k]); return o; };
  return go(s, true);
}
// 目あてまでの道のり（升の広さ優先。物理は見ない）
function field(s, tx, ty) {
  const W = s.w, Hh = s.h, D = new Float32Array(W * Hh).fill(1e9), q = [ty * W + tx]; D[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const c = q[i], x = c % W, y = (c / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, n = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= Hh || D[n] < 1e8) continue; const c2 = s.tiles[n]; if (c2 === 1 || c2 === 6 || c2 === 3 || c2 === 4 || c2 === 9) continue; D[n] = D[c] + 1; q.push(n); } }
  return D;
}
// 輪くぐりをねらう遊び手（RINGS=1）: いちばん近い、終わっていない輪の列を追う
let RINGS = false;
function ringV(c) { let v = 0; for (const r of c.rings) { if (r.st === 'done') { v += 60 + r.at.length * 14; continue; } const [x, y] = r.at[r.i], d = Math.hypot(cx(c.p) - x, cy(c.p) - y); if (r.st === 'run') v += r.i * 14 + 40 - Math.min(160, d) * 0.16; else if (d < 150) v += 20 - d * 0.13; } return v; }
const D = d => (d > 0 ? K.R : d < 0 ? K.L : 0);
// 床ぎわの光の予告と、駆けてくる主から、跳びはじめるコマを数える
function waits(s) {
  const A = s.arena, b = s.boss, p = s.p, L = []; for (const w of s.warns) if (w.kind === 'beam' && w.y + w.h > A.floor - 13 && w.t >= 6 && w.t < 48) L.push(w.t - 5);
  if (b && !b.dead && b.state === 'dash' && b.vx && Math.sign(b.vx) === Math.sign(p.x - b.x)) { const n = Math.floor((Math.abs(cx(b) - cx(p)) - 30) / Math.abs(b.vx)) - 6; if (n > 0 && n < 40) L.push(n); }
  return L;
}
function plans(s) {
  const P = [], ab = s.ab; P.push(() => 0);
  for (const d of [1, -1]) {
    P.push(() => D(d)); for (const h of [4, 12, 22]) P.push(f => D(d) | (f < h ? K.J : 0)); P.push(f => D(d) | (f >= 10 && f < 32 ? K.J : 0));
    P.push(f => D(d) | (f % 18 === 0 ? K.A : 0)); P.push(f => D(d) | (f < 16 ? K.J : 0) | (f % 18 === 6 ? K.A : 0)); P.push(f => D(d) | (f < 12 ? K.J : 0) | (f > 14 ? K.D : 0) | (f === 20 || f === 38 ? K.A : 0));
    P.push(f => (f < 12 ? D(d) : 0) | (f < 22 ? K.J : 0));
    if (ab.dash) { P.push(f => D(d) | (f < 2 ? K.S : 0)); for (const t of [14, 22]) P.push(f => D(d) | (f < 20 ? K.J : 0) | (f === t ? K.S : 0)); }
    if (ab.djump) { for (const t of [16, 24]) P.push(f => D(d) | (f < t - 2 || (f >= t && f < t + 18) ? K.J : 0)); if (ab.dash) P.push(f => D(d) | (f < 18 || (f >= 20 && f < 40) ? K.J : 0) | (f === 36 ? K.S : 0)); P.push(f => (f < 14 || f > 24 ? D(d) : 0) | (f < 18 || (f >= 20 && f < 40) ? K.J : 0)); }
    if (ab.wall) for (const k of [14, 18]) { P.push(f => D(Math.floor(f / k) % 2 ? -d : d) | (f % k < 6 ? K.J : 0)); P.push(f => (f % k < 6 ? K.J : 0) | (f % k < 4 ? D(-d) : D(d))); }
  }
  P.push(f => (f < 14 ? K.J : 0) | K.U | (f === 12 ? K.A : 0)); P.push(f => K.U | (f % 18 === 0 ? K.A : 0));
  if (s.arena) for (const t of waits(s)) for (const d of [0, 1, -1]) P.push(f => (f > t - 6 ? D(d) : 0) | (f >= t && f < t + 18 ? K.J : 0)); // 予告を見て、待ってから跳ぶ
  if (s.p.meter >= 33 && !NOF) P.push(f => (f === 1 ? K.F : 0)); if (s.p.meter >= 99 && !NOTOUKA) P.push(f => (f === 1 ? K.F | K.D : 0));
  return P;
}
// 壁の奥の実へは、壁の外がわの足場を下から順にたどる
function stepsTo(s, g) { const X = Math.floor(cx(g) / T), Y = Math.floor(cy(g) / T), k = [1, 2, 3, 4, -1, -2, -3, -4].find(a => s.tiles[Y * s.w + X + a] === 7); if (!k) return []; const d = Math.sign(k), out = [[X + k + d, Y]]; let x = X + k + d, y = Y; for (let n = 0; n < 5; n++) { let hit = null; for (let j = y + 2; j <= y + 4 && !hit; j++) for (let i = 1; i <= 7 && !hit; i++) { const a = x + d * i; if (s.tiles[j * s.w + a] === 2 && s.tiles[j * s.w + a + d] === 2) hit = [a + d, j - 1]; } if (!hit) break; out.unshift(hit); [x, y] = hit; } return out; }
const walls = s => { let n = 0; const X = Math.floor(cx(s.p) / T), Y = Math.floor(cy(s.p) / T); for (let y = Math.max(0, Y - 3); y <= Math.min(s.h - 1, Y + 3); y++) for (let x = Math.max(0, X - 4); x <= Math.min(s.w - 1, X + 4); x++) if (s.tiles[y * s.w + x] === 7) n++; return n; }, holes = (s, c) => { let n = 0; for (let i = 0; i < s.tiles.length; i++) if (s.tiles[i] === 7 && c.tiles[i] !== 7) n++; return n; }; // 実の手前の、斬れば崩れる壁
const NOF = !!(globalThis.process && process.env.NOF), NOTOUKA = NOF || !!(globalThis.process && process.env.NOTOUKA); // NOF=1 狐火も灯火も使わない / NOTOUKA=1 灯火だけ使わない
const toB = k => { let b = 0; for (const [a, q] of [['L', 'L'], ['R', 'R'], ['U', 'U'], ['D', 'D'], ['J', 'J'], ['A', 'A'], ['S', 'S'], ['F', 'F'], ['E', 'E']]) if (k & K[a]) b |= B[q]; return b; };
const KAGE = typeof process !== 'undefined' && !!process.env.KAGE; // 影踏みに挑む
export function makeBot(rand) {
  let hotN = 0, kgN = 0; RINGS = typeof process !== 'undefined' && !!process.env.RINGS; let steps = [], F = null, goal = null, plan = null, pf = 0, len = 0, stall = 0, bestD = 1e9; const skip = new Set();
  return M => {
    const s = M.s, p = s.p; if (s.fest && !s.over) { const F = s.fest; let q = null, bv = 1e9; for (const m of F.L) { if (m.y < 10 || m.y > F.y + 26 || m.got) continue; const d = Math.hypot(m.x - F.x, (m.y - F.y) * 0.8) - (m.k === 'm' ? 0 : 22); if (d < bv) { bv = d; q = m; } } if (!q) return { b: F.y < 170 ? B.D : 0 }; let b = 0; if (q.x > F.x + 4) b |= B.R; if (q.x < F.x - 4) b |= B.L; if (q.y > F.y + 6) b |= B.D; if (q.y < F.y - 8) b |= B.U; if (q.k === 'd' && bv < 30) b |= B.A; if (bv > 90 && F.dashCd <= 0) b |= B.S; return { b }; } if (s.over || p.deadT || p.hazT || s.bossDone) { plan = null; return { b: 0 }; }
    if (s.musubi > 0 && p.hp <= p.maxHp - 3 && s.f % 30 === 0) return { b: B.E };
    if (!s.arena) {
      if (KAGE && s.kage && s.kage.st === 'idle' && Math.abs(cx(p) - s.kage.x) < 18 && Math.abs(p.y + p.h - s.kage.y) < 8 && p.onGround) { plan = null; return { b: s.f % 32 < 2 ? B.A : 0 }; }
      if (KAGE && s.hotCalm) { const h = s.enemies.find(q => q.type === 'hotaru' && !q.dead); if (h && (hotN = (hotN || 0) + 1) < 60 * 40) { if (s.f % 30 === 0 || goal !== 'hot') { goal = 'hot'; F = field(s, Math.floor(cx(h) / T), Math.floor(cy(h) / T)); stall = 0; bestD = 1e9; } } else if (goal === 'hot') goal = null; } if (KAGE && s.kage && s.kage.st === 'idle' && (kgN = kgN + 1) < 60 * 30) { if (goal !== 'kage') { goal = 'kage'; F = field(s, Math.floor(s.kage.x / T), Math.floor(s.kage.y / T) - 1); stall = 0; bestD = 1e9; } } else if (goal === 'kage') goal = null; if (goal !== 'hot' && goal !== 'kage') { const frs = s.picks.filter(k => k.kind === 'fruit' && !skip.has(k.fr)).sort((a, b) => a.x - b.x), g = frs[0] || null, key = g ? 'f' + g.fr : 'gate';
      if (goal !== key) { goal = key; const L = s.L; let gy = L.start.y; if (!g) { while (gy > 0 && s.tiles[gy * s.w + L.gateX] === 1) gy--; } steps = g ? stepsTo(s, g) : []; const w0 = steps[0]; F = w0 ? field(s, w0[0], w0[1]) : g ? field(s, Math.floor(cx(g) / T), Math.floor(cy(g) / T)) : field(s, L.gateX + 3, gy); stall = 0; bestD = 1e9; } }
      if (steps.length && goal && goal[0] === 'f' && p.onGround && Math.abs(cx(p) / T - 0.5 - steps[0][0]) < 1.6 && Math.floor(cy(p) / T) === steps[0][1]) { steps.shift(); const g = s.picks.find(k => k.kind === 'fruit' && 'f' + k.fr === goal), w0 = steps[0]; if (g) F = w0 ? field(s, w0[0], w0[1]) : field(s, Math.floor(cx(g) / T), Math.floor(cy(g) / T)); stall = 0; bestD = 1e9; }
      const d = F[Math.floor(cy(p) / T) * s.w + Math.floor(cx(p) / T)]; if (d < bestD - 0.5) { bestD = d; stall = 0; } else if (++stall > 60 * 25 && goal && goal[0] === 'f') { skip.add(+goal.slice(1)); goal = null; }
    }
    if (!plan || ++pf >= len) {
      const hor = s.arena ? 48 : 56, P = plans(s); let best = -1e9, bi = 0; const sc = [];
      const all = s.enemies, pk = s.picks; s.enemies = all.filter(e => !e.dead && Math.abs(e.x - p.x) < 210); s.picks = pk.filter(k => k.kind === 'heart' && Math.abs(k.x - p.x) < 200); const base = cloneState(s); s.enemies = all; s.picks = pk; base.trail = []; base.seed += 1 + Math.floor(rand() * 1e6); const wl = !s.arena && goal && goal[0] === 'f' && walls(s) > 0; // 先のくじは知らない
      for (let i = 0; i < P.length; i++) {
        const c = i === P.length - 1 ? base : cloneState(base), hp0 = c.p.hp, bh = c.boss ? c.boss.hp : 0, eh = c.enemies.reduce((a, e) => a + Math.max(0, e.hp || 0), 0); let gain = 0;
        for (let f = 0; f < hor; f++) { step(c, P[i](f)); c.hitstop = 0; if (c.p.deadT || c.p.hazT) break; if (!s.arena && c.arena) { gain += 40; break; } }
        const q = c.p; let v = gain - (hp0 - q.hp) * 14 - (q.deadT ? 30 : 0) - (q.hazT ? 24 : 0);
        if (s.arena) { const b = c.boss; if (b) { v += (bh - b.hp) * 7; const dx = Math.abs(cx(b) - cx(q)); v -= Math.abs(dx - 34) * 0.02; } else v += 60; }
        else { const X = cx(q), Y = cy(q), tx = Math.max(0, Math.min(s.w - 1, Math.floor(X / T))), ty = Math.max(0, Math.min(s.h - 1, Math.floor(Y / T))); const d = F[ty * s.w + tx]; if (RINGS) v += ringV(c); if (wl) v += holes(s, c) * 14; v -= Math.min(400, d) * (RINGS && c.rings.some(r => r.st === 'run') ? 0.2 : 1) + (q.onGround ? 0 : 1.5); v += (eh - c.enemies.reduce((a, e) => a + Math.max(0, e.hp || 0), 0)) * 0.5; if (stall > 200) v += rand() * Math.min(16, stall / 40); }
        sc.push(v + rand() * 1.2); if (sc[i] > best) { best = sc[i]; bi = i; }
      }
      if (rand() < 0.1) bi = Math.floor(rand() * P.length); // 選びそこない
      plan = P[bi]; pf = 0; len = s.arena ? 15 + Math.floor(rand() * 8) : 18 + Math.floor(rand() * 10);
    }
    return { b: toB(plan(pf)) };
  };
}
void isSolid;
