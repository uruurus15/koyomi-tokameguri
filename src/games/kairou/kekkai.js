// kekkai.js — 結界柱: 三部屋目からときどき立つ。輪の中の妖は傷を受けにくい（KK）。柱を KH 回打つと割れ、輪の中の妖がいっせいにすくむ
import { fx, snd, blocked } from './core.js';
import { gain } from './nine.js';
export const KR = 104, KK = 0.4, KH = 4, KDAZE = 100;
const SPOTS = [[128, 104], [352, 104], [240, 92], [110, 172], [370, 172], [160, 142], [320, 142]];
// 柱を立てる部屋か。回廊の種と部屋の番号だけで決まる（くじは引かない）
export function placeKekkai(s, hsh) {
  if (s.roomNo < 2 || s.room.horde || s.room.theme === 'moon') return; const b = (s.seed * 23 + s.area * 4421 + s.roomNo * 60493) | 0, want = hsh(b) < (s.area ? 0.55 : 0.4) ? (s.area && hsh(b + 5) < 0.3 ? 2 : 1) : 0; let got = 0;
  for (let k = 0; got < want && k < 24; k++) { const [x, y] = SPOTS[Math.floor(hsh(b + 11 + k * 31) * SPOTS.length)]; if (blocked(s, x, y, 13) || s.props.some(o => Math.hypot(o.x - x, o.y - y) < (o.kekkai ? 150 : 30))) continue; s.props.push({ x, y, r: 9, kekkai: true, hp: KH, hitF: -99, t: 0 }); got++; }
}
const near = (o, e) => Math.hypot(o.x - e.x, (o.y - e.y) * 1.25) < KR;
export const inRing = (s, e) => s.room.kind === 'combat' && !e.isBoss && s.props.some(o => o.kekkai && !o.dead && near(o, e));
export function kekkaiHit(s, o, unwind) { // 柱を打つ。同じ一振りや、貫く術で何度も減らないよう、間をおく
  if (s.timeF - o.hitF < 9) return; o.hitF = s.timeF; o.hp--; fx(s, 'kekkaiHit', { x: o.x, y: o.y, hp: o.hp }); snd(s, 'clang'); s.hitstop = Math.max(s.hitstop, 3); if (o.hp > 0) return;
  const L = s.enemies.filter(e => !e.dead && !(e.spawnT > 0) && !e.isBoss && near(o, e)); o.dead = true; s.kekkaiN = (s.kekkaiN || 0) + 1;
  for (const e of L) if (!(e.toss > 0)) { unwind(s, e); e.daze = Math.max(e.daze || 0, KDAZE); e.flash = 6; } fx(s, 'kekkaiBreak', { x: o.x, y: o.y, to: L.map(e => [e.x, e.y]) }); snd(s, 'obs'); snd(s, 'boom'); s.shake = Math.max(s.shake, 9); s.hitstop = Math.max(s.hitstop, 7); gain(s, 'elite');
}
// 部屋が片づいたら、柱は力をなくして崩れる
export function kekkaiDone(s) { for (const o of s.props) if (o.kekkai && !o.dead) { o.dead = true; fx(s, 'kekkaiHit', { x: o.x, y: o.y, hp: 0 }); } }
