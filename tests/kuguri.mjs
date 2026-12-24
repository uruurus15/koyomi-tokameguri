// 鳥居をくぐる場面: 門の近くで写した絵があるときだけ始まり、かならず終わり、数でない値が出ない。むかしの絵では始まらない
import { fakeCtx, installDom } from './fakecanvas.mjs'; installDom(); const { createKuguri, LEN } = await import('../src/games/kairou/kuguri.js');
let bad = 0; const g = new Proxy(fakeCtx(), { get: (o, k) => { if (k === 'canvas') return { width: 1440, height: 810 }; const q = o[k]; return typeof q !== 'function' ? q : (...a) => { if (a.some(z => typeof z === 'number' && !Number.isFinite(z))) bad++; return q.apply(o, a); }; }, set: (o, k, z) => { o[k] = z; return true; } });
const s = { room: { open: true, rewardTaken: true }, p: { x: 168, y: 50 } }, k = createKuguri(); k.begin(); if (k.on) throw Error('kuguri NG 絵がないのに始まった');
k.draw(g, s, 3, 0); k.tick(); k.begin(); if (!k.on) throw Error('kuguri NG 始まらない'); let n = 0; while (k.on && n < 99) { k.draw(g, s, 3, n); k.tick(); n++; } if (n !== LEN || LEN > 30) throw Error('kuguri NG 長さ ' + n);
s.p.y = 200; for (let i = 0; i < 20; i++) { k.draw(g, s, 3, i); k.tick(); } k.begin(); if (k.on) throw Error('kuguri NG 古い絵で始まった'); if (bad) throw Error('kuguri NG 数でない値 ' + bad); console.log('kuguri OK');
