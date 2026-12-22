// 夜の店を、食材の多い少ないと強さを変えて測る: node tests/night.mjs [回数]（厨房の中身だけを動かす。絵は描かない）
import { newGame, step, left } from '../src/games/shokudo/sim.js';
import { NIGHT, FEAST_ST } from '../src/games/shokudo/data.js';
globalThis.window = { addEventListener() {} }; const { native } = await import('./bots/shokudo.js');
import { EFF } from '../src/effects.js';
import { LEVEL } from '../src/balance.js';
import * as F from '../src/foods.js';
const N = +process.argv[2] || 30, rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
let ng = 0; const all = n => Object.fromEntries(F.GATHER.map(k => [k, n]));
function play(menu, stock0, lv, seed, st = NIGHT, dash = false) { // 人らしさ: ときどき手が止まる
  const r = rng(seed * 7919 + 3), e = EFF.shokudo({ a: dash ? { dash: 1 } : {}, inochi: lv, chikara: lv, ashi: lv, ki: lv }), stock = { ...stock0 }; e.wait *= LEVEL.night.wait; e.gap = LEVEL.night.gap;
  const s = newGame(st, seed, e, { menu, stock }), bot = native(); let idle = 0, f = 0;
  while (!s.over && f++ < 36000) { if (idle > 0) idle--; else if (r() < 0.008) idle = 20 + Math.floor(r() * 50); step(s, idle ? 0 : bot(s)); for (const k in stock) if (stock[k] < 0) { ng++; console.log('NG 食材が負', k); } }
  for (const k in stock0) { const now = left(s, k), used = s.used[k] || 0; if (now !== Infinity && now + used !== stock0[k]) { ng++; console.log('NG 食材の数が合わない', k, now, used, stock0[k]); } }
  if (f >= 36000) { ng++; console.log('NG 終わらない', menu); } return s;
}
const show = (name, L, menu) => { const a = g => L.reduce((x, s) => x + g(s), 0) / L.length; console.log(name.padEnd(16, '　'), `皿${a(s => s.served).toFixed(1)} 逃${a(s => s.missed).toFixed(1)} 評判${a(s => s.score).toFixed(0)} 品書き全部${(a(s => menu.every(id => s.dishCount[id]) ? 1 : 0) * 100).toFixed(0)}% 早じまい${(a(s => s.closed ? 1 : 0) * 100).toFixed(0)}% 完売${(a(s => s.soldout ? 1 : 0) * 100).toFixed(0)}% ${(a(s => s.f) / 60).toFixed(0)}秒`); };
const runs = (menu, st, lv, stage, dash) => Array.from({ length: N }, (_, i) => play(menu, st, lv, i + 1, stage, dash));
for (const [n, m, st, lv] of [['初日 里の三品', ['onigiri', 'yakko', 'miso'], {}, 0], ['初日 里と一か所', ['tamago', 'yakikinoko', 'shioyaki'], { kinoko: 5, iwana: 5 }, 0], ['四日目 三か所', ['takemeshi', 'shiraae', 'uonameshi'], all(5), 2], ['少ない食材', ['yamaten', 'wakanani', 'mitsuimo'], all(2), 3], ['七日目 手の込んだ', ['oden', 'uonameshi', 'daikonjiru'], all(6), 4], ['十日目 幻の品', ['shiomusubi', 'kurumidofu', 'hasami'], all(3), 6]]) show(n, runs(m, st, lv, NIGHT, lv > 1), m);
{ const w = runs(F.FEAST, {}, 6, FEAST_ST, true); console.log('満願の膳', `できた ${w.filter(s => s.won).length}/${N}`, `${(w.reduce((a, s) => a + s.f, 0) / N / 60).toFixed(0)}秒`); }
// どの料理も、一人で作って出せる
for (const id of F.DISH_KEYS) { let ok = 0; for (let i = 0; i < 4; i++) { const s = play([id], Object.fromEntries(F.DISHES[id].foods.filter(k => !F.isStaple(k)).map(k => [k, 2])), 3, i + 1); if (s.dishCount[id]) ok++; } if (ok < 4) { ng++; console.log('NG 出せない料理', id, ok); } }
console.log(ng ? ng + ' NG' : 'night OK'); if (ng) process.exitCode = 1;
