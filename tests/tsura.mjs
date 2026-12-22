// 重ね持ちと連ね出し: node tests/tsura.mjs
import { newGame, step, tile, total } from '../src/games/shokudo/sim.js';
import { K, T, RECIPES } from '../src/games/shokudo/data.js';
import { PILE_MAX, whole } from '../src/games/shokudo/pile.js';
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
const ids = ['onigiri', 'yakko', 'miso'], pl = id => ({ plate: true, parts: RECIPES[id].parts.slice().sort() });
const setup = (n, orders = ids) => { const s = newGame(0, 7, undefined, { menu: ids }); s.nextOrder = 99999; s.orders = orders.map((id, i) => ({ id, left: 3000 + i, max: 6000, n: i + 1, vip: false, kind: '' })); s.p.pile = ids.slice(0, n - 1).map(pl); s.p.hold = pl(ids[n - 1]); const t = s.tiles.find(t => t.kind === 'serve'); for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const f = tile(s, t.c + dc, t.r + dr); if (f && f.kind === 'floor') { s.p.x = (f.c + 0.5) * T; s.p.y = (f.r + 0.5) * T; s.p.fx = -dc; s.p.fy = -dr; } } return s; };
const run = (s, n) => { const F = []; for (let i = 0; i < n; i++) { step(s, i === 0 ? K.A : 0); F.push(...s.fx); } return F; };
{ const s = setup(3), F = run(s, 60); ok(s.served === 3, '三枚とも出る ' + s.served); ok(!s.p.hold && !s.p.pile.length, '手は空く'); ok(F.filter(e => e.t === 'tsura').map(e => e.n).join() === '2,3', '連ね 2,3'); ok(s.tsuraBest === 3, '記録'); }
{ const s = setup(1), F = run(s, 60); ok(s.served === 1 && !F.some(e => e.t === 'tsura'), '一枚なら連ねない'); }
{ const s = setup(3, ['onigiri', 'miso']); run(s, 60); ok(s.served === 2 && s.p.hold && !s.p.pile.length, '注文のない皿は手に残る'); }
{ const s = setup(3, []); run(s, 60); ok(s.served === 0 && s.p.pile.length === 2 && s.p.hold, '注文がなければ出ない'); }
{ // 台の上の皿を重ねる・四枚めは重ねない・置けば一枚ずつ
  const s = setup(2); const t = s.tiles.find(q => q.kind === 'counter' && tile(s, q.c, q.r - 1)?.kind === 'floor'), at = () => { s.p.x = (t.c + 0.5) * T; s.p.y = (t.r - 0.5) * T; s.p.fx = 0; s.p.fy = 1; }; at(); const tap = () => { step(s, K.A); const F = s.fx; step(s, 0); return F; };
  t.item = pl('miso'); tap(); ok(s.p.pile.length === 2 && !t.item, '三枚に重なる'); t.item = pl('miso'); tap(); ok(s.p.pile.length === 2 && t.item, '四枚めは重ねない'); t.item = null; tap(); ok(s.p.pile.length === 1 && t.item && s.p.hold, '置くと下の皿が手に来る');
  t.item = { plate: true, parts: [] }; tap(); ok(t.item && !t.item.parts.length && s.p.pile.length === 1, '空の皿は重ねない'); ok(!whole({ plate: true, parts: [] }) && !whole({ k: 'rice', st: 'raw' }), '仕上がりの見分け'); ok(PILE_MAX === 3, '三枚まで'); }
console.log(ng ? 'tsura NG ' + ng : 'tsura OK'); process.exitCode = ng ? 1 : 0;
