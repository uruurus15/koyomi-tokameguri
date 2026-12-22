// 主ひとりずつの手ごたえ: node tests/lords.mjs [回数] [balance の上書き JSON]
// 順どおりに来た強さ（course.mjs と同じ）で、出会ってから鎮めるまでの秒・そのあいだに減った体力・負けた割合を、主ごと・地図ごとに並べる
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE, LEVEL, LORD } = await import('../src/balance.js'), { BOSSES } = await import('../src/foes.js');
const N = +process.argv[2] || 24, OV = process.argv[3] || '{}', JOB = process.argv[4];
{ const o = JSON.parse(OV); for (const k in o) if (k === 'lord') Object.assign(LORD, o.lord); else if (k === 'final') Object.assign(LEVEL.final, o.final); else for (const i in o[k]) Object.assign(LEVEL[k][i], o[k][i]); }
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const [d, alt, map, a, b] = JOB.split(':').map(Number), final = d === 11, [place, stage] = final ? ['kairou', 0] : COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 131 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} };
    for (const [p, st] of COURSE.slice(0, process.env.TIER ? 10 : Math.min(10, d - 1))) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; }
    const kinds = final ? [] : FRUIT_AT[place][stage], got = new Set(), pend = []; let M = null, f = 0, cur = null;
    const hp = () => (place === 'niwa' ? M.s.lives / M.s.maxLives : M.s.p.hp / M.s.p.maxHp), close = w => { if (cur) { out.push({ id: cur.id, w, t: f - cur.f, lost: cur.lost, d: (M.s.deaths || 0) - cur.d }); cur = null; } };
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, bossIn(o) { if (cur && cur.id === o.id) return; close(1); cur = { id: o.id, f, lost: 0, d: M.s.deaths || 0, hp: hp() }; }, bossDown() { close(1); }, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; M?.refresh?.(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage, final, tier: process.env.TIER || undefined, eff, seed: Math.floor(r() * 1e9), have: [false, false, false], fruits: kinds, goal: '', alt: !!alt, map, stock: {}, menu: null, noFest: 1 }, host); const bot = makeBot(r, M);
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (cur) { const h = hp(); if (h < cur.hp) cur.lost += cur.hp - h; cur.hp = h; } }
    close(M.over === 'win' ? 1 : 0);
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = [], res = {}; for (const d of (process.env.DAYS || "1,2,3,5,6,7,8,9,10,11").split(",").map(Number)) for (const alt of d === 11 ? [0] : [0, 1]) for (const map of d === 11 ? [0] : [0, 1]) { const k = Math.max(3, Math.ceil(N / 4)); for (let a = 0; a < N; a += k) jobs.push([d, alt, map, a, Math.min(N, a + k)]); }
let nx = 0; const run = async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, OV, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { console.log('NG', j, e.slice(0, 500)); process.exitCode = 1; } else for (const q of JSON.parse(t)) ((res[q.id] ||= {})[j[2]] ||= []).push({ ...q, day: j[0] }); q(); }); }); } };
await Promise.all(Array.from({ length: +process.env.P || 12 }, run));
const av = (A, k) => A.reduce((a, q) => a + q[k], 0) / (A.length || 1), pad = (s, n) => { s = String(s); return s + ' '.repeat(Math.max(0, n - [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 2 : 1), 0))); };
for (const [id, R] of Object.entries(res).sort((a, b) => Object.values(a[1])[0][0].day - Object.values(b[1])[0][0].day)) console.log(pad(`${Object.values(R)[0][0].day}日 ${BOSSES[id].name}`, 26) + [0, 1].map(m => { const A = R[m] || [], W = A.filter(q => q.w); return A.length ? pad(`${m ? '裏' : '表'} 鎮めた ${W.length}/${A.length}　${(av(W, 't') / 60).toFixed(0)}秒　減り ${(av(A, 'lost') * 100).toFixed(0)}%　倒れ ${av(A, 'd').toFixed(2)}`, 58) : ''; }).join(''));
