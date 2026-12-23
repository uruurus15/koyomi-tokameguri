// 主の見せ場が、しずめる前に出ているか: node tests/oowaza.mjs [回数]
// 主ごとに、初めて行く強さ（物差しの順）と結びのあと（実ぜんぶ・術ぜんぶ）で: 秒数 / 荒ぶり・大技が出た割合と時刻 / 荒ぶりからしずめるまでの秒 / 一戦で見た攻めの種類（全部の戦いで見た種類のうち）
import { installDom, fakeCtx } from './fakecanvas.mjs'; import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), { BOSSES } = await import('../src/foes.js');
const N = +process.argv[2] || 12, JOB = process.argv[3], rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const [d, full, alt, map, a, b] = JOB.split(':').map(Number), final = d === 11, [place, stage] = final ? ['kairou', 0] : COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} };
    if (full) for (const p in PLACES) PLACES[p].stages.forEach((S, st) => { if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) eff[k]++; });
    else for (const [p, st] of COURSE.slice(0, Math.min(10, d - 1))) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = final ? [] : FRUIT_AT[place][stage], got = new Set(full ? [0, 1, 2] : []), pend = []; let M = null, f = 0, cur = null;
    const close = w => { if (cur) { out.push({ id: cur.id, w, t: f - cur.f, r: cur.r ?? -1, k: [...cur.k] }); cur = null; } };
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, rage() { if (cur && cur.r === undefined) cur.r = f - cur.f; }, bossIn(o) { if (cur && cur.id === o.id) return; close(1); cur = { id: o.id, f, k: new Set() }; }, bossDown() { close(1); }, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage, final, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: !!alt, map, stock: {}, menu: null, noFest: 1 }, host); const bot = makeBot(r, M);
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (cur) { const s = M.s, q = s.boss || (s.enemies || []).find(e => e.boss || e.isBoss); if (q) cur.k.add(q.great ? '大技' + q.great.k : q.lord || s.st?.lord ? (q.st === 'wait' ? 'wait' : q.kind || q.st || '-') : q.waza && q.state === 'act' ? q.waza : q.act || q.state || q.mode || '-'); } }
    close(M.over === 'win' ? 1 : 0);
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = [], res = {}; for (const full of [0, 1]) for (const d of (process.env.DAYS || '1,2,3,5,6,7,8,9,10,11').split(',').map(Number)) for (const alt of d === 11 ? [0] : [0, 1]) for (const map of d === 11 ? [0] : [0, 1]) for (let a = 0; a < N; a += 4) jobs.push([d, full, alt, map, a, Math.min(N, a + 4)]);
let nx = 0; await Promise.all(Array.from({ length: +process.env.P || 12 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log('NG', j, e.slice(0, 400)); process.exitCode = 1; } else for (const o of JSON.parse(t)) (((res[o.id] ||= { d: j[0] })[j[1]]) ||= []).push(o); q(); }); }); } }));
const av = (A, g) => A.reduce((a, q) => a + g(q), 0) / (A.length || 1);
for (const [id, R] of Object.entries(res).sort((a, b) => a[1].d - b[1].d)) { const all = new Set([...(R[0] || []), ...(R[1] || [])].flatMap(q => q.k)); console.log(`${R.d}日 ${BOSSES[id]?.name || id}`.padEnd(13, '　') + [0, 1].map(m => { const A = R[m] || [], W = A.filter(q => q.w), H = A.filter(q => q.r >= 0), WH = W.filter(q => q.r >= 0); return A.length ? `${m ? '結びのあと' : '初めて'} 勝${W.length}/${A.length} ${(av(W, q => q.t) / 60).toFixed(0)}秒 荒${(100 * WH.length / (W.length || 1)).toFixed(0)}%@${(av(H, q => q.r) / 60).toFixed(0)}秒 のち${(av(WH, q => q.t - q.r) / 60).toFixed(1)}秒 種${av(A, q => q.k.length).toFixed(1)}/${all.size}` : '—'; }).join('　｜ ')); if (process.env.K) console.log('   ', [...all].map(k => k + ' ' + [0, 1].map(m => (100 * av(R[m] || [], q => (q.k.includes(k) ? 1 : 0))).toFixed(0)).join('/')).join('　')); }
