// 水門（月夜の庭の川）の決まり
import { installDom } from './fakecanvas.mjs'; installDom(); globalThis.window ||= { addEventListener() {} };
const { STAGES } = await import('../src/games/niwa/data.js'), { SUI, makeSuimon, openGate, suimonStep, arrive, ready } = await import('../src/games/niwa/suimon.js'), { bridgesOf } = await import('../src/games/niwa/works.js');
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } }, IO = { fx() {}, snd() {} };
ok(!makeSuimon(STAGES[0]), '川のない庭には門がない');
for (const st of [STAGES[1], { ...STAGES[1], ...STAGES[1].ura }]) {
  const q = makeSuimon(st), br = bridgesOf(st, q.P), s = { bridges: br, enemies: [] }, out = [], bump = [], cb = { ...IO, sweep: e => { e.dead = true; out.push(e); }, bump: (e, d) => bump.push([e, d]) };
  ok(br.length >= 2 && br.every(b => arrive(q, b) > 10 && arrive(q, b) < 200), st.name + ' 橋は門の川下 ' + br.map(b => arrive(q, b) | 0));
  for (let i = 0; i < SUI.fill - 5; i++) suimonStep(s, q, cb); ok(!ready(q), 'まだたまらない'); for (let i = 0; i < 10; i++) suimonStep(s, q, cb); ok(ready(q), 'たまった'); for (let i = 0; i < 9000; i++) suimonStep(s, q, cb); ok(ready(q) && !q.n, '勝手に開かない');
  const E = (b, o) => ({ id: 'ant', r: 4, hp: 20, maxHp: 20, x: b.x + 6, y: b.y, ...o }), a = E(br[0]), fly = E(br[0], { id: 'hachi', fly: true }), big = E(br[1], { id: 'beetle', r: 7, hp: 200, maxHp: 200 }), far = E(br[0], { x: br[0].x + 60 }), boss = E(br[1], { id: 'queen', boss: true, r: 11, hp: 2000, maxHp: 2000 }), pill = E(br[1], { id: 'snail', r: 6, hp: 60, maxHp: 60 }); s.enemies = [a, fly, big, far, boss, pill];
  openGate(q, IO); ok(!ready(q) && q.w === 0, '開けたら空'); for (let i = 0; i < 300; i++) suimonStep(s, q, cb);
  ok(out.includes(a) && out.includes(pill) && out.length === 2, '橋の上の小さな虫だけ流れる ' + out.map(e => e.id)); ok(bump.length === 2 && big.held > 0 && boss.held > 0 && bump.find(b => b[0] === boss)[1] <= 60, '大物は傷と足止め'); ok(q.d < 0 && q.w > 0, 'また水がたまる');
}
console.log(ng ? 'NG ' + ng : 'suimon OK'); process.exit(ng ? 1 : 0);
