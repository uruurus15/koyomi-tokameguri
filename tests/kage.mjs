// 坑道の影踏み: node tests/kage.mjs [回数] … 挑まない／挑むで、勝ち・体力・金の蛍を比べる。きまりごとも確かめる
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), N = +process.argv[2] || 16, JOB = process.argv[3];
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const mod = await import('../src/games/koudou/mode.js'), { makeBot } = await import('./bots/koudou.js'), Z = await import('../src/games/koudou/kage.js'), { step, K } = await import('../src/games/koudou/sim.js');
if (JOB) {
  const [d, a, b, map] = JOB.split(':').map(Number), stage = COURSE[d - 1][1], out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, d - 1)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = FRUIT_AT.koudou[stage]; let M = null, f = 0; const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { o.pick(0); } };
    M = mod.create(fakeCtx(), { stage, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, map, tier: process.env.TIER || undefined }, host); const bot = makeBot(r, M), s = M.s; let hp = 0;
    while (!M.over && f < 36000) { const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (s.arena && !hp) hp = s.p.hp / s.p.maxHp; }
    out.push({ w: M.over === 'win' ? 1 : 0, f, d: s.deaths, hp, n: s.kageN || 0, won: s.kageWon ? 1 : 0, hot: s.hotaruGot ? 1 : 0, food: (s.basket.kinoko || 0) + (s.basket.iwana || 0) });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
for (const stage of [0, 1, 2]) for (const map of [0, 1]) { // きまりごと
  const M = mod.create(fakeCtx(), { stage, map, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 3, have: [true, true, true], fruits: ['ki', 'ki', 'ki'], goal: '' }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose(o) { o.pick(0); } }), s = M.s, k = s.kage, n = stage + '' + map; ok(!!k, n + ' 石像がある'); if (!k) continue; console.log(n, '石像', Math.round(k.x), k.y, '道の', (k.x / s.L.gateX / 16 * 100).toFixed(0) + '%');
  s.enemies.length = 0; for (let i = 0; i < 90; i++) { s.enemies.length = 0; step(s, 0); } s.p.hp = s.p.maxHp; s.p.x = k.x - 18; s.p.y = k.y - s.p.h; s.p.vx = s.p.vy = 0; const go = (b, m) => { for (let i = 0; i < m; i++) { s.enemies.length = 0; step(s, b); } }; const hs = s.p.hp; go(0, 300); ok(s.p.hp === hs && k.st === 'idle', n + ' 石像の前に立っているだけでは傷つかない'); ok(k.near, n + ' 近づくと案内'); go(K.A, 1); go(0, 1); ok(k.st === 'idle' && k.arm > 0, n + ' 一度斬っただけでは起きない'); for (let i = 0; i < 4; i++) { go(K.A, 1); go(0, 4); } ok(k.st === 'idle', n + ' 連打では起きない'); go(0, Z.ARM + 10); ok(k.st === 'idle' && !k.arm, n + ' 放っておくとまた眠る'); go(K.A, 1); go(0, Z.HOLD + 14); go(K.A, 1); go(0, 1); ok(k.st === 'run', n + ' 斬ると起きる'); const h0 = s.p.hp; go(0, Z.LAG - 10); ok(k.st === 'run', n + ' すぐには踏まれない'); go(0, 60); ok(k.st === 'lost' && s.p.hp === h0 - 1, n + ' 立ちどまると踏まれて、傷はひとつ');
}
const jobs = []; for (const d of [1, 6, 10]) for (const env of ['', '1']) for (let a = 0; a < N; a += 2) jobs.push([d, env, a, Math.min(N, a + 2)]); const res = {}; let nx = 0;
const run = async () => { while (nx < jobs.length) { const [d, env, a, b] = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, `${d}:${a}:${b}:${process.env.MAP || 0}`], { env: { ...process.env, KAGE: env } }); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { ng++; console.log('NG', e.slice(0, 400)); } else (res[d + env] ||= []).push(...JSON.parse(t)); q(); }); }); } }; await Promise.all(Array.from({ length: +process.env.P || 11 }, run));
const av = (A, k) => A.reduce((a, q) => a + q[k], 0) / A.length; for (const d of [1, 6, 10]) for (const env of ['', '1']) { const A = res[d + env]; if (A) console.log(`坑道${{ 1: 1, 6: 2, 10: 3 }[d]} ${env ? '挑む　　' : '挑まない'} 勝ち ${A.filter(q => q.w).length}/${A.length}　倒れ ${av(A, 'd').toFixed(1)}　主の前の体力 ${(av(A, 'hp') * 100).toFixed(0)}%　挑んだ ${av(A, 'n').toFixed(2)}　逃げきった ${av(A, 'won').toFixed(2)}　金の蛍 ${av(A, 'hot').toFixed(2)}　食材 ${av(A, 'food').toFixed(1)}　${(av(A, 'f') / 3600).toFixed(1)}分`); }
console.log(ng ? `kage NG ${ng}` : 'kage OK'); process.exitCode = ng ? 1 : 0;
