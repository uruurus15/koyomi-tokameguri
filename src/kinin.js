// kinin.js — 金の印。主と出会ってからしずめるまで、傷ひとつ受けなければ、もののけ帖の印が金になる（DOM 非依存）
import { BOSS_KEYS } from './foes.js';
export const KIN_NEED = 10; // 白梅の衣がひらく数
export const kinCount = sv => BOSS_KEYS.filter(k => ((sv.foes || {})[k] || {}).kin).length;
// run = その挑戦の記録（main の cur）。hits は受けた傷の数
export const meet = (run, id, hits) => { const m = (run.hit0 ||= {}); if (m[id] === undefined) m[id] = hits; }; // 倒れてやり直しても、はじめに出会ったときから数える
export function calm(run, q, id, hits) { // しずめたとき。0 = なし / 1 = 無傷（二度目から） / 2 = はじめての金の印
  if (run.tier === 'nodoka' || !run.hit0 || run.hit0[id] === undefined || hits > run.hit0[id]) return 0; q.kin = (q.kin || 0) + 1; return q.kin === 1 ? 2 : 1;
}
