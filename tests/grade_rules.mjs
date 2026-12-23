// 評判の格の決まり: node tests/grade_rules.mjs
globalThis.window = { addEventListener() {} };
const { levelOf } = await import('../src/balance.js'), { stepsOf, gradeOf, nextOf, thanks } = await import('../src/games/shokudo/grade.js'), { GATHER, FOODS, STOCK_MAX } = await import('../src/foods.js');
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } }, V = levelOf('shokudo', 0), O = levelOf('shokudo', 0, 'oni'), N = levelOf('shokudo', 0, 'nodoka');
ok(V.goal === 440, '目あては440のまま'); ok([0, V.goal - 1, V.goal, V.jou - 1, V.jou, V.goku - 1, V.goku].map(n => gradeOf(V, n)).join() === '-1,-1,0,0,1,1,2', '格の境'); ok(nextOf(V, V.goal)[0] === V.jou && nextOf(V, 9999) === null, 'つぎの目あて');
ok(stepsOf(O).every(([n], i, L) => !i || n > L[i - 1][0]) && gradeOf(O, V.jou) === -1 && gradeOf(O, 9999) === 2, '鬼は目あてより低い格を出さない'); ok(stepsOf(N).length === 3, 'のどかも三段');
const L = GATHER.filter(k => !FOODS[k].rare), sv = { seen: Object.fromEntries(GATHER.map(k => [k, 1])), stock: { [L[0]]: STOCK_MAX } }, a = thanks(sv, 1), b = thanks(sv, 2), sum = o => Object.values(o).reduce((x, y) => x + y, 0);
ok(sum(a) === 2 && sum(b) === 5, 'お礼の数'); ok(!b[L[0]] && Object.keys(b).every(k => !FOODS[k].rare), '満杯と幻は出さない'); ok(sum(thanks({ seen: {}, stock: {} }, 2)) === 0 && sum(thanks(sv, 0)) === 0, '何も見ていない・格なし');
console.log(ng ? ng + ' NG' : 'grade OK'); process.exitCode = ng ? 1 : 0;
