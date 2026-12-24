// お守り30種（六つの精霊 × 五か所）と組み合わせ9種が、説明の数字どおりに働くか。的を一つ・二つ置いて実際に斬り、傷と付いたものを見る
import { installDom } from './fakecanvas.mjs'; installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { optOf } = await import('../src/games/kairou/mode.js');
import { newRun, step, chooseBoon, duoLive, offerBoons, hurtPlayer } from '../src/games/kairou/sim.js';
import { SPIRITS, DASH, CHAIN_BACK, DUOS } from '../src/games/kairou/data.js'; import { K } from '../src/games/kairou/core.js';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('NG', m); } }, near = (a, b, m) => ok(Math.abs(a - b) <= 1.01, `${m}: ${a}（説明は ${b}）`);
const SP = Object.fromEntries(Object.entries(SPIRITS).map(([k, v]) => [v.elem, k]));
function run(give = [], foes = [[18, 0]], duo) {
  const s = newRun(optOf({ stage: 0, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 5, have: [], fruits: [] }), 5); let i = 0; while (!s.enemies.length && i++ < 600) step(s, 0, null); const base = s.enemies[0]; if (!base) throw Error('敵がいない');
  s.pend = null; s.props = []; s.room.obs = []; s.room.waves = []; s.kekkai = null; s.p.x = 240; s.p.y = 150; s.p.face = 0; s.bullets = []; s.shots = [];
  s.enemies = foes.map(([dx, dy], j) => ({ ...base, uid: 9000 + j, id: base.id, ai: 'mato', state: 'idle', t: 0, x: 240 + dx, y: 150 + dy, hp: 1e5, maxHp: 1e5, spawnT: 0, alpha: 1, burn: 0, frost: 0, frostK: 0, burnDps: 0, kx: 0, ky: 0, r: 8, heavy: true, elite: false, dead: false, daze: 0, toss: 0 }));
  for (const [el, slot, rar = 0] of give) { s.pend = { kind: 'boon', opts: [{ spirit: SP[el], slot, rar }] }; s.room.rewardTaken = false; chooseBoon(s, 0); } for (const d of [].concat(duo || [])) s.duo[d] = true; s.nums = [];
  return s;
}
const go = (s, key, f = 60) => { const pos = s.enemies.map(e => [e.x, e.y]), hp = s.enemies.map(e => e.hp); let got = []; for (let i = 0; i < f; i++) { s.enemies.forEach((e, j) => { [e.x, e.y] = pos[j]; e.t = 0; e.state = 'idle'; }); s.p.inv = Math.max(s.p.inv, 2); s.hitstop = 0; step(s, i === 0 ? key : 0, null); if (!s.enemies.length) break; } return s.enemies.map((e, j) => hp[j] - e.hp); };
const first = (s, key, f = 60) => { const h = s.enemies[0].hp; for (let i = 0; i < f; i++) { s.p.inv = 2; s.hitstop = 0; step(s, i === 0 ? key : 0, 0); if (s.enemies[0].hp < h) return [h - s.enemies[0].hp, s]; } return [0, s]; };
const A0 = first(run(), K.ATK)[0], S0 = first(run(), K.SP)[0], C0 = first(run([], [[60, 0]]), K.CAST)[0]; ok(A0 > 0 && S0 > 0 && C0 > 0, `素の傷 ${A0} ${S0} ${C0}`); const ratio = S0 / 22;
for (const rar of [0, 1, 2]) { const k = [1, 1.5, 2][rar], g = (el, slot) => [[el, slot, rar]];
  let [d, s] = first(run(g('fire', 'atk')), K.ATK); ok(s.enemies[0].burn > 0 && s.enemies[0].burnDps === 4 * k, `鬼火 斬り ${k}`);
  [d, s] = first(run(g('fire', 'sp')), K.SP); near(d, S0 * 1.2, `鬼火 薙ぎ ${k}`); ok(s.enemies[0].burnDps === 6 * k, `鬼火 薙ぎの火傷 ${k}`);
  s = run(g('fire', 'dash'), [[30, 0]]); go(s, K.DASH | K.R, 40); ok(s.enemies[0].burnDps === DASH.fire * k, `鬼火 疾駆 ${k} ${s.enemies[0].burnDps}`);
  s = run(g('fire', 'cast'), [[60, 0], [60, 24]]); go(s, K.CAST, 40); ok(s.enemies[1].burn > 0 && s.enemies[1].hp < 1e5 - 10 * k, `鬼火 術の爆ぜ ${k}`);
  s = run(g('fire', 'pas')); s.enemies[0].burn = 99; near(first(s, K.ATK)[0], A0 * (1 + 0.25 * k), `鬼火 加護 ${k}`); s = run(g('fire', 'pas'), [[60, 0]]); first(s, K.CAST); ok(s.enemies[0].burn > 0, `鬼火 加護の術 ${k}`);
  s = run(g('thunder', 'atk'), [[18, 0], [60, 0], [100, 0], [140, 0]]); first(s, K.ATK); ok(s.enemies.slice(1).filter(e => e.hp < 1e5).length === Math.min(3, 1 + Math.floor(k)), `雷 斬りの飛ぶ数 ${k}`); near(1e5 - s.enemies[1].hp, 6 * k * ratio, `雷 斬り ${k}`);
  s = run(g('thunder', 'atk')); near(first(s, K.ATK)[0], A0 + 6 * k * CHAIN_BACK * ratio, `雷 斬り ひとり ${k}`);
  s = run(g('thunder', 'sp')); near(first(s, K.SP)[0], S0 + 18 * k * ratio, `雷 薙ぎ ${k}`); s = run(g('thunder', 'dash'), [[0, 30]]); near(first(s, K.DASH | K.R, 3)[0], DASH.thunder * k * ratio, `雷 疾駆 ${k}`);
  s = run(g('thunder', 'cast'), [[60, 0], [100, 0], [140, 0], [180, 0], [220, 0]]); first(s, K.CAST); ok(s.enemies.slice(1).filter(e => e.hp < 1e5).length === 2 + Math.floor(k), `雷 術の飛ぶ数 ${k}`);
  { const t = q => { let i = 0; step(q, K.ATK, 0); while (q.p.atkT > 0 && i++ < 99) step(q, 0, 0); return i; }, a = t(run([], [[200, 0]])), b = t(run(g('thunder', 'pas'), [[200, 0]])); ok(b < a, `雷 加護 速さ ${k} ${a}→${b}`); }
  [d, s] = first(run(g('frost', 'atk')), K.ATK); ok(s.enemies[0].frost > 100 && Math.abs(s.enemies[0].frostK - 0.15 * k) < 1e-6, `雪 斬り ${k}`); near(first(run(g('frost', 'sp')), K.SP)[0], S0 * (1 + 0.15 * k), `雪 薙ぎ ${k}`);
  s = run(g('frost', 'dash'), [[40, 20]]); near(go(s, K.DASH | K.R, 20)[0], DASH.frost * k * ratio, `雪 疾駆 ${k}`); ok(s.enemies[0].frost > 0, `雪 疾駆の凍え ${k}`); s = run(g('frost', 'cast'), [[60, 0], [60, 24]]); go(s, K.CAST, 40); near(1e5 - s.enemies[1].hp, 20 * k * ratio, `雪 術 ${k}`);
  { const h = q => { q.p.inv = 0; q.p.dashT = 0; const v = q.p.hp; hurtPlayer(q, 25, 0, 0); return v - q.p.hp; }; near(h(run(g('frost', 'pas'))), h(run()) * (1 - 0.12 * k), `雪 加護 ${k}`); const q = run(g('guard', 'dash'), [[200, 0]]); go(q, K.DASH | K.R, 20); ok(h(q) === 0 && !q.p.shield && q.p.guardCd > 0, `狛犬 疾駆の盾 ${k}`); }
  near(first(run(g('guard', 'atk')), K.ATK)[0], A0 * (1 + 0.3 * k), `狛犬 斬り ${k}`); near(first(run(g('guard', 'sp')), K.SP)[0], S0 * (1 + 0.45 * k), `狛犬 薙ぎ ${k}`); near(first(run(g('guard', 'cast'), [[60, 0]]), K.CAST)[0], C0 * (1 + 0.5 * k), `狛犬 術 ${k}`); ok(run(g('guard', 'pas')).p.maxHp - run().p.maxHp === Math.round(15 * k), `狛犬 加護 ${k}`);
  near(first(run(g('moon', 'atk')), K.ATK)[0], A0 * (1 + 0.2 * k), `月 斬り ${k}`); s = run(g('moon', 'atk')); s.p.hp = 10; s.enemies[0].hp = 1; s.enemies.push({ ...s.enemies[0], uid: 9100, x: 440, hp: 1e5 }); for (let i = 0; i < 30; i++) step(s, i ? 0 : K.ATK, 0); near(s.p.hp - 10, 3 * k, `月 とどめ ${k}`);
  s = run(g('moon', 'sp'), [[18, 0], [-18, 0]]); s.p.hp = 10; go(s, K.SP, 30); near(s.p.hp - 10, 2 * Math.round(k), `月 薙ぎの回復 ${k}`); s = run(g('moon', 'dash'), [[90, 0]]); go(s, K.DASH | K.R, 14); s.enemies[0].x = s.p.x + 18; near(first(s, K.ATK)[0], A0 * (1 + 0.3 * k), `月 疾駆 ${k}`);
  s = run(g('moon', 'cast'), [[60, 0], [100, 0]]); go(s, K.CAST, 50); ok(s.enemies.every(e => e.hp < 1e5), `月 術が貫く ${k}`);
  s = run(g('wind', 'atk'), [[90, 0]]); for (let i = 0; i < 70 && s.p.combo < 3; i++) { s.p.x = 240; step(s, i % 8 === 0 ? K.ATK : 0, 0); } for (let i = 0; i < 20; i++) step(s, 0, 0); near(1e5 - s.enemies[0].hp, 14 * k * ratio, `天狗 風の刃 ${k}`);
  near(first(run(g('wind', 'sp'), [[52, 0]]), K.SP)[0], S0 * (1 + 0.1 * k), `天狗 薙ぎ ${k}`); ok(first(run([], [[52, 0]]), K.SP)[0] === 0, '素の薙ぎは届かない'); s = run(g('wind', 'dash'), [[20, 0]]); near(first(s, K.DASH | K.R, 12)[0], DASH.wind * k * ratio, `天狗 疾駆 ${k}`);
  s = run(g('wind', 'cast'), [[57, 19]]); near(first(s, K.CAST)[0], C0 * 0.55 * k, `天狗 術の左右 ${k}`); { const w = q => { for (let i = 0; i < 30; i++) step(q, K.R, null); return q.p.x - 240; }, a = w(run([], [[0, -90]])), b = w(run(g('wind', 'pas'), [[0, -90]])); ok(Math.abs(b / a - (1 + 0.1 * k)) < 0.02, `天狗 加護 足 ${k} ${(b / a).toFixed(3)}`); } }
