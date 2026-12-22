// 坑道の別の主（銀粉の大蛾・灯守の影）: 攻め手と大技が通しで出るか、床にめりこまないか、よけられるすき間があるか、二度目からだけ出るか
globalThis.window ||= { addEventListener() {} }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; const { installDom } = await import('./fakecanvas.mjs'); installDom();
const { newGame, step, T } = await import('../src/games/koudou/sim.js'), { pickAlt } = await import('../src/album.js'), { newSave } = await import('../src/days.js'); let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } };
const NEED = { moth: ['fanPrep', 'swoop', 'rain', 'G:prep', 'G:spin', 'G:sink', 'G:broken'], shade: ['dash', 'fanPrep', 'march', 'G:prep', 'G:aim', 'G:dash', 'G:over', 'G:sink', 'G:broken'] };
for (const [st, id] of [[0, 'moth'], [3, 'shade']]) for (let seed = 0; seed < 4; seed++) {
  const s = newGame(st, { alt: true, seed, lv: { boss: 1, altK: 1, foe: 1, lives: 3, heart: 0, hit: 1, refill: 0 } }), seen = {}; s.p.x = (s.L.gateX + 2) * T; s.p.y = 9 * T; let gap = 0, spin = 0;
  for (let f = 0; f < 60 * 70; f++) { s.p.hp = s.p.maxHp; s.p.inv = 9; step(s, 0); s.fx.length = 0; const b = s.boss; if (!b) continue; ok(b.type === id, '主 ' + b.type); if (f === 60 * 35) b.hp = b.maxHp * 0.45; seen[b.great ? 'G:' + b.great.k : b.state] = 1; ok(Number.isFinite(b.x + b.y) && b.x > s.arena.x0 - 4 && b.x + b.w < s.arena.x1 + 4 && b.y + b.h <= s.arena.floor + 1, `場所 ${id} ${b.state} ${b.x | 0},${b.y | 0}`); if (ng > 5) process.exit(1);
    if (b.great && b.great.k === 'spin' && b.great.t < 170 && b.great.t > 20) { spin++; const S = s.projs.filter(q => q.kind === 'shard' && q.y + q.h > s.arena.floor - 26).map(q => q.x + 3.5).sort((x, y) => x - y), L = [s.arena.x0 + 8, ...S, s.arena.x1 - 8]; if (L.some((x, i) => i && x - L[i - 1] > 34)) gap++; } }
  for (const k of NEED[id]) ok(seen[k], `${id} ${k} が出ない: ${Object.keys(seen)}`); if (id === 'moth') ok(gap === spin && spin > 40, `渦のすき間 ${gap}/${spin}`);
}
const sv = newSave(); ok(!pickAlt(sv, 0, 'koudou') && !pickAlt(sv, 2, 'koudou'), '一度目'); sv.foes = { beetle: { won: 1 }, eater: { won: 1 } }; ok(pickAlt(sv, 0, 'koudou') && pickAlt(sv, 2, 'koudou') && !pickAlt(sv, 1, 'koudou'), '二度目');
console.log(ng ? 'koulord NG ' + ng : 'koulord OK'); process.exit(ng ? 1 : 0);
