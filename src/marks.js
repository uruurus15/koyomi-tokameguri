// marks.js — 腕だめし（段ごとに三つの印）と、鬼の段、衣。どれも十日めぐりの進み具合には関わらない
// val(M, tally) = いまの数。cap は「n 以下で越える」、need は「n 以上」。tally = { hurts, f }（main の host が数える）
// 目安は tests/marks.mjs の実測から。守り・早さは二、三割の挑戦で届くところ、技は狙えば届くところに置く
import { foeCount } from './album.js';
import { allHearts } from './najimi.js';

const S = f => M => f(M.s) || 0, sec = (M, t) => Math.round(t.f / 60), mmss = n => (n >= 60 ? `${Math.floor(n / 60)}分` : '') + (n % 60 ? `${n % 60}秒` : '');
const hurt = n => ({ k: 'mamori', t: n ? `受けた傷を${n}つまでに` : '傷ひとつ受けずに', cap: n, u: 'つ', val: (M, t) => t.hurts });
const time = s => ({ k: 'hayasa', t: `${mmss(s)}以内に越える`, cap: s, u: '秒', val: sec });
const waza = (t, need, f, how) => ({ k: 'waza', t, need, how, u: '', val: S(f) });
const lamp = { k: 'mamori', t: '灯を一度もかじらせずに', cap: 0, u: '回', val: M => M.s.leaks || 0 };
export const MARKS = {
  shokudo0: [{ k: 'mamori', t: '客をひとりも帰さず、火も出さずに', cap: 0, u: '回', val: M => M.tally().missed + M.tally().fires }, { k: 'hayasa', t: '評判を850まで集める', need: 850, u: '', val: M => M.tally().score }, { k: 'waza', t: '間をあけず7皿つづけて出す', need: 7, u: '皿', val: M => M.tally().streak, how: '先に下ごしらえをためておくと、続けて出せる' }],
  kairou0: [hurt(3), time(65), waza('見切りを4回きめる', 4, s => s.mikiris, '当たるすれすれで身をかわすと「見切り」。しばらく与える傷が増える')],
  kairou1: [hurt(2), time(115), waza('火の壺を2つはぜさせる', 2, s => s.fireJars, '「火」と書かれた赤い壺を斬ると、まわりの妖を巻きこんではぜる')],
  koudou0: [hurt(1), time(75), waza('連撃を7つなぐ', 7, s => s.bestChain, '傷を受けずに続けて当てると連撃。間があくと途切れる')],
  koudou1: [hurt(2), time(80), waza('地ならしを6回当てる', 6, s => s.quakeHits, '空中で 下＋{S} の急降下。着地の揺れが、まわりの敵にとどく')],
  koudou2: [hurt(4), time(110), waza('灯火を5回当てる', 5, s => s.toukaHits, '灯をためきって放つ「灯火」は、見えている敵ぜんぶにとどく')],
  niwa0: [lamp, time(140), waza('続けて10匹追い払う', 10, s => s.bestMulti, '番人が弱らせた列を、薙ぎ払いで一度に')],
  niwa1: [lamp, time(230), waza('続けて8匹追い払う', 8, s => s.bestMulti, '舞の雨は庭じゅうにとどく。虫がかたまったときに')],
  horiba0: [hurt(2), time(60), waza('花火玉を鐘に3回当てる', 3, s => s.bombHits, '花火玉は鐘の殻を大きくけずる。鐘の間まで取っておく')],
  horiba1: [hurt(5), time(110), waza('無心に3回なる', 3, s => s.zens, '掘りつづけて熱がたまったら {B}。しばらく掘るのが速くなる')],
  final0: [hurt(5), time(130), waza('見切りを5回きめる', 5, s => s.mikiris, '当たるすれすれで身をかわすと「見切り」')],
};
export const markState = (q, M, t) => (q.cap !== undefined ? q.val(M, t) <= q.cap : q.val(M, t) >= q.need);
export const MARK_KEYS = Object.keys(MARKS), MARK_TOTAL = MARK_KEYS.length * 3, KIND = { mamori: '守', hayasa: '早', waza: '技' };
export const markKey = (place, st, final) => (final ? 'final0' : place + st);
export const hasMark = (sv, key, i) => !!((sv.marks || {})[key] || {})[i];
export const markCount = sv => MARK_KEYS.reduce((a, k) => a + [0, 1, 2].filter(i => hasMark(sv, k, i)).length, 0);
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
  sumi: { name: '墨の衣', need: sv => foeCount(sv) >= 12, how: 'もののけ帖の主をみなしずめる', c: { red: '#454a62', redL: '#727a98', redD: '#2c3046', redDD: '#181a2a', lnRed: '#0c0e1a', obi: '#a8322c', obiL: '#d85a48', obiD: '#701c1a' } },
  yuge: { name: '湯気の衣', need: sv => allHearts(sv), how: '里の五人と、いちばんのなじみになる', c: { red: '#e88a4a', redL: '#ffc48a', redD: '#b85e2a', redDD: '#743414', lnRed: '#52200a', obi: '#2f7a78', obiL: '#5cb4ac', obiD: '#1a4a4a' } },
  kin: { name: '月金の衣', need: sv => markCount(sv) >= MARK_TOTAL && oniCount(sv) >= MARK_KEYS.length, how: '印と鬼の段をすべて（免許皆伝）', c: { red: '#e0a83a', redL: '#ffdc7c', redD: '#b07a1e', redDD: '#74480e', lnRed: '#523008', obi: '#8a2430', obiL: '#c04a50', obiD: '#5a121c' } },
};
export const WEAR_KEYS = Object.keys(WEARS);
export const master = sv => WEARS.kin.need(sv);
