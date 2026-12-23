// でたらめな操作をまぜて、全部の場所・主・道・遊び方を回し、例外・座標の壊れ・終わらない試合を探す: node tests/fuzz.mjs [一組の秒数]
import { installDom, fakeCtx } from './fakecanvas.mjs';
import { spawn } from 'child_process';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'), F = await import('../src/foods.js'), { setSeason } = await import('../src/season.js');
const SEC = +process.argv[2] || 40, JOB = process.argv[3], ARTS = 'musubi dash djump frog claw lamp'.split(' '), rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
if (JOB) {
  const [place, stage, kind] = JOB.split(':'), st = +stage, final = kind === 'final', mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), end = Date.now() + SEC * 1000, bad = new Map(), alts = {}; let n = 0, wins = 0, stuck = 0;
  for (let i = 0; Date.now() < end; i++) {
    const r = rng(i * 7919 + st * 31 + kind.length * 17 + 3); for (let k = 0; k < 5; k++) r(); const lv = Math.floor(r() * 7), a = {}; for (const k of ARTS) if (r() < 0.7) a[k] = 1; for (const k of PLACES[place].stages[st].need) a[k] = 1; const wild = [0, 0.15, 0.5][i % 3], sv = { stock: {}, seen: {}, dishes: {}, rep: 0, arts: a }; for (const p in F.PLACE_FOOD) for (const q of F.PLACE_FOOD[p].common || []) if (r() < 0.7) { sv.stock[q] = 3; sv.seen[q] = 1; }
    const eff = { inochi: lv, chikara: lv, ashi: lv, ki: lv, a }, kinds = final || kind === 'night' ? [] : FRUIT_AT[place][st], pend = []; let M = null, f = 0, bits = 0, hold = 0; setSeason(i % 4);
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit(k) { if (kinds[k]) { eff[kinds[k]]++; M && M.refresh && M.refresh(eff); } }, choose(o) { pend.push(o); }, food() {}, sight() {}, foe() {}, dish() {}, bossIn(o) { alts[o.id] = (alts[o.id] || 0) + 1; }, bossDown() {}, rage() {} };
    const cfg = { stage: st, final, eff, seed: Math.floor(r() * 1e9), have: kinds.map(() => r() < 0.3), fruits: kinds, goal: '', alt: r() < 0.5, map: r() < 0.5 && kind === 'day' ? 1 : 0, aid: final ? i % 5 : 0, mid: final && i % 3 === 1, tier: ['', 'nodoka', 'oni'][i % 7 === 5 ? 2 : i % 7 === 3 ? 1 : 0], endless: kind === 'endless', rush: kind === 'rush' ? { hp: 1, musubi: 1 } : null, night: kind === 'night', menu: place === 'shokudo' ? F.suggest(sv, F.menuMax(sv, true)) : null, stock: sv.stock };
    const tag = () => `${JOB} #${i} f${f} alt${+cfg.alt} map${cfg.map} ${cfg.tier || '-'} wild${wild}`, note = (k, t) => { const q = bad.get(k); if (q) q.n++; else bad.set(k, { n: 1, t }); };
    try {
      M = mod.create(fakeCtx(), cfg, host); const bot = makeBot(r, M); let quiet = 0;
      for (; !M.over && f < 60 * 60 * 9 && Date.now() < end + 4000; f++) {
        while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); if (hold > 0) hold--; else if (r() < wild / 40) { hold = 20 + r() * 60; bits = Math.floor(r() * 2048); } let b = hold > 0 ? (r() < 0.2 ? bits ^ (1 << Math.floor(r() * 11)) : bits) : o.b; M.step(b, () => (hold > 0 ? r() * 6.28 : o.aim ?? null));
        if (f % 53 === 0) M.draw(); if (f % 240 === 0) { M.hud?.(); M.keys?.(); void M.hint; } const p = M.s && M.s.p; if (p && !Number.isFinite((p.x ?? 0) + (p.y ?? 0) + (p.vx ?? 0) + (p.vy ?? 0) + (p.hp ?? 0))) { note('座標が壊れた', tag()); break; } void quiet;
      }
      for (let k = 0; k < 40; k++) { M.step(0, () => null); M.draw(); } if (M.over === 'win') wins++; if (!M.over && f >= 60 * 60 * 9 && kind !== 'endless') { stuck++; note('終わらない', tag()); } n++;
    } catch (e) { note(String(e.stack).split('\n').slice(0, 3).map(l => l.trim().replace(/file:.*koyomi\//, '')).join(' | '), tag()); }
  }
  console.log(JSON.stringify({ n, wins, stuck, alts, bad: [...bad] })); process.exit(0);
}
const jobs = []; for (const p in PLACES) PLACES[p].stages.forEach((_, i) => { jobs.push(`${p}:${i}:day`); if (p !== 'shokudo') jobs.push(`${p}:${i}:rush`); }); for (const p of Object.keys(PLACES)) jobs.push(`${p}:0:endless`); jobs.push('kairou:0:final', 'shokudo:0:night');
let nx = 0, ng = 0; await Promise.all(Array.from({ length: +process.env.P || 13 }, async () => { while (nx < jobs.length) { const j = jobs[nx++]; await new Promise(q => { const p = spawn(process.execPath, [process.argv[1], SEC, j]); let t = '', e = ''; p.stdout.on('data', x => t += x); p.stderr.on('data', x => e += x); p.on('close', c => { if (c) { ng++; console.log('NG', j, e.slice(0, 400)); } else { const R = JSON.parse(t); console.log(j.padEnd(18), `試合 ${R.n} 勝ち ${R.wins}`, JSON.stringify(R.alts)); for (const [k, v] of R.bad) { ng++; console.log('  NG', v.n + '回', k, '\n    ', v.t); } } q(); }); }); } })); console.log(ng ? 'fuzz NG ' + ng : 'fuzz OK'); process.exit(ng ? 1 : 0);
