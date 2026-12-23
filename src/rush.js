// rush.js — 主めぐり。奥の院を越えたあと、八つの間の主だけを続けて相手にする。体力は持ちこし、合間に半分戻る（鬼では全部もどり、倒れた間からやり直せる。時間は続く）。おむすびは合間に一つもらえる
export const RUSH = [
  { p: 'koudou', st: 0, foe: ['beetle', 'moth'], name: '苔むす入口', cut: 3 }, { p: 'kairou', st: 0, foe: ['tengu', 'gama'], name: '竹林の参道', cut: 3 }, { p: 'horiba', st: 0, foe: ['worm', 'yado'], name: '小鐘の間' }, { p: 'koudou', st: 1, foe: ['golem', 'sansho'], name: '溶鉱の炉' },
  { p: 'kairou', st: 1, foe: ['gasha', 'kage'], name: '月の墓所と宮', cut: 4 }, { p: 'horiba', st: 1, foe: ['mukade', 'komori'], name: '眠り鐘の間', cut: 3 }, { p: 'koudou', st: 2, foe: ['eater', 'shade'], name: '深淵の灯台', cut: 3 }, { p: null, st: 0, foe: ['yoko'], name: '奥の院' },
];
export const restOf = oni => (oni ? 1 : 0.5), carry = (s, oni) => ({ hp: Math.min(1, Math.max(0, s.p.hp / s.p.maxHp) + restOf(oni)), musubi: Math.min(2, (s.musubi || 0) + 1) }), mmss = f => { const t = Math.round(f / 60); return `${Math.floor(t / 60)}分${String(t % 60).padStart(2, '0')}秒`; };
// 間ごとの記録: log = [{ id: しずめた主, t: そこまでの通しのコマ数 }]。lap は i つめの間だけの時間、gap は記録のときの同じ所との差（コマ。早ければ負）
export const lap = (log, i) => log[i].t - (i ? log[i - 1].t : 0), gap = (rec, i, t) => (rec && rec.sp && rec.sp[i] ? t - rec.sp[i] : null);
export const gapText = d => { if (d == null) return ''; const s = Math.round(Math.abs(d) / 60), v = s >= 60 ? `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒` : `${s}秒`; return s ? `記録より ${v}${d < 0 ? '早い' : '遅い'}` : '記録とならんだ'; };
// 記録: sp = 最短のときの、間ごとの通しの時間。n = いちばん遠くまで越えた数、t = 通しきった最短のコマ数、h = そのときの傷
export function rushRecord(sv, oni, n, t, h, log = []) { const R = (sv.rush ||= {}), q = (R[oni ? 'oni' : 'std'] ||= { n: 0 }), best = n >= RUSH.length && (!q.t || t < q.t); q.n = Math.max(q.n, n); if (best) { q.t = t; q.h = h; if (log.length === RUSH.length) q.sp = log.map(o => o.t); } return best; }
export const rushDone = (sv, oni) => (((sv.rush || {})[oni ? 'oni' : 'std'] || {}).n || 0) >= RUSH.length;
