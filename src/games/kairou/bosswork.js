// bosswork.js — 回廊の主ごとの舞台と仕掛け（DOM 非依存。床の絵は ground.js、道具の絵は workview.js）
// 大天狗=竹の茂み / 大ガマ=油つぼ / がしゃ髑髏=傾いた墓石 / 影法師=影しばりの灯籠 / 宵闇の宮司=大太鼓
import { fx, snd } from './core.js';
export const SHADE_R = 96, SHADE_T = 80, SHADE_LIT = 60 * 14, DRUM_CD = 60 * 12, JAR_BACK = 60 * 13, OBS_BACK = 60 * 16;
const KIT = {
  tengu: { obs: [[104, 88, 32, 16], [344, 88, 32, 16], [104, 190, 32, 16], [344, 190, 32, 16]] },
  gasha: { obs: [[92, 104, 30, 16], [358, 104, 30, 16], [92, 194, 30, 16], [358, 194, 30, 16]] },
  gama: { jar: [[92, 92], [388, 92], [92, 214], [388, 214]] },
  kage: { shade: [[112, 100], [368, 100], [112, 210], [368, 210]] },
  priest: { drum: [[76, 148], [404, 148]] },
};
export const TIP = {
  tengu: '竹の茂みは{三度斬る}と倒れる。主を下敷きにしよう', gasha: '傾いた{墓石}を倒すと、人魂が主へ飛ぶ', gama: '{火の油つぼ}を斬ると爆ぜる。主がそばに来たときが好機',
  kage: '{灯籠}をともすと、そばの影法師が動けなくなる', priest: '{大太鼓}を打つと、飛んでいる弾がすべて消える',
};
export function setBossRoom(s, id) {
  const q = KIT[id]; s.room.bossId = id; s.workN = 0; if (!q) return;
  if (q.obs) { s.room.obs = q.obs.map(([x, y, w, h], i) => ({ x, y, w, h, kind: i % 3, home: i })); s.room.regrow = []; s.room.homes = q.obs; }
  if (q.jar) s.props = q.jar.map(([x, y]) => ({ x, y, r: 8, v: 0, fire: true, home: true, n: 0 }));
  if (q.shade) s.props = q.shade.map(([x, y]) => ({ x, y, r: 8, toro: true, lit: false, shade: true, t: 0 }));
  if (q.drum) s.props = q.drum.map(([x, y], i) => ({ x, y, r: 13, toro: true, lit: false, drum: true, t: 0, i }));
}
// 斬られた・術が当たった（toro の扱いを横取りする）
export function workHit(s, o, hit) {
  const b = s.boss, live = b && !b.dead && b.spawnT <= 0; if (!live) return; o.lit = true; o.t = 0; s.workN = (s.workN || 0) + 1;
  if (o.shade) {
    snd(s, 'revive'); fx(s, 'shadeLit', { x: o.x, y: o.y, r: SHADE_R });
    for (const e of s.enemies) if (!e.dead && e.spawnT <= 0 && Math.hypot(e.x - o.x, e.y - o.y) < SHADE_R + e.r) { if (e.isBoss) { e.bindT = SHADE_T; e.alpha = 1; s.binds = (s.binds || 0) + 1; fx(s, 'bind', { x: e.x, y: e.y }); } hit(s, e, e.isBoss ? 24 : 60, 'toro', 0); }
  } else {
    snd(s, 'taiko'); s.shake = Math.max(s.shake, 9); fx(s, 'drum', { x: o.x, y: o.y, n: s.bullets.length }); for (const q of s.bullets) { if (!q.dead) fx(s, 'bulletGone', { x: q.x, y: q.y }); q.dead = true; }
    if (Math.hypot(b.x - o.x, b.y - o.y) < 130 + b.r) hit(s, b, 34, 'toro', 0);
  }
}
export function workStep(s, blockedBy) {
  const b = s.boss; if (!b || b.dead) return; if (b.bindT > 0) b.bindT--;
  for (const o of s.props) {
    if (o.shade || o.drum) { if (o.lit && ++o.t >= (o.shade ? SHADE_LIT : DRUM_CD)) { o.lit = false; o.t = 0; fx(s, o.shade ? 'lampOut' : 'drumReady', { x: o.x, y: o.y }); } }
    else if (o.home && o.dead && ++o.n >= JAR_BACK && Math.hypot(s.p.x - o.x, s.p.y - o.y) > 26) { o.dead = false; o.n = 0; fx(s, 'workBack', { x: o.x, y: o.y }); snd(s, 'jar'); }
  }
  if (s.room.homes) s.room.homes.forEach(([x, y, w, h], i) => { if (s.room.obs.some(o => o.home === i)) return; const n = s.room.regrow[i] = (s.room.regrow[i] || 0) + 1; if (n < OBS_BACK) return; const cx = x + w / 2, cy = y + h / 2; if ([s.p, ...s.enemies].some(e => Math.abs(e.x - cx) < w / 2 + 16 && Math.abs(e.y - cy) < h / 2 + 16)) return; s.room.regrow[i] = 0; s.room.obs.push({ x, y, w, h, kind: i % 3, home: i }); fx(s, 'workBack', { x: cx, y: cy }); snd(s, 'obs'); });
  void blockedBy;
}
