// 登場の帯の景色: 主の全員にすみかがあり、描いて落ちない: node tests/sumika.mjs
import { installDom, fakeCtx } from './fakecanvas.mjs'; installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} });
const { BOSSES } = await import('../src/foes.js'), { SUMIKA, drawSumika, drawNagare } = await import('../src/sumika.js'); let ng = 0; const g = fakeCtx();
for (const id in BOSSES) { if (!SUMIKA[id]) { ng++; console.log('NG すみかがない', id); continue; } try { for (const u of [0, 20, 150]) { drawSumika(g, id, BOSSES[id], u, 1); drawNagare(g, id, u, 1); } } catch (e) { ng++; console.log('NG', id, e.message); } }
console.log(ng ? 'NG ' + ng : 'sumika OK');
