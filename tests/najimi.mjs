// なじみの客の決まり: 五人が順にめぐる・好物は出せる・三つの心までに要る夜の数
import * as N from '../src/najimi.js';
import { DISHES } from '../src/foods.js';
import { newSave, PLACE_KEYS } from '../src/days.js';
import { newGame, step } from '../src/games/shokudo/sim.js';
import { NIGHT } from '../src/games/shokudo/data.js';
import { EFF } from '../src/effects.js';
import { LEVEL } from '../src/balance.js';
globalThis.window = { addEventListener() {} }; const { native } = await import('./bots/shokudo.js');
let ng = 0; const bad = (...a) => { ng++; console.log('NG', ...a); };
for (const p of PLACE_KEYS) { const q = N.NAJIMI[p]; if (q.fav.length !== 4 || q.fav.some(id => !DISHES[id])) bad('好物', p); if (DISHES[q.fav[0]].rank !== 1 || (p !== 'shokudo' && !q.fav.some(id => DISHES[id].rank === 4))) bad('好物の幅', p, q.fav.map(id => DISHES[id].rank)); if (q.tale.length !== 3) bad('話の数', p); for (const t of q.tale) for (const l of t) if (l.length !== 3 || l[1].length > 78) bad('長すぎる台詞', p, l[1].length, l[1]); }
if (new Set(PLACE_KEYS.flatMap(p => N.NAJIMI[p].fav)).size !== 20) bad('好物が重なっている');
for (let salt = 0; salt < 60; salt++) { const s = newSave(); s.salt = salt; if (N.visitorOf(s)) bad('初日に来た'); const L = []; for (let d = 2; d <= 10; d++) { s.day = d; L.push(N.visitorOf(s)); } if (new Set(L.slice(0, 5)).size !== 5) bad('五人がめぐらない', L); }
{ const s = newSave(); s.day = 11; for (const k in DISHES) for (const f of DISHES[k].foods) s.seen[f] = 1; let n = 0; while (!N.allHearts(s) && n < 99) { const p = N.visitorOf(s); N.welcome(s, p, N.NAJIMI[p].fav[1]); s.rep += 137; n++; } console.log('よその食材の好物だけで、全員と いちばんのなじみになる夜の数', n); if (n > 20) bad('夜が多すぎる', n); if (Object.values(s.stock).some(v => v < 0 || v > 20)) bad('手みやげの数'); }
{ const s = newSave(); N.welcome(s, 'niwa', 'yakko'); N.welcome(s, 'niwa', 'yakko'); if (Object.keys(s.stock).length || Object.keys(s.seen).length) bad('見たことのない食材をもらった', s.stock); }
let got = 0, inn = 0; const T = 24; for (let i = 0; i < T; i++) { const e = EFF.shokudo({ a: {}, inochi: 1, chikara: 1, ashi: 1, ki: 1 }); e.wait *= LEVEL.night.wait; e.gap = LEVEL.night.gap; const s = newGame(NIGHT, i + 1, e, { menu: ['onigiri', 'yakko', 'miso'], stock: {}, najimi: { who: 'kaeru', fav: N.NAJIMI.niwa.fav } }), b = native(); let f = 0; while (!s.over && f++ < 36000) step(s, b(s)); if (s.najimi.in) inn++; if (s.najimi.got === 'yakko') got++; }
console.log(`夜の店 来た ${inn}/${T}　好物を出せた ${got}/${T}`); if (inn < T || got < T * 0.8) bad('好物を出せない');
console.log(ng ? ng + ' NG' : 'najimi OK'); if (ng) process.exitCode = 1;
