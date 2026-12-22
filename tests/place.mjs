// 場所の釣り合いを mode を通して調べる: node tests/place.mjs <場所> [回数] [条件の番号]
// 条件 × 回数を小さな仕事に分けて同時に走らせ、最後にまとめる
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
import os from 'os';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js');
const place = process.argv[2], N = +process.argv[3] || 24, only = process.argv[4], JOB = process.argv[5]; // JOB = "条件:はじめ:おわり"
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const E = (n, a) => ({ inochi: n, chikara: n, ashi: n, ki: n, a: Object.fromEntries((a || '').split(' ').filter(Boolean).map(k => [k, 1])) }), all = 'musubi dash djump frog claw lamp';
// 段に入るのに要る術と、その術を得るのに要る術
const GIVE = {}; for (const p in PLACES) for (const S of PLACES[p].stages) if (S.give) GIVE[S.give] = S.need;
const close = need => { const o = new Set(); const go = a => { if (o.has(a)) return; o.add(a); GIVE[a].forEach(go); }; need.forEach(go); return [...o].join(' '); };
const cases = []; PLACES[place].stages.forEach((S, i) => { const need = close([...S.need, ...PLACES[place].stages.slice(0, i).map(q => q.give).filter(Boolean)]); cases.push([`段${i + 1} 関門だけ`, { stage: i, eff: E(0, need) }], [`段${i + 1} ふつう`, { stage: i, eff: E(i + 1, need + ' musubi' + (i ? ' dash' : '')) }], [`段${i + 1} 全部`, { stage: i, eff: E(5, all) }]); });
if (place === 'kairou') cases.push(['奥の院 術だけ', { final: true, eff: E(0, all) }], ['奥の院 実4', { final: true, eff: E(4, all) }], ['奥の院 実7', { final: true, eff: E(7, all) }], ['奥の院 実6', { final: true, eff: E(6, all) }], ['奥の院 術だけ 加護2', { final: true, aid: 2, eff: E(0, all) }], ['奥の院 術だけ 加護4', { final: true, aid: 4, eff: E(0, all) }]);

if (JOB) {
  const mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), [ci, a, b] = JOB.split(':').map(Number), cfg = cases[ci][1], out = [];
  for (let i = a; i < b; i++) {
    const eff = JSON.parse(JSON.stringify(cfg.eff)), kinds = cfg.final ? [] : FRUIT_AT[place][cfg.stage], r = rng(i * 7 + 5), got = new Set(); let M = null; const pend = [];
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; if (M.refresh) M.refresh(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { ...cfg, eff, seed: 100 + i * 77, have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1 }, host); const bot = makeBot(r, M); let f = 0;
    while (!M.over && f < 60 * 60 * 10) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (f % 600 === 0) { M.hud(); M.keys(); void M.hint; } if (f % 97 === 0 && i === a) M.draw(); }
    out.push({ w: M.over === 'win' ? 1 : 0, to: M.over ? 0 : 1, f, fr: [...got], rest: M.bossRest, at: M.over === 'win' ? '' : M.over ? (M.where ? M.where() : '?') : '時間切れ ' + (M.s && M.s.p ? `x${M.s.p.x | 0} y${M.s.p.y | 0} ${M.s.arena ? '主の間' : ''}` : '') });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = []; cases.forEach((c, i) => { if (only !== undefined && only !== '' && +only !== i) return; const k = Math.max(1, Math.ceil(N / 6)); for (let a = 0; a < N; a += k) jobs.push([i, a, Math.min(N, a + k)]); });
const res = cases.map(() => []); let nx = 0, bad = 0;
const run = async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(r => { const p = spawn(process.execPath, [process.argv[1], place, N, '', j.join(':')]); let t = '', e = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => e += d); p.on('close', c => { if (c) { bad++; const m = e.slice(0, 500); if (!run.seen) run.seen = new Set(); if (!run.seen.has(m)) { run.seen.add(m); console.log('NG', cases[j[0]][0], m); } } else res[j[0]].push(...JSON.parse(t)); r(); }); }); } };
await Promise.all(Array.from({ length: Math.min(10, Math.max(2, os.cpus().length - 5)) }, run));
res.forEach((L, i) => { if (!L.length) return; const W = L.filter(q => q.w), at = {}, fr = [0, 0, 0]; for (const q of L) { if (!q.w) at[q.at] = (at[q.at] || 0) + 1; if (q.to) bad++; for (const k of q.fr) fr[k]++; } const rest = W.filter(q => q.rest !== undefined);
  console.log(cases[i][0].padEnd(12, '　'), `勝ち ${W.length}/${L.length}`, W.length ? `${(W.reduce((a, q) => a + q.f, 0) / W.length / 3600).toFixed(1)}分` : '', rest.length ? `主のとき残 ${(rest.reduce((a, q) => a + q.rest, 0) / rest.length * 100) | 0}%` : '', cases[i][1].final ? '' : `実 ${fr.join('・')}`, JSON.stringify(at)); });
if (bad) { console.log('NG', bad); process.exitCode = 1; }
