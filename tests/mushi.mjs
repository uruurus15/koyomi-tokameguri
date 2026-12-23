// 坑道の這い虫の転がりとコウモリの急降下: node tests/mushi.mjs
import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const mod = await import('../src/games/koudou/mode.js'), { FRUIT_AT } = await import('../src/days.js'); let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } };
const n = { crawler: [0, 0, 0], bat: [0, 0, 0] };
for (const stage of [0, 1, 2]) for (const type of ['crawler', 'bat']) for (let k = 0; k < 6; k++) {
  const M = mod.create(fakeCtx(), { stage, eff: { inochi: 2, chikara: 2, ashi: 2, ki: 2, a: {} }, seed: 77 + k, have: [true, true, true], fruits: FRUIT_AT.koudou[stage], goal: '', alt: false }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, choose() {} }), s = M.s, e = s.enemies.filter(q => q.type === type)[k]; if (!e) continue; n[type][0]++; let went = false, back = false;
  for (let i = 0; i < 420 && !e.dead && !M.over; i++) { s.p.hp = s.p.maxHp; s.p.inv = 9; if (e.state !== 3 && e.state !== 2 && e.state !== 4 || type === 'bat' && e.state === 2) { s.p.x = e.x - 60; s.p.y = e.y + (type === 'bat' ? 26 : -4); s.p.vx = s.p.vy = 0; } M.step(0, () => null); if (e.state === 3) went = true; if (went && e.state === (type === 'bat' ? 1 : 0)) back = true; ok(Number.isFinite(e.x + e.y), '位置'); }
  if (process.env.V) console.log(stage, type, k, went, e.dead, e.state, e.cd, e.onGround, Math.round(e.x - s.p.x), Math.round(e.y - s.p.y), s.arenaT, M.over); if (went) n[type][1]++; if (back) n[type][2]++; }
console.log(JSON.stringify(n)); for (const t in n) ok(n[t][0] > 2 && n[t][1] >= n[t][0] * 0.5 && n[t][2] > 0, t + ' 技が出ない・もどらない'); console.log(ng ? 'NG ' + ng : 'mushi OK');
