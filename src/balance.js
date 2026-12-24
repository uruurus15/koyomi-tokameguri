// balance.js — 段の強さ。数値はここだけに置く（1 = もとの作りのまま）
// 物差し: 下の COURSE の順に進み、実をおよそ 3/4 拾ってきたこよみ。tests/course.mjs がこの強さで測る
// 順は自由に選べる。前半（1〜5日目）どうし、後半（7〜10日目）どうしは入れ替わる
export const COURSE = [['koudou', 0], ['kairou', 0], ['niwa', 0], ['shokudo', 0], ['horiba', 0], ['koudou', 1], ['niwa', 1], ['kairou', 1], ['horiba', 1], ['koudou', 2]];

export const LEVEL = {
  // hp 妖の体力 / hurt 受ける傷 / num 妖の数 / boss 主の体力 / alt もう一方の主の体力
  kairou: [{ hp: 1, hurt: 0.85, num: 1, boss: 0.86, alt: 0.91 }, { hp: 1, hurt: 2.1, num: 1, boss: 1.2 }],
  // boss 主の体力 / foe 敵の体力 / lives 倒れてよい回数 / heart ハートの落ちやすさ / hit 主の間で減るハートの数 / refill 倒れたとき主が取り戻す体力 / haz 穴やとげに落ちたとき減るハートの割合（0.5 なら二度に一度）/ altK 別の主の体力の割合
  koudou: [{ boss: 0.55, altK: 0.9, foe: 1, lives: 3, heart: 0.7, hit: 1, refill: 0.25, haz: 1 }, { boss: 1.1, altK: 1.2, foe: 1.5, lives: 3, heart: 0.3, hit: 2, refill: 0.1, haz: 1 }, { boss: 1.64, altK: 1, foe: 1.5, lives: 3, heart: 0.25, hit: 2, refill: 0.1, haz: 1 }],
  // hp 虫の体力 / boss 親玉の体力 / spd 虫の速さ / dew 落とす露
  niwa: [{ hp: 1.7, boss: 1.5, spd: 1.3, dew: 1 }, { hp: 2.1, boss: 2.85, spd: 1.07, dew: 1, ura: 1 }],
  // shell 鐘の殻 / hurt 受ける傷 / worm 大ミミズの速さ / limit 日暮れまでの長さ
  horiba: [{ shell: 2.4, hurt: 1.4, worm: 1.35, limit: 0.67 }, { shell: 4, hurt: 2.3, worm: 1.35, limit: 0.75 }],
  // 夜の店（里の一日のあと）。wait 客の気長さ / gap 注文の間
  night: { wait: 1.15, gap: 1 },
  // goal 評判の目あて / wait 客の気長さ / gap 注文の間
  shokudo: [{ goal: 440, jou: 880, goku: 1150, wait: 0.9, gap: 0.88 }],
  // 奥の院（回廊の値と同じ読み方）
  final: { hp: 1, hurt: 1.35, num: 1, boss: 2.4 },
};
// 主ひとりずつの手直し（段の値にさらに掛ける）。hp 体力 / hurt その主から受ける傷。tests/lords.mjs で、同じ段の主どうしの手ごたえをそろえる
export const LORD = {
  beetle: { hp: 1.65 }, moth: { hp: 1.45 }, tengu: { hp: 1.75 }, gama: { hp: 1.35, hurt: 1.6 }, gasha: { hp: 1.65 }, priest: { hp: 1.1, hurt: 1.4 }, kage: { hp: 1.15, hurt: 1.6 },
  yoko: { hp: 1.5, hurt: 1.25 }, worm: { hp: 1.35 }, yado: { hp: 1.35 }, mukade: { hp: 1.2, hurt: 0.82 }, komori: { hp: 1.55, hurt: 0.6 }, golem: { hp: 1.3 }, kama: { hp: 0.9 },
};
export const lordK = (id, k) => (LORD[id] && LORD[id][k]) || 1;
// 難しさの段。LEVEL に掛ける倍率（いつもの = 何もかけない。十日の釣り合いは「いつもの」で測る）
// いつもの = ゲームに慣れた人向け（26f で締めた）。のどか・鬼は掛けたあとの強さが 26e と同じになる率
// nodoka のどか: いつでも選べる / oni 鬼: 十一日目に、越えた段へもう一度挑むときだけ
export const TIERS = {
  nodoka: { kairou: { hurt: 0.6, boss: 0.85, alt: 0.85 }, koudou: { boss: 0.8, foe: 0.8, heart: 1.6, hit: 0.5, haz: 0.5 }, niwa: [{ hp: 0.65, boss: 0.64, spd: 0.72 }, { hp: 0.607, boss: 0.605, spd: 0.883 }], horiba: [{ shell: 0.5, hurt: 0.3, worm: 0.6, limit: 1.87 }, { shell: 0.5, hurt: 0.36, worm: 0.75, limit: 1.67 }], shokudo: { goal: 0.43, jou: 0.73, goku: 0.9, wait: 1.53, gap: 1.14 }, night: { wait: 1.25 }, final: { hurt: 0.5, boss: 0.56 } },
  oni: {
    kairou: [{ hp: 2.1, hurt: 4, num: 1.4, boss: 3.1, alt: 3.1 }, { hp: 1.5, hurt: 1.25, num: 1.2, boss: 1.9 }],
    koudou: [{ boss: 5, foe: 3, heart: 0.2, hit: 2, lives: 0.67 }, { boss: 2, foe: 2, heart: 0.5, hit: 1 }, { boss: 1.7, foe: 1.6, heart: 0.5, hit: 1.5 }],
    niwa: [{ hp: 2.95, boss: 3.7, spd: 1 }, { hp: 1.311, boss: 1.21, spd: 1.01, ura: 0.82 }],
    horiba: [{ shell: 2.5, hurt: 3, worm: 1.12, limit: 0.78 }, { shell: 1.5, hurt: 1.15, worm: 1.04, limit: 1.05 }],
    shokudo: [{ goal: 2.3, wait: 0.92, gap: 0.97 }], final: { hp: 1.3, hurt: 1.42, boss: 1.12 },
  },
};
export function levelOf(key, st, tier) { const L = LEVEL[key], V = Array.isArray(L) ? L[st] : L, Q = TIERS[tier] && TIERS[tier][key], T = Array.isArray(Q) ? Q[st] : Q; if (!T) return V; const o = { ...V }; for (const k in T) if (o[k] !== undefined) o[k] *= T[k]; for (const k of ['goal', 'jou', 'goku']) if (o[k]) o[k] = Math.round(o[k] / 10) * 10; if (key === 'koudou') { o.hit = Math.max(1, Math.round(o.hit)); o.lives = Math.round(o.lives); } return o; }
