// 夜の店の客筋ごとに、長さ・手つきの回数・見せ場の時刻・手の空き・見せ場まで届いた割合を表にする: node tests/juya.mjs [回数]
globalThis.window = { addEventListener() {} };
const { newGame, step } = await import('../src/games/shokudo/sim.js'), { NIGHT, RECIPES } = await import('../src/games/shokudo/data.js'), { native } = await import('./bots/shokudo.js'), { EFF } = await import('../src/effects.js'), { LEVEL } = await import('../src/balance.js'), F = await import('../src/foods.js'), { NIGHTS } = await import('../src/calendar.js'), { SHOWS } = await import('../src/games/shokudo/shows.js');
const N = +process.argv[2] || 24, rng = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; };
const DAY = [[2, 3, 1], [5, 4, 3], [9, 6, 5]]; let ng = 0; // [何日目ごろ, 食材の数, 実]
for (const [day, stk, lv] of DAY) { console.log(`— ${day}日目ごろ（食材${stk}つずつ）　秒 / 皿 / 切 煮 焼 揚 / 見せ場の時刻と届いた割合 / 残り時間`);
  for (const ev of Object.keys(NIGHTS)) { const R = [];
    for (let i = 0; i < N; i++) { const r = rng(i * 7919 + 3), e = EFF.shokudo({ a: day > 2 ? { dash: 1 } : {}, inochi: lv, chikara: lv, ashi: lv, ki: lv }), Q = NIGHTS[ev]; e.wait *= LEVEL.night.wait * (Q.wait || 1); e.gap = LEVEL.night.gap * (Q.gap || 1);
      const ks = day < 3 ? ['kinoko', 'iwana', 'takenoko', 'sansai'] : F.GATHER, stock = Object.fromEntries(ks.map(k => [k, stk])), sv = { stock, dishes: {}, seen: {}, rep: 0, secrets: {} }; let L = F.DISH_KEYS.filter(id => F.servings(stock, id) >= 2); L.sort((a, b) => (Q.like && Q.like(b, sv) ? 1 : 0) - (Q.like && Q.like(a, sv) ? 1 : 0) || r() - 0.5); const menu = L.slice(0, day < 5 ? 3 : 4);
      const s = newGame(NIGHT, i + 1, e, { menu, stock: { ...stock }, ev }), bot = native(); let idle = 0, f = 0, at = -1; const c = { chop: 0, pot: 0, pan: 0, fry: 0 };
      while (!s.over && f++ < 36000) { if (idle > 0) idle--; else if (r() < 0.008) idle = 20 + Math.floor(r() * 50); step(s, idle ? 0 : bot(s)); if (at < 0 && s.show) at = f; }
      for (const [id, n] of Object.entries(s.dishCount)) for (const p of RECIPES[id].parts) { const [k, h] = p.split(':'), w = (await import('../src/games/shokudo/data.js')).ING[k].cook; if (h === 'chop' || h === 'soup') c.chop += n; if (h === 'soup') c.pot += n; if (h === 'cook') c[w] = (c[w] || 0) + n; }
      R.push({ s, f, at, c, left: s.timeLeft }); }
    const a = g => R.reduce((x, q) => x + g(q), 0) / N, hit = R.filter(q => q.at >= 0), done = hit.filter(q => q.f - q.at > SHOWS[ev]?.n * 0.5).length; if (SHOWS[ev] && hit.length < N * 0.9) ng++;
    console.log(NIGHTS[ev].name.padEnd(9, '　'), `${(a(q => q.f) / 60).toFixed(0)}秒 ${a(q => q.s.served).toFixed(1)}皿`, ['chop', 'pot', 'pan', 'fry'].map(k => a(q => q.c[k]).toFixed(1).padStart(4)).join(' '), SHOWS[ev] ? `見せ場 ${hit.length ? (hit.reduce((x, q) => x + q.at, 0) / hit.length / 60).toFixed(0) : '-'}秒〜 届いた${(100 * hit.length / N).toFixed(0)}% 半分以上${(100 * done / N).toFixed(0)}%` : '見せ場なし', `残り${(a(q => q.left) / 60).toFixed(0)}`); } }
console.log(ng ? `juya 見せ場が届かない夜 ${ng}` : 'juya OK'); if (ng) process.exitCode = 1;
