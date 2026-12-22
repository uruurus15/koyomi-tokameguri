// 場所の釣り合いを mode を通して調べる: node tests/place.mjs <場所> [回数] [条件の番号]
import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js');
const place = process.argv[2], N = +process.argv[3] || 24, only = process.argv[4];
const mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`);
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const E = (n, a) => ({ inochi: n, chikara: n, ashi: n, ki: n, a: Object.fromEntries((a || '').split(' ').filter(Boolean).map(k => [k, 1])) }), all = 'musubi dash djump frog claw lamp';
const cases = []; PLACES[place].stages.forEach((S, i) => { const need = S.need.join(' '); cases.push([`段${i + 1} 関門だけ`, { stage: i, eff: E(0, need) }], [`段${i + 1} ふつう`, { stage: i, eff: E(i + 1, need + ' musubi' + (i ? ' dash' : '')) }], [`段${i + 1} 全部`, { stage: i, eff: E(5, all) }]); });
if (place === 'kairou') cases.push(['奥の院 術だけ', { final: true, eff: E(0, all) }], ['奥の院 実4', { final: true, eff: E(4, all) }], ['奥の院 実7', { final: true, eff: E(7, all) }]);
if (only === undefined) { // 条件ごとに別の仕事に分けて同時に調べる
  const { spawn } = await import('child_process'), os = await import('os'), out = []; let nx = 0, bad = 0;
  const run = async () => { while (nx < cases.length) { const i = nx++; await new Promise(r => { const p = spawn(process.execPath, [process.argv[1], place, N, i]); let t = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => t += d); p.on('close', c => { out[i] = t; if (c) bad++; r(); }); }); } };
  await Promise.all(Array.from({ length: Math.min(6, Math.max(2, os.cpus().length - 4)) }, run)); process.stdout.write(out.join('')); process.exit(bad ? 1 : 0);
}
let ng = 0;
cases.forEach(([name, cfg], ci) => { if (only !== undefined && +only !== ci) return; let win = 0, t = 0, fr = 0, tl = 0; const at = {}, rest = [], byAlt = [[0, 0], [0, 0]];
  for (let i = 0; i < N; i++) {
    const eff = JSON.parse(JSON.stringify(cfg.eff)), kinds = cfg.final ? [] : FRUIT_AT[place][cfg.stage], r = rng(i * 7 + 5), got = new Set(); let M = null; const pend = [];
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; if (M.refresh) M.refresh(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { ...cfg, eff, seed: 100 + i * 77, have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1 }, host); const bot = makeBot(r, M); let f = 0;
    while (!M.over && f < 60 * 60 * 25) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (f % 600 === 0) { M.hud(); M.keys(); } }
    if (!M.over) { ng++; at['時間切れ'] = (at['時間切れ'] || 0) + 1; }
    byAlt[i % 2][1]++; if (M.over === 'win') { win++; byAlt[i % 2][0]++; t += f; if (M.bossRest !== undefined) rest.push(M.bossRest); } else { tl += f; const k = M.where ? M.where() : '?'; at[k] = (at[k] || 0) + 1; } fr += got.size;
  }
  console.log(name.padEnd(12, '　'), `勝ち ${win}/${N} (${byAlt.map(a => a.join('/')).join(' | ')})`, win ? `${(t / win / 3600).toFixed(1)}分` : '', rest.length ? `主を倒したとき残 ${(rest.reduce((a, b) => a + b, 0) / rest.length * 100) | 0}%` : '', cfg.final ? '' : `実 ${(fr / N).toFixed(1)}/3`, JSON.stringify(at)); });
if (ng) { console.log('時間切れあり', ng); process.exitCode = 1; }
