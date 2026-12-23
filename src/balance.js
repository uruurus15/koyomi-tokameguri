// balance.js — 段の強さ。数値はここだけに置く（1 = もとの作りのまま）
// 物差し: 下の COURSE の順に進み、実をおよそ 3/4 拾ってきたこよみ。tests/course.mjs がこの強さで測る
// 順は自由に選べる。前半（1〜5日目）どうし、後半（7〜10日目）どうしは入れ替わる
export const COURSE = [['koudou', 0], ['kairou', 0], ['niwa', 0], ['shokudo', 0], ['horiba', 0], ['koudou', 1], ['niwa', 1], ['kairou', 1], ['horiba', 1], ['koudou', 2]];

export const LEVEL = {
  // hp 妖の体力 / hurt 受ける傷 / num 妖の数 / boss 主の体力 / alt もう一方の主の体力
  kairou: [{ hp: 1, hurt: 0.85, num: 1, boss: 0.86, alt: 0.91 }, { hp: 1, hurt: 1.7, num: 1, boss: 1.2 }],
  // boss 主の体力 / foe 敵の体力 / lives 倒れてよい回数 / heart ハートの落ちやすさ / hit 主の間で減るハートの数 / refill 倒れたとき主が取り戻す体力 / haz 穴やとげに落ちたとき減るハートの割合（0.5 なら二度に一度）/ altK 別の主の体力の割合
  koudou: [{ boss: 0.55, altK: 0.9, foe: 1, lives: 3, heart: 0.7, hit: 1, refill: 0.25, haz: 1 }, { boss: 1.1, altK: 1.2, foe: 1.5, lives: 3, heart: 0.3, hit: 2, refill: 0.1, haz: 1 }, { boss: 1.64, altK: 1, foe: 1.5, lives: 3, heart: 0.25, hit: 2, refill: 0.1, haz: 1 }],
  // hp 虫の体力 / boss 親玉の体力 / spd 虫の速さ / dew 落とす露
  niwa: [{ hp: 0.9, boss: 0.95, spd: 1, dew: 1 }, { hp: 1.55, boss: 2.15, spd: 1, dew: 1, ura: 1 }],
  // shell 鐘の殻 / hurt 受ける傷 / worm 大ミミズの速さ / limit 日暮れまでの長さ
  horiba: [{ shell: 0.8, hurt: 0.7, worm: 0.88, limit: 1 }, { shell: 1.52, hurt: 1.4, worm: 1.1, limit: 1 }],
  // 夜の店（里の一日のあと）。wait 客の気長さ / gap 注文の間
  night: { wait: 1.15, gap: 1 },
  // goal 評判の目あて / wait 客の気長さ / gap 注文の間
  shokudo: [{ goal: 240, jou: 640, goku: 1000, wait: 1.1, gap: 1 }],
  // 奥の院（回廊の値と同じ読み方）
  final: { hp: 1, hurt: 1.35, num: 1, boss: 2.4 },
};
// 主ひとりずつの手直し（段の値にさらに掛ける）。hp 体力 / hurt その主から受ける傷。tests/lords.mjs で、同じ段の主どうしの手ごたえをそろえる
export const LORD = {
  beetle: { hp: 1.35 }, gama: { hp: 1.1, hurt: 1.6 }, priest: { hp: 1.1, hurt: 1.7 }, kage: { hurt: 1.6 },
  yoko: { hurt: 1.15 }, worm: { hp: 1.35 }, komori: { hurt: 0.7 }, golem: { hp: 0.88 }, kama: { hp: 0.9 },
};
export const lordK = (id, k) => (LORD[id] && LORD[id][k]) || 1;
// 難しさの段。LEVEL に掛ける倍率（いつもの = 何もかけない。十日の釣り合いは「いつもの」で測る）
// nodoka のどか: いつでも選べる / oni 鬼: 十一日目に、越えた段へもう一度挑むときだけ
export const TIERS = {
  nodoka: { kairou: { hurt: 0.6, boss: 0.85, alt: 0.85 }, koudou: { boss: 0.8, foe: 0.8, heart: 1.6, hit: 0.5, haz: 0.5 }, niwa: { hp: 0.82, boss: 0.8, spd: 0.94 }, horiba: { shell: 0.8, hurt: 0.6, worm: 0.92, limit: 1.25 }, shokudo: { goal: 0.8, wait: 1.25 }, night: { wait: 1.25 }, final: { hurt: 0.62, boss: 0.85 } },
  oni: {
    kairou: [{ hp: 2.1, hurt: 3.2, num: 1.4, boss: 3.1, alt: 3.1 }, { hp: 1.6, hurt: 1.9, num: 1.25, boss: 2.1 }],
    koudou: [{ boss: 5, foe: 3, heart: 0.2, hit: 2, lives: 0.67 }, { boss: 2.3, foe: 2, heart: 0.3, hit: 1.5 }, { boss: 1.7, foe: 1.6, heart: 0.5, hit: 1.5 }],
    niwa: [{ hp: 3, boss: 4.4, spd: 1.2 }, { hp: 1.55, boss: 1.6, spd: 1.08, ura: 0.82 }],
    horiba: [{ shell: 3.6, hurt: 3.6, worm: 1.4, limit: 0.55 }, { shell: 1.6, hurt: 1.7, worm: 1.2, limit: 0.85 }],
    shokudo: [{ goal: 3.1, wait: 0.75, gap: 0.85 }], final: { hp: 1.3, hurt: 1.3, boss: 1.3 },
  },
};
export function levelOf(key, st, tier) { const L = LEVEL[key], V = Array.isArray(L) ? L[st] : L, Q = TIERS[tier] && TIERS[tier][key], T = Array.isArray(Q) ? Q[st] : Q; if (!T) return V; const o = { ...V }; for (const k in T) if (o[k] !== undefined) o[k] *= T[k]; if (o.goal) o.goal = Math.round(o.goal / 10) * 10; if (key === 'koudou') { o.hit = Math.max(1, Math.round(o.hit)); o.lives = Math.round(o.lives); } return o; }
