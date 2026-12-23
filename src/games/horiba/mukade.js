// mukade.js — 眠り鐘の主「鈴鳴り百足」の動き（DOM 非依存）。姿を隠さず壁と天井をはい、落ちる・走る・火の玉を吐く・鐘に巻きつく
import { T } from './data.js';
export const SEG = 15, GAP = 7.6, GRIP = 3, COIL_T = 60 * 8, FLY = 44, POOL = 110;
export const box = s => { const q = s.hall, L = q.c0 * T + 9, R = (q.c1 + 1) * T - 9, C = q.r0 * T + 9, F = (q.r1 + 1) * T - 9; return { L, R, C, F, h: F - C, w: R - L }; };
// 壁と天井の道のり: 0 左の床ぎわ → h 左上のかど → h+w 右上 → 2h+w 右の床ぎわ。外は床の下
export function along(B, u) { const { L, R, C, F, h, w } = B; return u < h ? [L, F - u, 0, -1] : u < h + w ? [L + u - h, C, 1, 0] : [R, C + u - h - w, 0, 1]; }
export function born(s) { return { lord: 'mukade', st: 'wait', t: 110, x: -99, y: -99, u: -150, goal: null, segs: Array.from({ length: SEG }, () => ({ x: -99, y: -99 })), dir: [0, -1], n: 0, shots: [], pools: [], sinceCoil: 9, fresh: true }; }
// 体の節は、頭の通った道をそのままたどる。壁と天井では道のり u の上でつながり、離れているあいだは足あと b.tr をたどる
const snap = (B, z) => { const { L, R, C, F, h, w } = B, D = [[Math.abs(z.x - L), clamp(F - z.y, -200, h)], [Math.abs(z.y - C), h + clamp(z.x - L, 0, w)], [Math.abs(z.x - R), h + w + clamp(z.y - C, 0, h + 200)]].reduce((a, c) => c[0] < a[0] ? c : a); return D; };
function follow(b, B) {
  const onWall = b.st === 'wait' || b.st === 'tell' || b.st === 'spit';
  if (b.fresh && b.st === 'wait' && b.rail !== 1) { b.rail = 1; for (const g of b.segs) g.u = b.u; }
  if (!onWall) b.rail = 0; else if (!b.rail) { const N = b.segs.map(g => snap(B, g)); if (N.every(d => d[0] < 1.5)) { b.rail = 1; b.segs.forEach((g, i) => { g.u = N[i][1]; }); } }
  if (b.rail) { let u = b.u; for (const g of b.segs) { const d = u - g.u; if (Math.abs(d) > GAP) g.u += d - Math.sign(d) * GAP; u = g.u; [g.x, g.y] = along(B, g.u); } b.tr = null; return; }
  if (!b.tr) { b.tr = []; let p = b; for (const g of b.segs) { const n = Math.max(1, Math.round(Math.hypot(g.x - p.x, g.y - p.y) / 2)); for (let k = 0; k < n; k++) b.tr.push([p.x + (g.x - p.x) * k / n, p.y + (g.y - p.y) * k / n]); p = g; } b.tr.push([p.x, p.y]); }
  if (Math.hypot(b.x - b.tr[0][0], b.y - b.tr[0][1]) >= 1) b.tr.unshift([b.x, b.y]);
  let k = 0, px = b.x, py = b.y, need = GAP, used = 0; for (const g of b.segs) { for (;;) { const q = b.tr[k]; if (!q) break; const dx = q[0] - px, dy = q[1] - py, d = Math.hypot(dx, dy); if (d < need) { need -= d; px = q[0]; py = q[1]; k++; continue; } px += dx / d * need; py += dy / d * need; need = GAP; used = k; break; } g.x = px; g.y = py; } if (b.tr.length > used + 8 && b.tr[k]) b.tr.length = used + 8;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function stepMukade(s, A) { // A: { hurt, snd, fx, rnd, shellHit }
  const b = s.boss, p = s.p, w = s.st.worm, B = box(s), { L, R, C, F, h } = B, U = 2 * h + B.w, k = 1 + 0.25 * (1 - s.shell / s.shellMax), bx = s.coreAt.c * T + 8, by = s.coreAt.r * T, top = F - 23, onBell = Math.abs(p.x - bx) < 30 && p.y < top + 4; // top: 鐘の上の面
  b.t--; b.run = false;
  const walk = sp => { const d = b.goal - b.u, m = Math.min(Math.abs(d), sp); b.u += Math.sign(d) * m; const [x, y, dx, dy] = along(B, b.u); b.x = x; b.y = y; if (m > 0.05) { b.run = true; b.dir = [dx * Math.sign(d), dy * Math.sign(d)]; } return Math.abs(d) <= sp; };
  const wait = t => { b.st = 'wait'; b.t = Math.round(t); b.goal = null; };
  if (b.st === 'wait') { if (b.goal === null) b.goal = h + 16 + A.rnd(s) * (B.w - 32); if (walk(b.fresh ? 2.6 : 1.7 * k)) { b.goal = h + 16 + A.rnd(s) * (B.w - 32); b.fresh = false; } if (b.t <= 0) pickMove(); }
  else if (b.st === 'tell') {
    if (b.kind === 'drop') { b.goal = h + b.tx - L; const on = walk(5.4); if (b.t % 5 === 0) A.fx(s, 'bossTell', { x: b.tx, y: C - 8, d: [0, 1] }); if (b.t <= 0 && on) { b.st = 'rush'; b.t = 200; b.vy = 0.6; b.x = b.tx; b.dir = [0, 1]; A.snd(s, 'boo'); } }
    else if (b.kind === 'low') { const on = walk(6); if (b.t % 5 === 0) A.fx(s, 'bossTell', { x: b.tx, y: b.ty, d: b.dir2 }); if (b.t <= 0 && on) { b.st = 'rush'; b.t = 200; b.dir = b.dir2; b.y = F - 1; A.snd(s, 'boom'); A.fx(s, 'bossOut', { x: b.tx, y: b.ty }); } }
    else if (b.t <= 0) { b.st = 'spit'; b.t = 40; b.px = clamp(p.x, L + 6, R - 6); }
  } else if (b.st === 'rush') {
    if (b.kind === 'drop' && b.bell && b.y >= top - 5) { // 鐘の上へ落ちた: ひと鳴りさせて、こよみの側へすべり落ちる
      if (!b.slip) { b.y = top - 5; b.slip = Math.sign(p.x - b.x) || (A.rnd(s) < 0.5 ? -1 : 1); b.hold = 12; b.dir = [b.slip, 0]; A.snd(s, 'ring'); A.fx(s, 'bossOut', { x: b.x, y: top }); } else if (b.hold > 0) b.hold--; else { b.x += b.slip * 2.8; if (Math.abs(b.x - bx) > 35) { b.bell = false; b.vy = 1; b.dir = [0, 1]; } }
    } else if (b.kind === 'drop') { b.vy += 0.42; b.y += b.vy; if (b.y >= F - 1) { b.y = F - 1; b.kind = 'low'; b.dir = [p.x === b.x ? (b.x < bx ? -1 : 1) : Math.sign(p.x - b.x), 0]; b.hold = 14; A.snd(s, 'boom'); A.fx(s, 'bossOut', { x: b.x, y: F + 8 }); } }
    else if (b.hold > 0) b.hold--; // 着地のひと呼吸
    else { b.x += b.dir[0] * w.sp * k; b.y = F - 1; if (b.x <= L || b.x >= R) { b.u = b.x <= L ? 0 : U; wait(w.wait / k); } }
    if (p.hurt === 0) for (const g of [b, ...b.segs.slice(0, 8)]) if (Math.hypot(g.x - p.x, g.y - p.y) < 12.5) { A.hurt(s, w.dmg, '鈴鳴り百足'); p.drill = null; p.hurt = 60; p.vx = Math.sign(p.x - g.x || 1) * 3; p.vy = -1.6; break; }
  } else if (b.st === 'spit') { // 火の玉を三つ。落ちた所は、しばらく熱い
    if (b.t % 12 === 4) { const i = Math.floor(b.t / 12), x1 = clamp(b.px + [0, -46, 46][i % 3], L, R); b.shots.push({ x0: b.x, y0: b.y, x1, dy: Math.abs(x1 - bx) < 26 ? -32 : 0, t: 0 }); A.snd(s, 'boo'); } if (b.t <= 0) wait(w.wait * 0.8 / k);
  } else if (b.st === 'coil') { // 鐘に巻きつく: 殻がほとんど削れなくなる。斬って手をはなさせる
    b.a = (b.a || 0) + 0.075; const tx = bx + Math.cos(b.a) * 27, ty = by - 5 + Math.sin(b.a) * 15, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(d, 4.2); b.x += dx / d * sp; b.y += dy / d * sp; b.dir = [dx / d, dy / d]; b.run = true; b.on = b.on || d < 10; if (b.jolt > 0) b.jolt--; if (b.t <= 0) back();
  } else if (b.st === 'back') { const e = b.x < bx ? L : R, dx = e - b.x, dy = F - 4 - b.y, d = Math.hypot(dx, dy); b.run = true; if (d < 5) { b.u = e === L ? 0 : U; wait(w.wait / k); } else { b.x += dx / d * 3.4; b.y += dy / d * 3.4; b.dir = [dx / d, dy / d]; } }
  else if (b.st === 'flee') { b.t++; b.vy = (b.vy || 0) + 0.2; b.y += Math.min(4, b.vy); b.dir = [0, 1]; if (b.y > F + 130) { b.u = b.x < bx ? -40 : U + 40; b.fresh = true; wait(w.wait * 1.5); } }
  for (const q of b.shots) if (++q.t >= FLY) { q.done = true; A.fx(s, 'ember', { x: q.x1, y: F + 7 + q.dy }); b.pools.push({ x: q.x1, dy: q.dy, t: POOL }); if (p.hurt === 0 && Math.abs(p.x - q.x1) < 13 && p.y > F + q.dy - 20 && p.y < F + q.dy + 12) { A.hurt(s, w.dmg * 0.8, '火の玉'); p.hurt = 60; p.drill = null; } }
  if (b.shots.length) b.shots = b.shots.filter(q => !q.done);
  for (const q of b.pools) { q.t--; if (p.hurt === 0 && q.t > 12 && Math.abs(p.x - q.x) < 10 && p.y > F + q.dy - 8 && p.y < F + q.dy + 12) { A.hurt(s, w.dmg * 0.4, '残り火'); p.hurt = 50; p.vy = -2; } } if (b.pools.length) b.pools = b.pools.filter(q => q.t > 0);
  follow(b, B);

  function back() { b.st = 'back'; b.t = 0; b.on = false; }
  function pickMove() {
    const m = A.rnd(s); b.n++; b.hit = false; b.sinceCoil++; b.st = 'tell'; b.t = Math.round(w.tell / k);
    if (s.shell < s.shellMax * 0.62 && b.sinceCoil > 4 && m < 0.55) { b.sinceCoil = 0; b.kind = 'coil'; b.st = 'coil'; b.t = COIL_T; b.grip = GRIP; b.on = false; b.a = Math.atan2(b.y - by, b.x - bx); b.told = (b.told || 0) + 1; A.fx(s, 'coil', { x: bx, y: by - 26, first: b.told === 1 }); A.snd(s, 'rumble'); return; }
    if (b.n === 1 || m < 0.42) { b.kind = 'drop'; b.tx = clamp(p.x, L + 6, R - 6); b.bell = onBell; b.slip = 0; if (onBell) b.tx = clamp(p.x, bx - 20, bx + 20); else if (Math.abs(b.tx - bx) < 34) b.tx = bx + (Math.sign(b.tx - bx) || 1) * 36; b.ty = C; }
    else if (m < 0.72) { b.kind = 'spit'; b.tx = b.x; b.ty = b.y; }
    else { b.kind = 'low'; const left = b.x < bx; b.goal = left ? 0 : U; b.dir2 = [left ? 1 : -1, 0]; b.tx = left ? L - 8 : R + 8; b.ty = F - 1; }
    A.snd(s, 'rumble');
  }
}
// 斬りつけ。当たったら true
export function slashMukade(s, A) {
  const b = s.boss, p = s.p, near = g => Math.hypot(g.x - p.x - p.face * 6, g.y - p.y) < 27;
  if (b.st === 'coil' && b.on && [b, ...b.segs].some(near)) { b.grip--; b.jolt = 14; A.fx(s, 'coilHit', { x: p.x + p.face * 14, y: p.y, n: b.grip }); A.snd(s, 'clank'); if (b.grip <= 0) { off(); s.coilOff = (s.coilOff || 0) + 1; } return true; }
  if (b.st === 'rush' && !b.hit && [b, ...b.segs.slice(0, 3)].some(near)) { off(); return true; }
  return false;
  function off() { b.hit = true; b.st = 'flee'; b.t = 0; b.vy = -2.6; b.on = false; p.hurt = Math.max(p.hurt, 22); A.shellHit(s, s.shellMax * 0.09, true); A.fx(s, 'bossHit', { x: b.x, y: b.y }); A.snd(s, 'clank'); }
}
export const coiled = s => !!(s.boss && s.boss.st === 'coil' && s.boss.on);
