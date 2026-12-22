// wish.js — 奥の院の助太刀（DOM 非依存）。五つの灯をともし直すと里の願いが宿り、灯を斬るとその場所の助けが一度だけ来る
import { PLACE_KEYS } from '../../days.js';
import { fx, snd, RX0, RX1 } from './core.js';
import { FIRE9, HEAL, CART } from './wishdata.js';
export const WISH_GAP = 100, BLOOM_T = 60 * 6, BLOOM_R = 62, BELL_T = 100;
export const SAY = { shokudo: 'おあがり！ 力をつけて', niwa: '花よ、弾をのめ！', kairou: '狐火九つ、いざ！', horiba: '鐘よ、ひびけえ！', koudou: 'そこのけ、トロッコだ！' };
export function grantWish(s) { if (s.wish) return; s.wish = Object.fromEntries(PLACE_KEYS.map(k => [k, 1])); s.wishCd = 70; fx(s, 'wish', {}); }
export const wishLeft = s => (s.wish ? PLACE_KEYS.filter(k => s.wish[k]).length : 0);
export const wishReady = (s, o) => !!s.wish && !s.eclipse && !s.clash && o.lamp !== undefined && !!s.wish[PLACE_KEYS[o.lamp]] && s.wishCd <= 0 && !!s.boss && !s.boss.dead && !(PLACE_KEYS[o.lamp] === 'shokudo' && s.p.hp > s.p.maxHp * 0.85);
export function callWish(s, o, hit) {
  const k = PLACE_KEYS[o.lamp], b = s.boss, p = s.p; s.wish[k] = 0; s.wishCd = WISH_GAP; s.wishes = (s.wishes || 0) + 1; fx(s, 'help', { k, x: o.x, y: o.y }); s.shake = Math.max(s.shake, 6);
  if (k === 'shokudo') { p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * HEAL)); p.castN = p.castMax; snd(s, 'heal'); fx(s, 'healed', { x: p.x, y: p.y }); }
  else if (k === 'niwa') { s.bloom = BLOOM_T; for (const q of s.bullets) { q.dead = true; fx(s, 'petal', { x: q.x, y: q.y }); } snd(s, 'boon'); }
  else if (k === 'horiba') { b.stunT = Math.max(b.stunT || 0, BELL_T); b.state = 'idle'; b.t = 0; b.z = 0; b.alpha = 1; s.warns = []; s.bullets = []; snd(s, 'bell'); snd(s, 'taiko'); s.shake = 16; fx(s, 'drum', { x: o.x, y: o.y }); }
  else if (k === 'koudou') { s.wcart = { x: RX0 - 30, y: b.y, hit: false, t: 0 }; snd(s, 'rush'); }
  else for (let i = 0; i < 9; i++) { fx(s, 'soul', { x: o.x + (i % 3 - 1) * 8, y: o.y - 8, e: b, n: 20 + i * 6 }); s.later.push({ t: 20 + i * 6, f: () => { if (!b.dead && !s.clash) hit(s, b, FIRE9, 'toro', 0); } }); }
}
export function wishStep(s, hit) {
  if (s.wishCd > 0) s.wishCd--;
  if (s.bloom > 0) { s.bloom--; for (const q of s.bullets) if (!q.dead && Math.hypot(q.x - s.p.x, q.y - s.p.y) < BLOOM_R) { q.dead = true; fx(s, 'petal', { x: q.x, y: q.y }); } }
  const c = s.wcart, b = s.boss; if (c) { c.t++; c.x += 7.5; if (c.t % 8 === 0) s.shake = Math.max(s.shake, 4); if (!c.hit) { c.y += (b.y - c.y) * 0.2; if (c.x > b.x - b.r - 14) { c.hit = true; s.shake = 18; s.hitstop = Math.max(s.hitstop, 6); snd(s, 'boom'); fx(s, 'blast', { x: b.x, y: b.y, el: 'fire', r: 44 }); hit(s, b, CART, 'blast', 0); } } if (c.x > RX1 + 40) s.wcart = null; }
}
