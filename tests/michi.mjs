// michi.mjs — 里の道に立つものの並び。守人・手もとの道具・帰ってきた主・屋台・道しるべの灯が重なりすぎていないか（すぐ終わる）
globalThis.window ??= { addEventListener() {}, devicePixelRatio: 1 }; globalThis.document ??= undefined; globalThis.location ??= { hostname: '' };
const { CHIBI } = await import('../src/chibi.js');
const { STALLS } = await import('../src/matsuri.js');
const { FOLKX, LAMPX, SPOT } = await import('../src/village.js');
const { TOOLX, LAMPS } = await import('../src/shigoto.js');
const fixed = []; for (const p in FOLKX) { fixed.push([`守人 ${p}`, FOLKX[p], 13, 1]); if (TOOLX[p]) fixed.push([`道具 ${p}`, FOLKX[p] + TOOLX[p], 12, 1]); }
for (const p in STALLS) fixed.push([`屋台 ${STALLS[p].name}`, STALLS[p].at, 27, 0.35]); for (const p in LAMPX) fixed.push([`道の灯 ${p}`, LAMPX[p], 7, 0]);
for (const q of LAMPS) for (const [t, x, r] of [...fixed]) if (t.startsWith('屋台') && Math.abs(SPOT.kairou + q - x) < r + 3) { console.log(`参道の灯 ${SPOT.kairou + q} が ${t} ${x} のうしろ`); process.exitCode = 1; }
const ids = Object.keys(CHIBI).sort((a, b) => CHIBI[a].at - CHIBI[b].at), all = process.argv[2] === 'all'; let bad = 0;
const lap = (a, ra, b, rb) => Math.max(0, Math.min(a + ra, b + rb) - Math.max(a - ra, b - rb)); // 横に重なる幅
for (const id of ids) { const q = CHIBI[id], w = 11; for (const [t, x, r, weight] of fixed) { const n = lap(q.at, w + q.r * 0.6, x, r), k = n / (2 * w); if (weight && !(q.fly > 24 && t.startsWith('道具')) && k * weight > 0.3) { bad++; console.log(`${q.name} ${q.at}±${q.r} × ${t} ${x}: ${n.toFixed(0)}`); } else if (all && n > 0) console.log(`  (${q.name} × ${t}: ${n.toFixed(0)})`); } }
for (let i = 1; i < ids.length; i++) { const a = CHIBI[ids[i - 1]], b = CHIBI[ids[i]], d = b.at - a.at; if (d < 20) { bad++; console.log(`${a.name} ${a.at} と ${b.name} ${b.at}: 間 ${d}`); } }
if (all) { const rows = [...fixed.map(([t, x, r]) => [x, r, t]), ...ids.map(i => [CHIBI[i].at, 11, CHIBI[i].name]), ...Object.entries(SPOT).map(([p, x]) => [x, 20, '入口 ' + p])].sort((a, b) => a[0] - b[0]); console.log(rows.map(r => `${r[0]}±${r[1]} ${r[2]}`).join('\n')); }
console.log(bad ? `michi NG ${bad}` : 'michi OK'); process.exitCode = bad ? 1 : 0;
