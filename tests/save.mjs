// 記録の取っておき: 「はじめから」で消しても、ひとつ前にもどせる
const S = {}; globalThis.localStorage = { getItem: k => (k in S ? S[k] : null), setItem: (k, v) => { S[k] = String(v); }, removeItem: k => { delete S[k]; } };
const { load, store, wipe, prevSave, restore } = await import('../src/core/save.js'), { newSave } = await import('../src/days.js'); let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
const a = newSave(); a.loop = 3; a.day = 5; a.rep = 777; store(a); wipe(); ok(load() === null, '消したら空'); ok(prevSave()?.rep === 777, '前の記録がある');
const b = newSave(); store(b); wipe(); ok(prevSave()?.rep === 777, 'まっさらな記録では上書きしない'); store(b); ok(restore() && load().rep === 777 && load().loop === 3, 'もどせる'); ok(prevSave() === null, 'もどしたら片づく'); ok(restore() === false, '無ければ何もしない'); ok(load().rep === 777, '残っている');
S['koyomi.prev'] = '{こわれた'; ok(prevSave() === null && restore() === false && load().rep === 777, 'こわれていても今の記録は無事'); console.log(ng ? 'save NG ' + ng : 'save OK'); process.exit(ng ? 1 : 0);
