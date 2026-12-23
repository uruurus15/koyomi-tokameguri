// pad.js — コントローラの種類とボタンの割り当て（DOM 非依存）。番号は標準の並び: 0下 1右 2左 3上 4L 5R 6ZL 7ZR 8− 9＋ 10左棒 11右棒
export const KINDS = { nin: 'Switch', xbox: 'Xbox', ps: 'PlayStation' };
const LABEL = {
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '＋', 'L3', 'R3'],
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'L3', 'R3'],
  ps: ['×', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'CREATE', 'OPTIONS', 'L3', 'R3'],
};
export const ACTS = ['A', 'B', 'J', 'S', 'F', 'E', 'Q'];
export const SETS = { act: '冒険（回廊・坑道・庭・掘り場）', shokudo: '食堂' };
export const PADACT = {
  act: { A: '斬る・掘る', B: '技（薙ぐ・世話）', J: '跳ぶ・浮く・舞', S: '疾駆', F: '狐火・花火玉', E: 'おむすび', Q: '切りかえ・九尾' },
  shokudo: { A: '持つ・置く・出す', B: '切る・鍋ふり', S: '疾駆', F: '投げる・火加減' },
};
// 名のり（Gamepad.id）から種類を見分ける。わからなければ Xbox の並び
export function kindOf(id = '') { const s = id.toLowerCase(); return /057e|nintendo|switch|joy-?con|(^|[^a-z])pro controller/.test(s) ? 'nin' : /xbox|xinput|045e/.test(s) ? 'xbox' : /054c|sony|playstation|dualshock|dualsense|wireless controller/.test(s) ? 'ps' : 'xbox'; }
// 決定ともどる: Switch は右（A）で決定、ほかは下で決定。swap で入れかえる
export const okOf = (kind, swap) => ((kind === 'nin') !== !!swap ? 1 : 0);
export const backOf = (kind, swap) => 1 - okOf(kind, swap);
export function defaults(set, kind, swap) {
  return set === 'shokudo' ? { A: [okOf(kind, swap)], B: [2], S: [backOf(kind, swap), 5], F: [3] } : { A: [2], B: [3], J: [0], S: [5, 7], F: [1], E: [4], Q: [6] };
}
export const mapOf = (set, kind, o = {}) => ({ ...defaults(set, kind, o.swap), ...((o[set] && Object.keys(o[set]).length) ? o[set] : {}) });
export const labelOf = (kind, i) => LABEL[kind][i] || 'ボタン' + (i + 1);
export const nameOf = (kind, L) => (L && L.length ? L.map(i => labelOf(kind, i)).join('/') : '―');
// 役目 act にボタン i をあてる。同じボタンを使っていた役目には、もとのボタンをゆずる
export function assign(map, act, i) {
  const out = {}; for (const k in map) out[k] = map[k].slice(); const old = out[act].filter(v => v !== i); out[act] = [i];
  for (const k in out) { if (k === act || !out[k].includes(i)) continue; const rest = out[k].filter(v => v !== i); out[k] = rest.length ? rest : old.slice(0, 1); } return out;
}
// 十字の向き（標準でない並びは、棒の10番目に入る）
export function hat(v) { if (v === undefined || v < -1.05 || v > 1.05) return [0, 0]; const a = Math.round((v + 1) * 3.5) % 8; return [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][a]; }
