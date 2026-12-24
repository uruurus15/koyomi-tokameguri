// foods.js — 食材・料理・蔵・弁当・店の格・満願の決まり（DOM 非依存・純粋）
import { PLACES, PLACE_KEYS, stageCount, fruitTotal, litCount, FRUIT_AT, fruitId } from './days.js';

// chop 切る / cook 火にかける道具 / soup 切ってから鍋で汁に / raw そのまま皿へ
// from: 里は蔵に尽きない。ほかは、その場所でしか採れない。rare = 段ごとに一つ隠れている幻の食材
export const FOODS = {
  rice:     { name: '米', from: 'sato', cook: 'pot' },
  nori:     { name: 'のり', from: 'sato', raw: true },
  tofu:     { name: '豆腐', from: 'sato', chop: true, soup: true },
  onion:    { name: 'ねぎ', from: 'sato', chop: true },
  egg:      { name: '卵', from: 'sato', cook: 'pan' },
  kinoko:   { name: 'ひかり茸', from: 'koudou', cook: 'pan', col: '#7ce8dc' },
  iwana:    { name: '地底魚', from: 'koudou', cook: 'pan', col: '#a8c8f0' },
  takenoko: { name: 'たけのこ', from: 'kairou', cook: 'pot', col: '#d8b070' },
  sansai:   { name: '山菜', from: 'kairou', cook: 'fry', col: '#8cc45c' },
  aona:     { name: '青菜', from: 'niwa', chop: true, col: '#6cd05c' },
  mitsu:    { name: '花の蜜', from: 'niwa', raw: true, col: '#ffc040' },
  daikon:   { name: '大根', from: 'horiba', cook: 'pot', col: '#f4f0e0' },
  yamaimo:  { name: '山芋', from: 'horiba', chop: true, col: '#c89c70' },
  shio:     { name: '水晶塩', from: 'koudou', raw: true, rare: true, col: '#b8f0ff' },
  kurumi:   { name: '天狗ぐるみ', from: 'kairou', chop: true, rare: true, col: '#e08a50' },
  uri:      { name: '月見うり', from: 'niwa', chop: true, rare: true, col: '#ffe890' },
  renkon:   { name: '黄金れんこん', from: 'horiba', cook: 'fry', rare: true, col: '#ffd050' },
};
export const STAPLES = Object.keys(FOODS).filter(k => FOODS[k].from === 'sato');
export const GATHER = Object.keys(FOODS).filter(k => FOODS[k].from !== 'sato');
export const PLACE_FOOD = {}; for (const k of GATHER) { const F = FOODS[k], P = PLACE_FOOD[F.from] ||= { common: [], rare: null }; if (F.rare) P.rare = k; else P.common.push(k); }
export const STOCK_MAX = 20, RARE_MAX = 6;

