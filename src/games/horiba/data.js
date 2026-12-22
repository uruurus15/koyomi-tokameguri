// data.js — もぐら掘り場: 数値・世界の定数。段（浅い層 / 深い闇）で広さと深さの読み替えだけが変わる
export const T = 16, W = 34, Z = 5 / 3; // Z: 絵の寄り
export let H = 97, SURF = 5; // SURF: 地面のいちばん上の行（深い闇は地上がないので 0）
export const VW = 288, VH = 162; // 寄った分だけ、見える広さは 480×270 より狭い

// マスの種類
export const AIR = 0, DIRT = 1, ROCK = 2, ORE = 3, GAS = 4, LAVA = 5, CORE = 6, WALL = 7, TREASURE = 8, HARD = 9, SEAL = 10;

export const ORES = [
  { id: 'copper', name: '銅', depth: 0, color: '#d8844a' }, { id: 'iron', name: '鉄', depth: 15, color: '#b8a8a0' }, { id: 'silver', name: '銀', depth: 35, color: '#e8eef8' },
  { id: 'gold', name: '金', depth: 60, color: '#ffd040' }, { id: 'jade', name: '翡翠', depth: 90, color: '#50d890' }, { id: 'ruby', name: '紅玉', depth: 125, color: '#ff4060' }, { id: 'star', name: '星石', depth: 160, color: '#b0a0ff' },
];
export const oreXp = k => 10 + 3 * k;
export const TREASURES = [{ name: '石の渦貝', xp: 40 }, { name: '古い銭の壺', xp: 50 }, { name: 'なぞの土偶', xp: 60 }];

export const STAGES = [
  { h: 97, surf: 5, d0: 0, dk: 1.05, limit: 285, bell: '小鐘', lord: 'worm', shell: 700, worm: { sp: 2.5, dmg: 9, wait: 92, tell: 58 }, hard: false },
  { h: 118, surf: 0, d0: 88, dk: 0.95, limit: 315, bell: '眠り鐘', lord: 'mukade', shell: 1200, worm: { sp: 3, dmg: 10, wait: 78, tell: 50 }, hard: true },
];
let ST = STAGES[0];
export let ERA = 0; // 裏の地層（偶数の周）: 0 なし 1 氷室の底 2 珊瑚の古海
export const WIND_TEXT = ['', '風穴だ。風に乗れば、油を使わずに昇れる', '泡の立つ縦穴だ。泡に乗れば、油を使わずに昇れる'];
export function setWorld(i, ura) { ERA = ura ? i + 1 : 0; ST = STAGES[i]; H = ST.h; SURF = ST.surf; return ST; }
// 行 → 深さの目盛り。土の色・鉱石・かたさ・危ないものは、すべてこの目盛りで決める
export const dep = row => Math.max(0, ST.d0 + (row - SURF) * ST.dk);
export const depthM = row => Math.round(dep(row) * 2);

// 鉱石がたまるたびに一つ選べる「磨き」
export const POL = {
  nail:   { name: '爪とぎ', text: '掘る速さ <b>+28%</b>', max: 5, col: '#ffb050' },
  oil:    { name: '油つぼ', text: '油の入れ物 <b>+25%</b><br>いま満タンに', max: 3, col: '#ffcf70' },
  charm:  { name: '土のお守り', text: '最大体力 <b>+15</b><br>体力を大きく回復', max: 3, col: '#ff7a7a' },
  wing:   { name: '天狗の羽', text: '足と浮く速さ <b>+14%</b>', max: 3, col: '#9ae0ff' },
  lantern:{ name: '灯あかり', text: '明かりが広がり<br>鉱石が光って見える', max: 2, col: '#ffe890' },
  bomb:   { name: '花火玉', text: '花火玉 <b>+2</b><br>岩もまとめて吹き飛ばす', max: 9, col: '#ff8a5a' },
  sense:  { name: '石の目利き', text: '鉱石のたまり <b>+30%</b>', max: 2, col: '#b0a0ff' },
  hat:    { name: '落石よけの笠', text: '落石と爆発の痛み <b>-35%</b>', max: 2, col: '#8ad890' },
};
export const need = n => 44 + 20 * n; // n 回めの磨きに要る鉱石
export const PUP_R = 4, PUP_SP = 2.4, PUP_DIG = 24, PUP_CD = 55;
