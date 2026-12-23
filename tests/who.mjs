// 坑道3の主が、どの弾・どの技で当てているか: node tests/who.mjs <0:闇喰らい 1:灯守の影> [回数]（SLIP=1:20）。主の間から始める
import { installDom, fakeCtx } from './fakecanvas.mjs'; import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} });
const ALT = +process.argv[2] || 0, N = +process.argv[3] || 24, JOB = process.argv[4], SLIP = process.env.SLIP ? process.env.SLIP.split(':').map(Number) : null;
if (JOB) {
  const mod = await import('../src/games/koudou/mode.js'), { makeBot } = await import('./bots/koudou.js'), [a, z] = JOB.split(':').map(Number), out = { by: {}, win: 0, n: 0, t: 0, hits: 0 };
  for (let i = a; i < z; i++) {
    let x = i * 7919 + 77; const r = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; for (let k = 0; k < 5; k++) r();
    const M = mod.create(fakeCtx(), { map: 0, stage: 2, alt: !!ALT, final: false, eff: { inochi: 5, chikara: 5, ashi: 4, ki: 4, a: { djump: 1, dash: 1, claw: 1, lamp: 1, frog: 1, musubi: 1 } }, seed: 5 + i, have: [true, true, true], fruits: ['ki', 'ki', 'ki'], goal: '' }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose() {} }), s = M.s, p = s.p, w = s.w;
    let fy = s.L.boss.y; while (fy < s.h - 1 && !s.tiles[fy * w + s.L.boss.x]) fy++; p.x = (s.L.gateX + 2) * 16; p.y = fy * 16 - p.h - 1; const bot = makeBot(r, M); let hold = 0, last = 0, hp = p.hp, f = 0, pr = [], inv = p.inv;
    while (!M.over && !s.bossDone && f < 9000) { pr = s.projs.map(q => ({ k: q.kind, x: q.x, y: q.y, w: q.w, h: q.h, a: q.t })); const q = bot(M); if (SLIP) { if (hold > 0) hold--; else if (r() < SLIP[0] / 60) hold = SLIP[1]; } const b = hold > 0 ? last : q.b; last = b; const st = s.boss && s.boss.state; M.step(b, () => q.aim ?? null); f++; if (p.hp < hp) { const c = pr.filter(o => o.x < p.x + p.w + 6 && o.x + o.w > p.x - 6 && o.y < p.y + p.h + 6 && o.y + o.h > p.y - 6).sort((m, n) => m.a - n.a)[0], k = (c ? c.k + (c.a > 130 ? '（古い）' : '') : '体') + ' @' + st; out.by[k] = (out.by[k] || 0) + (hp - p.hp) / p.maxHp; out.hits++; } hp = p.hp; }
    out.n++; out.t += f / 60; if (s.bossDone) out.win++;
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const jobs = []; for (let a = 0; a < N; a += 2) jobs.push([a, a + 2]); let nx = 0; const S = { by: {}, win: 0, n: 0, t: 0, hits: 0 };
await Promise.all(Array.from({ length: +process.env.P || 12 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], ALT, N, j.join(':')]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) console.log('NG', e.slice(0, 300)); else { const o = JSON.parse(t); for (const k in o.by) S.by[k] = (S.by[k] || 0) + o.by[k]; for (const k of ['win', 'n', 't', 'hits']) S[k] += o[k]; } q(); }); }); } }));
console.log(`${ALT ? '灯守の影' : '闇喰らい'} 勝ち ${S.win}/${S.n} ${(S.t / S.n).toFixed(0)}秒 当たり ${(S.hits / S.n).toFixed(1)}回`); for (const [k, v] of Object.entries(S.by).sort((a, b) => b[1] - a[1]).slice(0, 9)) console.log(`  ${(v / S.n * 100).toFixed(0)}% ${k}`);
