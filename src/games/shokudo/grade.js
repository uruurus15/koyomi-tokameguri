// grade.js — 三膳の評判の格（DOM 非依存）。目あて（goal）を越えたあとの張り合い。十日の進み具合には関わらず、ほうびは蔵の食材と店先の額だけ
import { GATHER, FOODS, have, STOCK_MAX } from '../../foods.js';
export const GRADES = [null, { name: '上膳', gifts: 2, say: 'お客が里じゅうに言いふらしている' }, { name: '極膳', gifts: 5, say: '里の語り草になる、見事な三膳' }];
// V = levelOf('shokudo') / 返り値 = 目あての高い順でなく低い順。目あてより低い格（鬼の三膳）は出さない
export const stepsOf = V => [[V.goal, 0], [V.jou, 1], [V.goku, 2]].filter(([n, i]) => !i || n > V.goal);
export const gradeOf = (V, n) => stepsOf(V).reduce((g, [need, i]) => (n >= need ? i : g), -1); // -1 = 目あてに届かない
export const nextOf = (V, n) => stepsOf(V).find(([need]) => n < need) || null;
// お礼の食材: 見たことのある（幻でない）食材を、蔵に少ないものから
// おひねりに包まれている、よその食材（少ないものから）
export function festGift(sv, n = 3) { const L = GATHER.filter(k => !FOODS[k].rare && sv.seen[k] && have(sv, k) < STOCK_MAX).sort((a, b) => have(sv, a) - have(sv, b)); return L.length ? Array.from({ length: n }, (_, i) => L[i % L.length]) : []; }
export function thanks(sv, g) { const L = GATHER.filter(k => !FOODS[k].rare && sv.seen[k] && have(sv, k) < STOCK_MAX).sort((a, b) => have(sv, a) - have(sv, b)), out = {}; if (!L.length || !GRADES[g]) return out; for (let i = 0; i < GRADES[g].gifts; i++) { const k = L[i % L.length]; out[k] = (out[k] || 0) + 1; } return out; }
