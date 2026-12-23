// 夜の店の見せ場: 客筋ごとに、評判・皿・時間を見せ場なしと比べる: node tests/shows.mjs [回数]
import { newGame, step, left } from '../src/games/shokudo/sim.js';
import { NIGHT } from '../src/games/shokudo/data.js';
import { SHOWS } from '../src/games/shokudo/shows.js';
globalThis.window = { addEventListener() {} }; const { native } = await import('./bots/shokudo.js');
import { EFF } from '../src/effects.js'; import { LEVEL } from '../src/balance.js'; import { NIGHTS, likes } from '../src/calendar.js';
const N = +process.argv[2] || 40; let ng = 0; const bad = t => { ng++; console.log('NG', t); };
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
function play(ev, on, seed) {
  const r = rng(seed * 7919 + 3), e = EFF.shokudo({ a: {}, inochi: 1, chikara: 1, ashi: 1, ki: 1 }), Q = NIGHTS[ev], menu = ['tamago', 'yakikinoko', 'shioyaki', 'miso'], stock = { kinoko: 5, iwana: 5 }; e.wait *= LEVEL.night.wait * (Q.wait || 1); e.gap = LEVEL.night.gap * (Q.gap || 1);
  const s = newGame(NIGHT, seed, e, { menu, stock, like: likes(ev, { dishes: {} }), ev: on ? ev : null, gifts: ['kinoko', 'iwana'] }), bot = native(); let idle = 0, f = 0, shows = 0, ends = 0;
  while (!s.over && f++ < 36000) { if (idle > 0) idle--; else if (r() < 0.008) idle = 20 + Math.floor(r() * 50); step(s, idle ? 0 : bot(s)); for (const q of s.fx) { if (q.t === 'show') shows++; if (q.t === 'showEnd') ends++; } }
  if (f >= 36000) bad('終わらない ' + ev); if (shows > (ev === 'matsuri' ? 3 : 1)) bad('二度起きた ' + ev); if (on && !s.show && s.f > 6500) bad('起きない ' + ev);
  const sum = left(s, 'kinoko') + left(s, 'iwana') + (s.used.kinoko || 0) + (s.used.iwana || 0), want = 10 + (on && ev === 'yama' && s.show ? 2 : 0); if (sum !== want) bad(`食材の数 ${ev} ${sum}≠${want}`);
  s.shown = shows; return s;
}
for (const ev of Object.keys(SHOWS)) { const row = [false, true].map(on => { const L = Array.from({ length: N }, (_, i) => play(ev, on, i + 1)), a = g => L.reduce((x, s) => x + g(s), 0) / N; return `評判${a(s => s.score).toFixed(0)} 皿${a(s => s.served).toFixed(1)} 逃${a(s => s.missed).toFixed(1)} ${(a(s => s.f) / 60).toFixed(0)}秒 起${(a(s => s.shown) * 100).toFixed(0)}%`; }); console.log(NIGHTS[ev].name.padEnd(9, '　'), 'なし', row[0], '／ あり', row[1]); }
console.log(ng ? ng + ' NG' : 'shows OK'); process.exitCode = ng ? 1 : 0;
