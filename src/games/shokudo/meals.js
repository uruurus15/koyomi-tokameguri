// meals.js — 昼の三膳の出しもの（DOM 非依存）。朝=朝市の下ごしらえ / 昼=出前のお重 / 宵=いろり
import { DISHES, isStaple } from '../../foods.js';
export const MEAL = ['asa', 'hiru', 'yoi'];
export const ASA_AT = 0.1, JUU_AT = 0.14, JUU_END = 0.94, JUU_N = 3, JUU_PTS = 130, IRORI_T = 130;
export const hotPtsOf = v => 10 + Math.round(v * 0.4); // あつあつの上乗せ。値の張る料理ほど多い
const at = (s, c, r) => s.tiles[r * 16 + c];
export const juuTiles = s => s.tiles.filter(t => t.kind === 'juu');
export const dishOf = plate => { const key = plate.parts.slice().sort().join('|'); return Object.keys(DISHES).find(id => DISHES[id].parts.slice().sort().join('|') === key) || null; };
export function setMeal(s) { if (s.ev === 'yoi') for (const c of [10, 11]) { const t = at(s, c, 6); t.kind = 'irori'; t.warm = 0; } }
export function mealStep(s, el, fx, snd) {
  if (s.ev === 'asa' && !s.asa && el >= ASA_AT) {
    s.asa = true; const L = []; for (const id of s.menu) for (const p of DISHES[id].parts) { const [k, st] = p.split(':'); if (st === 'chop' && isStaple(k) && !L.includes(k)) L.push(k); } if (!L.length) L.push('onion');
    let n = 0; for (const c of [9, 10, 11, 12]) { const t = at(s, c, 6); t.zaru = true; if (t.item) continue; t.item = { k: L[n % L.length], st: 'chop' }; t.inF = s.f + n * 8; n++; } s.asaN = n; fx('asa', { n }); snd('vip');
  } else if (s.ev === 'hiru') {
    if (!s.juu && el >= JUU_AT) { const L = [[4, 5], [10, 11], [5, 6], [9, 10]].map(q => q.map(c => at(s, c, 6))).find(q => q.every(t => !t.item && t.kind === 'counter')); if (L) { for (const t of L) t.kind = 'juu'; s.juu = { ids: [['tamago', 'miso', 'yakko', 'onigiri', 'tamadon', 'ohitashi'].find(id => !(s.menu || []).includes(id)) || 'tamago'], c: L[0].c, t0: s.f, done: 0 }; fx('juu', {}); snd('vip'); } }
    else if (s.juu && !s.juu.off && (s.juu.done ? s.f - s.juu.done > 70 : el >= JUU_END)) { s.juu.off = true; for (const t of juuTiles(s)) t.kind = 'counter'; if (!s.juu.done) fx('juuOff', {}); }
  } else if (s.ev === 'yoi') for (const t of s.tiles) if (t.kind === 'irori') {
    const q = t.item; if (!q || !q.plate || !q.parts.length || q.hot) { t.warm = 0; continue; }
    if (++t.warm >= IRORI_T) { q.hot = true; s.hots = (s.hots || 0) + 1; fx('hot', { c: t.c, r: t.r, id: dishOf(q) }); snd('done'); }
  }
}
// お重へ一皿つめる。返り値はひとこと（なければ成功）
export function juuPut(s, plate, fx, snd, valueOf) {
  const J = s.juu, id = dishOf(plate); if (!J || J.done) return 'お重はもういっぱい'; if (!id) return 'できあがった料理をつめよう'; if (J.ids.includes(id)) return 'それはもう入っている。ちがう品をつめよう';
  J.ids.push(id); J.last = s.f; const v = valueOf(id); s.score += v; fx('juuPut', { pts: v, n: J.ids.length, c: J.c }); snd('put');
  if (J.ids.length >= JUU_N) { J.done = s.f; s.score += JUU_PTS; s.juuOk = 1; if (s.hp < s.hpMax) s.hp++; fx('juuDone', { c: J.c, pts: JUU_PTS }); snd('hanjo'); } return null;
}
