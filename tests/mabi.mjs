// 間のびを探す: node tests/mabi.mjs [回数] [日,…]  何も起きない（敵を打つ・拾う・客・波・技の音がしない）時間が長い区間を、場所つきで出す。SLIP=1:20
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), F = await import('../src/foods.js');
const N = +process.argv[2] || 24, days = (process.argv[3] || '1,2,3,4,5,6,7,8,9,10,11').split(',').map(Number), JOB = process.argv[4], GAP = +process.env.GAP || 240, SLIP = process.env.SLIP ? process.env.SLIP.split(':').map(Number) : null;
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const MUTE = /^(jump|step|walk|land|dash|swing|slash|hover|drill|jet|wind|tick|tap|cursor|foot|air|move)/;
if (JOB) {
  const [d, a, b] = JOB.split(':').map(Number), final = d === 11, [place, stage] = final ? ['kairou', 0] : COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r();
    const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, Math.min(10, d - 1))) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const sv = { stock: {}, seen: {}, dishes: {}, rep: 0, arts: eff.a }; for (const [p] of COURSE.slice(0, d - 1)) for (const q of (F.PLACE_FOOD[p] || { common: [] }).common) { sv.stock[q] = 3; sv.seen[q] = 1; }
    const kinds = final ? [] : FRUIT_AT[place][stage], pend = []; let M = null, f = 0, last = 0, lastS = '開始', hold = 0, lb = 0; const r2 = rng(i * 104729 + d * 31 + 7), gaps = [], ev = {};
    const where = () => { const s = M.s, p = s.p || {}; return place === 'koudou' ? 'x' + Math.round((p.x || 0) / 16 / 12) * 12 + (s.boss ? '主' : '') : place === 'niwa' ? `波${s.wave}` + (s.cd > 0 && !s.enemies.length ? '待ち' : '') : place === 'kairou' ? `${s.step + 1}の間:${(s.room || {}).kind}${s.enemies.some(e => !e.dead) ? '' : (s.room || {}).open ? '出口' : '空'}` : place === 'horiba' ? (s.boss ? '主' : `鈴${s.bells}`) : `膳${s.zen ?? s.set ?? ''}客${(s.orders || []).length}`; };
    const hit = n => { if (MUTE.test(n)) return; ev[n] = (ev[n] || 0) + 1; if (f - last >= GAP) gaps.push([where(), f - last, lastS, n]); last = f; lastS = n; };
    const host = { snd(n) { hit(String(n)); }, toast() { hit('知らせ'); }, slow() {}, banner() { hit('知らせ'); }, fruit() { hit('実'); }, choose(o) { pend.push(o); hit('札'); } };
    M = mod.create(fakeCtx(), { map: +(process.env.MAP || 0), stage, final, aid: 0, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, menu: place === 'shokudo' ? F.suggest(sv, F.menuMax(sv, true)) : null, stock: sv.stock }, host); const bot = makeBot(r, M);
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); if (SLIP) { if (hold > 0) { hold--; o.b = lb; } else if (r2() < 1 / (SLIP[0] * 60)) hold = SLIP[1]; lb = o.b; } M.step(o.b, () => o.aim ?? null); f++; }
    out.push({ f, gaps, ev });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = [], res = {}; for (const d of days) { res[d] = []; const k = Math.max(1, Math.ceil(N / 4)); for (let a = 0; a < N; a += k) jobs.push([d, a, Math.min(N, a + k)]); }
let nx = 0; const run = async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, '', j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) console.log('NG', j, e.slice(0, 400)); else res[j[0]].push(...JSON.parse(t)); q(); }); }); } };
await Promise.all(Array.from({ length: +process.env.P || 12 }, run));
for (const d of days) { const A = res[d], tot = A.reduce((a, q) => a + q.f, 0), G = {}, ev = {}; let sum = 0; for (const q of A) { for (const [w, n, a, b] of q.gaps) { sum += n; const k = w + ' ' + a + '→' + b; (G[k] = G[k] || []).push(n); } for (const k in q.ev) ev[k] = (ev[k] || 0) + q.ev[k]; }
  const [p, st] = COURSE[d - 1] || ['最後の夜', '']; console.log(`${d}日 ${p}${st} 平均${(tot / A.length / 3600).toFixed(1)}分  空き${(sum / tot * 100).toFixed(1)}%  ` + Object.entries(G).sort((a, b) => b[1].reduce((x, y) => x + y, 0) - a[1].reduce((x, y) => x + y, 0)).slice(0, 6).map(([k, v]) => `${k}: ${v.length}回 平均${(v.reduce((x, y) => x + y, 0) / v.length / 60).toFixed(1)}秒`).join(' / ')); if (process.env.EV) console.log('   ', Object.entries(ev).sort((a, b) => b[1] - a[1]).slice(0, 40).map(q => q.join(':')).join(' ')); }
