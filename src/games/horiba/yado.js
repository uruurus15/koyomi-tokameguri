// yado.js — 小鐘の間のもうひとりの主「鐘負いヤドカリ」の動き（DOM 非依存）。床を横歩きし、殻に入って転がる・跳んで落ちる・泡を吹く。転がりおえると目を回す
import { T } from './data.js';
export const R0 = 15, LEAP = 46, DIZ = 120, BUB = 300;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const span = s => { const q = s.hall; return { L: q.c0 * T + R0, R: (q.c1 + 1) * T - R0, C: q.r0 * T, F: (q.r1 + 1) * T, bx: s.coreAt.c * T + 8 }; };
// x は体のまんなか、y は足もと
export function bornYado(s) { const B = span(s), right = s.p.x < B.bx; return { lord: 'yado', st: 'fall', t: 0, x: right ? B.R - 26 : B.L + 26, y: B.C - 30, vy: 0, dir: [right ? -1 : 1, 0], face: right ? -1 : 1, spin: 0, goal: null, n: 0, left: 0, bub: [], segs: [] }; }

export function stepYado(s, A) { // A: { hurt, snd, fx, rnd, shellHit }
  const b = s.boss, p = s.p, w = s.st.worm, { L, R, F, bx } = span(s), low = s.shell < s.shellMax * 0.5, k = 1 + 0.25 * (1 - s.shell / s.shellMax);
  b.t--; b.run = false;
  const wait = t => { b.st = 'wait'; b.t = Math.round(t); b.goal = null; b.y = F; b.vy = 0; };
  const bump = (d, dmg = w.dmg) => { if (p.hurt === 0 && Math.hypot(b.x - p.x, b.y - 13 - p.y) < d) { A.hurt(s, dmg, '鐘負いヤドカリ'); p.drill = null; p.hurt = 60; p.vx = Math.sign(p.x - b.x || 1) * 3; p.vy = -1.6; } };
  if (b.st === 'fall') { b.vy += 0.3; b.y += b.vy; if (b.y >= F) { A.snd(s, 'boom'); A.fx(s, 'bossOut', { x: b.x, y: F }); wait(80); } }
  else if (b.st === 'wait') {
    if (b.goal === null) b.goal = clamp((b.x < bx ? L : R) + (b.x < bx ? 1 : -1) * A.rnd(s) * 46, L, R);
    const d = b.goal - b.x, v = 0.6 * k; if (Math.abs(d) > v) { b.x += Math.sign(d) * v; b.run = true; } else if (b.t % 40 === 0) b.goal = null;
    b.face = p.x < b.x ? -1 : 1; if (b.t <= 0) pick();
  } else if (b.st === 'tell') {
    if (b.kind === 'low') { b.spin += b.dir[0] * (0.12 + 0.5 * (1 - b.t / b.t0)); if (b.t % 6 === 0) A.fx(s, 'bossTell', { x: b.x - b.dir[0] * 10, y: F - 2, d: [-b.dir[0], 0] }); }
    if (b.t <= 0) { b.st = 'rush'; b.t = 999; b.hit = false; if (b.kind === 'low') { b.vy = 0; A.snd(s, 'boom'); } else { b.x0 = b.x; b.k = 0; A.snd(s, 'throw'); } }
  } else if (b.st === 'rush' && b.kind === 'low') {
    const v = w.sp * 0.98 * k; b.x += b.dir[0] * v; b.spin += b.dir[0] * v / 13; b.vy += 0.2; b.y = Math.min(F, b.y + b.vy); if (b.y >= F) b.vy = 0; bump(18);
    if (b.x <= L || b.x >= R) { b.x = clamp(b.x, L, R); A.snd(s, 'thud'); A.fx(s, 'bonk', { x: b.x + b.dir[0] * 14, y: F - 14, d: b.dir[0] }); if (--b.left > 0) { b.dir = [-b.dir[0], 0]; b.vy = -2.7; } else { b.st = 'dizzy'; b.t = DIZ; b.y = F; b.dir = [-b.dir[0], 0]; b.face = b.dir[0]; b.hit = false; } }
  } else if (b.st === 'rush') { // 跳んで、しるしの所へ落ちる
    b.k = Math.min(1, b.k + k / LEAP); b.x = b.x0 + (b.tx - b.x0) * b.k; b.y = F - Math.sin(b.k * Math.PI) * 62; if (b.k > 0.45) bump(17);
    if (b.k >= 1) { b.y = F; A.snd(s, 'boom'); A.fx(s, 'bossOut', { x: b.x, y: F }); if (p.hurt === 0 && p.y > F - 22 && Math.abs(p.x - b.x) < 30) { A.hurt(s, w.dmg, '鐘負いヤドカリ'); p.drill = null; p.hurt = 60; p.vx = Math.sign(p.x - b.x || 1) * 3; p.vy = -1.6; } if (low && !b.again) { b.again = true; aim(); b.st = 'tell'; b.t = b.t0 = Math.round(w.tell * 0.7 / k); } else { b.again = false; wait(w.wait / k); } }
  } else if (b.st === 'spit') {
    b.face = p.x < b.x ? -1 : 1; if (b.t % 11 === 5) { const i = Math.floor(b.t / 11); b.bub.push({ x: b.x + b.face * 9, y: F - 12, vx: b.face * (0.7 + (i % 3) * 0.55), vy: -0.35 - A.rnd(s) * 0.35, r: 5 + (i % 2) * 1.6, t: 0, ph: i * 1.7 }); A.snd(s, 'pop'); } if (b.t <= 0) wait(w.wait * 0.7 / k);
  } else if (b.st === 'dizzy') { if (b.t <= 0) wait(w.wait * 0.6 / k); }
  else if (b.st === 'flee') { b.vy += 0.3; b.y = Math.min(F, b.y + b.vy); b.x = clamp(b.x + b.kx, L, R); b.kx *= 0.95; b.spin += b.kx / 13; if (b.y >= F && b.t <= 0) wait(w.wait * 1.4 / k); }
  // 泡: ゆっくりただよい、さわるとはじける。斬れば安全に割れる
  for (const q of b.bub) { q.t++; q.vx += (Math.sign(p.x - q.x) * 0.5 - q.vx) * 0.012; q.x = clamp(q.x + q.vx, L - 8, R + 8); q.y += q.vy * Math.min(1, 40 / (q.t + 20) + 0.35) + Math.sin(q.t * 0.05 + q.ph) * 0.16; if (q.y < F - 96) q.vy = 0.14; if (q.t > BUB) burst(q); else if (p.hurt === 0 && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 6) { burst(q); A.hurt(s, w.dmg * 0.6, 'ヤドカリの泡'); p.hurt = 50; p.vy = Math.min(p.vy, -1); } }
  if (b.bub.length) b.bub = b.bub.filter(q => !q.done);
  function burst(q) { q.done = true; A.fx(s, 'bubPop', { x: q.x, y: q.y }); }
  function aim() { b.kind = 'drop'; b.tx = clamp(p.x, L, R); if (Math.abs(b.tx - bx) < 34) b.tx = bx + (Math.sign(b.tx - bx) || 1) * 36; b.ty = F; b.face = b.tx < b.x ? -1 : 1; b.dir = [0, 1]; }
  function pick() {
    const m = A.rnd(s); b.n++; b.hit = false; b.again = false; b.st = 'tell'; b.t = b.t0 = Math.round(w.tell / k);
    if (b.n === 1 || m < 0.44) { b.kind = 'low'; const d = b.x < bx ? 1 : -1; b.dir = [d, 0]; b.face = d; b.tx = b.x; b.ty = F - 10; b.left = low ? 3 : 2; b.t = b.t0 = b.t + 8; }
    else if (m < 0.76) aim(); else { b.kind = 'spit'; b.st = 'spit'; b.t = low ? 77 : 55; b.dir = [0, 1]; }
    A.snd(s, 'rumble');
  }
}
// 斬りつけ: 転がり・跳びかかりをはじく / 目を回したところを打つ / 泡を割る。主に当たったら true
export function slashYado(s, A) {
  const b = s.boss, p = s.p, hx = p.x + p.face * 8; for (const q of b.bub) if (!q.done && Math.hypot(q.x - hx, q.y - p.y) < 25) { q.done = true; s.bubs = (s.bubs || 0) + 1; A.fx(s, 'bubPop', { x: q.x, y: q.y }); A.snd(s, 'pop'); }
  if (b.hit || !(b.st === 'rush' || b.st === 'dizzy') || Math.hypot(b.x - hx, b.y - 13 - p.y) > 31) return false; const diz = b.st === 'dizzy';
  b.hit = true; b.st = 'flee'; b.t = 40; b.vy = -2.4; b.kx = (Math.sign(b.x - p.x) || 1) * 2; if (diz) s.dizHit = (s.dizHit || 0) + 1; p.hurt = Math.max(p.hurt, 22); A.shellHit(s, s.shellMax * (diz ? 0.07 : 0.09), true); A.fx(s, 'bossHit', { x: b.x, y: b.y - 13 }); A.snd(s, 'clank'); return true;
}
