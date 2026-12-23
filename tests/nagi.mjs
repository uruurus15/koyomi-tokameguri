// 薙ぎ返しの決まり: 構え・突進の最中の妖を薙ぐと技がくずれて飛び、ぶつかった妖と壁で傷になる。重い妖・金色の妖は飛ばずに目をまわす。主と、構えていない妖には効かない: node tests/nagi.mjs
import { installDom, fakeCtx } from './fakecanvas.mjs';
installDom(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener() {} }); globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const mod = await import('../src/games/kairou/mode.js'), { KAMAE, canToss, DAZE_T } = await import('../src/games/kairou/sim.js'), { ENEMIES } = await import('../src/games/kairou/data.js'), { FRUIT_AT } = await import('../src/days.js'), { RX0, RX1, RY0, RY1 } = await import('../src/games/kairou/core.js'), { B } = await import('../src/core/input.js');
let ng = 0; const ok = (c, ...a) => { if (!c) ng++; console.log(c ? 'OK' : 'NG', ...a); };
const E0 = { inochi: 3, chikara: 0, ashi: 0, ki: 0, a: {} };
function room(opt = {}) { // からの部屋に、こよみだけ
  const M = mod.create(fakeCtx(), { stage: 1, eff: E0, seed: 7, have: [false, false, false], fruits: FRUIT_AT.kairou[1], goal: '', ...opt }, { snd() {}, toast() {}, slow() {}, banner() {}, fruit() {}, food() {}, choose(o) { o.pick(0); } }), s = M.s;
  for (let i = 0; i < 5; i++) M.step(0, () => null); s.pend = null; s.boons = {}; s.duo = {}; const i = s.plan.findIndex((q, j) => j > 0 && q.k === 'combat'); if (i > 0) s.step = i; s.enemies = []; s.props = []; s.room.obs = []; s.room.waves = []; s.warns = []; s.bullets = []; s.p.x = 200; s.p.y = 150; s.p.face = 0; s.p.spCd = 0; s.p.inv = 0; return { M, s };
}
let uid = 9000; const mk = (s, id, x, y, o = {}) => { const d = ENEMIES[id], e = { uid: uid++, id, x, y, r: d.r, hp: 4000, maxHp: 4000, spd: 0, dmg: 10, ai: d.ai, t: 3, state: 'idle', spawnT: 0, flash: 0, kx: 0, ky: 0, burn: 0, burnDps: 0, burnAcc: 0, frost: 0, frostK: 0, hitSwing: -1, hitSp: -1, heavy: !!d.heavy, gold: 0, ang: Math.PI, ...o }; s.enemies.push(e); return e; };
const go = (M, n, b = 0) => { for (let i = 0; i < n; i++) { M.step(i === 0 ? b : 0, () => 0); if (i % 9 === 0) M.draw(); } };
const START = { charge: 'aim', dasher: 'aim', shooter: 'aim', sword: 'wind', wheel: 'rev', neck: 'aim', wall: 'lean', turret: 'aim', bomber: 'fuse' };
// 1. 妖ごと: 構えを薙ぐと技が出ず、軽い妖は飛び、重い妖はその場で目をまわす
for (const [id, d] of Object.entries(ENEMIES)) {
  const st = START[d.ai]; if (!st) continue; const { M, s } = room(), e = mk(s, id, 226, 150, { state: st }), hp = s.p.hp; s.warns.push({ kind: 'circle', x: 200, y: 150, r: 30, t: 40, t0: 40, owner: e.uid, dmg: 10 }); const x0 = e.x;
  go(M, 9, B.B); go(M, 12); const far = e.x - x0;
  if (id === 'bomber') { go(M, 20); ok(e.dead && s.p.hp === hp, id, '打ち返した先ではぜ、こよみは傷を受けない'); continue; }
  ok(s.tossN === 1 && !s.warns.some(w => w.owner === e.uid) && e.daze > 0 && s.p.hp === hp && (d.heavy ? Math.abs(far) < 6 : far > 40), id.padEnd(8), st, d.heavy ? '目をまわす' : `飛ぶ ${far.toFixed(0)}`, `目まわし ${e.daze}`);
}
// 2. 構えていない妖・主・金色の妖
{ const { M, s } = room(), e = mk(s, 'boar', 226, 150); go(M, 9, B.B); ok(!s.tossN && e.hp < 4000, '構えていない妖は、ただの薙ぎ'); }
{ const { M, s } = room(), e = mk(s, 'samurai', 226, 150, { state: 'wind', elite: true }); go(M, 14, B.B); ok(s.tossN === 1 && !(e.toss > 0) && e.daze > 0 && e.x < 250, '金色の妖は飛ばず、目をまわす', (e.x - 226).toFixed(0)); }
ok(!canToss({ isBoss: true, state: 'rush', id: 'tengu' }) && !canToss({ state: 'aim', id: 'boar', dead: true }) && !canToss({ state: 'aim', id: 'boar', spawnT: 9 }) && !canToss({ state: 'aim', id: 'boar', toss: 4 }), '主・倒れた妖・現れる前・飛んでいる最中には効かない');
// 3. ぶつけた相手にも傷。爆ぜ玉はまとめて
{ const { M, s } = room(), e = mk(s, 'boar', 226, 150, { state: 'rush' }), o = mk(s, 'samurai', 290, 150, { state: 'wind' }); go(M, 30, B.B); ok(s.crashN === 1 && o.hp < 4000 - 200 && o.daze > 0 && o.state === 'idle' && e.hp < 4000 - 200, 'ぶつけると両方に傷、相手の構えもくずれる', Math.round(4000 - o.hp), Math.round(4000 - e.hp)); }
{ const { M, s } = room(), hp = s.p.hp; mk(s, 'bomber', 226, 150, { state: 'fuse', t: 30 }); const L = [mk(s, 'wisp', 300, 140), mk(s, 'kasa', 306, 166), mk(s, 'samurai', 320, 150)]; go(M, 40, B.B); ok(L.every(q => q.hp < 4000 - 300) && s.p.hp === hp, '爆ぜ玉で、三びきまとめて'); }
{ const { M, s } = room(); mk(s, 'bomber', 226, 150, { state: 'fuse' }); const b = mk(s, 'samurai', 300, 150, { isBoss: true, bindT: 999 }); go(M, 40, B.B); ok(4000 - b.hp > 20 && 4000 - b.hp < 200, '主に当てても、割合の傷は小さい', Math.round(4000 - b.hp)); }
// 4. 壁: いつも部屋の中で止まり、長く目をまわす。八つの向きで
let out = 0; for (let k = 0; k < 8; k++) for (const [px, py] of [[RX0 + 40, RY0 + 40], [RX1 - 40, RY1 - 40], [240, 150]]) { const { M, s } = room(), a = k * Math.PI / 4; s.p.x = px; s.p.y = py; const e = mk(s, 'boar', px + Math.cos(a) * 24, py + Math.sin(a) * 24, { state: 'rush' }); go(M, 9, B.B); for (let i = 0; i < 40; i++) { go(M, 1); if (e.x < RX0 || e.x > RX1 || e.y < RY0 || e.y > RY1 || !Number.isFinite(e.x)) out++; } } ok(!out, '壁の外へは出ない');
{ const { M, s } = room(); s.p.x = RX1 - 60; const e = mk(s, 'boar', RX1 - 34, 150, { state: 'aim' }); go(M, 16, B.B); ok(e.toss === 0 && e.daze > DAZE_T && e.hp < 4000 - 300, '壁に当たると、もっと長く目をまわす', e.daze); }
// 5. 目まわしは切れる。そのあとまた動く
{ const { M, s } = room(), e = mk(s, 'boar', 226, 150, { state: 'aim', spd: 0.8 }); go(M, 9, B.B); go(M, 120); ok(!e.daze && !e.toss && (e.state !== 'idle' || e.t > 0), '目まわしのあと、また動きだす', e.state); }
// 6. 倒れて部屋が開く
{ const { M, s } = room(); mk(s, 'boar', 226, 150, { state: 'aim', hp: 34, maxHp: 34 }); mk(s, 'samurai', 290, 150, { hp: 20, maxHp: 20 }); mk(s, 'bomber', 214, 170, { state: 'fuse', hp: 20, maxHp: 20 }); s.room.cleared = s.room.open = false; go(M, 200, B.B); ok(!s.enemies.some(e => !e.dead) && s.room.cleared, 'ぶつけて倒しても、部屋が開く', s.enemies.length); }
console.log([...KAMAE].join(' ')); console.log(ng ? ng + ' NG' : 'nagi OK'); if (ng) process.exitCode = 1;
