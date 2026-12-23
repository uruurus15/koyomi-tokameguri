// shows.js — 夜の店の見せ場。客筋ごとに一度だけ起こる（祭り囃子の太鼓だけは三度）（DOM 非依存）。s.ev は calendar.js の NIGHTS の鍵
// at: 店の何割で起こるか / n: 続くコマ数 / mix: 客の種類の割合の上書き
export const SHOWS = {
  ame:     { at: 0.34, n: 600, mix: {} },
  kodomo:  { at: 0.3, n: 420, mix: { kid: 0.42, kidWait: 0.9 } },
  daiku:   { at: 0.24, n: 1080, mix: { group: 0.24 } },
  tsukimi: { at: 0.4, n: 840, mix: {} },
  yama:    { at: 0.2, n: 2100, mix: { group: 0.16 } },
  matsuri: { at: 0.18, n: 540, mix: { kid: 0.2, group: 0.14 } },
  tabi:    { at: 0.16, n: 240, mix: { tsuu: 0.4 } },
};
export const DAIKU_HEAT = 2, TAIKO = [[0.18, 540, 0.3], [0.44, 660, 0.5], [0.68, 1080, 1]], SOON = 0.085, YAMA_K = 0.2, GIFT_N = 2, GIFT_PTS = 30;
export const mixOf = s => (s.ev && SHOWS[s.ev] ? SHOWS[s.ev].mix : {});
// 祭り囃子の夜だけ、太鼓が三度来る。[店の何割で, 続くコマ数, 点の上乗せ]。しめの前に客がまとまって来る
export const taikoK = s => (showOn(s, 'matsuri') ? TAIKO[s.show.w][2] : 0);
// ひと晩に出せる皿数の上乗せ: しめの太鼓の前から、どの品も一皿おかわり。差し入れの食材を使う品は、もらった分だけ
export const extraOf = (s, foods) => (s.ev === 'matsuri' && s.soon === 2 ? 1 : s.ev === 'yama' && s.show && s.show.k && foods.includes(s.show.k) ? GIFT_N : 0);
export const yamaK = (s, foods) => (showOn(s, 'yama') && s.show.k && foods.includes(s.show.k) ? YAMA_K : 0);
export const showOn = (s, ev) => !!s.show && s.show.t > 0 && s.ev === ev;
// el: 店の進み（0〜1）。order(id): 旅の食通の注文を入れる。入れられなければ false で、次のコマにまた試す
export function showStep(s, el, { fx, snd, order, crowd }) {
  const S = SHOWS[s.ev]; if (!S) return;
  if (s.early) { if (--s.early === 0) { s.show = { t: TAIKO[2][1], n: TAIKO[2][1], w: 2 }; fx('show', { ev: s.ev, w: 2 }); snd('taiko'); } return; } // 売り切れそうなときは、しめの太鼓を早めて鳴らす
  if (s.show && s.show.t > 0) { s.show.t--; if (s.ev === 'matsuri' && s.show.t % 36 === 0) snd('taiko'); if (s.show.t === 0) fx('showEnd', { ev: s.ev }); return; }
  if (s.ev === 'matsuri') { const w = s.show ? s.show.w + 1 : 0, Q = TAIKO[w]; if (!Q) return; if (el < Q[0]) { if (w && s.soon !== w && el > Q[0] - SOON) { s.soon = w; fx('showSoon', { ev: s.ev, w }); snd('taiko'); crowd(3); } return; } s.show = { t: Q[1], n: Q[1], w }; fx('show', { ev: s.ev, w }); snd('taiko'); return; }
  if (s.show || el < S.at) return;
  const o = { ev: s.ev };
  if (s.ev === 'ame') { s.outT = S.n; s.outDone = true; fx('outage', { on: true, bolt: true }); snd('kaminari'); }
  else if (s.ev === 'kodomo') { s.catAt = [el]; }
  else if (s.ev === 'yama') { const L = s.gifts || [], k = L.length ? L[(s.seedTag >>> 0) % L.length] : null; if (k) { s.stock[k] = (s.stock[k] || 0) + GIFT_N; o.k = k; o.n = GIFT_N; } else { s.score += GIFT_PTS; o.pts = GIFT_PTS; } }
  else if (s.ev === 'tabi') { const r = order(); if (!r) return; o.haya = r === 2; }
  s.show = { t: S.n, n: S.n, k: o.k }; if (o.k) crowd(3, o.k); fx('show', o); if (s.ev !== 'ame') snd('vip');
}
