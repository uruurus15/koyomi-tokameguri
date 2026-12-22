// 回廊の釣り合い: node tests/kairou.mjs [回数]
import { installDom } from './fakecanvas.mjs'; installDom(); globalThis.window = { addEventListener() {} };
const { optOf } = await import('../src/games/kairou/mode.js'); const { newRun, step } = await import('../src/games/kairou/sim.js'); const { makeBot } = await import('./bots/kairou.js');
const N = +process.argv[2] || 40, rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const E = (n, a, x = 0) => ({ inochi: n, chikara: n, ashi: n, ki: n, a: Object.fromEntries((a || '').split(' ').filter(Boolean).map(k => [k, 1])), ...x });
const all = 'musubi dash djump frog claw lamp';
const run = (name, cfg) => { let w = 0, t = 0, hp = 0; const at = {}; for (let i = 0; i < N; i++) { const s = newRun(optOf({ ...cfg, have: [], alt: i % 2 === 1 }), 100 + i * 77), b = makeBot(rng(i + 5)); while (!s.over && s.timeF < 60 * 60 * 20) { const o = b(s); step(s, o.inp, o.aim); s.fx = []; } if (s.over === 'win') { w++; t += s.timeF / 60; hp += s.p.hp / s.p.maxHp; } else { const k = `${s.step}${s.room.kind[0]}`; at[k] = (at[k] || 0) + 1; } } console.log(name.padEnd(22), `${w}/${N}`, w ? `${(t / w / 60).toFixed(1)}分 残${(hp / w * 100) | 0}%` : '', JSON.stringify(at)); };
run('段1 はだか', { stage: 0, eff: E(0) }); run('段1 実1', { stage: 0, eff: E(1, 'musubi') });
run('段2 最低', { stage: 1, eff: E(0, 'frog musubi dash') }); run('段2 実2', { stage: 1, eff: E(2, 'frog musubi dash') }); run('段2 実4全部', { stage: 1, eff: E(4, all) });
run('奥の院 最低', { final: true, eff: E(0, all) }); run('奥の院 実4', { final: true, eff: E(4, all) }); run('奥の院 実7', { final: true, eff: E(7, all) });
