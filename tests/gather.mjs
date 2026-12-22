// 四か所で食材がどれだけ集まるか（ボット）と、隠し食材に手が届くか（台本）を調べる: node tests/gather.mjs [回数]
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), { COURSE } = await import('../src/balance.js'), { PLACE_FOOD } = await import('../src/foods.js');
const N = +process.argv[2] || 10, JOB = process.argv[3], rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const effAt = (d, r) => { const eff = { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }; for (const [p, st] of COURSE.slice(0, d)) { const S = PLACES[p].stages[st]; if (S.give) eff.a[S.give] = 1; for (const k of FRUIT_AT[p][st]) if (r() < 0.75) eff[k]++; } return eff; };
const start = async (place, stage, seed, eff) => { const mod = await import(`../src/games/${place}/mode.js`), got = {}, pend = [], kinds = FRUIT_AT[place][stage]; const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, food(e) { got[e.k] = (got[e.k] || 0) + e.n; }, choose(o) { pend.push(o); } }; const M = mod.create(fakeCtx(), { stage, map: +(process.env.MAP || 0), eff, seed, have: [false, false, false], fruits: kinds, goal: '' }, host); return { M, got, pend }; };
let bad = 0; const NG = (...a) => { bad++; console.log('NG', ...a); };
// ---- 隠し食材（台本）: そばへ運んでから、ふつうの操作だけで取れるか
const { B } = await import('../src/core/input.js'), full = { inochi: 9, chikara: 0, ashi: 0, ki: 0, a: {} };
if (JOB && JOB[0] === 'S') { const [place, stage] = COURSE[+JOB.slice(1)]; const rare = PLACE_FOOD[place].rare; let ok = 0; const T = 12;
  for (let sd = 1; sd <= T; sd++) {
    const { M, got, pend } = await start(place, stage, sd * 7717, full), s = M.s, p = s.p; const run = (b, n) => { for (let i = 0; i < n && !M.over; i++) { while (pend.length) pend.shift().pick(0); M.step(typeof b === 'function' ? b(i) : b, () => null); } };
    if (place === 'koudou') { const e = s.enemies.find(q => q.type === 'hotaru'); if (!e) { NG(place, stage, '金の蛍がいない'); break; } s.enemies = [e]; for (let i = 0; i < 300 && !got[rare]; i++) { p.x = e.x - 16; p.y = e.y - 2; p.vx = p.vy = 0; p.face = 1; run(i % 18 ? 0 : B.A, 1); } }
    else if (place === 'niwa') { run(0, 30); s.kagura = 99; p.x = s.uri.x + 12; p.y = s.uri.y; run(B.J, 1); run(0, 5); s.calm = false; s.cd = 9999; run(i => (i ? 0 : B.J), 2); if (!s.uri.got) { s.kagura = 99; run(0, 2); run(B.J, 1); } run(0, 200); }
    else if (place === 'horiba') { const d = s.pond; if (!d) { NG(place, stage, sd, '水の部屋がない'); continue; } s.mobs = []; s.worms = []; const TT = 16, c = d.c0 - 3; for (let r = d.r - 1; r <= d.r; r++) for (let x = c; x <= d.c0 - 2; x++) { const j = r * 34 + x; s.g[j] = 0; s.sub[j] = 0; } p.x = (d.c0 - 2) * TT + 6; p.y = d.r * TT + 9.9; p.face = 1; p.vx = p.vy = 0; p.drill = null; run(0, 10); run(i => (i ? 0 : B.F), 2); run(i => (i < 24 ? B.L : 0), 60); run(i => (i < 24 ? B.J : B.R | (s.p.y > (d.r - 0.2) * TT ? B.J : 0)), 150); }
    else { let nf = 0; while (!M.over && nf++ < 260 && !got[rare]) { while (pend.length) pend.shift().pick(0); p.hp = p.maxHp; if (s.boss && !s.boss.dead) { const b = s.boss; b.hp = Math.min(b.hp, 1); p.x = b.x; p.y = Math.min(230, b.y + b.r + 8); p.face = -1.57; run(i => (i % 6 ? 0 : B.A), 20); continue; } if (s.room.kind === 'combat') for (const e of s.enemies) e.dead = true; const o = s.room.kind === 'combat' && s.props.find(q => q.toro && !q.lit); if (o) { p.x = o.x; p.y = o.y + 14; p.face = -1.57; run(i => (i % 6 ? 0 : B.A), 30); continue; } const f = s.picks.find(q => q.kind !== 'coin'); if (f) { p.x = f.x; p.y = f.y; run(0, 3); continue; } if (s.room.open && s.room.doors.length) { p.x = s.room.doors[0].x; p.y = 60; run(B.U, 60); } else run(0, 5); p.hp = p.maxHp; if (s.boss) s.boss.hp = 1; } }
    if (got[rare]) ok++;
  }
  console.log(`隠し ${PLACES[place].short}${stage + 1} ${rare}: ${ok}/${T}`); if (ok < T * (place === 'kairou' ? 0.75 : 1)) NG(place, stage, '隠し食材に手が届かない'); process.exit(bad ? 1 : 0);
}
if (JOB) {
  const [d, a, b] = JOB.split(':').map(Number), [place, stage] = COURSE[d], out = [];
  for (let i = a; i < b; i++) {
    const r = rng(i * 7919 + d * 977 + 5); for (let k = 0; k < 5; k++) r(); const { M, got, pend } = await start(place, stage, Math.floor(r() * 1e9), effAt(d, r)), { makeBot } = await import(`./bots/${place}.js`), bot = makeBot(r, M); let f = 0;
    while (!M.over && f < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(o.b, () => o.aim ?? null); f++; if (f % 501 === 0) M.draw(); }
    if (JSON.stringify(got) !== JSON.stringify(M.s.basket)) throw new Error('かごと知らせが合わない ' + JSON.stringify([got, M.s.basket])); out.push({ w: M.over === 'win', got });
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
// ---- ふつうに遊んだときの量
const jobs = [], res = {}; COURSE.forEach(([p], d) => { if (p === 'shokudo') return; res[d] = []; jobs.push('S' + d); const n = p === 'koudou' ? Math.ceil(N / 2) : N, k = p === 'koudou' ? 1 : Math.max(1, Math.ceil(N / 3)); for (let a = 0; a < n; a += k) jobs.push([d, a, Math.min(n, a + k)]); }); jobs.sort((a, b) => (Array.isArray(b) && COURSE[b[0]][0] === 'koudou' ? 1 : 0) - (Array.isArray(a) && COURSE[a[0]][0] === 'koudou' ? 1 : 0)); let nx = 0;
await Promise.all(Array.from({ length: 10 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], N, Array.isArray(j) ? j.join(':') : j]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (!Array.isArray(j)) { process.stdout.write(t); if (c) NG(j, e.slice(0, 500)); } else if (c) NG(j, e.slice(0, 600)); else res[j[0]].push(...JSON.parse(t)); q(); }); }); } }));
for (const d in res) { const [place, st] = COURSE[d], A = res[d], F = PLACE_FOOD[place], W = A.filter(q => q.w), avg = (L, k) => (L.length ? L.reduce((a, q) => a + (q.got[k] || 0), 0) / L.length : 0); console.log(`${PLACES[place].short}${st + 1}\t勝ち ${W.length}/${A.length}\t` + [...F.common, F.rare].map(k => `${k} ${avg(W, k).toFixed(1)}（全体 ${avg(A, k).toFixed(1)}）`).join('  ')); for (const k of F.common) if (W.length && avg(W, k) < 3) NG(place, st, k, '少なすぎる'); }
console.log(bad ? 'NG ' + bad : 'gather OK'); process.exitCode = bad ? 1 : 0;
