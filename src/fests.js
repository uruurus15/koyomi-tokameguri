// fests.js — ごほうびの時間（五つの場所）の記録と花まる（DOM 非依存）。sv.festBest[場所+段] に、いちばん多く集めた数
import { PLACES, PLACE_KEYS, stageCount } from './days.js';
import { FEST_GOALS as G } from './festgoals.js';
export const FESTS = {
  shokudo: { name: 'おひねりの時間', short: 'おひねり', got: '受けとったおひねり', goals: G.shokudo }, kairou: { name: '提灯まつり', got: '提灯まつりではじけた提灯', goals: G.kairou },
  niwa: { name: '蛍の宴', got: '蛍の宴で集めた光', goals: G.niwa }, horiba: { name: '鐘の余韻', got: '鐘の余韻で掘った石', goals: G.horiba }, koudou: { name: '灯のぼり', got: '灯のぼりで集めた灯', goals: G.koudou },
};
export const festStars = (p, n) => FESTS[p].goals.filter(q => n >= q).length; // 花まる 0〜3
export const festBest = (sv, p, st) => (sv.festBest || {})[p + st] || 0;
export const FEST_MAX = PLACE_KEYS.reduce((a, p) => a + stageCount(p) * 3, 0), FEST_NEED = 25;
export const festTotal = sv => PLACE_KEYS.reduce((a, p) => { for (let i = 0; i < stageCount(p); i++) a += festStars(p, festBest(sv, p, i)); return a; }, 0);
export const hana = n => `<span class="hana">${'❀'.repeat(n)}<i>${'❀'.repeat(3 - n)}</i></span>`;
export function festPage(sv) {
  const K = ['一', '二', '三'];
  return `<h3>ごほうびの時間　<small>花まる ${festTotal(sv)} / ${FEST_MAX}</small></h3><div class="mgrid">${PLACE_KEYS.map(p => { const F = FESTS[p], n = stageCount(p); return `<div class="mrow"><b>${F.short || F.name}<small>${PLACES[p].name}</small></b><div>${Array.from({ length: n }, (_, i) => { const b = festBest(sv, p, i); return `<p>${n > 1 ? K[i] + 'の段　' : ''}${b ? `<b>${b}</b>　${hana(festStars(p, b))}` : 'まだ'}</p>`; }).join('')}</div></div>`; }).join('')}<div class="mrow"><b>花まる<small>数え方</small></b><div><p>決まった数に届くごとに一つ。${FEST_NEED}こで花火の衣がひらく。</p></div></div></div>`;
}
