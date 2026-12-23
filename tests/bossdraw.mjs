// 主との戦いを、描く所まで通す: node tests/bossdraw.mjs [主ごとの回数]
// 主が出てから終わりまで 5コマごとに draw・hud・keys・hint を呼び、例外と、一度も描かれなかった主を出す（fuzz の描画は53コマに1回だけ）。表・裏・鬼をまわす
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), { BOSSES } = await import('../src/foes.js'), N = +process.argv[2] || 3, JOB = process.argv[3], rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const [d, alt, way] = JOB.split(':').map(Number), final = d === 11, [place, stage] = final ? ['kairou', 0] : COURSE[d - 1], mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), seen = {}, bad = new Map(); let draws = 0;
  for (let i = 0; i < N; i++) {
    const r = rng(i * 7919 + d * 131 + alt * 17 + way * 5 + 5); for (let k = 0; k < 5; k++) r(); const eff = { inochi: 6, chikara: 1 + i, ashi: 4, ki: 4, a: { dash: 1, djump: 1, frog: 1, musubi: 1, claw: 1, lamp: 1 } }, pend = []; let M = null, f = 0, id = '', fb = 0, n = 0;
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, food() {}, sight() {}, foe() {}, dish() {}, rage() {}, bossDown() {}, fruit() {}, bossIn(o) { id = o.id; fb = f; }, choose(o) { pend.push(o); } };
    try {
      M = mod.create(fakeCtx(), { stage, final, eff, aid: final ? 4 : 0, tier: way === 2 ? 'oni' : undefined, map: way === 1 ? 1 : 0, alt: !!alt, seed: Math.floor(r() * 1e9), have: [true, true, true], fruits: final ? [] : FRUIT_AT[place][stage], goal: '', stock: {}, menu: null, noFest: 1 }, host); const bot = makeBot(r, M);
      while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (id && f % 5 === 0 && n < 1400) { M.draw(); M.hud?.(); M.keys?.(); void M.hint; draws++; n++; const b = M.s.boss, st = b && (b.great && b.great.k || b.act || b.state || b.st); if (st) ((seen[id] ||= {})[st] = 1); } }
      for (let k = 0; k < 60; k++) { M.step(0, () => null); if (k % 3 === 0) M.draw(); }
    } catch (e) { const k = String(e.stack).split('\n').slice(0, 3).map(l => l.trim().replace(/file:.*koyomi\//, '')).join(' | '); bad.set(k, `${JOB} #${i} f${f} ${id}`); } void fb;
  }
  console.log(JSON.stringify({ draws, seen, bad: [...bad] })); process.exit(0);
}
const jobs = [], seen = {}; COURSE.forEach(([p], i) => { if (p === 'shokudo') return; for (const alt of [0, 1]) for (const way of [0, 1, 2]) jobs.push(`${i + 1}:${alt}:${way}`); }); jobs.push('11:0:0', '11:0:2'); let nx = 0, ng = 0, draws = 0;
await Promise.all(Array.from({ length: +process.env.P || 12 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, j]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { ng++; console.log('NG', j, e.slice(0, 400)); } else { const R = JSON.parse(t); draws += R.draws; for (const id in R.seen) Object.assign(seen[id] ||= {}, R.seen[id]); for (const [k, v] of R.bad) { ng++; console.log('NG', k, '\n   ', v); } } q(); }); }); } }));
for (const id in BOSSES) { if (!seen[id]) { ng++; console.log('NG 一度も描かれない', id); } else if (process.env.V) console.log(id.padEnd(8), Object.keys(seen[id]).join(' ')); } console.log(`描いた回数 ${draws}`, ng ? 'bossdraw NG ' + ng : 'bossdraw OK'); process.exitCode = ng ? 1 : 0;
