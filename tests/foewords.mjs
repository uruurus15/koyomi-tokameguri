// 主の再会のひとこと: 全員ぶんあるか、長さは帯におさまるか、出る順
const { BOSS_KEYS } = await import('../src/foes.js'), { FOE_WORDS, WORD_KIND, wordFor } = await import('../src/foewords.js'); let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
const all = []; for (const id of BOSS_KEYS) for (const k of Object.keys(WORD_KIND)) { const w = (FOE_WORDS[id] || {})[k]; ok(w && [...w].length <= 24, `${id} ${k}`); all.push(w); } ok(new Set(all).size === all.length, '同じ言葉');
const q = { met: 0, won: 0 }, go = o => { q.met++; const k = wordFor(q, o); if (k && k !== 'first') (q.heard ||= {})[k] = 1; return k; };
ok(go() === 'first', '初めて'); ok(go() === 'back', 'しくじったあと'); ok(go() === '', '三度目は短く'); q.won = 1; ok(go() === 're', '再会'); ok(go() === '', '再会のあと'); q.won = 3; ok(go({ oni: true }) === 'oni', '鬼'); ok(go() === 'old', 'なじみ'); ok(go({ oni: true }) === '', 'みな聞いた');
ok(wordFor({ met: 1, won: 0 }, { retry: true }) === 'back', 'その場でやり直し'); ok(wordFor({ met: 1, won: 0 }, { won: 1 }) === 're', '記録の前の保存'); console.log(ng ? 'foewords NG ' + ng : 'foewords OK'); process.exit(ng ? 1 : 0);
