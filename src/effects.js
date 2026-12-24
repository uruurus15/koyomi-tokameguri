// effects.js — 術と実が、それぞれの場所でどれだけ効くか。数値はここだけに置く
import { fruitCount } from './days.js';
// 弁当 = 前の晩に出した料理から一つ。その日だけ、実を何つぶか余分に持っているのと同じ
export function effOf(sv) { const n = fruitCount(sv); if (sv.bento) { n[sv.bento.k] += sv.bento.n; for (const k in sv.bento.x || {}) n[k] += sv.bento.x[k]; } return Object.assign({ a: Object.assign({}, sv.arts), loop: sv.loop }, n); }
// 各場所の値に直す
export const EFF = {
  kairou: e => ({ hp: 60 + 9 * e.inochi, dmg: (1 + 0.06 * e.chikara) * (e.a.claw ? 1.15 : 1), spd: 1 + 0.03 * e.ashi, cast: 2 + (e.a.lamp ? 1 : 0) + (e.ki >= 4 ? 1 : 0), castK: 1 + 0.05 * e.ki, dash: e.a.dash ? 2 : 1, dashFull: !!e.a.dash, frog: !!e.a.frog, musubi: e.a.musubi ? 2 : 0 }),
  koudou: e => ({ hp: 4 + Math.floor(e.inochi / 2), dash: !!e.a.dash, djump: !!e.a.djump, wall: !!e.a.claw, lamp: !!e.a.lamp, frog: !!e.a.frog, run: 1 + 0.012 * e.ashi, chg: Math.max(12, 30 - 2 * e.chikara), pow: Math.floor(e.chikara / 3), gain: 1 + 0.08 * e.ki, musubi: e.a.musubi ? 2 : 0 }),
  horiba: e => ({ hp: 40 + 9 * e.inochi, drill: (1.25 + 0.09 * e.chikara) * (e.a.claw ? 1.35 : 1), hard: !!e.a.claw, oil: 1 + 0.06 * e.ki, spd: 1 + 0.03 * e.ashi, fly: e.a.djump ? 1.25 : 1, dash: !!e.a.dash, lamp: !!e.a.lamp, frog: !!e.a.frog, musubi: e.a.musubi ? 2 : 0 }),
  niwa: e => ({ lives: 12 + e.inochi, dmg: (1 + 0.09 * e.chikara) * (e.a.claw ? 1.3 : 1), spd: 1 + 0.04 * e.ashi, dew: 8 * e.ki, dash: !!e.a.dash, frog: !!e.a.frog, lamp: !!e.a.lamp, musubi: e.a.musubi ? 2 : 0 }),
  shokudo: e => ({ wait: 1 + 0.035 * e.inochi, chop: (1 + 0.07 * e.chikara) * (e.a.claw ? 1.3 : 1), spd: 1 + 0.03 * e.ashi, heat: (1 + 0.04 * e.ki) * (e.a.lamp ? 1.15 : 1), dash: !!e.a.dash }),
};
// 実を拾ったときに見せる一言（場所ごと）
export const FRUIT_GAIN = {
  inochi: { kairou: '最大体力 +9', koudou: '2つでハート +1', horiba: '最大体力 +9', niwa: '里の守り +1', shokudo: '客が気長に' },
  chikara: { kairou: '斬り +6%', koudou: '溜めが速く、3つで大回り +1', horiba: '掘る力 +9%', niwa: '斬り +9%', shokudo: '包丁 +7%' },
  ashi: { kairou: '足 +3%', koudou: '足がすこし速く', horiba: '足 +3%', niwa: '足 +4%', shokudo: '足 +3%' },
  ki: { kairou: '狐火の戻り +5%、4つで数 +1', koudou: '灯の溜まり +8%', horiba: '油 +6%', niwa: '初めの露 +8', shokudo: '火の通り +4%' },
};
