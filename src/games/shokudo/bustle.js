// bustle.js — 大繁盛の日。時計はなく、客足がだんだん早くなる。ハートが尽きるまでに何皿出せるか
import { DISHES, kindsOf, MAX_KINDS } from '../../foods.js';
export const CROWD = 60 * 45, CROWD_T = 60 * 12; // 45秒ごとに12秒だけ混む
export const crowdOn = f => f > CROWD - CROWD_T && f % CROWD >= CROWD - CROWD_T;
// 縮みは6分ほどで底をつく。そのままだと手を休めない人は終わらないので、10分（位のいちばん上に届くころ）からは5分ごとに半分へ縮みつづける
const OKU = 60 * 600, oku = f => (f <= OKU ? 1 : 0.5 ** ((f - OKU) / (60 * 300)));
export const paceAt = f => Math.max(0.3, 1 - f / (60 * 420)) * oku(f); // 客の来る間の縮み
export const waitAt = f => Math.max(0.42, 1 - f / (60 * 620)) * oku(f); // 待てる時間の縮み
export const RANKS = [[10, '見ならい'], [20, '板前'], [32, '看板娘'], [45, '名料理人'], [60, '食の神さま']];
export const rankOf = n => RANKS.filter(q => n >= q[0]).pop()?.[1] || '';
// 作ったことのある料理から、箱に収まる五品をくじで選ぶ
export function pickMenu(ids, r = Math.random, n = 5) {
  const L = ids.slice(), out = []; while (L.length && out.length < n) { const id = L.splice(Math.floor(r() * L.length), 1)[0]; if (DISHES[id] && kindsOf([...out, id]).length <= MAX_KINDS) out.push(id); } return out;
}
