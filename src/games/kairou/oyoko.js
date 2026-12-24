// oyoko.js — 月下の妖狐の第二形態（決まりだけ。絵は src/yamibody.js と oyokoview.js）
// 一度たおすと月が隠れ、体力をぜんぶ取りもどして黒い大妖になる。灯が消えているあいだは、攻撃も防御も二倍。灯をともしても体勢は崩れず、しばらくするとまた吹き消す
import { RX0, RX1, RY0, RY1, rnd, clamp, fx, snd } from './core.js';
import { spawnEnemy, warn, bullet, rayLen } from './sim.js';
import { grantWish } from './wish.js';

export const HEN = { fall: 56, out: 66, wrap: 118, open: 176, fill: 186, full: 246, end: 262 }; // 変身のこま
export const YAMI_DEF = 0.5, YAMI_ATK = 2, FORM_DMG = 0.8, BLOW_GAP = 60 * 13, FORM_HP = 1, WILD = 0.42, FOXES = 3;
export const isForm2 = e => !!e && e.id === 'yoko' && e.form === 2;
export const yami = s => !!s.eclipse && isForm2(s.boss) && !s.boss.dead; // 灯が消えた第二形態

const away = (e, p) => { // まゆの外で、いまのこよみにいちばん近い立ち位置（部屋の中だけ）
  if (Math.hypot(p.x - e.x, p.y - e.y) >= 74) return [p.x, p.y]; let best = [p.x, p.y], bd = 1e9; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = e.x + Math.cos(a) * 76, y = e.y + Math.sin(a) * 76, d = Math.hypot(x - p.x, y - p.y) + (Math.sin(a) < -0.3 ? 20 : 0); if (x > RX0 + 12 && x < RX1 - 12 && y > RY0 + 12 && y < RY1 - 12 && d < bd) { bd = d; best = [x, y]; } } return best;
};
export function startHen(s, e) {
  const p = s.p; s.hen = { t: 0, z: e.z || 0, to: away(e, p) }; e.hp = 1; e.dead = e.gone = false; e.state = 'hen'; e.t = 0; e.air = false; e.alpha = 1; e.stunT = 0; e.kx = e.ky = 0; e.burn = e.frost = 0; e.bindT = 0; e.flash = 8;
  s.bullets = []; s.warns = []; s.later = []; s.shots = []; s.zones = []; s.nums = []; for (const o of s.enemies) if (o !== e && !o.dead) { o.dead = o.gone = true; fx(s, 'pop', { x: o.x, y: o.y }); }
  p.nine = p.atkT = p.spT = p.dashT = 0; p.combo = 0; p.queued = false; s.shake = 16; s.hitstop = 14; fx(s, 'henFall', { x: e.x, y: e.y }); snd(s, 'bosshit');
}
export function henStep(s) { // 変身のあいだは時がとまる（こよみは傷つかない）
  const h = s.hen, e = s.boss, p = s.p, t = ++h.t; e.t = t; p.inv = Math.max(p.inv, 40); p.moving = false; if (e.flash > 0) e.flash--;
  e.z = h.z * Math.max(0, 1 - (t / 14) ** 2); // たおれたその場で変身する（宙にいたら、まっすぐ落ちる）
  { const dx = h.to[0] - p.x, dy = h.to[1] - p.y, d = Math.hypot(dx, dy); if (t > 14 && d > 0.5) { const v = Math.min(1.7, d); p.x += dx / d * v; p.y += dy / d * v; p.moving = true; } } // こよみは、まゆの外へ後ずさる
  p.face = Math.atan2(e.y - p.y, e.x - p.x);
  for (let i = 0; i < s.props.length; i++) if (t === HEN.out + i * 9 && s.props[i].toro) { s.props[i].lit = false; fx(s, 'lampOut', { x: s.props[i].x, y: s.props[i].y }); snd(s, 'fade'); }
  if (t === HEN.out + 40) { s.eclipse = 1; fx(s, 'eclipse', {}); }
  if (t > HEN.wrap && t < HEN.open && t % 8 === 0) { s.shake = Math.max(s.shake, 3 + (t - HEN.wrap) / 12); if (t % 24 === 0) snd(s, 'wind'); }
  if (t === HEN.open) { e.form = 2; e.phase = 2; e.dmg *= FORM_DMG; e.maxHp = Math.round(e.maxHp * FORM_HP); s.shake = 34; fx(s, 'henOpen', { x: e.x, y: e.y }); snd(s, 'roar'); snd(s, 'taiko'); }
  if (t > HEN.fill && t <= HEN.full) { const u = (t - HEN.fill) / (HEN.full - HEN.fill); e.hp = Math.max(1, Math.round(e.maxHp * u * (2 - u))); if (t % 6 === 0) snd(s, 'tame'); }
  if (t >= HEN.end) { s.hen = null; e.hp = e.maxHp; e.state = 'idle'; e.t = 0; e.bag = []; s.lampPh = 9; s.blowT = BLOW_GAP; fx(s, 'toast', { text: '灯をともし直せ！' }); }
}
// 第二形態の灯: そろえると、二倍の力がはがれるだけ（体勢は崩れない）
export function lamp2(s, b) {
  if (s.eclipse) { if (s.props.every(o => o.lit)) { s.eclipse = 0; s.blowT = BLOW_GAP; s.shake = 10; fx(s, 'lampAll', { x: b.x, y: b.y }); snd(s, 'revive'); if (!s.wish2) { s.wish2 = 1; s.wish = null; grantWish(s); fx(s, 'toast', { text: '灯を斬れ！ 助太刀が来る' }); } } } else if (s.blowT > 0) s.blowT--;
}
const wall = (x, y) => [clamp(x, RX0 + 30, RX1 - 30), clamp(y, RY0 + 62, RY1 - 18)];
const next = (s, e, ph3) => { // 同じ技が続かないように、袋から引く
  if (!e.bag || !e.bag.length) { e.bag = ['kakeru', 'tsume', 'ame', 'uzu', 'moguri', 'ogi', ...(ph3 ? ['nine', 'kakeru'] : [])]; for (let i = e.bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [e.bag[i], e.bag[j]] = [e.bag[j], e.bag[i]]; } if (e.bag[e.bag.length - 1] === e.last) e.bag.unshift(e.bag.pop()); }
  return (e.last = e.bag.pop());
};
const ring = (s, x, y, n, o, sp, dmg, r = 5) => { for (let i = 0; i < n; i++) bullet(s, x + Math.cos(o + i * 6.28319 / n) * 20, y + Math.sin(o + i * 6.28319 / n) * 20, o + i * 6.28319 / n, sp, { dmg, kind: 'yami', r, life: 260 }); };
export function oyokoAI(s, e, d, a, slow, bump) {
  const p = s.p, t = e.t; if (e.hp < e.maxHp * WILD && e.phase === 2) { e.phase = 3; snd(s, 'roar'); s.shake = 18; fx(s, 'rage', { x: e.x, y: e.y }); e.state = 'roar'; e.t = 0; e.z = 0; e.hide = 0; e.bag = null; return; }
  const ph3 = e.phase === 3, hot = !!s.eclipse, idle = n => { e.state = 'idle'; e.t = -(n || 0); e.z = 0; }, line = (g, w, T, L = rayLen(e.x, e.y, g), o = {}) => warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.x + Math.cos(g) * L, y2: e.y + Math.sin(g) * L, w, t: T, dmg: e.dmg, yami: 1, ...o });
  if (e.state === 'kakeru' && d < e.r + 3 + p.r) bump(s, e); // 体に触れて傷つくのは、駆けぬける爪だけ（ほかの技は予告のとおり）
  switch (e.state) {
    case 'idle': {
      e.hide = 0; e.alpha = 1; e.t0 = 0; const q = Math.atan2(p.y - e.y, p.x - e.x), far = d > 92 ? 1 : d < 58 ? -0.8 : 0; e.x += (Math.cos(q) * far + Math.cos(q + 1.571) * (e.uid % 2 ? 0.8 : -0.8)) * 1.15 * slow; e.y += (Math.sin(q) * far + Math.sin(q + 1.571) * (e.uid % 2 ? 0.8 : -0.8)) * 0.95 * slow; if (e.x < RX0 + 34 || e.x > RX1 - 34 || e.y < RY0 + 62 || e.y > RY1 - 22) e.uid ^= 1; { const [x, y] = wall(e.x, e.y); e.x += clamp(x - e.x, -1.8, 1.8); e.y += clamp(y - e.y, -1.8, 1.8); } // 端で変身したあとは、歩いて間合いへもどる
      if (t < (ph3 ? 14 : 22) - (hot ? 5 : 0)) break; e.t = 0; e.k = 0; e.ang = a;
      if (!s.eclipse && s.blowT <= 0) { e.state = 'fuki'; snd(s, 'tame'); break; }
      e.calls = (e.calls || 0) + 1; if (e.calls % 5 === 2 && s.enemies.filter(o => !o.dead && o !== e).length < 2) { e.state = 'yobu'; break; }
      e.state = next(s, e, ph3); break;
    }
    case 'roar': if (t > 46) idle(); break;
    case 'fuki': // 大きく吸いこみ、五つの灯をひと息で吹き消す
      if (t === 46) { s.eclipse = 1; s.shake = 12; for (const o of s.props) if (o.toro) { o.lit = false; fx(s, 'lampOut', { x: o.x, y: o.y }); } snd(s, 'wind'); snd(s, 'fade'); fx(s, 'eclipse', {}); ring(s, e.x, e.y - 6, ph3 ? 16 : 12, a, 1.35, 7); }
      if (t > 74) idle(); break;
    case 'yobu': if (t === 20) { const n = ph3 ? FOXES : FOXES - 1; for (let i = 0; i < n; i++) { const g = a + 1.2 + i * 2.1, [x, y] = wall(e.x + Math.cos(g) * 70, e.y + Math.sin(g) * 56); spawnEnemy(s, 'kagegi', { x, y }, 40); } snd(s, 'summon'); } if (t > 52) idle(); break;
    case 'kakeru': { // 地を蹴って、爪で駆けぬける。ひと呼吸ごとに向きなおる
      const W = e.k ? 24 : 32, R = 11, u = t - (e.t0 || 0); if (t === 1) e.t0 = 0; if (u === 1) { e.ang = a; const L = Math.min(rayLen(e.x, e.y, a) - 16, d + 96); e.hx = e.x; e.hy = e.y; [e.tx, e.ty] = wall(e.x + Math.cos(a) * L, e.y + Math.sin(a) * L); warn(s, { kind: 'line', x1: e.x, y1: e.y, x2: e.tx, y2: e.ty, w: 30, t: W, dmg: e.dmg, snd: 'slash', yami: 1, claw: 1 }); }
      if (u >= W && u <= W + R) { const k = (u - W) / R; e.x = e.hx + (e.tx - e.hx) * k; e.y = e.hy + (e.ty - e.hy) * k; if (ph3 && u % 3 === 0) for (const q of [-1, 1]) bullet(s, e.x, e.y, e.ang + q * 1.571, 1.15, { dmg: 7, kind: 'yami', r: 4, life: 150 }); if (u === W) snd(s, 'rush'); }
      if (u >= W + R + 7) { e.k++; e.t0 = t; if (e.k >= (ph3 ? 4 : 3)) { e.state = 'skid'; e.t = 0; e.t0 = 0; s.shake = 6; } } break;
    }
    case 'skid': if (t > 30) idle(); break;
    case 'tsume': // 立ちあがって叩きつける。割れ目が扇に走る
      if (t === 1) { e.ang = a; warn(s, { kind: 'circle', x: e.x + Math.cos(a) * 28, y: e.y + Math.sin(a) * 24, r: 46, t: 36, dmg: e.dmg, snd: 'slam', yami: 1, then: () => { s.shake = 16; fx(s, 'land', { x: e.x + Math.cos(e.ang) * 28, y: e.y + Math.sin(e.ang) * 24 }); for (let i = -2; i <= 2; i++) line(e.ang + i * 0.42, 15, 24, undefined, { crack: 1, snd: i ? undefined : 'boom' }); } }); }
      if (t === 62) { e.ang = a; for (let i = 0; i < (ph3 ? 6 : 4); i++) line(a + (i - (ph3 ? 2.5 : 1.5)) * 0.42, 15, 28, undefined, { crack: 1, snd: i ? undefined : 'boom' }); s.shake = 8; snd(s, 'slam'); }
      if (t > 104) idle(); break;
    case 'ame': // 尾の先の黒い火を、つぎつぎに降らせる
      if (t > 14 && t <= 110 && t % 8 === 0) { const vx = p.x - (e.lx ?? p.x), vy = p.y - (e.ly ?? p.y); warn(s, { kind: 'circle', x: clamp(p.x + vx * 2, RX0 + 8, RX1 - 8), y: clamp(p.y + vy * 2, RY0 + 8, RY1 - 8), r: 23, t: 42, dmg: 10, yami: 1, fall: 1, snd: t % 16 ? undefined : 'boom' }); for (let i = 0; i < (ph3 ? 2 : 1); i++) warn(s, { kind: 'circle', x: RX0 + 20 + rnd(s) * (RX1 - RX0 - 40), y: RY0 + 20 + rnd(s) * (RY1 - RY0 - 40), r: 23, t: 46, dmg: 10, yami: 1, fall: 1 }); }
      if (t % 8 === 0) { e.lx = p.x; e.ly = p.y; } if (t > 136) idle(); break;
    case 'uzu': { // 宙で丸まり、渦をえがいて火をまく
      const k = Math.min(1, t / 26); if (t === 1) { e.hx = e.x; e.hy = e.y; e.ang = rnd(s) * 6.28; } e.x = e.hx + (240 - e.hx) * k; e.y = e.hy + (132 - e.hy) * k; e.z = t < 26 ? k * 26 : t > 134 ? Math.max(0, 26 - (t - 134) * 3) : 26;
      if (t > 26 && t < 132 && t % 6 === 0) { const n = ph3 ? 5 : 4; e.ang += t < 80 ? 0.23 : -0.23; for (let i = 0; i < n; i++) bullet(s, e.x, e.y, e.ang + i * 6.28319 / n, 1.65, { dmg: 8, kind: 'yami', r: 4.4, life: 240 }); if (t % 18 === 0) snd(s, 'shoot'); }
      if (t === 143) { s.shake = 12; snd(s, 'slam'); fx(s, 'land', { x: e.x, y: e.y }); ring(s, e.x, e.y, ph3 ? 14 : 10, a, 2.1, 8); } if (t > 166) idle(); break;
    }
    case 'moguri': { // 影にしずみ、足もとから食らいつく
      const C = e.k ? 34 : 62, u = t - (e.t0 || 0); if (t === 1) { e.t0 = 0; snd(s, 'fade'); } e.hide = u > 16 && u < C + 52 ? 1 : 0; e.alpha = e.hide ? 0.3 : 1; if (u >= 20 && u < 20 + C) { const v = 2.5 * slow; if (d > 3) { e.x += Math.cos(a) * Math.min(v, d); e.y += Math.sin(a) * Math.min(v, d); } }
      if (u === 20 + C) { [e.x, e.y] = [clamp(e.x, RX0 + 20, RX1 - 20), clamp(e.y, RY0 + 20, RY1 - 14)]; warn(s, { kind: 'circle', x: e.x, y: e.y, r: 36, t: 32, dmg: e.dmg, snd: 'slam', yami: 1, bite: 1, then: () => { s.shake = 14; ring(s, e.x, e.y, ph3 ? 12 : 9, rnd(s) * 6.28, 1.7, 8); } }); snd(s, 'tame'); }
      if (u >= C + 92) { e.k++; e.t0 = t; if (e.k >= (ph3 ? 3 : 2)) { e.t0 = 0; e.hide = 0; e.alpha = 1; idle(14); } } break;
    }
    case 'ogi': // 九つの尾を扇にひらき、すきまを替えながら三度うつ
      if (t === 1 || t === 26 || t === 51 || (ph3 && t === 76)) { const n = 9, sp = 0.31, off = (t / 25 | 0) % 2 ? sp / 2 : 0; if (t > 1) e.ang += clamp(((a - e.ang + 9.42478) % 6.28319) - 3.14159, -0.4, 0.4); for (let i = 0; i < n; i++) line(e.ang + off + (i - 4) * sp, 11, 38, undefined, { snd: i ? undefined : 'beam' }); }
      if (t > (ph3 ? 126 : 102)) idle(); break;
    case 'nine': // 怒り: 尾の輪がまわりながら薙ぎ、すきまを追い火がうめる
      if (t % 24 === 1 && t < 124) { for (let i = 0; i < 9; i++) line(e.ang + i * 6.28319 / 9, 10, 38, undefined, { fury: 'o', snd: i ? undefined : 'beam' }); e.ang += Math.PI / 9; } if (t === 50 || t === 98) { for (let i = 0; i < 8; i++) bullet(s, e.x, e.y, i * 0.7854 + 0.2, 1.1, { dmg: 8, kind: 'yami', r: 4.6, home: 0.022, life: 230 }); snd(s, 'shoot'); }
      if (t > 160) idle(); break;
    default: idle();
  }
}
