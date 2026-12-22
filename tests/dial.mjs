// 掘り場の日時計: node tests/dial.mjs [回数] … 使わない／一度／三度で、勝ち・日暮れ・食材を比べる。きまりごとも確かめる
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), N = +process.argv[2] || 16, JOB = process.argv[3];
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const mod = await import('../src/games/horiba/mode.js'), { makeBot } = await import('./bots/horiba.js'), Z = await import('../src/games/horiba/hidokei.js'), { AIR, DIRT, W } = await import('../src/games/horiba/data.js'), { breakTile } = await import('../src/games/horiba/sim.js');
if (JOB) {
  const [d, a, b, map] = JOB.split(':').map(Number), stage = COURSE[d - 1][1], out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, d - 1)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = FRUIT_AT.horiba[stage], pend = []; let M = null, f = 0, bf = 0; const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, map, tier: process.env.TIER || undefined }, host); const bot = makeBot(r, M), s = M.s;
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); if (s.boss && !bf) bf = s.f; if (s.fest && bf > 0) bf = -(s.f - bf); f++; }
    const F = s.basket; out.push({ bt: bf < 0 ? -bf / 60 : 0, w: M.over === 'win' ? 1 : 0, dusk: M.over === 'dusk' ? 1 : 0, f, left: Math.max(0, s.limit - s.f) / 60, n: s.dial.n, sum: s.dial.sum, food: (F.daikon || 0) + (F.yamaimo || 0) });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
for (const stage of [0, 1]) for (const map of [0, 1]) for (let seed = 1; seed < 40; seed++) { // きまりごと
  const M = mod.create(fakeCtx(), { stage, map, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: seed * 977, have: [true, true, true], fruits: ['ki', 'ki', 'ki'], goal: '' }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose(o) { o.pick(0); } }), s = M.s, d = s.dial, A = { snd() {}, fx() {}, msg() {} }, k = `${stage}${map}/${seed}`;
  ok(s.g[d.r * W + d.c] === AIR && s.g[(d.r + 1) * W + d.c] !== AIR, k + ' 日時計は部屋の床に立つ'); for (const b of [...s.suzu, ...s.fruits]) ok(Math.abs(b.c - d.c) > 3 || Math.abs(b.r - d.r) > 3, k + ' 鈴や実と重ならない'); ok(!Z.canDial(s), k + ' 鈴がそろうまでは使えない'); s.open = true; ok(Z.canDial(s), k + ' そろえば使える'); Z.hitDial(s, A); Z.hitDial(s, A); ok(d.n === 0, k + ' れんだでは回らない'); for (let i = 0; i < 40; i++) Z.dialStep(s, A); Z.hitDial(s, A); ok(d.n === 1, k + ' すこしおいた二振りめで回る'); d.n = 0; d.t = 0; for (const q of d.L) s.sub[q.i] = 0; s.limit += Z.COST[0] * 60;
  let lim = s.limit; for (let n = 0; n < 3 && Z.canDial(s); n++) { const c = Z.dialCost(s); Z.turnDial(s, A); ok(s.limit === lim - c * 60, k + ' あずけた分だけ縮む'); lim = s.limit; ok(d.L.length === Z.N, `${k} 五つ散る (${d.L.length})`); ok(!Z.canDial(s), k + ' 散っているあいだは使えない'); const b0 = (s.basket.daikon || 0) + (s.basket.yamaimo || 0); if (n === 0) { for (const q of d.L) breakTile(s, q.c, q.r); ok((s.basket.daikon || 0) + (s.basket.yamaimo || 0) === b0 + Z.N + Z.BONUS && !d.t, k + ' ぜんぶ掘ればおまけ'); } else { for (let i = 0; i < Z.TIME; i++) Z.dialStep(s, A); ok(!d.t && d.L.every(q => s.g[q.i] !== DIRT || s.sub[q.i] === 0), k + ' 時がくれば消える'); } }
  s.f = s.limit - 40 * 60; ok(!Z.canDial(s), k + ' 残りが少なければ使えない');
}
const jobs = []; for (const d of [5, 9]) for (const env of ['0', '1', '3']) for (let a = 0; a < N; a += 4) jobs.push([d, env, a, Math.min(N, a + 4)]); const res = {}; let nx = 0;
const run = async () => { while (nx < jobs.length) { const [d, env, a, b] = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, `${d}:${a}:${b}:${process.env.MAP || 0}`], { env: { ...process.env, DIAL: env } }); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { ng++; console.log('NG', e.slice(0, 400)); } else (res[d + env] ||= []).push(...JSON.parse(t)); q(); }); }); } }; await Promise.all(Array.from({ length: +process.env.P || 10 }, run));
const av = (A, k) => A.reduce((a, q) => a + q[k], 0) / A.length; for (const d of [5, 9]) for (const env of ['0', '1', '3']) { const A = res[d + env]; if (A) console.log(`掘り場${d === 5 ? 1 : 2} ${{ 0: '使わない', 1: '一度まで', 3: '三度まで' }[env]} 勝ち ${A.filter(q => q.w).length}/${A.length}　日暮れ負け ${A.filter(q => q.dusk).length}　使った ${av(A, 'n').toFixed(1)}　夕映え ${av(A, 'sum').toFixed(1)}　食材 ${av(A, 'food').toFixed(1)}　残り ${av(A, 'left').toFixed(0)}秒 (最少 ${Math.min(...A.map(q => q.left)).toFixed(0)})　主 中央${[...A.map(q => q.bt)].sort((a, b) => a - b)[A.length >> 1].toFixed(0)}秒・最長${Math.max(...A.map(q => q.bt)).toFixed(0)}　${(av(A, 'f') / 3600).toFixed(1)}分`); }
console.log(ng ? `dial NG ${ng}` : 'dial OK'); process.exitCode = ng ? 1 : 0;
