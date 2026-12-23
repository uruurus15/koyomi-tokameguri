// chibi.js — しずめた主は、小さくなって里へ遊びに来る。住みかに近い道ばたで、ぴょこぴょこ過ごす
import { shadow, glow } from './core/art.js';
import { ARUKI, placeOf, drawAruki, drawHori } from './satoaruki.js';
// at 居る所 / r 歩きまわる幅 / hop は使わない（動きは satoaruki.js）/ say 近よったときの言葉
export const CHIBI = {
  slug: { at: 134, r: 6, hop: 0, s: 0.125, name: 'なめくじ親分', say: ['塩だけは勘弁な。', '灯は、ながめるだけにした。', '葉っぱの裏は涼しいぞ。'] },
  mino: { at: 398, r: 7, hop: 1, s: 0.12, name: '蓑かぶりの浪人虫', say: ['旅の話なら、三晩はつづくぞ。', '糸ならある。つくろい物はないか。', '……蓑は、のぞくでないぞ。'] },
  kama: { at: 452, r: 9, hop: 3, s: 0.12, name: '鎌入道', say: ['草むしりなら、まかせておけ。', '鎌は、といでしまってある。', '南無……よい天気じゃ。'] },
  queen: { at: 620, r: 14, hop: 3, fly: 13, s: 0.12, name: '女王バチ', say: ['蜜なら分けてあげてよ。', 'わらわの花に、水をお忘れなく。', 'おもちの団子、悪くなくてよ。'] },
  yoko: { at: 762, r: 10, hop: 3, s: 0.125, name: '月下の妖狐', say: ['月は、返したぞ。', 'そなたの尾も、よい毛なみだ。', '朝というのは、まぶしいな。'] },
  tengu: { at: 872, r: 13, hop: 4, s: 0.12, name: '大天狗', say: ['鼻は、さわるでない。', '風の読みかた、教えてやろう。', '次は負けぬぞ、小狐。'] },
  gama: { at: 922, r: 7, hop: 6, s: 0.12, name: '大ガマ', say: ['ケロ吉は、わしの孫みたいなもんじゃ。', '蓮の葉は、昼寝にちょうどよい。', 'げろげろ。いい月夜じゃ。'] },
  gasha: { at: 60, r: 9, hop: 2, s: 0.12, name: 'がしゃ髑髏', say: ['カタカタ……（照れている）', '牛の乳は、骨によいそうだ。', '夜道の見はりは、まかせろ。'] },
  kage: { at: 654, r: 9, hop: 0, s: 0.12, name: '影法師', say: ['……ここに、おるぞ。', '笠を新しくした。気づいたか。', 'おぬしの影も、よく笑う。'] },
  priest: { at: 1003, r: 7, hop: 2, s: 0.12, name: '宵闇の宮司', say: ['月をかくすのは、もうやめた。', '祓えたまえ、清めたまえ。', '灯の番も、わるくない。'] },
  mukade: { at: 1208, r: 5, hop: 1, s: 0.12, name: '鈴鳴り百足', say: ['鈴は返した。ひとつだけ、もらった。', '足がからまったら、呼んでくれ。', 'りん、りん。……いい音だろう。'] },
  yado: { at: 1152, r: 8, hop: 1, s: 0.12, name: '鐘負いヤドカリ', say: ['この鐘、日当たりがよくてな。', '家賃は、泡でもよいか。', 'ごろごろ転がるのは、もうやめた。'] },
  komori: { at: 1278, r: 6, hop: 3, fly: 30, s: 0.115, name: 'やまびこ蝙蝠', say: ['やっほう。……やっほう。', '昼まは、さかさで寝ておる。', 'のどあめが、あると助かる。'] },
  worm: { at: 1318, r: 5, hop: 2, s: 0.125, name: '大ミミズ', say: ['土は、おれが耕しておいた。', '鐘の音は、腹にひびくなあ。', 'もぐらとは、和解した。'] },
  beetle: { at: 1346, r: 6, hop: 2, s: 0.12, name: '大甲虫', say: ['岩は、もう転がさん。', '背中の苔、増えただろう。', '樹液の店はないのか。'] },
  moth: { at: 1420, r: 8, hop: 3, fly: 15, s: 0.12, name: '銀粉の大蛾', say: ['提灯のそばは、おちつく。', '粉は、よく払ってから来た。', 'ひらひら。よい夜だ。'] },
  shade: { at: 1668, r: 6, hop: 0, s: 0.12, name: '灯守の影', say: ['灯は、ともったな。', '油の減りぐあいを見ている。', '海の夜は、もう暗くない。'] },
  golem: { at: 1500, r: 6, hop: 2, s: 0.125, name: '炉の番人', say: ['火加減ヨシ。', '食堂ノ釜モ、見ヨウカ。', '寒イ者ハ、寄ッテユケ。'] },
  sansho: { at: 1628, r: 6, hop: 1, s: 0.12, name: '晶背の大山椒魚', say: ['ここの井戸水は、よう冷えとる。', '背の水晶、一本いるかね。', 'ふわあ……もう百年ねるかのう。'] },
  eater: { at: 1590, r: 7, hop: 2, fly: 6, s: 0.12, name: '闇喰らい', say: ['くらいのも、すこし残してね。', '灯って、あったかいんだね。', 'おなか、いっぱい。'] },
};
export const CHIBI_KEYS = Object.keys(CHIBI);
export const cameHome = (sv, id) => ((sv.foes || {})[id] || {}).won > 0;
const seedOf = id => id.charCodeAt(0) * 7 + id.length * 31;
const off = {}, side = {}, GAP = 46; // こよみに道をゆずって、横に並ぶ
const walks = new Set(ARUKI), base = (id, f) => CHIBI[id].at + (walks.has(id) ? placeOf(id, f + seedOf(id) * 5) * CHIBI[id].r * 1.2 : 0);
export const chibiX = (id, f) => base(id, f) + (off[id] || 0);
// こよみのそばの主は、右か左の空いたほうへよける。里の者（folk）や、ほかの主のいる側はさける
function yieldAll(L, x, f, folk) {
  const near = L.filter(id => Math.abs(base(id, f) - x) < GAP), used = { '-1': 0, 1: 0 };
  for (const id of L) if (!near.includes(id)) { side[id] = 0; off[id] = (off[id] || 0) * 0.86; }
  for (const id of near.sort((a, b) => Math.abs(base(a, f) - x) - Math.abs(base(b, f) - x))) {
    const d = base(id, f) - x, cost = s => Math.abs(s * GAP - d) + (folk.some(q => Math.abs(q - x - s * GAP) < 26) ? 60 : 0) + used[s] * 50 + L.reduce((n, o) => n + (!near.includes(o) && Math.abs(base(o, f) - x - s * GAP) < 24 ? 40 : 0), 0) - (side[id] === s ? 30 : 0);
    const s = cost(-1) <= cost(1) ? -1 : 1; side[id] = s; const to = s * (GAP + used[s]++ * 34) - d; off[id] = (off[id] || 0) + (to - (off[id] || 0)) * 0.14;
  }
}
export function chibiNear(sv, x, f) { let best = null, d0 = 26; for (const id of CHIBI_KEYS) if (cameHome(sv, id)) { const d = Math.abs(base(id, f) - x); if (d < d0) { d0 = d; best = id; } } return best; }
export const chibiSay = (id, i) => CHIBI[id].say[i % CHIBI[id].say.length];
export function drawChibis(g, sv, cam, y, f, x, folk = []) {
  yieldAll(CHIBI_KEYS.filter(id => cameHome(sv, id)), x, f, folk);
  for (const id of CHIBI_KEYS) {
    if (!cameHome(sv, id)) continue; const q = CHIBI[id], wx = chibiX(id, f), sx = wx - cam; if (sx < -40 || sx > 520) continue; const n = f + seedOf(id) * 5, close = Math.abs(wx - x) < 56, s = q.s * 1.06;
    if (!walks.has(id)) { shadow(g, sx, y, 9, 2.2, 0.42); drawHori(g, id, sx, wx, y, s, f); continue; }
    const lift = (q.fly || 0) + (q.fly ? Math.sin(n * 0.06) * 2.4 : 0); shadow(g, sx, y, 9 - lift * 0.16, 2.2, 0.42 - lift * 0.012); if (id === 'yoko' || id === 'eater') { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, sx, y - 13, 20, id === 'yoko' ? '#6ab8ff' : '#a070ff', 0.3); g.restore(); }
    drawAruki(g, id, sx, wx, y - lift, s, n, { close, dir: x < wx ? -1 : 1 });
  }
}
