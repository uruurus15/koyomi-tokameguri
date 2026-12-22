// komori.js — 眠り鐘の間のもうひとりの主「やまびこ蝙蝠」の動き（DOM 非依存）。天井にぶらさがり、舞いおりる・こだまを放つ・つららを落とす。こだまを斬って打ち返すと、落ちて目を回す
import { T } from './data.js';
export const DIZ = 150, ICE_T = 54, HALF = 78, SWOOP = 62, NAME = 'やまびこ蝙蝠';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const span = s => { const q = s.hall; return { L: q.c0 * T + 18, R: (q.c1 + 1) * T - 18, C: q.r0 * T, F: (q.r1 + 1) * T, bx: s.coreAt.c * T + 8 }; };
// x, y は体のまんなか。ぶらさがる高さは天井から 17
export function bornKomori(s) { const B = span(s), right = s.p.x < B.bx; return { lord: 'komori', st: 'come', t: 70, x: right ? B.R : B.L, y: B.C - 30, vy: 0, kx: 0, dir: [0, 1], face: right ? -1 : 1, goal: null, n: 0, wav: [], ice: [], segs: [], fly: true }; }

export function stepKomori(s, A) { // A: { hurt, snd, fx, rnd, shellHit }
  const b = s.boss, p = s.p, w = s.st.worm, { L, R, C, F, bx } = span(s), H = C + 17, low = s.shell < s.shellMax * 0.5, k = 1 + 0.25 * (1 - s.shell / s.shellMax);
  b.t--; b.fly = b.st !== 'wait' || b.goal !== null;
  const wait = t => { b.st = 'wait'; b.t = Math.round(t); b.goal = null; b.vy = 0; }, knock = (x, dmg, why, hurt = 60) => { A.hurt(s, dmg, why); p.drill = null; p.hurt = hurt; p.vx = Math.sign(p.x - x || 1) * 3; p.vy = -1.6; };
  if (b.st === 'come') { b.y += (H - b.y) * 0.08; if (b.t <= 0) wait(50); }
  else if (b.st === 'wait') {
    b.y += (H - b.y) * 0.1; if (b.goal === null && b.t % 70 === 30) b.goal = clamp((A.rnd(s) < 0.5 ? L : R) + (A.rnd(s) - 0.5) * 60, L, R);
    if (b.goal !== null) { const d = b.goal - b.x, v = 1.5 * k; b.face = Math.sign(d) || b.face; if (Math.abs(d) > v) { b.x += Math.sign(d) * v; b.y += 0.7; } else b.goal = null; } else b.face = p.x < b.x ? -1 : 1;
    if (b.t <= 0) pick();
  } else if (b.st === 'tell') {
    if (b.kind === 'drop') { b.x += (b.x0 - b.x) * 0.12; b.y += (H + 4 - b.y) * 0.1; b.face = b.dx; }
    if (b.kind === 'echo') { b.y += (b.ey - b.y) * 0.1; b.face = p.x < b.x ? -1 : 1; }
    if (b.t <= 0) { b.hit = false; if (b.kind === 'drop') { b.st = 'rush'; b.t = 999; b.k = 0; b.x0 = b.x; b.y0 = b.y; A.snd(s, 'throw'); } else { b.st = 'sing'; b.t = (low ? 5 : 3) * 20 + 6; } }
  } else if (b.st === 'rush') { // 舞いおりて、向こうの天井へ抜ける
    b.k = Math.min(1, b.k + k / SWOOP); const u = 2 * b.k - 1; b.x = b.x0 + (b.x1 - b.x0) * b.k; b.y = b.y0 + (F - 15 - b.y0) * (1 - Math.abs(u) ** 1.35); b.face = Math.sign(b.x1 - b.x0) || 1;
    if (p.hurt === 0 && Math.hypot(b.x - p.x, b.y - p.y) < 17) knock(b.x, w.dmg, NAME);
    if (b.k >= 1) { if (low && !b.again) { b.again = true; aim(); b.st = 'tell'; b.t = b.t0 = Math.round(w.tell * 0.75 / k); } else { b.again = false; wait(w.wait / k); } }
  } else if (b.st === 'sing') {
    b.y += (b.ey - b.y) * 0.1; if (b.t % 20 === 6 && b.t > 6) { b.face = p.x < b.x ? -1 : 1; const a = Math.atan2(clamp(p.y, C + 14, F - 10) - b.y, p.x - b.x), v = 1.75 * k; b.wav.push({ x: b.x + b.face * 12, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, t: 0, r: 6 }); A.snd(s, 'pop'); A.fx(s, 'sing', { x: b.x, y: b.y }); } if (b.t <= 0) wait(w.wait * 0.8 / k);
  } else if (b.st === 'fall') { b.vy += 0.24; b.y = Math.min(F - 13, b.y + b.vy); if (b.y >= F - 13) { b.st = 'dizzy'; b.t = DIZ; b.hit = false; A.snd(s, 'boom'); A.fx(s, 'bossOut', { x: b.x, y: F }); } }
  else if (b.st === 'dizzy') { if (b.t <= 0) wait(w.wait * 0.7 / k); }
  else if (b.st === 'flee') { b.x = clamp(b.x + b.kx, L, R); b.kx *= 0.95; b.y += (H - b.y) * 0.09; if (b.t <= 0) wait(w.wait * 1.3 / k); }
  // こだま: まっすぐ進む。斬ると向きが返り、蝙蝠に当たると落ちる
  for (const q of b.wav) {
    q.t++; q.x += q.vx; q.y += q.vy; q.r = Math.min(11, 6 + q.t * 0.06); if (q.back) { const a = Math.atan2(b.y - q.y, b.x - q.x); q.a = a; q.vx = Math.cos(a) * 4.4; q.vy = Math.sin(a) * 4.4; if (Math.hypot(b.x - q.x, b.y - q.y) < 16) { q.done = true; s.echoed = (s.echoed || 0) + 1; A.fx(s, 'bossHit', { x: b.x, y: b.y }); if (b.st !== 'dizzy' && b.st !== 'fall') { b.st = 'fall'; b.vy = -1.2; b.t = 99; A.snd(s, 'clank'); } } }
    else if (p.hurt === 0 && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 5) { q.done = true; knock(q.x, w.dmg * 0.6, 'こだま', 50); }
    if (q.x < L - 18 || q.x > R + 18 || q.y < C - 6 || q.y > F + 6 || q.t > 260) { q.done = true; if (!q.back) A.fx(s, 'bubPop', { x: q.x, y: q.y }); }
  }
  if (b.wav.length) b.wav = b.wav.filter(q => !q.done);
  // つらら: しるしの出た所へ落ちる
  for (const q of b.ice) { q.t--; if (q.t > 0) continue; q.vy += 0.34; q.y += q.vy; if (p.hurt === 0 && Math.abs(q.x - p.x) < 10 && Math.abs(q.y - p.y) < 13) { q.done = true; knock(q.x, w.dmg * 0.7, 'つらら', 50); } if (q.y >= F - 5) q.done = true; if (q.done) { A.fx(s, 'iceHit', { x: q.x, y: Math.min(q.y, F - 3) }); A.snd(s, 'thud'); } }
  if (b.ice.length) b.ice = b.ice.filter(q => !q.done);
  function aim() { b.kind = 'drop'; b.tx = clamp(p.x, L + 6, R - 6); if (Math.abs(b.tx - bx) < 30) b.tx = bx + (Math.sign(b.tx - bx) || 1) * 32; b.ty = F; const d = b.x < b.tx ? 1 : -1; b.dx = d; b.x0 = clamp(b.tx - d * HALF, L - 6, R + 6); b.x1 = clamp(b.tx * 2 - b.x0, L - 6, R + 6); b.x0 = b.tx * 2 - b.x1; b.dir = [0, 1]; }
  function pick() {
    const m = A.rnd(s); b.n++; b.hit = false; b.again = false; b.st = 'tell'; b.t = b.t0 = Math.round(w.tell / k);
    if (b.n !== 1 && m < 0.38) aim();
    else if (b.n === 1 || m < 0.78) { b.kind = 'echo'; b.dir = [0, 1]; b.ey = C + 42; }
    else { b.kind = 'ice'; b.st = 'shake'; b.t = 46; const n = low ? 6 : 4; for (let i = 0; i < n; i++) b.ice.push({ x: i ? clamp(p.x + (i % 2 ? -1 : 1) * (34 + (i >> 1) * 34) + (A.rnd(s) - 0.5) * 10, L - 10, R + 10) : clamp(p.x, L - 10, R + 10), y: C + 6, vy: 0, t: ICE_T + i * 9 }); }
    A.snd(s, 'rumble');
  }
  if (b.st === 'shake' && b.t <= 0) wait(w.wait * 0.8 / k);
}
// 斬りつけ: こだまを打ち返す / つららを割る / 舞いおりをはじく / 落ちたところを打つ
export function slashKomori(s, A) {
  const b = s.boss, p = s.p, hx = p.x + p.face * 9; for (const q of b.wav) if (!q.back && Math.hypot(q.x - hx, q.y - p.y) < 27) { q.back = true; q.t = 0; s.parry = (s.parry || 0) + 1; A.fx(s, 'echo', { x: q.x, y: q.y }); A.snd(s, 'clank'); }
  for (const q of b.ice) if (q.t <= 0 && Math.hypot(q.x - hx, q.y - p.y) < 22) { q.done = true; A.fx(s, 'iceHit', { x: q.x, y: q.y }); }
  if (b.hit || !(b.st === 'rush' || b.st === 'dizzy') || Math.hypot(b.x - hx, b.y - p.y) > 30) return false; const diz = b.st === 'dizzy';
  b.hit = true; b.st = 'flee'; b.t = 46; b.kx = (Math.sign(b.x - p.x) || 1) * 2; if (diz) s.dizHit = (s.dizHit || 0) + 1; p.hurt = Math.max(p.hurt, 22); A.shellHit(s, s.shellMax * (diz ? 0.07 : 0.08), true); A.fx(s, 'bossHit', { x: b.x, y: b.y }); A.snd(s, 'clank'); return true;
}
