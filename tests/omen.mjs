// 空もようの言い当て: node tests/omen.mjs
const { OMEN, omenOf, wanted } = await import('../src/omen.js'), { NIGHT_KEYS } = await import('../src/calendar.js'), { PLACE_KEYS } = await import('../src/days.js'), { PLACE_FOOD } = await import('../src/foods.js');
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } }, sv = { dishes: {}, seen: {}, stock: {} };
for (const n of NIGHT_KEYS.slice(1)) { for (const p of PLACE_KEYS) { const t = omenOf(n, p); ok(t && t.length <= 42, `${n} ${p} ${t && t.length}`); } const w = wanted(sv, n), at = Object.keys(PLACE_FOOD).filter(p => PLACE_FOOD[p].common.some(k => w.has(k))); console.log(n, OMEN[n].short, '→', at.join(' ') || '（印なし）', [...w].join(' ')); }
ok(omenOf('shizuka', 'niwa') === null && wanted(sv, 'shizuka').size === 0, '静かな夜は何も言わない'); console.log(ng ? ng + ' NG' : 'omen OK'); process.exitCode = ng ? 1 : 0;
