// 大繁盛の日で何皿出せるか: node tests/bustle.mjs [回数] [実の数]
import { newGame, step } from '../src/games/shokudo/sim.js';
import { BUSTLE } from '../src/games/shokudo/data.js';
import { pickMenu } from '../src/games/shokudo/bustle.js';
import { EFF } from '../src/effects.js';
import { LEVEL } from '../src/balance.js';
import { DISH_KEYS } from '../src/foods.js';
globalThis.window = { addEventListener() {} }; const { native } = await import('./bots/shokudo.js');
const N = +process.argv[2] || 16, lv = +(process.argv[3] ?? 6), rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
for (const [name, idle0] of [['休まない', 0], ['ときどき止まる', 0.008], ['よく止まる', 0.02]]) {
  const L = []; for (let i = 0; i < N; i++) { const r = rng(i * 7919 + 3), e = EFF.shokudo({ a: { dash: 1 }, inochi: lv, chikara: lv, ashi: lv, ki: lv }); e.wait *= LEVEL.night.wait; e.gap = LEVEL.night.gap; const s = newGame(BUSTLE, i + 1, e, { menu: pickMenu(DISH_KEYS, r), stock: {} }), bot = native(); let idle = 0, f = 0; while (!s.over && f++ < 108000) { if (idle > 0) idle--; else if (r() < idle0) idle = 20 + Math.floor(r() * 50); step(s, idle ? 0 : bot(s)); } L.push([s.served, Math.round(s.f / 60)]); }
  L.sort((a, b) => a[0] - b[0]); console.log(name, '皿', L.map(q => q[0]).join(' '), '秒', L.map(q => q[1]).join(' '));
}
