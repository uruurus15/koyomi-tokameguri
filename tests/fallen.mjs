// 力尽きた日のひとこと: 五か所と主ごとに、何に倒れたかと次の一手が出ること: node tests/fallen.mjs
import { causeOf, fallHtml, FALL_LINES } from '../src/fall.js'; import { BOSSES } from '../src/foes.js'; import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT } = await import('../src/days.js'); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } }, seen = {};
ok(causeOf({ over: 'win', place: 'koudou', s: {} }) === null && causeOf({ over: 'quit', place: 'niwa', s: {} }) === null, '勝ちとやめた時は出さない');
for (const p in FALL_LINES) for (const k in FALL_LINES[p]) { const [t, tip] = FALL_LINES[p][k]; ok(t.length <= 24 && tip.length <= 60 && !/。$/.test(tip), p + k + '（長さ）'); }
for (const id in BOSSES) { const B = BOSSES[id], place = B.place === 'final' ? 'kairou' : B.place, q = causeOf({ over: 'dead', place, s: { boss: place === 'koudou' ? { type: id } : { id }, st: { lord: id }, why: place === 'niwa' ? 'lord' : '' } }); ok(q && q.id === id && q.t.includes(B.name), id); ok(fallHtml(q, () => 'x').includes(B.tip), id + ' の見きわめ'); }
const B1 = { over: 'dusk', place: 'horiba', s: { boss: { st: 'x' }, st: { lord: 'worm' } } }; ok(/殻/.test(causeOf(B1).t) && !causeOf(B1).id, '主と戦う最中の日暮れ'); ok(/着くまえに/.test(causeOf({ ...B1, s: { boss: null } }).t), '着くまえの日暮れ');
{ const q = causeOf({ over: 'lose', place: 'niwa', s: { boss: { id: 'slug' }, why: 'fly' } }); ok(!q.id && /飛ぶ虫/.test(q.t), '主がいても、かじったのが飛ぶ虫なら飛ぶ虫'); }
{ const C = await import('../src/games/koudou/core.js'), s = { projs: [], by: 'puff' }; ok(C.shoot(s, { x: 0, y: 0 }).by === 'puff', '弾に出した相手'); }
// 何もせずに立っていて（すこし歩いて）力尽きるまで
for (const [place, stages] of [['koudou', 3], ['kairou', 2], ['niwa', 2], ['horiba', 2], ['shokudo', 1]]) { const mod = await import(`../src/games/${place}/mode.js`); for (let st = 0; st < stages; st++) { const pend = [], M = mod.create(fakeCtx(), { map: 0, stage: st, aid: 0, eff: { inochi: 0, chikara: 0, ashi: 0, ki: 0, a: {} }, seed: 7 + st, have: [false, false, false], fruits: FRUIT_AT[place][st] || [], goal: '', menu: place === 'shokudo' ? ['onigiri'] : null, stock: {} }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose(o) { pend.push(o); } });
  let f = 0; while (!M.over && f++ < 60000) { while (pend.length) pend.shift().pick(0); M.step(f % 160 < 90 ? 2 : f % 160 < 100 ? 16 : 0, () => null); } const q = causeOf(M); ok(!M.over || M.over === 'win' || q, place + st + ' ' + M.over); if (q) (seen[place] ||= []).push(q.t); } }
console.log(JSON.stringify(seen)); console.log(ng ? 'NG ' + ng : 'fallen OK'); process.exit(ng ? 1 : 0);
