// 手すきの時間: node tests/quiet.mjs [回数]
// 遊び手が進めるあいだに起きた出来事（倒す・拾う・当てる・当たる・見つける・出す…）を並べ、何も起きない間の長さを測る
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), F = await import('../src/foods.js'), N = +process.argv[2] || 8, JOB = process.argv[3];
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const DULL = new Set('step,dust,puff,smoke,trail,land,jump,snd,swing,slash,spark,tick,drip,ripple,steam,leaf,msg,warn,tell,shot,shoot,glow,dash,walk,flap,chip,tap,sparkle,hop,run,wind,ember,ringFx,cast,dig,drill,splash,bub,shake,rumble,slam,brk'.split(','));
if (JOB) {
  const [d, a, b] = JOB.split(':').map(Number), [place, stage] = COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = { gaps: [], types: {}, T: 0, worst: [] };
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} };
    for (const [p, st] of COURSE.slice(0, d - 1)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const sv = { stock: {}, seen: {}, dishes: {}, rep: 0, arts: eff.a }; for (const [p] of COURSE.slice(0, d - 1)) for (const q of (F.PLACE_FOOD[p] || { common: [] }).common) { sv.stock[q] = 3; sv.seen[q] = 1; }
    const kinds = FRUIT_AT[place][stage], pend = []; let M = null, f = 0, last = 0, hot = 0; const ev = k => { out.types[k] = (out.types[k] || 0) + 1; hot = 1; };
    const host = new Proxy({ snd() {}, toast() {}, slow() {}, banner() { ev('banner'); }, fruit(k) { ev('fruit'); eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { ev('choose'); pend.push(o); }, food() { ev('food'); }, bossIn() { ev('boss'); } }, { get: (o, k) => o[k] || (() => {}) });
    M = mod.create(fakeCtx(), { stage, final: false, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, map: 0, menu: place === 'shokudo' ? F.suggest(sv, F.menuMax(sv, true)) : null, stock: sv.stock, noFest: 1 }, host); const bot = makeBot(r, M); const patch = L => { if (L && !L.hk) { L.hk = 1; L.push = (...q) => { for (const e of q) if (e && typeof e.t === 'string' && !DULL.has(e.t)) ev(e.t); return Array.prototype.push.apply(L, q); }; } return L; }, hook = s => { if (s.hkd) return; s.hkd = 1; let v = patch(s.fx); Object.defineProperty(s, 'fx', { get: () => v, set: q => { v = patch(q); }, configurable: true, enumerable: true }); }; hook(M.s);
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); hot = 0; M.step(o.b, () => o.aim ?? null); hook(M.s); f++; if (hot) { const g = (f - last) / 60; if (g > 2) { out.gaps.push(g); out.worst.push([+g.toFixed(1), +(last / 60).toFixed(0), M.s.p ? Math.round(M.s.p.x) : 0, M.s.wave ?? M.s.area ?? '']); } last = f; } }
    out.T += f / 60;
  }
  out.worst.sort((x, y) => y[0] - x[0]); out.worst.length = Math.min(6, out.worst.length); console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = [], res = {}; for (let d = 1; d <= 10; d++) for (let a = 0; a < N; a += 2) jobs.push([d, a, Math.min(N, a + 2)]); let nx = 0;
const run = async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log('NG', j, e.slice(0, 400)); process.exitCode = 1; } else (res[j[0]] ||= []).push(JSON.parse(t)); q(); }); }); } }; await Promise.all(Array.from({ length: 12 }, run));
for (let d = 1; d <= 10; d++) { const A = res[d]; if (!A) continue; const T = A.reduce((a, q) => a + q.T, 0), G = A.flatMap(q => q.gaps).sort((a, b) => b - a), ty = {}; for (const q of A) for (const k in q.types) ty[k] = (ty[k] || 0) + q.types[k]; const [p, st] = COURSE[d - 1], over = n => G.filter(g => g > n).length / N;
  console.log(`${d}日 ${PLACES[p].short + (st + 1)}　一回 ${(T / N).toFixed(0)}秒　2秒以上の間 ${(G.reduce((a, b) => a + b, 0) / T * 100).toFixed(0)}%　4秒超 ${over(4).toFixed(1)}回　7秒超 ${over(7).toFixed(1)}回　最長 ${(G[0] || 0).toFixed(1)}秒　${JSON.stringify(A.flatMap(q => q.worst).sort((a, b) => b[0] - a[0]).slice(0, 4))}`); if (process.env.TYPES) console.log('   ' + Object.entries(ty).sort((a, b) => b[1] - a[1]).slice(0, 26).map(e => e.join(' ')).join(' / ')); }
