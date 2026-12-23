// 主が出てから手を止めても勝てるか: node tests/idle.mjs <日の番号> [回数] [stop|half|play]
// stop = 主が出た瞬間から何も押さない／half = 主の間だけ斬らない（歩く・置くは続ける）／play = ふつう。主に与えた傷の「こよみ／番人」の割合も出す
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), DAY = +process.argv[2] || 3, N = +process.argv[3] || 24, HOW = process.argv[4] || 'stop', JOB = process.argv[5], SLIP = process.env.SLIP ? process.env.SLIP.split(':').map(Number) : null;
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const [a, b] = JOB.split(':').map(Number), [place, stage] = COURSE[DAY - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), { B } = await import('../src/core/input.js'), out = [], NW = place === 'niwa';
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + DAY * 131 + 5), r2 = rng(i * 104729 + DAY * 31 + 7); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, DAY - 1)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = FRUIT_AT[place][stage], pend = []; let M = null, f = 0, hold = 0, last = 0; const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1 }, host); const bot = makeBot(r, M), q = { id: '', w: 0, me: 0, all: 0, t: 0, at: 0, end: 0 };
    while (!M.over && f < 36000) {
      while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); }
      const s = M.s, bs = s.boss && !s.boss.dead ? s.boss : null, L = () => (NW ? s.lives / s.maxLives : s.p.hp / s.p.maxHp); if (bs && !q.id) { q.id = NW ? bs.id : bs.lord || 'worm'; q.at = L(); } if (bs) { q.t += 1 / 60; q.end = L(); }
      const o = bot(M); if (SLIP) { if (hold > 0) { hold--; o.b = last; } else if (r2() < 1 / (SLIP[0] * 60)) { hold = SLIP[1]; o.b = last; } last = o.b; } if (bs && HOW === 'stop') { o.b = 0; } if (bs && HOW === 'half') o.b &= ~(B.A | B.F | B.S);
      const h0 = bs ? bs.hp : 0, k0 = NW ? s.myBoss || 0 : 0; M.step(o.b, () => o.aim ?? null); if (bs && NW) { const d = Math.max(0, h0 - bs.hp); q.all += d; q.me += Math.max(0, (s.myBoss || 0) - k0); } f++; if (!q.id && f > 34000) break;
    }
    q.w = M.over === 'win' ? 1 : 0; out.push(q);
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = [], all = []; for (let a = 0; a < N; a += 2) jobs.push([a, Math.min(N, a + 2)]); let nx = 0;
await Promise.all(Array.from({ length: +process.env.P || 12 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], DAY, N, HOW, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log('NG', e.slice(0, 400)); process.exitCode = 1; } else all.push(...JSON.parse(t)); q(); }); }); } }));
for (const id of new Set(all.map(q => q.id))) { const A = all.filter(q => q.id === id), av = k => A.reduce((a, q) => a + q[k], 0) / A.length; console.log(`${DAY}日 ${HOW}　${id || '主まで行けず'}　勝ち ${A.filter(q => q.w).length}/${A.length}　灯か体力 ${(av('at') * 100).toFixed(0)}→${(av('end') * 100).toFixed(0)}%　${av('t').toFixed(0)}秒　こよみの傷 ${(av('me') / Math.max(1, av('all')) * 100).toFixed(0)}%`); }
