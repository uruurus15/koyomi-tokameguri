// calendar.js — 日替わり。夜の店の客筋と、里の「今日の吉方」（DOM 非依存・純粋。同じ暦なら同じ日になる）
import { DISHES, DISH_KEYS } from './foods.js';
import { PLACE_KEYS, missing, isFinal } from './days.js';

const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const has = (id, ...q) => DISHES[id].parts.some(p => q.includes(p));
const soup = id => has(id, 'tofu:soup') || id === 'oden' || id === 'furofuki' || id === 'wakanani';
// like(料理, 保存) = 今夜とくに喜ばれる料理。評判が k 倍になる。wait 客の気長さ / gap 注文の間
export const NIGHTS = {
  shizuka: { name: '静かな夜', say: 'いつもの顔ぶれ。落ちついて出せる。', k: 1 },
  ame:     { name: '雨の夜', say: '客足はまばら。冷えた体に、{汁もの}がしみる。', cue: '途中で雷が鳴る。明かりが落ちても、あわてずに', k: 1.5, wait: 1.15, gap: 1.2, like: id => soup(id) },
  kodomo:  { name: '子どもの寄り合い', say: '里の子がそろってやって来る。{玉子と、甘いもの}に目がない。', cue: 'のら猫も、ついてくるらしい', k: 1.5, like: id => has(id, 'egg:cook', 'mitsu:raw') },
  daiku:   { name: '大工の打ち上げ', say: '腹をすかせた大工たち。{米の飯}がよく出る。', cue: '途中で棟梁が火を見てくれる。こんろを使う品が得', k: 1.5, gap: 0.9, like: id => has(id, 'rice:cook') },
  tsukimi: { name: '月見の夜', say: '縁側で月をながめる客。{白くてまるい豆腐}が似合う。', cue: '月が出たら、みんなしばらく待ってくれる', k: 1.5, like: id => has(id, 'tofu:chop', 'uri:chop') },
  yama:    { name: '山の衆の集い', say: '山から下りてきた一団。{焼きもの・揚げもの}と聞いて、そわそわ。', cue: '食材の差し入れがある。もらった食材の品は、しばらく点が1.2倍', k: 1.5, like: id => has(id, 'kinoko:cook', 'iwana:cook', 'sansai:cook', 'renkon:cook') && !has(id, 'rice:cook') },
  matsuri: { name: '祭り囃子の夜', say: '通りがにぎわい、客がつぎつぎに来る。{どの料理も}よく出る。', cue: '太鼓がなんどか来る。しめの太鼓の前に客がつめかけ、点は2倍', k: 1.25, gap: 0.8, like: () => true },
  tabi:    { name: '食べ歩きの旅人', say: '諸国をめぐる食通が立ち寄る。{まだ出していない料理}を喜ぶ。', cue: '名のある食通も来る。絶品を用意しておこう', k: 2, like: (id, sv) => !sv.dishes[id] },
};
export const NIGHT_KEYS = Object.keys(NIGHTS);
// はじめての夜は静か。あとは七つの客筋を一巡ずつ切りまぜて回す（八日目までは毎晩ちがう夜）。巡りの変わり目でも、二夜つづけて・一夜おいて同じにはならない
function round(salt, loop, b) {
  const L = NIGHT_KEYS.slice(1); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(hash(salt, loop, b * 16 + i + 1) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  if (b > 0) { const [y, z] = round(salt, loop, b - 1).slice(-2); while (L[0] === y || L[0] === z || L[1] === z) L.push(L.shift()); } return L;
}
export function nightOf(sv, day = sv.eve ? sv.eve.day : sv.day) {
  if (sv.loop === 1 && day === 1) return 'shizuka'; const n = isFinal(sv) && !sv.eve ? 11 + (sv.rep || 0) % 40 : day, i = n - (sv.loop === 1 ? 2 : 1), W = NIGHT_KEYS.length - 1; return round(sv.salt || 0, sv.loop, Math.floor(i / W))[i % W];
}
export const likes = (n, sv) => { const N = NIGHTS[n], o = {}; if (N && N.like) for (const id of DISH_KEYS) if (N.like(id, sv)) o[id] = N.k; return o; };

// 今日の吉方: まだ灯のともっていない、いま入れる場所から一つ。そこで採れるふつうの食材が、二つに一つおまけになる
export function luckyOf(sv) {
  if (isFinal(sv) || (sv.loop === 1 && sv.day < 3)) return null; const L = PLACE_KEYS.filter(p => p !== 'shokudo' && !sv.lit[p] && !missing(sv, p).length); if (L.length < 2) return null;
  return L[Math.floor(hash(sv.salt || 0, sv.loop + 50, sv.day) * L.length)];
}
