// 主めぐりの間ごとの時間と、記録との差: node tests/lap.mjs
import { RUSH, lap, gap, gapText, rushRecord } from '../src/rush.js';
let ng = 0; const ok = (c, t) => { if (!c) { ng++; console.log('NG', t); } }, log = RUSH.map((q, i) => ({ id: q.foe[0], t: 600 * (i + 1) * (i + 2) / 2 }));
ok(lap(log, 0) === 600 && lap(log, 3) === 2400, '間だけの時間'); ok(RUSH.every((q, i) => log.slice(0, i + 1).reduce((a, _, j) => a + lap(log, j), 0) === log[i].t), '足すと通しの時間');
const sv = {}, T = log[7].t; ok(rushRecord(sv, false, 3, 900, 1, log.slice(0, 3)) === false && !sv.rush.std.sp, '途中では記録にしない'); ok(gapText(gap(sv.rush.std, 2, 900)) === '', '記録がなければ差も出さない');
ok(rushRecord(sv, false, 8, T, 5, log) && sv.rush.std.sp.length === 8, 'はじめての記録'); ok(gapText(gap(sv.rush.std, 0, 300)) === '記録より 5秒早い' && gapText(gap(sv.rush.std, 0, 600 + 60 * 75)) === '記録より 1分15秒遅い' && gapText(gap(sv.rush.std, 0, 600)) === '記録とならんだ', '差の字');
ok(!rushRecord(sv, false, 8, T + 1, 0, log.map(o => ({ ...o, t: o.t + 1 }))) && sv.rush.std.sp[7] === T, '遅ければ上書きしない'); ok(gap({ n: 8, t: 9 }, 2, 900) === null, '前からの記録（間ごとの時間なし）でも止まらない'); ok(rushRecord(sv, true, 8, T, 0, log) && sv.rush.oni.sp, '鬼は別の記録');
ok(RUSH.every(q => !q.cut || (q.cut > 0 && q.cut < q.name.length)), '名の切れ目'); console.log(ng ? 'NG ' + ng : 'lap OK'); process.exit(ng ? 1 : 0);
