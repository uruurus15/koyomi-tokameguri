// clash.js — 結びの狐火: 妖狐を追いつめた最後のひと押し。月の光と狐火が正面からぶつかる（決まりだけ。絵は clashview.js）
// 斬るキーを連打すると押し返す（押しっぱなしでも、ゆっくり進む）。押すほど五つの灯が順にともって加勢する。押し負けても命は取られず、もう一度追いつめればやり直せる
import { K, fx, snd } from './core.js';
import { killEnemy } from './sim.js';

export const IN_T = 58, LAMP_AT = [0.46, 0.57, 0.68, 0.79, 0.9], TAP = 0.027, HOLD = 0.0025, PUSH = 0.0021, BOSS_AT = [240, 92], P_AT = [240, 214];
export function startClash(s, e) {
  const p = s.p; e.hp = 1; e.dead = e.gone = false; e.state = 'idle'; e.t = 60; e.alpha = 1; e.z = 0; e.kx = e.ky = 0; e.stunT = 0; e.flash = 8; s.clashN = (s.clashN || 0) + 1;
  s.clash = { t: 0, x: 0.35, lit: 0, tap: 0, from: [e.x, e.y, p.x, p.y] }; s.bullets = []; s.warns = []; s.later = []; s.shots = []; s.zones = []; s.nums = []; for (const o of s.enemies) if (o !== e && !o.dead) { o.dead = o.gone = true; fx(s, 'pop', { x: o.x, y: o.y }); }
  s.eclipse = 0; for (const o of s.props) if (o.toro) o.lit = true; p.nine = p.atkT = p.spT = p.dashT = p.hurtT = 0; p.combo = 0; p.queued = false; p.kx = p.ky = 0; p.moving = false; s.shake = 16; s.hitstop = 8; fx(s, 'clash', { x: e.x, y: e.y }); snd(s, 'nine'); snd(s, 'roar');
}
const ease = k => k * k * (3 - 2 * k);
export function clashStep(s, input, P) {
  const c = s.clash, e = s.boss, p = s.p; c.t++; p.inv = 40; const k = ease(Math.min(1, c.t / 40)); e.x = c.from[0] + (BOSS_AT[0] - c.from[0]) * k; e.y = c.from[1] + (BOSS_AT[1] - c.from[1]) * k; p.x = c.from[2] + (P_AT[0] - c.from[2]) * k; p.y = c.from[3] + (P_AT[1] - c.from[3]) * k; p.face = -Math.PI / 2;
  if (c.t < IN_T) return; if (c.t === IN_T) { snd(s, 'cast'); s.shake = 10; fx(s, 'clashGo', {}); }
  const u = c.t - IN_T; if (P & K.ATK) { c.x += TAP; c.tap = 6; snd(s, 'clashtap'); } else if (c.tap > 0) c.tap--; if (input & K.ATK) c.x += HOLD;
  c.x -= PUSH * (1 + 0.45 * Math.sin(u * 0.045)) * (1 - 0.14 * c.lit); if (u % 6 === 0) s.shake = Math.max(s.shake, 3);
  while (c.lit < 5 && c.x >= LAMP_AT[c.lit]) { c.x += 0.02; s.fx.push({ t: 'snd', n: 'clashlamp', r: 2 ** ([0, 2, 4, 7, 12][c.lit] / 12) }); fx(s, 'clashLamp', { i: c.lit }); c.lit++; s.shake = 6; }
  if (c.x >= 1) { s.clash = null; s.clashWon = true; s.clashF = u; e.hp = 0; p.inv = 120; fx(s, 'clashWin', { x: e.x, y: e.y }); snd(s, 'clashwin'); killEnemy(s, e); s.shake = 30; s.hitstop = 24; }
  else if (c.x <= 0.04) { s.clash = null; e.hp = Math.max(1, Math.round(e.maxHp * 0.05)); e.t = 90; p.hp = Math.max(1, p.hp - Math.round(p.maxHp * 0.12)); p.inv = 90; p.hurtT = 12; p.ky = 3; s.shake = 14; snd(s, 'hurt'); fx(s, 'hurt', { x: p.x, y: p.y }); fx(s, 'toast', { text: '押し負けた！ でも妖狐も息があがっている。もう一度' }); }
}
