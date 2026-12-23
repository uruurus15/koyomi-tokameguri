// pile.js — 重ね持ちと連ね出し: 仕上がった皿は三枚まで重ねて持てる。出す台で一枚出すと、注文のある皿が続けて出ていき、二枚めからおまけがつく（DOM 非依存）
import { RECIPES } from './data.js';
export const PILE_MAX = 3, TSURA_GAP = 11, TSURA_PTS = [0, 50, 100], TSURA_IKI = [0, 60 * 6, 60 * 12];
const key = L => L.slice().sort().join('|'); let keys = null;
export const whole = it => { if (!it || !it.plate || !it.parts.length) return false; keys ||= new Set(Object.values(RECIPES).map(r => key(r.parts))); return keys.has(key(it.parts)); }; // 品書きのどれかに仕上がっている皿
export const canPile = (p, it) => !!p.hold && whole(p.hold) && whole(it) && p.pile.length < PILE_MAX - 1;
export const pileUp = (p, it) => { p.pile.push(p.hold); p.hold = it; };
export const refill = p => { if (!p.hold && p.pile.length) p.hold = p.pile.pop(); }; // 上の皿がなくなれば、下の皿が手もとに来る
// いま重ねて持っている皿を出したら、何枚続いて、おまけがいくつ付くか（出す台の上に見せる）
export function tsuraOf(s) { const L = s.orders.map(o => key(RECIPES[o.id].parts)); let n = 0; for (const it of [s.p.hold, ...s.p.pile]) { if (!whole(it)) continue; const i = L.indexOf(key(it.parts)); if (i >= 0) { L.splice(i, 1); n++; } } return { n, pts: TSURA_PTS.slice(0, n).reduce((a, b) => a + b, 0) }; }
// 注文のある皿を、いちばん上へ持ってくる
export function bringUp(p, ok) { if (ok(p.hold)) return true; const i = p.pile.findIndex(ok); if (i < 0) return false; const q = p.pile[i]; p.pile[i] = p.hold; p.hold = q; return true; }
