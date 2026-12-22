// balance.js — 段の強さ。数値はここだけに置く（1 = もとの作りのまま）
// 物差し: 下の COURSE の順に進み、実をおよそ 3/4 拾ってきたこよみ。tests/course.mjs がこの強さで測る
// 順は自由に選べる。前半（1〜5日目）どうし、後半（7〜10日目）どうしは入れ替わる
export const COURSE = [['koudou', 0], ['kairou', 0], ['niwa', 0], ['shokudo', 0], ['horiba', 0], ['koudou', 1], ['niwa', 1], ['kairou', 1], ['horiba', 1], ['koudou', 2]];

export const LEVEL = {
  // hp 妖の体力 / hurt 受ける傷 / num 妖の数 / boss 主の体力 / alt もう一方の主の体力
  kairou: [{ hp: 1, hurt: 0.85, num: 1, boss: 0.8, alt: 0.85 }, { hp: 1, hurt: 1.6, num: 1, boss: 1 }],
  // boss 主の体力 / foe 敵の体力 / lives 倒れてよい回数 / heart ハートの落ちやすさ / hit 主の間で減るハートの数 / refill 倒れたとき主が取り戻す体力
  koudou: [{ boss: 0.55, foe: 1, lives: 3, heart: 0.7, hit: 1, refill: 0.25 }, { boss: 1.15, foe: 1.5, lives: 3, heart: 0.3, hit: 2, refill: 0.1 }, { boss: 1.65, foe: 1.5, lives: 3, heart: 0.25, hit: 2, refill: 0.1 }],
  // hp 虫の体力 / boss 親玉の体力 / spd 虫の速さ / dew 落とす露
  niwa: [{ hp: 0.84, boss: 0.85, spd: 1, dew: 1 }, { hp: 1.35, boss: 2, spd: 1, dew: 1 }],
  // shell 鐘の殻 / hurt 受ける傷 / worm 大ミミズの速さ / limit 日暮れまでの長さ
  horiba: [{ shell: 0.8, hurt: 0.7, worm: 0.88, limit: 1 }, { shell: 1.4, hurt: 1.4, worm: 1.1, limit: 1 }],
  // 夜の店（里の一日のあと）。wait 客の気長さ / gap 注文の間
  night: { wait: 1.15, gap: 1 },
  // goal 評判の目あて / wait 客の気長さ / gap 注文の間
  shokudo: [{ goal: 240, wait: 1.1, gap: 1 }],
  // 奥の院（回廊の値と同じ読み方）
  final: { hp: 1, hurt: 1.3, num: 1, boss: 2.2 },
};
