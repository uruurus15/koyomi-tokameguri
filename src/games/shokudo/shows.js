// shows.js — 夜の店の見せ場。客筋ごとに一度だけ起こる（DOM 非依存）。s.ev は calendar.js の NIGHTS の鍵
// at: 店の何割で起こるか / n: 続くコマ数 / mix: 客の種類の割合の上書き
export const SHOWS = {
  ame:     { at: 0.34, n: 600, mix: {} },
  kodomo:  { at: 0.3, n: 420, mix: { kid: 0.42, kidWait: 0.9 } },
  daiku:   { at: 0.24, n: 1080, mix: { group: 0.24 } },
  tsukimi: { at: 0.4, n: 840, mix: {} },
  yama:    { at: 0.2, n: 200, mix: { group: 0.16 } },
  matsuri: { at: 0.68, n: 1080, mix: { kid: 0.2, group: 0.14 } },
  tabi:    { at: 0.3, n: 240, mix: { tsuu: 0.4 } },
};
export const DAIKU_HEAT = 2, TAIKO_K = 0.5, GIFT_N = 2, GIFT_PTS = 30;
export const mixOf = s => (s.ev && SHOWS[s.ev] ? SHOWS[s.ev].mix : {});
export const showOn = (s, ev) => !!s.show && s.show.t > 0 && s.ev === ev;
// el: 店の進み（0〜1）。order(id): 旅の食通の注文を入れる。入れられなければ false で、次のコマにまた試す
export function showStep(s, el, { fx, snd, order }) {
  const S = SHOWS[s.ev]; if (!S) return;
  if (s.show && s.show.t > 0) { s.show.t--; if (s.ev === 'matsuri' && s.show.t % 36 === 0) snd('taiko'); if (s.show.t === 0) fx('showEnd', { ev: s.ev }); return; }
  if (s.show || el < S.at) return;
  const o = { ev: s.ev };
  if (s.ev === 'ame') { s.outT = S.n; s.outDone = true; fx('outage', { on: true, bolt: true }); snd('kaminari'); }
  else if (s.ev === 'kodomo') { s.catAt = [el]; }
  else if (s.ev === 'yama') { const L = s.gifts || [], k = L.length ? L[(s.seedTag >>> 0) % L.length] : null; if (k) { s.stock[k] = (s.stock[k] || 0) + GIFT_N; o.k = k; o.n = GIFT_N; } else { s.score += GIFT_PTS; o.pts = GIFT_PTS; } }
  else if (s.ev === 'tabi') { if (!order()) return; }
  s.show = { t: S.n, n: S.n, k: o.k }; fx('show', o); if (s.ev !== 'ame') snd(s.ev === 'matsuri' ? 'taiko' : 'vip');
}
