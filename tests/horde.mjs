// 庭の大群れ: node tests/horde.mjs [回数] … 招かない／毎回招く／三つ目の波から招く、で勝ちと残りの守りを比べる。きまりごとも確かめる
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), N = +process.argv[2] || 12, JOB = process.argv[3];
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const mod = await import('../src/games/niwa/mode.js'), { makeBot } = await import('./bots/niwa.js'), Z = await import('../src/games/niwa/sasoi.js');
for (const i of [0, 1]) Object.assign(Z.HORDE[i], JSON.parse(process.env['H' + i] || '{}'));
if (JOB) {
  const [d, a, b, map] = JOB.split(':').map(Number), stage = COURSE[d - 1][1], out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, d - 1)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = FRUIT_AT.niwa[stage], pend = []; let M = null, f = 0; const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, map, noFest: 1 }, host); const bot = makeBot(r, M), s = M.s; let fr = 0;
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; }
    const F = s.basket; out.push({ w: M.over === 'win' ? 1 : 0, f, l: s.lives / s.maxLives, n: s.saso ? s.saso.n : 0, won: s.saso ? s.saso.won : 0, dew: s.gotDew, food: (F.aona || 0) + (F.mitsu || 0), pure: s.have[2] ? 1 : 0, at: s.wave }); void fr;
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
for (const [stage, map] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { // きまりごと
  const M = mod.create(fakeCtx(), { stage, map, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 3, have: [true, true, true], fruits: ['ki', 'ki', 'ki'], goal: '' }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose(o) { o.pick(0); } }), s = M.s, q = s.saso, A = { snd() {}, fx() {}, gain: v => v, food: () => { got++; } }; let got = 0;
  ok(q && s.grid[Math.floor((q.y - 32) / 16)][Math.floor((q.x - 32) / 16)] === 2, `${stage}${map} 灯籠の場所`); ok(!Z.canLight(s), '一つ目の波の前はともせない'); s.wave = 2; s.calm = true; ok(Z.canLight(s), '波のあいだはともせる'); Z.light(s, A); ok(!Z.canLight(s), '二度はともせない');
  s.spawnQ = Array.from({ length: 10 }, (_, i) => ({ id: 'ant', t: i * 30, path: 0, hm: 1 })); ok(Z.swell(s, false) && s.spawnQ.length === 10 + Math.round(10 * Z.HORDE[stage].more), 'ふえる'); ok(s.spawnQ.every(e => e.path < s.paths.length), '道'); Z.settle(s, 2, A); const G = Z.HORDE[stage].food.length; ok(got === G && q.won === 1 && !q.hot, 'しのげばごほうび');
  Z.light(s, A); s.spawnQ = [{ id: 'ant', t: 0, path: 0, hm: 1 }]; Z.swell(s, false); s.leaks++; Z.settle(s, 2, A); ok(got === G && q.won === 1, '通したらなし'); s.wave = s.st.waves.length - 1; ok(!Z.canLight(s), '主の波はふやせない');
}
ok(!mod.create(fakeCtx(), { stage: 0, endless: true, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 3, have: [], fruits: [], goal: '' }, {}).s.saso, '終わらない夜には置かない');
const jobs = []; for (const d of [3, 7]) for (const env of ['', '1', '3']) for (let a = 0; a < N; a += 4) jobs.push([d, env, a, Math.min(N, a + 4)]); const res = {}; let nx = 0;
const run = async () => { while (nx < jobs.length) { const [d, env, a, b] = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, `${d}:${a}:${b}:${process.env.MAP || 0}`], { env: { ...process.env, SASOI: env } }); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { ng++; console.log('NG', e.slice(0, 400)); } else (res[d + env] ||= []).push(...JSON.parse(t)); q(); }); }); } }; await Promise.all(Array.from({ length: +process.env.P || 10 }, run));
const av = (A, k) => A.reduce((a, q) => a + q[k], 0) / A.length; for (const d of [3, 7]) for (const env of ['', '1', '3']) { const A = res[d + env]; if (A) console.log(`庭${d === 3 ? 1 : 2} ${{ '': '招かない　', 1: '毎回招く　', 3: '三つ目から' }[env]} 勝ち ${A.filter(q => q.w).length}/${A.length}　守り ${(av(A, 'l') * 100).toFixed(0)}%　招いた ${av(A, 'n').toFixed(1)}　しのいだ ${av(A, 'won').toFixed(1)}　露 ${av(A, 'dew').toFixed(0)}　食材 ${av(A, 'food').toFixed(1)}　清めの実 ${av(A, 'pure').toFixed(2)}　${(av(A, 'f') / 3600).toFixed(1)}分`); }
for (const d of [3, 7]) for (const env of ['1', '3']) { const A = res[d + env]; if (!A || A.length < 8) continue; ok(A.filter(q => q.w).length / A.length >= 0.7, `庭${d === 3 ? 1 : 2} 招くと勝てない（罠になっている）`); ok(av(A, 'won') / Math.max(0.1, av(A, 'n')) >= 0.3, `庭${d === 3 ? 1 : 2} 招いた大群れをしのげない`); }
console.log(ng ? `horde NG ${ng}` : 'horde OK'); process.exitCode = ng ? 1 : 0;