// 料理。pow = 弁当にしたとき明日だけ増える実の種類。kind: 里 / 一 一か所 / 二 二か所 / 幻
const D = (name, parts, value, pow, say) => ({ name, parts, value, pow, say });
export const DISHES = {
  onigiri:  D('おむすび', ['rice:cook', 'nori:raw'], 20, 'ki', '海苔を巻くだけ。だからこそ、米の炊き加減。'),
  tamago:   D('卵焼き', ['egg:cook'], 18, 'inochi', '里の朝は、これがないと始まらない。'),
  yakko:    D('冷奴', ['tofu:chop', 'onion:chop'], 26, 'ashi', 'ねぎをたっぷりのせて。'),
  miso:     D('豆腐の味噌汁', ['tofu:soup', 'onion:chop'], 30, 'inochi', '湯気の向こうに、みんなの顔。'),
  tamadon:  D('玉子丼', ['rice:cook', 'egg:cook', 'onion:chop'], 42, 'chikara', 'かきこむのが作法。'),
  yakikinoko: D('ひかり茸の網焼き', ['kinoko:cook'], 24, 'ki', '焼いてもまだ、ほんのり光っている。'),
  shioyaki: D('地底魚の塩焼き', ['iwana:cook'], 24, 'chikara', '光を知らない魚は、身がまっしろ。'),
  kinokomeshi: D('ひかり茸ごはん', ['rice:cook', 'kinoko:cook'], 44, 'ki', '灯りを消して食べるのが通。'),
  sansaiten: D('山菜の天ぷら', ['sansai:cook'], 24, 'ashi', 'ほろ苦さは、山の目ざまし。'),
  takemeshi: D('たけのこごはん', ['rice:cook', 'takenoko:cook'], 44, 'chikara', '竹林のじいさまの大好物。'),
  wakatake: D('若竹の椀', ['takenoko:cook', 'tofu:soup'], 48, 'inochi', 'やわらかな先のほうだけを使う。'),
  ohitashi: D('青菜のおひたし', ['aona:chop'], 20, 'inochi', '露の残るうちに摘んだ葉で。'),
  shiraae:  D('青菜の白和え', ['aona:chop', 'tofu:chop'], 40, 'ki', '豆腐をころもにして、ふんわりと。'),
  mitsudofu: D('花蜜豆腐', ['mitsu:raw', 'tofu:chop'], 34, 'ashi', 'ひんやり甘い、庭のおやつ。'),
  furofuki: D('ふろふき大根', ['daikon:cook'], 24, 'inochi', '土の中で、ゆっくり甘くなった。'),
  tororo:   D('とろろめし', ['rice:cook', 'yamaimo:chop'], 44, 'chikara', '穴掘りのあとは、これにかぎる。'),
  daikonjiru: D('大根の味噌汁', ['daikon:cook', 'tofu:soup'], 48, 'ki', '体の芯まで、ぽかぽか。'),
  yamaten:  D('山のかき揚げ盛り', ['kinoko:cook', 'sansai:cook'], 52, 'ashi', '坑道と竹林が、ひと皿で出会う。'),
  uonameshi: D('魚菜めし', ['rice:cook', 'iwana:cook', 'aona:chop'], 66, 'chikara', '白い身に、青い菜っぱ。'),
  uodaikon: D('底魚大根', ['iwana:cook', 'daikon:cook'], 54, 'inochi', '深いところのもの同士は、よく合う。'),
  wakanani: D('若菜煮', ['takenoko:cook', 'aona:chop'], 50, 'ashi', '春をそのまま鍋に入れたよう。'),
  oden:     D('里のおでん', ['takenoko:cook', 'daikon:cook', 'tofu:chop'], 68, 'inochi', '夜の店の、いちばん人気。'),
  mitsuimo: D('蜜かけ山芋', ['yamaimo:chop', 'mitsu:raw'], 46, 'ki', 'しゃきしゃき、とろり。'),
  shiomusubi: D('水晶塩の魚むすび', ['rice:cook', 'iwana:cook', 'shio:raw'], 84, 'chikara', '星をまぶしたような、しょっぱさ。'),
  kurumidofu: D('天狗のくるみ豆腐', ['kurumi:chop', 'tofu:chop', 'sansai:cook'], 82, 'ashi', '食べれば空も飛べる、と天狗は言う。'),
  uriyose:  D('月見うりの蜜寄せ', ['uri:chop', 'mitsu:raw'], 72, 'ki', '器の中に、まるい月。'),
  hasami:   D('黄金れんこんのはさみ揚げ', ['renkon:cook', 'yamaimo:chop'], 76, 'inochi', '穴をのぞくと、先のことが見えるとか。'),
};
export const DISH_KEYS = Object.keys(DISHES);
for (const id of DISH_KEYS) { const q = DISHES[id], ks = q.parts.map(p => p.split(':')[0]), pl = [...new Set(ks.map(k => FOODS[k].from).filter(f => f !== 'sato'))]; q.foods = ks; q.places = pl; q.rare = ks.some(k => FOODS[k].rare); q.rank = q.rare ? 4 : pl.length > 1 ? 3 : pl.length ? 2 : 1; }
export const RANK = ['', '里の味', '一か所の味', '二か所の味', '幻の味'];
export const FEAST = ['shiomusubi', 'kurumidofu', 'uriyose', 'hasami', 'onigiri']; // 満願の膳

// ---------- 蔵 ----------
export const isStaple = k => FOODS[k].from === 'sato';
export const have = (sv, k) => (isStaple(k) ? Infinity : (sv.stock && sv.stock[k]) || 0);
export function gainFood(sv, k, n = 1) { if (isStaple(k)) return 0; const m = FOODS[k].rare ? RARE_MAX : STOCK_MAX, a = have(sv, k), b = Math.min(m, a + n); sv.stock[k] = b; sv.seen[k] = 1; return b - a; }
export const servings = (stock, id) => DISHES[id].foods.reduce((m, k) => Math.min(m, isStaple(k) ? Infinity : stock[k] || 0), Infinity);
export const known = (sv, id) => DISHES[id].foods.every(k => isStaple(k) || sv.seen[k]); // 食材を一度でも手にすれば、作り方がわかる
export const unserved = sv => DISH_KEYS.filter(id => !sv.dishes[id]);
export const kindsOf = menu => [...new Set(menu.flatMap(id => DISHES[id].foods))].filter(k => !isStaple(k));
export const MAX_KINDS = 8; // 台所に並べられる、里のほかの食材の種類

