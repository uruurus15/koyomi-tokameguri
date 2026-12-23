// 主めぐりを通しで測る: node tests/rush.mjs [回数] [std|oni] [実の数]
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { RUSH, carry, mmss } = await import('../src/rush.js');
const N = +process.argv[2] || 14, tier = process.argv[3] || 'std', fr = +(process.argv[4] || 7), JOB = process.argv[5], SLIP = process.env.SLIP ? process.env.SLIP.split(':').map(Number) : null, P = +process.env.P || 7;
const all = Object.fromEntries('musubi dash djump frog claw lamp'.split(' ').map(k => [k, 1])), rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const out = []; for (let i = +JOB; i < N; i += P) {
    const r = rng(i * 7 + 5), eff = { inochi: fr, chikara: fr, ashi: fr, ki: fr, a: all }; let hp = 1, musubi, t = 0, n = 0, redo = 0; const hps = [], ts = []; let why = '';
    for (let qi = 0; qi < RUSH.length; qi++) { const q = RUSH[qi];
      const pl = q.p || 'kairou', mod = await import(`../src/games/${pl}/mode.js`), { makeBot } = await import(`./bots/${pl}.js`), pend = [], host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose(o) { pend.push(o); } };
      const M = mod.create(fakeCtx(), { stage: q.st, final: !q.p, eff, seed: 100 + i * 77 + n + redo * 13, have: [true, true, true], fruits: ['inochi', 'ki', 'ashi'], goal: '', alt: i % 2 === 1, tier, rush: { hp, musubi } }, host), bot = makeBot(r, M); let f = 0, hold = 0, last = 0;
      while (!M.over && f < 60 * 60 * 6) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); if (SLIP) { if (hold > 0) { hold--; o.b = last; } else if (r() < 1 / (SLIP[0] * 60)) hold = SLIP[1]; last = o.b; } M.step(o.b, () => o.aim ?? null); f++; if (f === 50) M.draw(); }
      t += f; if (M.over !== 'win' && tier === 'oni' && redo < 60) { redo++; hp = 1; musubi = 2; qi--; continue; } ts.push(Math.round(f / 60)); if (M.over !== 'win') { why = `${n + 1}:${M.over || '時間切れ'} ${M.where ? M.where() : ''}`; break; } n++; const k = Math.max(0, M.s.p.hp / M.s.p.maxHp); hps.push(Math.round(k * 100)); ({ hp, musubi } = carry(M.s, tier === 'oni'));
    }
    out.push({ n, t, hps, ts, why, redo });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const res = (await Promise.all(Array.from({ length: Math.min(P, N) }, (_, j) => new Promise(d => { const p = spawn(process.execPath, [process.argv[1], N, tier, fr, j]); let o = '', e = ''; p.stdout.on('data', x => o += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log(e.slice(0, 700)); process.exitCode = 1; } d(c ? [] : JSON.parse(o)); }); })))).flat();
RUSH.forEach((q, i) => { const got = res.filter(x => x.n > i), tried = res.filter(x => x.n >= i), m = L => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : '-'); console.log(`${i + 1} ${q.name}`.padEnd(12, '　'), `勝ち ${got.length}/${tried.length}`, `${m(tried.map(x => x.ts[i]))}秒`, `残り ${m(got.map(x => x.hps[i]))}%`); });
const W = res.filter(x => x.n === RUSH.length); if (tier === 'oni') console.log('やり直し', res.map(x => x.redo).sort((a, b) => a - b).join(' ')); console.log(`通しきった ${W.length}/${res.length}`, W.length ? `平均 ${mmss(W.reduce((a, x) => a + x.t, 0) / W.length)}` : '', [...new Set(res.map(x => x.why).filter(Boolean))].slice(0, 6).join(' / '));
