// 合う注文のない皿: 案内が出ること、ごみ箱→皿の棚で手が空くこと: node tests/lost.mjs
import { installDom, fakeCtx } from './fakecanvas.mjs'; installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const mod = await import('../src/games/shokudo/mode.js'), sim = await import('../src/games/shokudo/sim.js'), { K } = await import('../src/games/shokudo/data.js'); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
const M = mod.create(fakeCtx(), { map: 0, stage: 0, aid: 0, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 5, have: [true, true, true], fruits: [], goal: '', menu: null, stock: {} }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose() {} }), s = M.s;
s.teach = null; s.ev = null; s.juu = null; for (let i = 0; i < 1200 && !s.orders.length; i++) M.step(0, () => null); ok(s.orders.length, '注文'); s.p.hold = { plate: true, parts: ['nori:raw', 'nori:raw', 'nori:raw'] }; void M.hint; for (let i = 0; i < 130; i++) M.step(0, () => null); ok(/合う注文のない皿/.test(M.hint), '案内: ' + M.hint);
s.p.hold = { plate: true, parts: s.orders.length ? [(await import('../src/games/shokudo/data.js')).RECIPES[s.orders[0].id].parts[0]] : [] }; ok(!/合う注文のない皿/.test(M.hint), '合う皿には出ない');
const D4 = [[0, 1], [0, -1], [1, 0], [-1, 0]], floor = (c, r) => (sim.tile(s, c, r) || {}).kind === 'floor';
const use = kind => { const t = s.tiles.find(q => q.kind === kind && D4.some(([a, b]) => floor(q.c + a, q.r + b))), [a, b] = D4.find(([a, b]) => floor(t.c + a, t.r + b)); s.p.dash = 0; s.p.x = (t.c + a) * 24 + 12; s.p.y = (t.r + b) * 24 + 12; s.p.fx = -a; s.p.fy = -b; M.step(0, () => null); ok(sim.facing(s) === t, kind + ' を向く'); M.step(K.A, () => null); M.step(0, () => null); };
const R = (await import('../src/games/shokudo/data.js')).RECIPES, dish = id => ({ plate: true, parts: R[id].parts.slice(), zep: 0, furi: 0 }), ids = Object.keys(R);
// 一枚だけ: ごみ箱で空け、棚へ戻すと手が空く
s.p.pile = []; s.p.hold = dish(ids[0]); use('trash'); ok(s.p.hold && s.p.hold.plate && !s.p.hold.parts.length, '空けると空の皿が残る'); use('plates'); ok(!s.p.hold, '棚へ戻すと手が空く');
// 三枚重ね: 上を片づけるたび、下の皿が手もとに来て、最後は手が空く。皿は一枚も見えないまま残らない
s.p.pile = [dish(ids[0]), dish(ids[1])]; s.p.hold = dish(ids[2]);
for (const want of [1, 0]) { use('trash'); use('plates'); ok(s.p.hold && s.p.hold.parts.join() === R[ids[want]].parts.join(), '下の皿 ' + want); ok(s.p.pile.length === want, '残り ' + want); }
use('trash'); use('plates'); ok(!s.p.hold && !s.p.pile.length, '重ねも空'); use('plates'); ok(s.p.hold && !s.p.hold.parts.length, 'また皿を取れる');
console.log(ng ? 'NG ' + ng : 'lost OK'); process.exit(ng ? 1 : 0);