// 今夜のおすすめ: まだ出していない料理を先に、作れる数の多いものから
export function suggest(sv, n = 3, like = {}) {
  const L = DISH_KEYS.filter(id => known(sv, id) && servings(sv.stock, id) >= 1), v = id => (sv.dishes[id] ? 0 : 100) + Math.min(3, servings(sv.stock, id)) * 12 + DISHES[id].rank * 3 + (like[id] >= 9 ? 200 : like[id] ? 20 : 0); L.sort((a, b) => v(b) - v(a));
  const out = [], left = Object.assign({}, sv.stock); for (const id of L) { if (out.length >= n) break; if (servings(left, id) < 1 || kindsOf([...out, id]).length > MAX_KINDS) continue; out.push(id); for (const k of DISHES[id].foods) if (!isStaple(k)) left[k]--; } return out;
}

// ---------- 弁当（明日だけの力） ----------
export const BENTO_N = [0, 1, 2, 2, 3];
// hiru = 昼の食堂で出した料理。採ってきた食材の料理を一品出すごとに、その料理の実が +1（夜の店にはない見返り）
export const gathered = id => DISHES[id].rank > 1;
export const hiruPlus = served => Object.keys(served || {}).filter(id => served[id] > 0 && DISHES[id] && gathered(id));
export function bentoOf(id, hiru = null) { const b = { id, k: DISHES[id].pow, n: BENTO_N[DISHES[id].rank] }, L = hiruPlus(hiru); if (L.length) { b.x = {}; for (const q of L) b.x[DISHES[q].pow] = (b.x[DISHES[q].pow] || 0) + 1; } return b; }
export const bentoMi = b => { const o = { [b.k]: b.n }; for (const k in b.x || {}) o[k] = (o[k] || 0) + b.x[k]; return o; }; // 実の種類ごとの合計

// ---------- 夜の店のスキップ ----------
// 作ったことのある料理は、店に立たずに出せる。一品 2皿まで、食材は同じだけ使う。評判は店に立ったときの七割ほど
export const AUTO_MAX = 2, AUTO_K = 1.5;
export function autoServe(stock0, ids) {
  const stock = { ...stock0 }, dishes = {}; let score = 0; for (let i = 0; i < AUTO_MAX; i++) for (const id of ids) { if (servings(stock, id) < 1) continue; for (const k of DISHES[id].foods) if (!isStaple(k)) stock[k]--; dishes[id] = (dishes[id] || 0) + 1; score += Math.round(DISHES[id].value * AUTO_K); }
  return { stock, dishes, score, served: Object.values(dishes).reduce((a, b) => a + b, 0) };
}

// ---------- 店の格（出した料理の評判が積もると上がる。周をまたいで残る） ----------
export const SHOP_UP = [
  { id: 'knife', need: 400, name: 'よく切れる包丁', text: '切る速さ +25%' },
  { id: 'pot', need: 1000, name: '厚手の鍋', text: '火の通り +15%' },
  { id: 'slot', need: 1700, name: '大きな品書き', text: '夜の品書きが 4品に' },
  { id: 'zori', need: 2800, name: '軽い草履', text: '店での足 +10%' },
  { id: 'noren', need: 4200, name: '新しいのれん', text: '客の気長さ +15%' },
];
export const shopHas = (sv, id) => (sv.rep || 0) >= SHOP_UP.find(q => q.id === id).need;
export const menuMax = (sv, day) => (day ? 5 : shopHas(sv, 'slot') ? 4 : 3);
export const shopEff = (sv, e) => Object.assign({}, e, { chop: e.chop * (shopHas(sv, 'knife') ? 1.25 : 1), heat: e.heat * (shopHas(sv, 'pot') ? 1.15 : 1), spd: e.spd * (shopHas(sv, 'zori') ? 1.1 : 1), wait: e.wait * (shopHas(sv, 'noren') ? 1.15 : 1) });

