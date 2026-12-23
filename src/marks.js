// marks.js — 腕だめし（段ごとに三つの印）と、鬼の段、衣。どれも十日めぐりの進み具合には関わらない
// val(M, tally) = いまの数。cap は「n 以下で越える」、need は「n 以上」。tally = { hurts, f }（main の host が数える）
// 目安は tests/marks.mjs の実測から。早さは、初めてだと届きにくく（0〜5割）、育って戻ると届く（5割〜）ところ。守りは二〜五割、技は狙えば届くところに置く
import { BOSS_KEYS } from './foes.js';
import { kinCount, KIN_NEED } from './kinin.js';
import { foeCount } from './album.js';
import { kaoDone } from './kao.js';
import { festTotal, FEST_NEED } from './fests.js';
import { allHearts } from './najimi.js';
import { rushDone } from './rush.js';
import { sightCount, SIGHT_N, uraCount, URA } from './sights.js';

const S = f => M => f(M.s) || 0, sec = (M, t) => Math.round(t.f / 60), mmss = n => (n >= 60 ? `${Math.floor(n / 60)}分` : '') + (n % 60 ? `${n % 60}秒` : '');
const hurt = n => ({ k: 'mamori', t: n ? `受けた傷を${n}つまでに` : '傷ひとつ受けずに', cap: n, u: 'つ', val: (M, t) => t.hurts });
const time = s => ({ k: 'hayasa', t: `${mmss(s)}以内に越える`, cap: s, u: '秒', val: sec });
const waza = (t, need, f, how) => ({ k: 'waza', t, need, how, u: '', val: S(f) });
// 奥義: 新しい技を使いこなす四つめの印。三つの印とは別に数え、狐火の衣だけがひらく
const ougi = (t, need, f, how) => ({ k: 'ougi', t, need, how, u: '', val: typeof f === 'function' ? S(f) : f.val });
const rings = ougi('輪くぐりを二つともやりきる', 2, s => s.ringDone, '青い輪をくぐると、先の輪に火がともる。消える前に順にぜんぶ');
const lamp = { k: 'mamori', t: '灯を一度もかじらせずに', cap: 0, u: '回', val: M => M.s.leaks || 0 };
export const MARKS = {
  shokudo0: [{ k: 'mamori', t: '客をひとりも帰さず、火も出さずに', cap: 0, u: '回', val: M => M.tally().missed + M.tally().fires }, { k: 'hayasa', t: '評判を950まで集める', need: 950, u: '', val: M => M.tally().score }, { k: 'waza', t: '間をあけず5皿つづけて出す', need: 5, u: '皿', val: M => M.tally().streak, how: '先に下ごしらえをためておくと、続けて出せる' }],
  kairou0: [hurt(3), time(65), waza('見切りを4回きめる', 4, s => s.mikiris, '当たるすれすれで身をかわすと「見切り」。しばらく与える傷が増える')],
  kairou1: [hurt(4), time(115), waza('火の壺を2つはぜさせる', 2, s => s.fireJars, '「火」と書かれた赤い壺を斬ると、まわりの妖を巻きこんではぜる')],
  koudou0: [hurt(1), time(65), waza('連撃を10つなぐ', 10, s => s.bestChain, '傷を受けずに続けて当てると連撃。間があくと途切れる')],
  koudou1: [hurt(5), time(85), waza('地ならしを10回当てる', 10, s => s.quakeHits, '空中で 下＋{S} の急降下。着地の揺れが、まわりの敵にとどく')],
  koudou2: [hurt(4), time(85), waza('灯火を8回当てる', 8, s => s.toukaHits, '灯をためきって放つ「灯火」は、見えている敵ぜんぶにとどく')],
  niwa0: [lamp, time(130), waza('続けて8匹追い払う', 8, s => s.bestMulti, '番人が弱らせた列を、薙ぎ払いで一度に')],
  niwa1: [lamp, time(220), waza('続けて8匹追い払う', 8, s => s.bestMulti, '舞の雨は庭じゅうにとどく。虫がかたまったときに')],
  horiba0: [hurt(3), time(65), waza('花火玉を鐘に3回当てる', 3, s => s.bombHits, '光る割れ目に当てると、いっぺんに割れる。鐘の間まで取っておく')],
  horiba1: [hurt(6), time(90), waza('無心に3回なる', 3, s => s.zens, '掘りつづけて熱がたまったら {B}。しばらく掘るのが速くなる')],
  final0: [hurt(7), time(130), waza('見切りを5回きめる', 5, s => s.mikiris, '当たるすれすれで身をかわすと「見切り」')],
};
for (const [k, q] of Object.entries({
  shokudo0: ougi('鍋ふりの火柱を5回立てる', 5, { val: M => M.tally().furi }, '火が通った品の前で {B}。輪が金になる拍子に、続けて三度'),
  kairou0: ougi('弾を20返す', 20, s => s.returns, '飛んでくる弾を斬ると、狐火になって妖へ返る'),
  kairou1: ougi('九尾の舞を3回舞う', 3, s => s.nines, '祓う・見切る・返すで尾がともる。九つで {Q}'),
  koudou0: rings, koudou1: rings, koudou2: rings,
  niwa0: ougi('番人をひとり開花させる', 1, s => s.blooms, '三段目まで育てた番人を、もう一度育てる'),
  niwa1: ougi('番人をふたり開花させる', 2, s => s.blooms, '開花は一種につきひとり。ちがう番人を二種'),
  horiba0: ougi('暴れトロッコひと乗りで宝を15', 15, s => s.bestCart, 'トロッコに乗ったら左右で舵をとり、鉱脈の濃いほうへ'),
  horiba1: ougi('暴れトロッコひと乗りで宝を15', 15, s => s.bestCart, 'トロッコに乗ったら左右で舵をとり、鉱脈の濃いほうへ'),
  final0: { k: 'ougi', t: '結びの狐火を5秒で押しきる', cap: 5, u: '秒', how: '最後の押し合いは、斬るキーの連打で', val: M => (M.s.clashF ? M.s.clashF / 60 : 99) },
})) MARKS[k].push(q);
export const markState = (q, M, t) => (q.cap !== undefined ? q.val(M, t) <= q.cap : q.val(M, t) >= q.need);
export const MARK_KEYS = Object.keys(MARKS), MARK_TOTAL = MARK_KEYS.length * 3, KIND = { mamori: '守', hayasa: '早', waza: '技', ougi: '奥' };
export const markKey = (place, st, final) => (final ? 'final0' : place + st);
export const hasMark = (sv, key, i) => !!((sv.marks || {})[key] || {})[i];
export const markCount = sv => MARK_KEYS.reduce((a, k) => a + [0, 1, 2].filter(i => hasMark(sv, k, i)).length, 0);
export const ougiCount = sv => MARK_KEYS.filter(k => hasMark(sv, k, 3)).length;
export const oniCount = sv => MARK_KEYS.filter(k => (sv.oni || {})[k]).length;
// 越えたときに印を書き足す。返り値は新しくついた印の番号
export function gainMarks(sv, key, M, tally) {
  const L = MARKS[key], q = ((sv.marks ||= {})[key] ||= {}), out = []; if (!L) return out;
  L.forEach((m, i) => { if (!q[i] && markState(m, M, tally)) { q[i] = 1; out.push(i); } }); return out;
}

