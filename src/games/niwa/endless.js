// endless.js — 終わらない夜の波。進むほど数も種類も増え、八つめごとに親玉が来る
const POOL = [['aphid', 1, 26, 0], ['ant', 1.1, 28, 0], ['moth', 1.5, 34, 1], ['cater', 2.2, 52, 1], ['snail', 2.6, 58, 1], ['kera', 1.9, 46, 2], ['hachi', 1.5, 28, 2], ['pill', 2.4, 50, 3], ['batta', 2.1, 44, 3], ['kame', 2.6, 74, 4], ['tento', 2.6, 90, 4], ['beetle', 6.5, 110, 5]];
// 虫の強さの倍率。はじめはなだらかに、二十を越えると急に
export const hardAt = w => 2.2 * (1 + 0.16 * w) * 1.075 ** w;
export const LAST = 60, RANKS = [[6, '見ならい'], [12, '庭守'], [19, '名人'], [26, '夜の主'], [34, '庭の神さま']];
export const rankOf = n => RANKS.filter(q => n >= q[0]).pop()?.[1] || '';
export function makeWaves(seed) {
  let x = (seed * 48271 + 11) & 0x7fffffff; const r = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }, out = [];
  for (let w = 0; w < LAST; w++) {
    const boss = w % 8 === 7, open = POOL.filter(q => q[3] <= w), kinds = Math.min(4, 1 + Math.floor((w + 1) / 2)), L = open.slice(), got = []; while (got.length < kinds && L.length) got.push(L.splice(Math.floor(r() * L.length), 1)[0]);
    const budget = (10 + w * 2.4) * (boss ? 0.6 : 1), wave = boss ? [[['slug', 'queen', 'kama', 'mino'][(w >> 3) % 4], 1, 0, 0]] : []; got.forEach((q, i) => { const n = Math.max(2, Math.min(26, Math.round(budget / got.length / q[1]))); wave.push([q[0], n, q[2], i * 120 + (boss ? 200 : 0)]); }); out.push(wave);
  }
  return out;
}