// ---------- 満願 ----------
export const SECRETS = PLACE_KEYS.filter(p => PLACE_FOOD[p]).flatMap(p => PLACES[p].stages.map((_, i) => p + i)); // 段ごとに一つ
export const secretId = (p, st) => p + st;
export const SECRET_HINT = { koudou: '坑道の奥で、{金の蛍}が光っている。逃げきられる前に斬る', kairou: '{石灯籠}に火をともして歩くと、木の実がはぜる音がする', niwa: '「舞」がたまったら、庭の{しるしの花}のそばで舞うと、月のにおいがする', horiba: '岩にとざされた{水の部屋}がある。花火玉で岩をくずす' };
// 実のうわさ（段ごと・実の番号ごと）。一度越えた段の、まだ拾っていない実だけに出す。tests/hints.mjs が、本当にそこで出るかを確かめる
const KD = ['入ってしばらく行った{高い所}で光っている', '奥の{高い所}で光っている。空蹴りがあると楽に届く', '{ひびの入った岩}のうしろの小部屋。斬れば崩れる'], NW = ['葉のゆれる{茂み}を、何度か斬る', '{四つ目の波}にまぎれて来る金色のチョウを落とす', '五つ目の波を越えるまで、社に{一匹も入れない}'], HB = ['一の鈴より少し下、{反対がわ}の端の小部屋', '二の鈴より少し下、{反対がわ}の端の小部屋', '三の鈴より下、{同じがわ}の端の小部屋'];
export const FRUIT_HINT = { shokudo: [['{朝の膳}に来るお供えの客に、待たせず出す', '{昼の膳}に来るお供えの客に、待たせず出す', '{宵の膳}に来るお供えの客に、待たせず出す']], kairou: [['{二の間}をしずめると落ちている', '{四の間}をしずめると落ちている', '{参道の主}をしずめると落ちている'], ['墓所の{二の間}をしずめると落ちている', '本殿の{六の間}をしずめると落ちている', '{本殿の宮司}をしずめると落ちている']], koudou: [KD, KD, [KD[0], KD[1], '天井ぎわの隠し部屋。{細い縦穴}か、ひびの岩の奥']], niwa: [NW, NW], horiba: [HB, HB] };
export const fruitLeft = (sv, p, st) => FRUIT_AT[p][st].map((k, i) => ({ k, i, say: FRUIT_HINT[p][st][i] })).filter(q => !sv.fruits[fruitId(p, st, q.i)]);
// 四か所の「かご」。拾うと知らせ（food）を出し、蔵へ入るのは一日の終わり
export function bag(s, k, n, x, y) { s.basket[k] = (s.basket[k] || 0) + n; s.fx.push({ t: 'food', k, n, x, y, rare: !!FOODS[k].rare }); }
export const stockAdd = (sv, got) => { const out = {}; for (const k in got) { const n = gainFood(sv, k, got[k]); if (n) out[k] = n; } return out; };
// 満願の膳に足りない食材（みなそろって、まだこしらえていないとき）
export const feastLack = sv => (sv.feast || sv.full || !completion(sv).full ? [] : [...new Set(FEAST.flatMap(id => DISHES[id].foods))].filter(k => !(sv.stock[k] > 0) && FOODS[k].from !== 'sato'));
// 場所（段）ごとに、完全踏破までに残っている物の数
export function leftAt(sv, p, st = null) {
  let fruits = 0, secrets = 0; PLACES[p].stages.forEach((_, i) => { if (st !== null && i !== st) return; fruits += FRUIT_AT[p][i].filter((k, j) => !sv.fruits[fruitId(p, i, j)]).length; if (PLACE_FOOD[p] && !(sv.secrets || {})[secretId(p, i)]) secrets++; });
  const dishes = p === 'shokudo' ? unserved(sv).length : 0; return { fruits, secrets, dishes, n: fruits + secrets + dishes };
}
// 結びのあとの道しるべ: 完全踏破までに、つぎはどこへ行くか（採る四か所 → 足りない食材 → 店 → 満願の膳は奥の院）
export function nextLeft(sv) {
  if (sv.full) return null; const from = L => { const k = L.find(q => !(sv.stock[q] > 0) && FOODS[q].from !== 'sato'); return k ? FOODS[k].from : null; };
  if (sv.feast || completion(sv).full) return from(sv.feast ? [] : FEAST.flatMap(id => DISHES[id].foods)) || 'okunoin';
  const p = ['koudou', 'kairou', 'niwa', 'horiba'].find(q => leftAt(sv, q).n); if (p) return p; const L = unserved(sv);
  return L.length && L.every(id => servings(sv.stock, id) < 1) ? from(DISHES[L[0]].foods) || 'shokudo' : 'shokudo';
}
export function completion(sv) {
  const has = (o, L) => L.filter(k => o && o[k]).length, q = { lamps: [litCount(sv), PLACE_KEYS.length], fruits: [Object.keys(sv.fruits).length, fruitTotal()], dishes: [has(sv.dishes, DISH_KEYS), DISH_KEYS.length], secrets: [has(sv.secrets, SECRETS), SECRETS.length] };
  q.got = q.fruits[0] + q.dishes[0] + q.secrets[0]; q.total = q.fruits[1] + q.dishes[1] + q.secrets[1]; q.full = q.got === q.total; return q; // full = 満願の膳がこしらえられる
}
void stageCount;