// ---------- 衣（色ちがい）。印や鬼の段の数でひらく。形も顔もそのまま ----------
export const WEARS = {
  aka: { name: '緋の衣', need: () => true, how: 'はじめから', c: null },
  ai: { name: '藍の衣', need: sv => markCount(sv) >= 5, how: '腕だめしの印 5', c: { red: '#3f6fd8', redL: '#6fa4ff', redD: '#2a4aa4', redDD: '#182a68', lnRed: '#101c4a', obi: '#8a3a4a', obiL: '#c06070', obiD: '#5a2030' } },
  waka: { name: '若葉の衣', need: sv => markCount(sv) >= 11, how: '腕だめしの印 11', c: { red: '#3f9e58', redL: '#74cf7c', redD: '#26703e', redDD: '#154428', lnRed: '#0e2e1c', obi: '#8a5a2a', obiL: '#c08a48', obiD: '#5a3616' } },
  fuji: { name: '藤の衣', need: sv => markCount(sv) >= 18, how: '腕だめしの印 18', c: { red: '#9a5fd0', redL: '#c795f2', redD: '#6c3aa4', redDD: '#40206c', lnRed: '#2a1248', obi: '#3a5a8a', obiL: '#6488bc', obiD: '#22385c' } },
  sakura: { name: '桜の衣', need: sv => markCount(sv) >= 25, how: '腕だめしの印 25', c: { red: '#f07aa0', redL: '#ffaec4', redD: '#c84f7c', redDD: '#8a2c54', lnRed: '#6a1c40', obi: '#4a7a5a', obiL: '#78aa84', obiD: '#2c5038' } },
  yuki: { name: '白銀の衣', need: sv => oniCount(sv) >= 6, how: '鬼の段を6つ越える', c: { red: '#b4c4e6', redL: '#e6eeff', redD: '#8496c4', redDD: '#53628e', lnRed: '#36426a', obi: '#2f4c8c', obiL: '#5a7cc4', obiD: '#1c2e5a' } },
  sumi: { name: '墨の衣', need: sv => sv.wear === 'sumi' || foeCount(sv) >= BOSS_KEYS.length, how: 'もののけ帖の主をみなしずめる', c: { red: '#454a62', redL: '#727a98', redD: '#2c3046', redDD: '#181a2a', lnRed: '#0c0e1a', obi: '#a8322c', obiL: '#d85a48', obiD: '#701c1a' } },
  yuge: { name: '湯気の衣', need: sv => allHearts(sv), how: '里の五人と、いちばんのなじみになる', c: { red: '#e88a4a', redL: '#ffc48a', redD: '#b85e2a', redDD: '#743414', lnRed: '#52200a', obi: '#2f7a78', obiL: '#5cb4ac', obiD: '#1a4a4a' } },
  kitsunebi: { name: '狐火の衣', need: sv => ougiCount(sv) >= MARK_KEYS.length, how: '奥義の印をすべて', c: { red: '#1f8fa8', redL: '#6fe0ea', redD: '#14607c', redDD: '#0c3850', lnRed: '#082638', obi: '#f08a2c', obiL: '#ffc070', obiD: '#a4501a' } },
  tabi: { name: '旅路の衣', need: sv => sightCount(sv) >= SIGHT_N, how: '名所帖の二十四景をすべて', c: { red: '#a87c4c', redL: '#e0b880', redD: '#7c5630', redDD: '#4c321c', lnRed: '#342010', obi: '#2f6a5c', obiL: '#5ca890', obiD: '#1a4038' } },
  hisui: { name: '翡翠の衣', need: sv => uraCount(sv) >= 8, how: '名所帖の裏十六景を八つ', c: { red: '#1f9a92', redL: '#62d6c4', redD: '#126a6c', redDD: '#0a4448', lnRed: '#06282e', obi: '#e8c25a', obiL: '#ffe69a', obiD: '#9a7424' } },
  akatsuki: { name: '朝焼けの衣', need: sv => rushDone(sv), how: '主めぐりを通しきる', c: { red: '#e8604a', redL: '#ffb07a', redD: '#b03a48', redDD: '#6c1e3c', lnRed: '#48122c', obi: '#5a4a9c', obiL: '#8f7fd0', obiD: '#362a68' } },
  hotaru: { name: '蛍の衣', need: sv => ((sv.endless || {}).niwa || 0) >= 19, how: '終わらない夜で「名人」', c: { red: '#2c5a5e', redL: '#5e9a90', redD: '#1c3e46', redDD: '#10252e', lnRed: '#081820', obi: '#b8d83c', obiL: '#e8ff8a', obiD: '#748c1c' } },
  azuki: { name: '小豆の衣', need: sv => ((sv.endless || {}).shokudo || 0) >= 32, how: '大繁盛の日で「看板娘」', c: { red: '#8a3048', redL: '#c0607a', redD: '#641e34', redDD: '#3e1020', lnRed: '#2a0814', obi: '#e8dcc0', obiL: '#fffaea', obiD: '#a8946c' } },
  matcha: { name: '抹茶の衣', need: sv => kaoDone(sv), how: '食堂の顔ぶれ帳をうめる', c: { red: '#7a9a3c', redL: '#b8d478', redD: '#56722a', redDD: '#344a16', lnRed: '#22320e', obi: '#8a4a3a', obiL: '#c07c60', obiD: '#5a2c22' } },
  hanabi: { name: '花火の衣', need: sv => festTotal(sv) >= FEST_NEED, how: `ごほうびの時間の花まる ${FEST_NEED}`, c: { red: '#2c3a86', redL: '#5c74d8', redD: '#1c2660', redDD: '#10163c', lnRed: '#0a0e28', obi: '#e8488a', obiL: '#ff8ebc', obiD: '#982456' } },
  hakubai: { name: '白梅の衣', need: sv => kinCount(sv) >= KIN_NEED, how: `もののけ帖の金の印 ${KIN_NEED}`, c: { red: '#f2dcd6', redL: '#fff6f0', redD: '#d0a8a8', redDD: '#94707a', lnRed: '#5e3c48', obi: '#b8284a', obiL: '#e45c78', obiD: '#741430' } },
  kin: { name: '月金の衣', need: sv => markCount(sv) >= MARK_TOTAL && oniCount(sv) >= MARK_KEYS.length, how: '印と鬼の段をすべて（免許皆伝）', c: { red: '#e0a83a', redL: '#ffdc7c', redD: '#b07a1e', redDD: '#74480e', lnRed: '#523008', obi: '#8a2430', obiL: '#c04a50', obiD: '#5a121c' } },
};
export const WEAR_KEYS = Object.keys(WEARS);
export const master = sv => WEARS.kin.need(sv);
