// 結界柱: 立つ部屋・輪の中の傷・割れたときのすくみ・片づいたあと
import { newRun, step, killEnemy } from '../src/games/kairou/sim.js';
import { placeKekkai, kekkaiHit, inRing, kekkaiDone, KH, KR, KDAZE } from '../src/games/kairou/kekkai.js';
let ng = 0; const ok = (c, m) => { if (!c) { ng++; console.log('NG', m); } }; void step; void killEnemy;
const hsh = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const mk = (area, no, theme = 'bamboo', seed = 1) => ({ seed, area, roomNo: no, room: { kind: 'combat', theme, obs: [], t: 0 }, props: [], enemies: [], timeF: 100, fx: [], hitstop: 0, shake: 0, warns: [], p: {}, tails: 0, opt: {} });
let n1 = 0, n2 = 0, two = 0; for (let i = 1; i <= 300; i++) { const a = mk(0, 3, 'bamboo', i), b = mk(1, 3, 'grave', i); placeKekkai(a, hsh); placeKekkai(b, hsh); n1 += a.props.length > 0; n2 += b.props.length > 0; two += b.props.length > 1; ok(a.props.length < 2, '一つ目の場所は一本まで'); if (b.props.length > 1) ok(Math.hypot(b.props[0].x - b.props[1].x, b.props[0].y - b.props[1].y) >= 150, '二本は離れる'); }
ok(n1 > 80 && n1 < 160, '竹林の割合 ' + n1); ok(n2 > 120 && n2 < 210, '墓所の割合 ' + n2); ok(two > 10, '二本 ' + two);
for (const [no, th] of [[0, 'bamboo'], [1, 'grave'], [3, 'moon']]) for (let i = 1; i < 60; i++) { const s = mk(1, no, th, i); placeKekkai(s, hsh); ok(!s.props.length, `${no} ${th} には立たない`); }
{ const s = mk(1, 3), A = { x: 120, y: 120, r: 9, kekkai: true, hp: KH, hitF: -99 }, B = { x: 360, y: 120, r: 9, kekkai: true, hp: KH, hitF: -99 }; s.props = [A, B]; const e = (x, y) => ({ x, y, r: 7, state: 'idle', uid: x }), a = e(140, 130), b = e(370, 130), c = e(240, 240); s.enemies = [a, b, c]; ok(inRing(s, a) && inRing(s, b) && !inRing(s, c), '輪の中と外');
  kekkaiHit(s, A, () => {}); kekkaiHit(s, A, () => {}); ok(A.hp === KH - 1, '同じ一振りで二度へらない'); for (let i = 0; i < 9 && !A.dead; i++) { s.timeF += 12; kekkaiHit(s, A, (q, w) => { w.state = 'idle'; }); }
  ok(A.dead && a.daze === KDAZE && !b.daze && !c.daze, '割った輪の妖だけがすくむ'); ok(!inRing(s, a) && inRing(s, b), '割れたら守りが消える'); kekkaiDone(s); ok(B.dead, '片づいたら崩れる'); }
void newRun; void KR; console.log(ng ? 'NG ' + ng : 'kekkai OK');
