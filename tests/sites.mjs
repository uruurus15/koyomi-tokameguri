// 坑道の岩の中の見もの: どの段にも数があり、岩の外へはみ出さないこと（node tests/sites.mjs v で場所を出す）
globalThis.window ||= { addEventListener() {} }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { newGame } = await import('../src/games/koudou/sim.js'), { findSites } = await import('../src/games/koudou/sites.js'); let ng = 0;
for (const st of [0, 2, 3]) { const s = newGame(st, {}), L = findSites(s); if (process.argv[2]) console.log(s.def.theme, s.w + 'x' + s.h, L.map(o => '小中大'[o.k] + o.cx + ',' + o.cy).join(' ')); if (L.length < 8) { ng++; console.log('NG 少ない', st, L.length); } for (const o of L) for (let y = o.cy - o.h / 2; y < o.cy + o.h / 2; y++) for (let x = o.cx - o.w / 2; x < o.cx + o.w / 2; x++) if (s.L.tiles[y * s.w + x] !== 1) ng++; }
console.log(ng ? 'sites NG ' + ng : 'sites OK'); process.exit(ng ? 1 : 0);
