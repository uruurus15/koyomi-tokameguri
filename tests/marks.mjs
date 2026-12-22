// 腕だめしの目安を測る: node tests/marks.mjs [回数] [場所]  … 段ごとに、傷・時間・技の数の分布（ふつう／全部の装い）を出す
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process'; import os from 'os';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), N = +process.argv[2] || 12, only = process.argv[3] || '', JOB = process.argv[4];
const { MARKS, markState } = await import('../src/marks.js');
const rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const E = (n, a) => ({ inochi: n, chikara: n, ashi: n, ki: n, a: Object.fromEntries(a.split(' ').map(k => [k, 1])) }), all = 'musubi dash djump frog claw lamp', runs = [];
for (const p in PLACES) PLACES[p].stages.forEach((S, i) => runs.push([p, i])); runs.push(['kairou', 9]);
const { B } = await import('../src/core/input.js');
const AIM = {
  koudou1: (o, M) => { const s = M.s, p = s.p, near = [...s.enemies, ...(s.boss && !s.boss.dead ? [s.boss] : [])].filter(e => !e.dead && Math.abs(e.x + e.w / 2 - p.x) < 50 && e.y + e.h - p.y > -20 && e.y - p.y < 90); if (!near.length || p.hp < 2) return o; if (p.onGround && p.dashOk) return { ...o, b: (s.f % 3 ? B.J : 0) }; return !p.onGround && p.vy > -1.5 && p.dashOk ? { ...o, b: s.f % 2 ? B.S | B.D : B.D } : o; },
  horiba0: (o, M) => { const s = M.s, p = s.p; return s.boss && s.nBomb > 0 && Math.hypot(p.x - s.coreAt.c * 16 - 8, p.y - s.coreAt.r * 16) < 46 && s.f % 50 === 0 ? { ...o, b: o.b | B.F } : o; },
  kairou1: (o, M) => { const s = M.s, p = s.p, q = s.room && s.room.kind === 'combat' && s.props.filter(j => j.fire && !j.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!q || p.hp < p.maxHp * 0.3) return o; const dx = q.x - p.x, dy = q.y - p.y, b = (dx > 4 ? B.R : dx < -4 ? B.L : 0) | (dy > 4 ? B.D : dy < -4 ? B.U : 0); return Math.hypot(dx, dy) < 26 ? { b: s.f % 8 === 0 ? B.A : 0, aim: Math.atan2(dy, dx) } : { ...o, b }; },
};
const [AIMED] = [process.env.AIM === '1'];
if (JOB) {
  const [ri, lv, a, b] = JOB.split(':').map(Number), [place, st] = runs[ri], final = st === 9, key = final ? 'final0' : place + st, mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), out = [];
  for (let i = a; i < b; i++) {
    const eff = E(lv, all), kinds = final ? [] : FRUIT_AT[place][st], r = rng(i * 7 + 5), got = new Set(), pend = [], tally = { hurts: 0, f: 0 }; let M = null;
    const host = { snd(n) { if (n === 'hurt') tally.hurts++; }, toast() {}, slow() {}, banner() {}, fruit(k) { if (got.has(k)) return; got.add(k); eff[kinds[k]]++; M.refresh && M.refresh(eff); }, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage: st, final, eff, seed: 100 + i * 77, have: [false, false, false], fruits: kinds, goal: '', alt: i % 2 === 1, tier: process.env.TIER || '' }, host); const bot = makeBot(r, M);
    while (!M.over && tally.f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } let o = bot(M); if (AIMED && AIM[key]) o = AIM[key](o, M); M.step(o.b, () => o.aim ?? null); if (!M.fest) tally.f++; }
    if (M.over === 'win') out.push(MARKS[key].map(q => [q.val(M, tally), markState(q, M, tally) ? 1 : 0]));
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
// 技だけを狙う動き（ふだんのボットが使わない技が、ほんとうに届くかを確かめる）
const jobs = []; runs.forEach(([p], ri) => { if (only && p !== only) return; for (const lv of [3, 7]) for (let a = 0; a < N; a += 3) jobs.push([ri, lv, a, Math.min(N, a + 3)]); });
const res = {}; let nx = 0, bad = 0;
await Promise.all(Array.from({ length: Math.min(10, os.cpus().length - 5) }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(ok => { const c = spawn(process.execPath, [process.argv[1], N, '', j.join(':')]); let t = '', e = ''; c.stdout.on('data', d => t += d); c.stderr.on('data', d => e += d); c.on('close', () => { try { (res[j[0] + ':' + j[1]] ||= []).push(...JSON.parse(t)); } catch { bad++; console.log('ERR', j.join(':'), e.slice(0, 400)); } ok(); }); }); } }));
runs.forEach(([p, st], ri) => { if (only && p !== only) return; const key = st === 9 ? 'final0' : p + st; MARKS[key].forEach((q, k) => { const L = [3, 7].map(lv => res[ri + ':' + lv] || []), any = L.flat().filter(o => o[k][1]).length; console.log((k ? '' : key).padEnd(9), q.t.padEnd(16, '　'), L.map((o, i) => `${i ? '全部' : 'ふつう'} ${o.filter(x => x[k][1]).length}/${o.length} [${o.map(x => x[k][0]).sort((a, b) => a - b).join(' ')}]`).join('  '), any ? '' : '★だれも届かない'); }); });
runs.forEach(([p, st], ri) => { if (only && p !== only) return; console.log('越えた', (st === 9 ? 'final0' : p + st).padEnd(9), [3, 7].map(lv => (lv === 3 ? 'ふつう ' : '全部 ') + (res[ri + ':' + lv] || []).length + '/' + N).join('  ')); });
if (bad) process.exitCode = 1;
