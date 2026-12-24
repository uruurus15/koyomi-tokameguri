// 物の動きの絵: 増えすぎない・必ず消える・主人公の体にかからない
import { createTemono } from '../src/core/temono.js';
let bad = 0, drawn = 0, at = [0, 0]; const grad = { addColorStop() {} }, g = new Proxy({ globalAlpha: 1 }, { get: (t, k) => k in t ? t[k] : k === 'createLinearGradient' ? () => grad : k === 'translate' ? (x, y) => { at = [x, y]; drawn++; } : () => {}, set: (t, k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) bad++; t[k] = v; return true; } });
const m = createTemono(), him = { x: 0, y: 0 }, I = x => x; for (let i = 0; i < 40; i++) { m.ishi(i, 0, 12, '#888888'); m.mizu(5, 5, 2); m.ha(0, 0, 16, 70); m.hibana(0, 0, 14, 1); m.naruko(40, 0); m.hane(30, 0); m.tsume(0, 0); } if (m.n > 150) throw Error('増えすぎ ' + m.n);
for (let f = 0; f < 120; f++) { g.globalAlpha = 1; m.draw(g, I, I, him); } if (m.n) throw Error('消え残り ' + m.n); if (bad || !drawn) throw Error('描く値 ' + bad + ' ' + drawn);
m.ishi(0, -3, 1, '#888888', { sp: 0, life: 40 }); drawn = 0; g.globalAlpha = 1; m.draw(g, I, I, him); if (drawn && Math.hypot(at[0] / 11, (at[1] + 3) / 16) < 0.85) throw Error('体にかかる'); console.log('temono OK');
