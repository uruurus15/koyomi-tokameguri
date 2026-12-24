// ひよこが、どの食堂の床からも外れず、こよみから離れすぎないか: node tests/piyo.mjs
globalThis.window = { addEventListener() {} };
const { newGame, step, tile, EFF0 } = await import('../src/games/shokudo/sim.js'), { T, K } = await import('../src/games/shokudo/data.js'), { createPiyo } = await import('../src/games/shokudo/piyo.js'), { native } = await import('./bots/shokudo.js');
let ng = 0, far = 0, n = 0; for (const st of [0, 1, 2, 3, 5]) for (const wild of [0, 1]) { const s = newGame(st, 5 + st, EFF0, {}), P = createPiyo({}), bot = native(); let x = 7 + st, dir = 0; const r = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; P.update(s);
  for (let i = 0; i < 5000 && !s.over; i++) { for (const o of s.orders) o.left = o.max; if (i % 24 === 0) dir = [K.L, K.R, K.U, K.D, K.L | K.U, K.R | K.D, 0][Math.floor(r() * 7)] | (r() < 0.15 ? (K.S || K.DASH || 0) : 0); step(s, wild ? dir : bot(s)); if (i % (wild ? 3 : 1) === 0) P.update(s);
    if (i > 3) for (const k of P.where()) { if (k.x === undefined) continue; n++; const t = tile(s, Math.floor(k.x / T), Math.floor(k.y / T)); if (!t || t.kind !== 'floor') { if (ng++ < 5) console.log('NG 床の外', st, wild, i, k.x.toFixed(1), k.y.toFixed(1), t && t.kind); } far = Math.max(far, Math.hypot(k.x - s.p.x, k.y - s.p.y)); } } }
if (!(far < 260)) { ng++; console.log('NG 離れすぎ', far); } if (!n) { ng++; console.log('NG 何も見ていない'); }
console.log(ng ? ng + ' NG' : `piyo OK ${n}回 いちばん離れて ${far.toFixed(0)}`); process.exitCode = ng ? 1 : 0;
