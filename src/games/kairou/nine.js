// nine.js — 弾返しと「九尾の舞」（決まりだけ。絵は nineview.js）
// 敵の弾を斬ると、狐火になって妖へ返る。三段目なら大きく返る。返す・見切る・祓うで尾がともり、九つそろうと舞える
import { fx, snd } from './core.js';
import { hit } from './sim.js';

export const TAILS = 9, NINE_T = 84, NINE_EVERY = 6, NINE_R = 58;
export const GAIN = { kill: 0.34, elite: 1.2, mikiri: 0.6, ret: 0.25, boss: 0.09 };
// 最後の夜だけ: 月下の妖狐を斬ると尾が早くともり、九つめの狐火まで浴びせると妖狐が体勢を崩す（NINE_STUN こま、追い打ちの間）
export const YOKO_K = 3.4, NINE_STUN = 120, NINE_STUN2 = 66, YOKO_DMG = 1.6;
export const retDmg = s => 7 + s.area * 3, nineDmg = s => 15 + s.area * 5;
export function gain(s, k) {
  if (s.p.nine > 0) return; const a = s.tails || 0; s.tails = Math.min(TAILS, a + GAIN[k] * (k === 'boss' && s.enemies.some(e => e.id === 'yoko' && !e.dead) ? YOKO_K : 1));
  if (a < TAILS - 0.001 && s.tails >= TAILS - 0.001) { s.tails = TAILS; fx(s, 'tailsFull', { x: s.p.x, y: s.p.y }); snd(s, 'tails'); if (!s.nines) fx(s, 'toast', { text: '九尾の舞が使える！' }); }
}
const live = s => s.enemies.filter(e => !e.dead && e.spawnT <= 0 && !(e.alpha < 0.5));
export function giveBack(s, q, big) { // 斬った弾 → 狐火
  const p = s.p, a = Math.atan2(q.y - p.y, q.x - p.x); s.returns = (s.returns || 0) + 1;
  s.shots.push({ x: q.x, y: q.y, vx: Math.cos(a) * 4.6, vy: Math.sin(a) * 4.6, r: big ? 6 : 4, dmg: retDmg(s) * (big ? 1.8 : 1), life: 80, fox: true, big, turn: 0.16 });
  fx(s, 'giveBack', { x: q.x, y: q.y }); if (s.retSnd !== s.timeF) { s.retSnd = s.timeF; snd(s, 'giveBack'); } gain(s, 'ret');
  if (s.returns === 1) fx(s, 'toast', { text: '弾を斬って返せ！' });
}
export function startNine(s) {
  const p = s.p; if ((s.tails || 0) < TAILS || p.nine > 0 || s.over || p.hp <= 0) return false;
  s.tails = 0; s.nines = (s.nines || 0) + 1; p.nine = NINE_T; p.atkT = p.spT = p.dashT = 0; p.combo = 0; p.queued = false; p.inv = Math.max(p.inv, NINE_T + 24); p.kx = p.ky = 0;
  for (const q of s.bullets) if (q.cut !== false && Math.hypot(q.x - p.x, q.y - p.y) < 130) { q.dead = true; fx(s, 'pop', { x: q.x, y: q.y }); }
  s.hitstop = 30; s.shake = Math.max(s.shake, 8); fx(s, 'nine', { x: p.x, y: p.y }); snd(s, 'nine'); return true;
}
export function nineStep(s) {
  const p = s.p, t = NINE_T - p.nine; p.nine--; p.spCd = Math.max(p.spCd, 1);
  if (p.nine === 0) { const b = live(s).find(e => e.id === 'yoko'); if (b && !b.hide && !s.eclipse && !(b.stunT > 0) && Math.hypot(b.x - p.x, b.y - p.y) < 190) { b.stunT = b.form === 2 ? NINE_STUN2 : NINE_STUN; b.state = 'idle'; b.t = 0; b.z = 0; b.alpha = 1; s.warns = []; s.bullets = []; s.shake = Math.max(s.shake, 14); fx(s, 'nineBreak', { x: b.x, y: b.y }); snd(s, 'taiko'); } }
  if (t === 0) for (const e of live(s)) if (Math.hypot(e.x - p.x, e.y - p.y) - e.r < NINE_R) hit(s, e, nineDmg(s), 'nine', 6);
  if (t >= 8 && (t - 8) % NINE_EVERY === 0 && (t - 8) / NINE_EVERY < TAILS) {
    const i = (t - 8) / NINE_EVERY, a = -Math.PI / 2 + (i - 4) * 0.36 * (i % 2 ? 1 : -1), L = live(s).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y));
    s.shots.push({ x: p.x + Math.cos(a) * 14, y: p.y - 6 + Math.sin(a) * 14, vx: Math.cos(a) * 4.8, vy: Math.sin(a) * 4.8, r: 6, dmg: nineDmg(s) * (L.length && L[i % L.length].id === 'yoko' ? YOKO_DMG : 1), life: 120, fox: true, big: true, turn: 0.13, aim: L.length ? L[i % L.length] : null }); snd(s, 'cast');
  }
}
// 狐火は曲がって追う。相手が倒れたら、いちばん近い妖へ
export function steer(s, q) {
  if (!q.aim || q.aim.dead || q.aim.spawnT > 0 || q.aim.alpha < 0.5) { let b = null, bd = 1e9; for (const e of live(s)) { const d = Math.hypot(e.x - q.x, e.y - q.y); if (d < bd) { bd = d; b = e; } } q.aim = b; } if (!q.aim) return;
  const v = Math.hypot(q.vx, q.vy), a = Math.atan2(q.vy, q.vx), b = Math.atan2(q.aim.y - q.y, q.aim.x - q.x); let d = b - a; while (d > Math.PI) d -= 6.28319; while (d < -Math.PI) d += 6.28319; q.turn += 0.004; const n = a + Math.max(-q.turn, Math.min(q.turn, d)); q.vx = Math.cos(n) * v; q.vy = Math.sin(n) * v;
}
