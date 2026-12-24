// 振動がうるさくないか: 遊び手に一段ずつ通させ、一分あたりの回数・ふるえている割合・強いふるえの回数を数える: node tests/furue_run.mjs
import { installDom, fakeCtx } from './fakecanvas.mjs'; import { pulseOf, createGate } from '../src/core/furue.js';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { FRUIT_AT, PLACES } = await import('../src/days.js'); let ng = 0;
for (const place in PLACES) for (let st = 0; st < PLACES[place].stages.length; st++) {
  const mod = await import(`../src/games/${place}/mode.js`), { makeBot } = await import(`./bots/${place}.js`); let x = 77 + st; const r = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; for (let k = 0; k < 5; k++) r();
  const a = {}; for (const k of PLACES[place].stages[st].need) a[k] = 1; const eff = { inochi: 3, chikara: 3, ashi: 3, ki: 3, a }, pend = [], gate = createGate(), by = {}; let f = 0, n = 0, on = 0, big = 0, end = 0;
  const host = new Proxy({ snd(k, v) { const q = pulseOf(place, k, v), t = f * 1000 / 60; if (!q || !gate(q, t)) return; n++; by[k] = (by[k] || 0) + q[2]; if (Math.max(q[0], q[1]) >= 0.6) big++; on += Math.max(0, t + q[2] - Math.max(t, end)); end = Math.max(end, t + q[2]); }, choose(o) { pend.push(o); } }, { get: (o, k) => o[k] || (() => {}) });
  const kinds = FRUIT_AT[place][st], M = mod.create(fakeCtx(), { stage: st, eff, seed: 5, have: kinds.map(() => true), fruits: kinds, goal: '', tier: '' }, host), bot = makeBot(r, M);
  for (; !M.over && f < 60 * 240; f++) { while (pend.length) { const o = pend.shift(); o.pick(Math.floor(r() * o.cards.length)); } const o = bot(M); M.step(typeof o === 'number' ? o : o.bits ?? o.b ?? 0, typeof o === 'object' && o.aim !== undefined ? () => o.aim : () => null); if (f % 53 === 0) M.draw(); }
  const min = f / 3600, rate = on / (f * 1000 / 60), bad = rate > 0.17; if (bad) ng++; console.log(bad ? 'NG' : '  ', place + (st + 1), `${min.toFixed(1)}分`, `一分に${(n / min).toFixed(0)}回`, `割合${(rate * 100).toFixed(1)}%`, `強い${(big / min).toFixed(1)}回/分`, Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 7).map(q => q.join(':')).join(' '));
}
console.log(ng ? 'NG ' + ng : 'furue_run OK'); process.exit(ng ? 1 : 0);
