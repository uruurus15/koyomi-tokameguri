// 日程の規則を全状態で調べる: 1周目の最短=10日、どの終わり方でも2周目の最短≦9日、行き止まりなし
import * as D from '../src/days.js';
let ng = 0; const NG = (...a) => { ng++; console.log('NG', ...a); };
const cl = s => JSON.parse(JSON.stringify(s));
const key = s => JSON.stringify([D.PLACE_KEYS.map(p => [s.clear[p], s.lit[p] ? 1 : 0]), D.ART_KEYS.map(a => s.arts[a] ? 1 : 0)]);
// 五つともすまでの最短日数（日付の上限は外して数える）
function minDays(sv0) {
  let front = [cl(sv0)], seen = new Set([key(sv0)]), d = 0, orders = 0;
  for (; front.length && d < 30; d++) {
    const nx = [];
    for (const s of front) for (const p of D.PLACE_KEYS) {
      if (s.lit[p] || D.missing(s, p).length) continue;
      const t = cl(s); t.day = 1; D.endDay(t, p, true);
      if (D.allLit(t)) return d + 1;
      const k = key(t); if (!seen.has(k)) { seen.add(k); nx.push(t); }
    }
    front = nx;
  }
  return Infinity;
}
const s0 = D.newSave();
const m1 = minDays(s0); if (m1 !== 10) NG('1周目の最短', m1);
// 1日目に踏破できる場所
const d1 = D.PLACE_KEYS.filter(p => { const t = cl(s0); return !D.missing(t, p).length && D.endDay(t, p, true).lit; });
if (d1.join() !== 'shokudo') NG('1日目に踏破できる場所', d1);
// 1周目に通りうる全状態（勝ち負けどちらも）→ 巻き戻ったあとの最短
let layer = new Map([[key(s0), s0]]), all = 0, worst = 0, best = 99, exact10 = 0;
for (let day = 1; day <= 10; day++) {
  const nx = new Map();
  for (const s of layer.values()) for (const p of D.PLACE_KEYS) {
    if (D.missing(s, p).length) continue;
    for (const win of [true, false]) {
      const t = cl(s); t.day = day; const r = D.endDay(t, p, win); all++;
      if (r.final) { if (day < 10) NG('10日より早く五つともった', day); else exact10++; continue; }
      if (r.rewind) { const m = minDays(t); worst = Math.max(worst, m); best = Math.min(best, m); if (t.loop !== 2 || t.day !== 1 || D.litCount(t)) NG('巻き戻し', t); continue; }
      const need = minDays(t); if (need !== D.daysNeeded(t)) NG('要る日数の見積もり', need, D.daysNeeded(t), key(t));
      nx.set(key(t), t);
    }
  }
  layer = nx;
}
if (worst > 9) NG('2周目の最短が10日のまま', worst);
// 正しい順番の数（しくじりなし10日で終わる並び）
const memo = new Map(); const ways = s => { if (D.allLit(s)) return 1; const k = key(s); if (memo.has(k)) return memo.get(k); let n = 0; for (const p of D.PLACE_KEYS) if (!s.lit[p] && !D.missing(s, p).length) { const t = cl(s); t.day = 1; D.endDay(t, p, true); n += ways(t); } memo.set(k, n); return n; };
// 実の数
const fc = {}; for (const p of D.PLACE_KEYS) for (const k of D.FRUIT_AT[p].flat()) fc[k] = (fc[k] || 0) + 1;
for (const k in D.FRUITS) if (fc[k] !== D.FRUITS[k].max) NG('実の数', k, fc[k], D.FRUITS[k].max);
console.log(`1周目の最短 ${m1}日（10日で終わる並び ${ways(s0)}通り、${exact10}）、2周目の最短 ${best}〜${worst}日、調べた1日 ${all}通り、実 ${JSON.stringify(fc)}`);
// 巻き戻しても、腕だめし・鬼・もののけ帖・衣・難しさは残る
{ const s = D.newSave(); Object.assign(s, { marks: { koudou0: { 0: 1 } }, oni: { kairou0: 1 }, foes: { beetle: { met: 1, won: 1 } }, wear: 'ai', tier: 'nodoka' }); s.day = 10; const r = D.endDay(s, 'shokudo', false); if (!r.rewind || !s.marks.koudou0 || !s.oni.kairou0 || !s.foes.beetle || s.wear !== 'ai' || s.tier !== 'nodoka') NG('巻き戻しで消えた', s); }
{ const L = await import('../src/balance.js'); for (const k of ['kairou', 'koudou', 'niwa', 'horiba', 'shokudo']) L.LEVEL[k].forEach((v, i) => { if (L.levelOf(k, i, '') !== v) NG('いつもの強さが変わった', k, i); for (const t in L.TIERS) for (const q of Object.values(L.levelOf(k, i, t))) if (!(q > 0)) NG('強さの値', k, i, t); }); }
console.log(ng ? ng + ' NG' : 'days OK'); if (ng) process.exitCode = 1;