// 組み合わせ: 風はどこに付けた天狗でも働く
for (const [slot, key, at] of [['sp', K.SP, 18], ['cast', K.CAST, 50], ['dash', K.DASH | K.R, 20]]) {
  let s = run([['wind', slot]], [[at, 0]], 'fubuki'); first(s, key); ok(s.enemies[0].frost > 0, '吹雪 ' + slot); s = run([['wind', slot]], [[at, 0], [at + 62, 0]], 'fuurai'); first(s, key); near(1e5 - s.enemies[1].hp, 10 * ratio, '風雷 ' + slot);
  const a = first(run([['wind', slot]], [[at, 0]]), key)[0]; s = run([['wind', slot]], [[at, 0]], 'kaenbo'); s.enemies[0].burn = 99; s.enemies[0].burnDps = 0; near(first(s, key)[0], a * 2, '火炎旋風 ' + slot); }
{ const s = run([], [[18, 0]], 'steam'); s.enemies[0].burn = s.enemies[0].frost = 99; near(first(s, K.ATK)[0], A0 * 1.5, '湯けむり'); }
// 差し出すのは、いま働く組み合わせだけ
{ const L = (id, give) => duoLive(run(give), id); ok(!L('itekaminari', [['frost', 'pas'], ['thunder', 'pas']]), '加護だけの凍て雷'); ok(L('itekaminari', [['frost', 'atk'], ['thunder', 'sp']]), '凍て雷'); ok(!L('kaenbo', [['wind', 'pas'], ['fire', 'atk']]), '加護だけの火炎旋風'); ok(!L('fubuki', [['wind', 'atk'], ['frost', 'atk']]), '付けかえて失くした風'); ok(L('steam', [['fire', 'pas'], ['frost', 'atk']]), '湯けむり');
  let duo = 0; for (let i = 0; i < 400; i++) { const s = run([['wind', 'sp'], ['frost', 'pas'], ['thunder', 'pas'], ['fire', 'pas'], ['moon', 'pas'], ['guard', 'pas']]); s.seed = s.rng = i * 77 + 1; const el = Object.keys(SP)[i % 6], o = offerBoons(s, SP[el]).opts.find(q => q.duo); if (o) { duo++; ok(duoLive(s, o.duo), '働かない組み合わせ ' + DUOS[o.duo].name); } } ok(duo > 0, '組み合わせが一度も出ない'); }
if (bad) throw Error(`NG ${bad}/${n}`); console.log('omamori OK', n);
