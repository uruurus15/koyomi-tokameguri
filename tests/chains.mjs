// 連鎖（はじき飛ばし・殻ころがし・鉱脈くずし）が、ふつうに遊んで何回起きるか: node tests/chains.mjs [回数]
import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT } = await import('../src/days.js'), N = +process.argv[2] || 6, ONLY = process.argv[3], rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
let ng = 0; const { B } = await import('../src/core/input.js');
// 坑道のボットは敵をよけて進むので、目の前の敵は斬る人のまねをする
const hunt = (o, s) => { const p = s.p; if (!p.onGround) return o; const e = s.enemies.find(e => !e.dead && !['jar', 'rock', 'jet'].includes(e.type) && Math.abs(e.x + e.w / 2 - p.x - p.w / 2) < 34 && Math.abs(e.y + e.h - p.y - p.h) < 9); if (!e) return o; const d = e.x + e.w / 2 > p.x + p.w / 2 ? B.R : B.L; return { b: (p.face > 0) === (d === B.R) ? (s.f % 4 < 2 ? B.A : 0) : d }; };
for (const [place, st, name, f] of [['kairou', 0, '薙ぎ返し', s => s.tossN], ['kairou', 1, '薙ぎ返し', s => s.tossN], ['kairou', 0, '弾返し', s => s.returns], ['kairou', 0, '九尾の舞', s => s.nines], ['kairou', 1, '弾返し', s => s.returns], ['kairou', 1, '九尾の舞', s => s.nines], ['koudou', 0, 'はじき飛ばし', s => s.flings], ['koudou', 1, 'はじき飛ばし', s => s.flings], ['koudou', 2, 'はじき飛ばし', s => s.flings], ['koudou', 0, '輪くぐり', s => s.ringDone], ['koudou', 1, '輪くぐり', s => s.ringDone], ['koudou', 2, '輪くぐり', s => s.ringDone], ['shokudo', 0, '鍋ふり（宵の膳だけ）', s => s.furiAll], ['niwa', 0, '開花', s => s.blooms], ['niwa', 1, '開花', s => s.blooms], ['niwa', 0, '殻ころがし', s => s.rolled], ['niwa', 1, '殻ころがし', s => s.rolled], ['horiba', 0, '暴れトロッコのお宝', s => s.bestCart], ['horiba', 1, '暴れトロッコのお宝', s => s.bestCart], ['horiba', 0, '鉱脈くずしの最長', s => s.bestPop], ['horiba', 1, '鉱脈くずしの最長', s => s.bestPop]]) { if (ONLY && place !== ONLY) continue; process.env.RINGS = name === '輪くぐり' ? '1' : '';
  const mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`), L = [];
  for (let i = 0; i < N; i++) {
    const eff = { inochi: 3, chikara: 3, ashi: 3, ki: 3, a: Object.fromEntries('musubi dash djump frog claw lamp'.split(' ').map(k => [k, 1])) }, r = rng(i * 7 + 5), pend = []; let M = null;
    const host = { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, food() {}, choose(o) { pend.push(o); } };
    M = mod.create(fakeCtx(), { stage: st, eff, seed: 100 + i * 77, have: [false, false, false], fruits: FRUIT_AT[place][st], goal: '' }, host); const bot = makeBot(r, M); let t = 0;
    while (!M.over && t++ < 36000) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } let o = bot(M); if (place === 'koudou') o = hunt(o, M.s); if (place === 'kairou') { const p = M.s.p, q = M.s.bullets.find(q => q.cut !== false && Math.hypot(q.x - p.x, q.y - p.y) < 40); if (q) o = { b: B.A, aim: Math.atan2(q.y - p.y, q.x - p.x) }; } // 飛んでくる弾は斬る人のまね
      M.step(o.b, () => o.aim ?? null); if (t % 53 === 0) M.draw(); } L.push(f(M.s) || 0);
  }
  if (!Math.max(...L)) { ng++; console.log('NG 一度も起きない', place, st); } console.log(place, st + 1, name, L.join(' '));
}
console.log(ng ? ng + ' NG' : 'chains OK'); if (ng) process.exitCode = 1;
